<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex">
    <title>Receipt {{ $invoice->reference }} | Access PHS</title>
    <style>
        body { font-family: system-ui, -apple-system, Segoe UI, sans-serif; color: #10152b; background: #edeff4; margin: 0; padding: 2rem 1rem; }
        main { max-width: 40rem; margin: 0 auto; background: #fff; border-radius: 1.25rem; padding: 2.5rem; box-shadow: 0 20px 40px -24px rgb(13 30 102 / .25); }
        h1 { color: #0d1e66; margin: 0 0 .25rem; font-size: 1.6rem; }
        .muted { color: #5b6480; }
        .paid { display: inline-block; background: #eacd12; color: #071236; font-weight: 700; border-radius: 999px; padding: .3rem .9rem; font-size: .8rem; letter-spacing: .08em; }
        table { width: 100%; border-collapse: collapse; margin-top: 1.5rem; }
        td { padding: .6rem 0; border-bottom: 1px solid #d6dbe6; vertical-align: top; }
        td:last-child { text-align: right; }
        .total td { font-weight: 700; font-size: 1.1rem; border-bottom: 0; }
        button { margin-top: 2rem; background: #0d1e66; color: #fff; border: 0; border-radius: 999px; padding: .8rem 1.4rem; font-weight: 600; cursor: pointer; }
        @media print { body { background: #fff; padding: 0 } main { box-shadow: none } button { display: none } }
    </style>
</head>
<body>
<main>
    <p class="paid">PAID</p>
    <h1>Payment receipt</h1>
    <p class="muted">Access Providence Healthcare Systems · Victoria Island, Lagos</p>
    <table>
        <tr><td>Invoice</td><td>{{ $invoice->reference }}</td></tr>
        <tr><td>Billed to</td><td>{{ $invoice->client->name }}</td></tr>
        <tr><td>Description</td><td>{{ $invoice->description }}</td></tr>
        @foreach ($invoice->payments as $p)
            <tr><td>Payment {{ $p->reference }}<br><span class="muted">{{ $p->paid_at?->timezone('Africa/Lagos')->format('j M Y, H:i') }} · {{ $p->channel ?? $p->provider }}</span></td>
                <td>{{ $p->currency }} {{ number_format($p->amount_minor / 100, 2) }}</td></tr>
        @endforeach
        <tr class="total"><td>Total paid</td><td>{{ $invoice->currency }} {{ number_format($invoice->amount_paid_minor / 100, 2) }}</td></tr>
    </table>
    <button type="button" onclick="window.print()">Print or save as PDF</button>
</main>
</body>
</html>
