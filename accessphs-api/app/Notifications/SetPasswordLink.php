<?php

namespace App\Notifications;

use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/** Invite or password-reset link into the admin back office. Sent immediately (not queued). */
class SetPasswordLink extends Notification
{
    public function __construct(public string $token, public bool $invite) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $path = $this->invite ? 'accept-invite' : 'reset-password';
        $url = config('accessphs.admin_url')."/{$path}?".http_build_query(['token' => $this->token, 'email' => $notifiable->email]);
        $minutes = config('auth.passwords.users.expire');

        return (new MailMessage)
            ->subject($this->invite ? 'You have been invited to the Access PHS back office' : 'Reset your Access PHS back-office password')
            ->greeting("Hello {$notifiable->name},")
            ->line($this->invite ? 'An administrator has created an account for you. Set a password to sign in.' : 'We received a request to reset your password.')
            ->action($this->invite ? 'Set your password' : 'Reset password', $url)
            ->line("This link expires in {$minutes} minutes.")
            ->line($this->invite ? '' : 'If you did not ask for this, you can ignore this email.')
            ->salutation('The Access PHS team');
    }
}
