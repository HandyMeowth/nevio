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

To change them: Supabase dashboard, project `gbxaxdnrupcyggtbnusf`, Authentication, Emails.
Paste the HTML below in the matching template, through the Source tab, and keep the link exactly
as written: `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=<type>`.

The link matters. `{{ .ConfirmationURL }}` would send the reader through a code exchange that
only works in the browser the sign-up was started in, so a link opened on a phone after signing
up on a laptop fails. The token_hash form works on any device, and `/auth/callback` reads it.
The type decides where the reader lands: `email` for the sign-up, `recovery` for the password
(it goes to /reset-password), `magiclink`, `email_change`.

These templates cannot be edited by browser automation: the editor ignores values set from
outside and appends instead of replacing. Paste them by hand.

Supabase sends from its own address, a few emails an hour, until SMTP is set under Project
Settings, Authentication, SMTP Settings: host `smtp.resend.com`, port 465, user `resend`,
password the Resend API key, sender an address of the verified domain.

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
<a href="{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=email" style="display:inline-block;padding:12px 22px;font-size:15px;font-weight:700;color:#FFFFFF;text-decoration:none">Confirmar mi correo</a>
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

The other templates are the same block with the sentence, the button and the type changed:

| Template | Subject | Sentence | Button | type |
|---|---|---|---|---|
| Confirm sign up | `Confirma tu correo · NEVIO` | `Confirma tu correo para empezar a usar NEVIO.` | `Confirmar mi correo` | `email` |
| Reset password | `Cambia tu contraseña · NEVIO` | `Has pedido cambiar tu contraseña de NEVIO.` | `Cambiar mi contraseña` | `recovery` |
| Magic link or OTP | `Tu enlace de acceso · NEVIO` | `Entra en NEVIO con este enlace. Caduca pronto y solo se puede usar una vez.` | `Entrar en NEVIO` | `magiclink` |
| Change email address | `Confirma tu nueva dirección · NEVIO` | `Confirma tu nueva dirección de correo.` | `Confirmar la dirección` | `email_change` |

The closing note changes too: for the password, `Si no has pedido nada, puedes ignorar este
correo. Tu contraseña no cambia.`

Done on 4 December 2026: sign-up, password and magic link. The app uses neither the magic link
nor the email change today, so those two carry no weight yet.
