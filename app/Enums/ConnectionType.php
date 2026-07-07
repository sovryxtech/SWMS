<?php

namespace App\Enums;

enum ConnectionType: string
{
    case Domestic = 'domestic';
    case Commercial = 'commercial';
    case Industrial = 'industrial';
    case Institutional = 'institutional';
}
