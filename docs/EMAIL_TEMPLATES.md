# Emails

## Sent by NEVIO's own code

| Email | When | Action button |
|---|---|---|
| Invoice to a client | The user sends an invoice | None: the client has no NEVIO account |
| Filing reminder | 15 and 3 days before a deadline, for users who turned the emails on | See my figures |
| Rule change | Monday, when a rule changed since the user turned the emails on | See every rule |
| Dispute or fraud warning | Stripe raises one | None: it goes to the owner |

They all go through `lib/email/send.ts`, which lays the text out with `lib/email/layout.ts`:
the mark, the name, the message, one purple button, and a quiet closing note. The plain text
is sent next to the HTML, so a client that blocks HTML or images reads the same words.

## Sent by Supabase, not by this code

Sign-up confirmation, password reset and email change are sent by Supabase with its own
templates. They are the first email a new user sees, and they do not carry the brand yet.

To change them: Supabase dashboard, project `gbxaxdnrupcyggtbnusf`, Authentication,
Email Templates. Paste the HTML below in the matching template and keep the `{{ .ConfirmationURL }}`
placeholder exactly as it is. Supabase sends these from its own address until an SMTP
provider is configured there.

```html
<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:#F8F6FE">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F8F6FE;padding:28px 12px">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFFFF;border:1px solid #E7E5EF;border-radius:18px">
<tr><td style="padding:26px 28px 12px">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td style="padding-right:10px;line-height:0">
<img src="https://nevio.stackedge.ai/brand/favicon/apple-touch-icon.png" width="34" height="34" alt="" style="display:block;width:34px;height:34px;border:0;border-radius:9px">
</td>
<td style="font-size:21px;font-weight:700;color:#0B0B2B;letter-spacing:-0.6px">nevio</td>
</tr></table>
</td></tr>
<tr><td style="padding:0 28px">
<p style="margin:0 0 16px;font-size:15px;line-height:24px;color:#0B0B2B">Hola:</p>
<p style="margin:0 0 16px;font-size:15px;line-height:24px;color:#0B0B2B">Confirma tu correo para empezar a usar NEVIO.</p>
</td></tr>
<tr><td style="padding:0 28px">
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:2px 0 18px"><tr>
<td style="background:#6A3FF2;border-radius:10px">
<a href="{{ .ConfirmationURL }}" style="display:inline-block;padding:12px 22px;font-size:15px;font-weight:700;color:#FFFFFF;text-decoration:none">Confirmar mi correo</a>
</td></tr></table>
</td></tr>
<tr><td style="padding:0 28px 26px">
<p style="margin:0 0 18px;font-size:13px;line-height:20px;color:#655F80">Si no has creado ninguna cuenta, puedes ignorar este correo.</p>
<p style="margin:0;padding-top:16px;border-top:1px solid #E7E5EF;font-size:12px;line-height:18px;color:#655F80">
NEVIO · A Stackedge product · <a href="https://nevio.stackedge.ai" style="color:#655F80">nevio.stackedge.ai</a><br>hello@stackedge.ai
</p>
</td></tr>
</table>
</td></tr>
</table>
</body></html>
```

For the password reset, change the two sentences and the button:

- `Has pedido cambiar tu contraseña de NEVIO.`
- Button: `Cambiar mi contraseña`
- Closing note: `Si no has pedido nada, puedes ignorar este correo. Tu contraseña no cambia.`

For the email change: `Confirma tu nueva dirección de correo.`, button `Confirmar la dirección`.
