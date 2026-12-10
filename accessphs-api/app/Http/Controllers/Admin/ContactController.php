<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Contact;
use App\Models\ContactList;
use App\Support\Audit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/**
 * Email marketing contacts. Only people who agreed to hear from Access PHS belong here,
 * so every add or import records how consent was given. Unsubscribed and bounced contacts
 * stay as a suppression list: imports never re-subscribe them and staff cannot either.
 */
class ContactController extends Controller
{
    use Paginates;

    public function index(Request $request): JsonResponse
    {
        $query = Contact::query()->with('lists:id,name')->latest('id');
        $this->search($query, $request, ['email', 'name', 'organisation']);
        $query->when($request->query('status'), fn ($q, $s) => $q->where('status', $s));
        $query->when($request->query('list'), fn ($q, $l) => $q->whereHas('lists', fn ($w) => $w->whereKey($l)));
        $query->when($request->query('tag'), fn ($q, $t) => $q->whereJsonContains('tags', $t));
        $query->when($request->query('source'), fn ($q, $s) => $q->where('source', $s));

        return $this->paged($query, $request);
    }

    public function stats(): JsonResponse
    {
        $by = Contact::query()->select('status', DB::raw('count(*) as n'))->groupBy('status')->pluck('n', 'status');

        return response()->json(['data' => [
            'subscribed' => (int) ($by['subscribed'] ?? 0),
            'unsubscribed' => (int) ($by['unsubscribed'] ?? 0),
            'bounced' => (int) ($by['bounced'] ?? 0),
            'tags' => $this->allTags(),
        ]]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email:rfc', 'max:160', Rule::unique('contacts', 'email')],
            'name' => ['nullable', 'string', 'max:120'],
            'organisation' => ['nullable', 'string', 'max:160'],
            'tags' => ['nullable', 'array', 'max:20'],
            'tags.*' => ['string', 'max:40'],
            'lists' => ['nullable', 'array'],
            'lists.*' => ['integer', 'exists:contact_lists,id'],
            'consent_note' => ['required', 'string', 'min:3', 'max:200'],
        ], [
            'email.unique' => 'This email is already a contact.',
            'consent_note.required' => 'Say how this person agreed to receive email (for example “Signed up at the Lagos health expo”).',
        ]);
        $contact = Contact::create([
            ...collect($data)->only(['email', 'name', 'organisation', 'consent_note'])->all(),
            'tags' => $this->cleanTags($data['tags'] ?? []),
            'source' => 'manual', 'consent_at' => now(),
        ]);
        $contact->lists()->sync($data['lists'] ?? []);
        Audit::log('Contact.created', $contact);

        return response()->json(['data' => $contact->load('lists:id,name')], 201);
    }

    public function update(Request $request, Contact $contact): JsonResponse
    {
        $data = $request->validate([
            'name' => ['nullable', 'string', 'max:120'],
            'organisation' => ['nullable', 'string', 'max:160'],
            'tags' => ['nullable', 'array', 'max:20'],
            'tags.*' => ['string', 'max:40'],
            'lists' => ['nullable', 'array'],
            'lists.*' => ['integer', 'exists:contact_lists,id'],
        ]);
        $contact->update([...collect($data)->only(['name', 'organisation'])->all(), 'tags' => $this->cleanTags($data['tags'] ?? [])]);
        if (array_key_exists('lists', $data)) {
            $contact->lists()->sync($data['lists'] ?? []);
        }
        Audit::log('Contact.updated', $contact, ['fields' => array_keys($data)]);

        return response()->json(['data' => $contact->load('lists:id,name')]);
    }

    public function unsubscribe(Contact $contact): JsonResponse
    {
        $contact->unsubscribe('Unsubscribed by staff');
        Audit::log('Contact.unsubscribed', $contact);

        return response()->json(['data' => $contact]);
    }

    /** Erases the person entirely (data-protection request). They are no longer suppressed, so warn in the UI. */
    public function destroy(Contact $contact): JsonResponse
    {
        Audit::log('Contact.deleted', $contact);
        $contact->delete();

        return response()->json(null, 204);
    }

    /**
     * CSV import. Columns (header row, any order): email (required), name, organisation, tags (separated by ; or |).
     * Existing contacts get blank fields filled and tags/lists added; their subscription status is never changed.
     */
    public function import(Request $request): JsonResponse
    {
        $data = $request->validate([
            'file' => ['required', 'file', 'mimes:csv,txt', 'max:5120'],
            'list_id' => ['nullable', 'integer', 'exists:contact_lists,id'],
            'tags' => ['nullable', 'string', 'max:200'],
            'consent_note' => ['required', 'string', 'min:3', 'max:200'],
            'consent_confirmed' => ['accepted'],
        ], [
            'consent_confirmed.accepted' => 'Confirm everyone in this file agreed to receive marketing email from Access PHS.',
            'consent_note.required' => 'Say how these people agreed (for example “Webinar sign-ups, March 2026”).',
        ]);

        $handle = fopen($request->file('file')->getRealPath(), 'r');
        $header = fgetcsv($handle, escape: '\\');
        $header = array_map(fn ($h) => strtolower(trim(preg_replace('/^\xEF\xBB\xBF/', '', (string) $h))), $header ?: []);
        $col = fn (string ...$names) => collect($names)->map(fn ($n) => array_search($n, $header, true))->first(fn ($i) => $i !== false);
        $iEmail = $col('email', 'email address', 'e-mail');
        if ($iEmail === null || $iEmail === false) {
            fclose($handle);
            abort(422, 'The file needs a header row with an “email” column.');
        }
        $iName = $col('name', 'full name');
        $iFirst = $col('first name', 'first_name', 'firstname');
        $iLast = $col('last name', 'last_name', 'lastname', 'surname');
        $iOrg = $col('organisation', 'organization', 'company', 'facility', 'hospital');
        $iTags = $col('tags', 'tag');
        $extraTags = $this->cleanTags(preg_split('/[;,|]/', (string) ($data['tags'] ?? '')));

        $stats = ['created' => 0, 'updated' => 0, 'suppressed' => 0, 'invalid' => 0, 'invalidRows' => []];
        $row = 1;
        $listId = $data['list_id'] ?? null;
        DB::transaction(function () use ($handle, &$row, &$stats, $iEmail, $iName, $iFirst, $iLast, $iOrg, $iTags, $extraTags, $listId, $data) {
            while (($cells = fgetcsv($handle, escape: '\\')) !== false) {
                $row++;
                if ($row > 20001) {
                    abort(422, 'Import at most 20,000 rows at a time.');
                }
                if ($cells === [null]) {
                    continue; // blank line
                }
                $email = strtolower(trim((string) ($cells[$iEmail] ?? '')));
                if (! filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 160) {
                    $stats['invalid']++;
                    if (count($stats['invalidRows']) < 20) {
                        $stats['invalidRows'][] = $row;
                    }

                    continue;
                }
                $name = $iName !== null && $iName !== false ? trim((string) ($cells[$iName] ?? '')) : trim(implode(' ', array_filter([
                    $iFirst !== null && $iFirst !== false ? trim((string) ($cells[$iFirst] ?? '')) : '',
                    $iLast !== null && $iLast !== false ? trim((string) ($cells[$iLast] ?? '')) : '',
                ])));
                $org = $iOrg !== null && $iOrg !== false ? trim((string) ($cells[$iOrg] ?? '')) : '';
                $tags = $this->cleanTags([...($iTags !== null && $iTags !== false ? preg_split('/[;|]/', (string) ($cells[$iTags] ?? '')) : []), ...$extraTags]);

                $contact = Contact::where('email', $email)->first();
                if ($contact) {
                    if ($contact->status !== 'subscribed') {
                        $stats['suppressed']++;

                        continue;
                    }
                    $contact->update([
                        'name' => $contact->name ?: ($name ?: null),
                        'organisation' => $contact->organisation ?: ($org ?: null),
                        'tags' => $this->cleanTags([...($contact->tags ?? []), ...$tags]),
                    ]);
                    $stats['updated']++;
                } else {
                    $contact = Contact::create([
                        'email' => $email, 'name' => mb_substr($name, 0, 120) ?: null, 'organisation' => mb_substr($org, 0, 160) ?: null,
                        'tags' => $tags, 'source' => 'import', 'consent_at' => now(), 'consent_note' => $data['consent_note'],
                    ]);
                    $stats['created']++;
                }
                if ($listId) {
                    $contact->lists()->syncWithoutDetaching([$listId]);
                }
            }
        });
        fclose($handle);
        Audit::log('Contact.imported', $listId ? ContactList::find($listId) : null, collect($stats)->except('invalidRows')->all());

        return response()->json(['data' => $stats]);
    }

    private function cleanTags(array $tags): array
    {
        return collect($tags)->map(fn ($t) => mb_strtolower(trim((string) $t)))->filter()->map(fn ($t) => mb_substr($t, 0, 40))->unique()->values()->all();
    }

    private function allTags(): array
    {
        return Contact::query()->whereNotNull('tags')->pluck('tags')->flatten()->unique()->sort()->values()->all();
    }
}
