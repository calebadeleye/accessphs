<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>{{ $subject }}</title>
<style>
  body { margin: 0; padding: 0; background: #eef0f5; }
  .content h1, .content h2, .content h3 { color: #0d1e66; line-height: 1.25; margin: 0 0 12px; }
  .content h1 { font-size: 24px; } .content h2 { font-size: 20px; } .content h3 { font-size: 17px; }
  .content p, .content li { font-size: 16px; line-height: 1.6; color: #2b3554; margin: 0 0 16px; }
  .content a { color: #0d1e66; font-weight: 600; }
  .content img { max-width: 100%; height: auto; border-radius: 8px; }
  .content blockquote { margin: 0 0 16px; padding: 8px 16px; border-left: 4px solid #eacd12; background: #fbf4cc; }
  .content hr { border: 0; border-top: 1px solid #dde1ea; margin: 24px 0; }
  @media (max-width: 620px) { .card { padding: 24px 20px !important; } }
</style>
</head>
<body>
@if($preheader)
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">{{ $preheader }}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
@endif
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef0f5;">
  <tr><td align="center" style="padding:24px 12px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">
      <tr><td style="background:#0d1e66;border-radius:12px 12px 0 0;padding:20px 32px;font-family:Arial,Helvetica,sans-serif;">
        <a href="{{ $siteUrl }}" style="color:#ffffff;text-decoration:none;font-size:20px;font-weight:700;">Access <span style="color:#eacd12;">PHS</span></a>
      </td></tr>
      <tr><td class="card content" style="background:#ffffff;padding:32px;font-family:Arial,Helvetica,sans-serif;border-radius:0 0 12px 12px;">
        {!! $content !!}
      </td></tr>
      <tr><td style="padding:20px 32px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:#5b6480;text-align:center;">
        You’re receiving this because you agreed to hear from Access PHS.<br>
        <a href="{{ $unsubscribeUrl }}" style="color:#5b6480;">Unsubscribe</a> · {{ $address }}
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>
