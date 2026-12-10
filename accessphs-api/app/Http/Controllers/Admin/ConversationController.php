<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Conversation;
use App\Notifications\SimpleMail;
use App\Support\Audit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Notification;

/** Support inbox for website chat. Replies are emailed to the visitor. */
class ConversationController extends Controller
{
    use Paginates;

    public function index(Request $request): JsonResponse
    {
        $query = Conversation::with('assignee:id,name')->withCount('messages')->orderByDesc('last_message_at');
        $this->search($query, $request, ['email', 'name', 'reference', 'topic']);
        $query->when($request->query('status', 'open'), fn ($q, $s) => $s === 'all' ? $q : $q->where('status', $s));

        return $this->paged($query, $request);
    }

    public function show(Conversation $conversation): JsonResponse
    {
        return response()->json(['data' => $conversation->load(['messages.user:id,name', 'assignee:id,name'])]);
    }

    public function reply(Request $request, Conversation $conversation): JsonResponse
    {
        $body = $request->validate(['body' => 'required|string|min:2|max:8000'])['body'];
        $conversation->messages()->create(['sender' => 'staff', 'user_id' => $request->user()->id, 'body' => $body]);
        $conversation->update(['last_message_at' => now(), 'assignee_id' => $conversation->assignee_id ?? $request->user()->id]);

        Notification::route('mail', $conversation->email)->notify(new SimpleMail(
            subject: "Re: your message to Access PHS ({$conversation->reference})",
            greeting: $conversation->name ? "Hello {$conversation->name}," : null,
            lines: [...preg_split("/\n{2,}/", trim($body)), '— '.$request->user()->name.', Access PHS'],
            replyTo: config('accessphs.inboxes.support'),
        ));
        Audit::log('Conversation.replied', $conversation);

        return $this->show($conversation->refresh());
    }

    public function close(Conversation $conversation): JsonResponse
    {
        $conversation->update(['status' => 'closed']);
        Audit::log('Conversation.closed', $conversation);

        return response()->json(['data' => $conversation]);
    }

    public function assign(Request $request, Conversation $conversation): JsonResponse
    {
        $conversation->update($request->validate(['assignee_id' => 'nullable|exists:users,id']));
        Audit::log('Conversation.assigned', $conversation, ['assignee_id' => $conversation->assignee_id]);

        return response()->json(['data' => $conversation->load('assignee:id,name')]);
    }
}
