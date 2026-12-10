<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Mail\Mailables\Headers;

/** One rendered campaign email, with one-click unsubscribe headers (RFC 8058) that Gmail and Yahoo require for bulk mail. */
class CampaignMail extends Mailable
{
    public function __construct(
        public array $rendered,
        public ?string $unsubscribeUrl = null,
        public ?string $oneClickUrl = null,
        public ?int $campaignId = null,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            from: new Address(config('accessphs.campaigns.from_address'), config('accessphs.campaigns.from_name')),
            replyTo: [new Address(config('accessphs.inboxes.marketing'))],
            subject: $this->rendered['subject'],
        );
    }

    public function headers(): Headers
    {
        $text = [];
        if ($this->oneClickUrl) {
            $text['List-Unsubscribe'] = '<'.$this->oneClickUrl.'>';
            $text['List-Unsubscribe-Post'] = 'List-Unsubscribe=One-Click';
        }
        if ($this->campaignId) {
            $text['X-Campaign-ID'] = 'aphs-'.$this->campaignId;
        }

        return new Headers(text: $text);
    }

    public function content(): Content
    {
        return new Content(htmlString: $this->rendered['html'], text: 'mail.campaign-text', with: ['text' => $this->rendered['text']]);
    }
}
