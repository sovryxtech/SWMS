<?php

namespace App\Mail;

use App\Modules\Billing\Models\Payment;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class PaymentVerificationMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(
        public Payment $payment,
        public string $status,
        public ?string $remarks = null,
    ) {}

    public function envelope(): Envelope
    {
        $subject = match($this->status) {
            'verified' => 'Payment Verified Successfully - SWMS',
            'info_requested' => 'Additional Information Required - SWMS',
            default => 'Payment Rejected - SWMS',
        };

        return new Envelope(subject: $subject);
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.payment-verification',
        );
    }
}
