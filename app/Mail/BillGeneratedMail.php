<?php

namespace App\Mail;

use App\Modules\Billing\Models\Bill;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class BillGeneratedMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(
        public Bill $bill,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'New Bill Generated - SWMS',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.bill-generated',
        );
    }
}
