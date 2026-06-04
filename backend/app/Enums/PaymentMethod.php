<?php

namespace App\Enums;

enum PaymentMethod: string
{
    case Cash = 'cash';
    case QR = 'qr';
    case Esewa = 'esewa';
    case Khalti = 'khalti';
    case Fonepay = 'fonepay';
    case BankTransfer = 'bank_transfer';
}
