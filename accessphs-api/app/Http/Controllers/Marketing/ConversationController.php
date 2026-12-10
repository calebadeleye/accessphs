<?php

namespace App\Http\Controllers\Marketing;

use App\Http\Controllers\Controller;
use App\Models\Conversation;
use App\Notifications\SimpleMail;
use App\Support\Reference;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Notification;

/**
 * Website support chat. Asynchronous: a visitor's message opens (or continues) a conversation,
 * the visitor gets an email copy, and the team replies from the back office by email.
 */
class ConversationController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'topic' => ['required', 'string', 'max:80'],
            'message' => ['required', 'string', 'min:2', 'max:4000'],
            'name' => ['nullable', 'string', 'max:120'],
            'email' => ['required', 'email:rfc', 'max:160'],
            'conversationId' => ['nullable', 'string', 'max:40'],
        ]);
        $email = strtolower($data['email']);

        // Continue only a conversation that belongs to this email; otherwise start a new one.
        $conversation = isset($data['conversationId'])
            ? Conversation::whereKey($data['conversationId'])->where('email', $email)->first()
            : null;
        $isNew = ! $conversation;

        $conversation ??= Conversation::create([
            'reference' => Reference::make('CHAT', Conversation::class),
            'name' => $data['name'] ?? null,
            'email' => $email,
            'topic' => $data['topic'],
        ]);
        $conversation->messages()->create(['sender' => 'visitor', 'body' => $data['message']]);
        $conversation->update(['status' => 'open', 'last_message_at' => now(), 'name' => $conversation->name ?? ($data['name'] ?? null)]);

        if ($isNew) {
            Notification::route('mail', $email)->notify(new SimpleMail(
                subject: "We've got your message ({$conversation->reference})",
                greeting: $conversation->name ? "Hello {$conversation->name}," : null,
                lines: [
                    'Thanks for reaching out. A member of our team will reply to this email address.',
                    'Your message: "'.str($data['message'])->limit(500).'"',
                    'Reply to this email to add more details.',
                ],
                replyTo: config('accessphs.inboxes.support'),
            ));
        }
        Notification::route('mail', config('accessphs.inboxes.support'))->notify(new SimpleMail(
            subject: ($isNew ? 'New chat' : 'Chat reply').": {$conversation->topic} ({$conversation->reference})",
            lines: ['From: '.($conversation->name ?? 'Visitor')." <{$email}>", $data['message']],
            actionText: 'Reply in back office',
            actionUrl: config('accessphs.admin_url').'/conversations/'.$conversation->id,
            replyTo: $email,
        ));

        return response()->json(['data' => ['id' => $conversation->id, 'reference' => $conversation->reference]], $isNew ? 201 : 200);
    }
}
