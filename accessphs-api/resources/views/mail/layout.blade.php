{{-- Shared branded email layout (notices and campaigns). Table-based and inline-styled for Outlook and Gmail. --}}
<!DOCTYPE html>
<html lang="en" xmlns:v="urn:schemas-microsoft-com:vml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light">
<title>{{ $subject }}</title>
<style>
  body { margin: 0; padding: 0; background: #f3f4f8; -webkit-font-smoothing: antialiased; }
  a { color: #0d1e66; }
  .content h1, .content h2, .content h3 { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #0d1e66; letter-spacing: -0.01em; line-height: 1.25; margin: 0 0 14px; font-weight: 600; }
  .content h1 { font-size: 26px; } .content h2 { font-size: 21px; } .content h3 { font-size: 17px; }
  .content p, .content li { font-size: 16px; line-height: 1.65; color: #3a4360; margin: 0 0 16px; }
  .content ul, .content ol { padding-left: 20px; margin: 0 0 16px; }
  .content a { color: #0d1e66; font-weight: 600; text-decoration: underline; text-decoration-color: #eacd12; text-underline-offset: 3px; }
  .content img { max-width: 100%; height: auto; border-radius: 12px; }
  .content blockquote { margin: 0 0 16px; padding: 14px 18px; border-left: 3px solid #eacd12; background: #faf7e6; border-radius: 0 10px 10px 0; }
  .content blockquote p { margin: 0; }
  .content hr { border: 0; border-top: 1px solid #e6e8ef; margin: 26px 0; }
  .content strong { color: #10152b; }
  @media (max-width: 620px) {
    .card { padding: 32px 24px !important; }
    .head { padding: 22px 24px !important; }
    .foot { padding: 24px 24px 8px !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:#f3f4f8;">
@if(!empty($preheader))
<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">{{ $preheader }}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
@endif
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f3f4f8;">
  <tr><td align="center" style="padding:32px 14px 40px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
      <tr><td class="head" style="background:#0d1e66;border-radius:20px 20px 0 0;padding:26px 40px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
          <td style="vertical-align:middle;">
            <a href="{{ $siteUrl }}" style="text-decoration:none;display:inline-block;">
              <img src="{{ $siteUrl }}/brand/logo-mark.png" width="30" height="27" alt="" style="display:inline-block;vertical-align:middle;border:0;">
              <span style="display:inline-block;vertical-align:middle;margin-left:10px;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:19px;font-weight:600;color:#ffffff;letter-spacing:-0.01em;">Access <span style="color:#eacd12;">PHS</span></span>
            </a>
          </td>
          @if(!empty($eyebrow))
          <td align="right" style="vertical-align:middle;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#aab3d6;">{{ $eyebrow }}</td>
          @endif
        </tr></table>
      </td></tr>
      <tr><td style="background:#eacd12;height:3px;line-height:3px;font-size:0;">&nbsp;</td></tr>
      <tr><td class="card content" style="background:#ffffff;padding:44px 48px 40px;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;border-radius:0 0 20px 20px;box-shadow:0 18px 40px -24px rgba(13,30,102,0.25);">
        @yield('body')
      </td></tr>
      <tr><td class="foot" style="padding:28px 48px 8px;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;font-size:12px;line-height:1.7;color:#7a8299;text-align:center;">
        @yield('footer')
        <div style="margin-top:10px;">{{ $address }}</div>
        <div style="margin-top:6px;"><a href="{{ $siteUrl }}" style="color:#7a8299;">accessphs.com</a></div>
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>
