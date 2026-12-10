@extends('mail.layout')

@section('body')
  @if($greeting)
    <h1 style="font-size:24px;font-weight:600;color:#0d1e66;margin:0 0 18px;letter-spacing:-0.01em;">{{ $greeting }}</h1>
  @endif
  @foreach($lines as $line)
    <p style="font-size:16px;line-height:1.65;color:#3a4360;margin:0 0 16px;">{!! $line !!}</p>
  @endforeach
  @if($actionText && $actionUrl)
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:30px 0 8px;"><tr>
      <td style="border-radius:999px;background:#0d1e66;">
        <a href="{{ $actionUrl }}" style="display:inline-block;padding:15px 30px;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:999px;">{{ $actionText }} &nbsp;&rarr;</a>
      </td>
    </tr></table>
    <p style="font-size:12px;line-height:1.6;color:#7a8299;margin:18px 0 0;">Button not working? Paste this into your browser:<br><a href="{{ $actionUrl }}" style="color:#7a8299;word-break:break-all;font-weight:400;">{{ $actionUrl }}</a></p>
  @endif
  <p style="font-size:16px;line-height:1.65;color:#3a4360;margin:30px 0 0;">The Access PHS team</p>
@endsection

@section('footer')
  You’re receiving this because of something you did on accessphs.com or with our team.
@endsection
