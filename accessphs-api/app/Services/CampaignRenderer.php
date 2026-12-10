<?php

namespace App\Services;

use App\Models\Contact;
use Illuminate\Support\Str;

/**
 * Turns a campaign body (Markdown with merge tags) into the email sent to one contact.
 *
 * Merge tags: {{first_name}}, {{name}}, {{organisation}}, {{email}}. Each takes an optional
 * fallback: {{first_name|there}}. Values are HTML-escaped; raw HTML in the body is stripped.
 */
class CampaignRenderer
{
    public const TAGS = ['first_name', 'name', 'organisation', 'email'];

    /** @return array{subject: string, preheader: string, html: string, text: string} */
    public function render(string $subject, ?string $preheader, string $body, Contact $contact): array
    {
        $values = [
            'first_name' => $contact->firstName(),
            'name' => (string) $contact->name,
            'organisation' => (string) $contact->organisation,
            'email' => $contact->email,
        ];
        $merge = fn (string $s, bool $escape) => preg_replace_callback(
            '/\{\{\s*([a-z_]+)\s*(?:\|([^}]*))?\}\}/i',
            function ($m) use ($values, $escape) {
                $key = strtolower($m[1]);
                if (! array_key_exists($key, $values)) {
                    return $m[0];
                }
                $v = $values[$key] !== '' ? $values[$key] : trim($m[2] ?? '');

                return $escape ? e($v) : $v;
            },
            $s
        );

        // Escape merge values before Markdown so a contact's name can't inject markup.
        $content = (string) Str::markdown($merge($body, true), ['html_input' => 'strip', 'allow_unsafe_links' => false]);
        $subjectOut = $merge($subject, false);
        $preheaderOut = $merge((string) $preheader, false);

        $html = view('mail.campaign', [
            'subject' => $subjectOut,
            'preheader' => $preheaderOut,
            'content' => $content,
            'unsubscribeUrl' => $contact->unsubscribeUrl(),
            'address' => config('accessphs.campaigns.postal_address'),
            'siteUrl' => config('accessphs.site_url'),
        ])->render();

        $text = trim(html_entity_decode(strip_tags(preg_replace(['/<\/(p|h[1-6]|li|blockquote)>/i', '/<br\s*\/?>/i', '/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/i'], ["\n\n", "\n", '$2 ($1)'], $content)), ENT_QUOTES | ENT_HTML5));
        $text .= "\n\n--\nYou're receiving this because you agreed to hear from Access PHS.\nUnsubscribe: ".$contact->unsubscribeUrl()."\n".config('accessphs.campaigns.postal_address');

        return ['subject' => $subjectOut, 'preheader' => $preheaderOut, 'html' => $html, 'text' => $text];
    }

    /** A stand-in contact for previews and test sends. */
    public static function sampleContact(?string $email = null): Contact
    {
        $c = new Contact(['email' => $email ?? 'amaka@example.com', 'name' => 'Amaka Obi', 'organisation' => 'Lifeline Hospital']);
        $c->unsubscribe_token = 'preview';

        return $c;
    }
}
