<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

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
        $mail = (new MailMessage)->subject($this->subject)->greeting($this->greeting ?? 'Hello,');
        foreach (array_filter($this->lines) as $line) {
            $mail->line($line);
        }
        if ($this->actionText && $this->actionUrl) {
            $mail->action($this->actionText, $this->actionUrl);
        }
        if ($this->replyTo) {
            $mail->replyTo($this->replyTo);
        }

        return $mail->salutation('The Access PHS team');
    }
}
