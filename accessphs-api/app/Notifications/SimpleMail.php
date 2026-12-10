<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Str;

/** A plain transactional email: subject, paragraphs and an optional button. Queued. */
class SimpleMail extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(
        public string $subject,
        public array $lines,
        public ?string $actionText = null,
        public ?string $actionUrl = null,
        public ?string $greeting = null,
        public ?string $replyTo = null,
    ) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $lines = array_values(array_filter($this->lines));
        $data = [
            'subject' => $this->subject,
            'preheader' => isset($lines[0]) ? Str::limit(strip_tags($lines[0]), 110) : null,
            'eyebrow' => null,
            'greeting' => $this->greeting ?? 'Hello,',
            // Escaped, then bare links made clickable (invoice lists, reference links).
            'lines' => array_map(fn ($l) => nl2br(preg_replace('~(https?://[^\s<]+)~', '<a href="$1" style="color:#0d1e66;font-weight:600;word-break:break-all;">$1</a>', e($l))), $lines),
            'plainLines' => $lines,
            'actionText' => $this->actionText,
            'actionUrl' => $this->actionUrl,
            'siteUrl' => config('accessphs.site_url'),
            'address' => config('accessphs.campaigns.postal_address'),
        ];
        $mail = (new MailMessage)->subject($this->subject)->view(['html' => 'mail.notice', 'text' => 'mail.notice-text'], $data);
        if ($this->replyTo) {
            $mail->replyTo($this->replyTo);
        }

        return $mail;
    }
}
