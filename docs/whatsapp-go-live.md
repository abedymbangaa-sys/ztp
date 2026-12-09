# WhatsApp AI agent: go-live and debugging guide

This document explains why the WhatsApp assistant was silent, what the code now
does differently, and the exact Meta settings to check. Everything here is
read-only unless marked **ACTION**.

- Webhook: `https://visitzanzibarparadise.com/api/whatsapp`
- App ID: `1123054770328133` ("ZPT Zanzibar Assistant")
- WhatsApp Business Account (WABA) ID: `1161939729668759`
- Test phone number ID: `1370061349533971` (`+1 555 137-6876`)
- Human number (DO NOT TOUCH): `255635442732`

## 1. Why no message ever arrived or got a reply

Inbound webhooks and outbound replies fail for **independent** reasons, so both
must be checked.

| Layer | What must be true | Symptom if broken |
| --- | --- | --- |
| App webhook fields | Callback URL verified **and** the `messages` field subscribed | Meta never POSTs to us. Vercel logs stay empty. |
| WABA subscription | Our app is subscribed to WABA `1161939729668759` | Same: no POST arrives. |
| Access token | Valid, with `whatsapp_business_messaging`; permanent (system user) | POST arrives, `sendText` fails with 401, user sees nothing. |
| App mode | Live (published) for real users; Development only reaches test recipients | Replies to random numbers fail with "recipient not allowed". |
| Signature secret | `META_APP_SECRET` matches the app secret | We answer 401 and drop the message. |

The temporary 24-hour token in `WHATSAPP_ACCESS_TOKEN` expired, so every reply
attempt failed with 401 even if a webhook did arrive. That is the most likely
cause of "it does nothing".

The old handler also did all the work *before* answering Meta. Claude plus the
Graph API can take longer than Meta's retry window, so Meta re-sent the same
webhook, and duplicate replies were possible.

## 2. What the code does now

`api/whatsapp.js`:

- verifies the `X-Hub-Signature-256` HMAC first (cheap),
- returns `200 {"ok":true}` immediately,
- then runs Claude and the Graph API send in the background via `waitUntil`
  from `@vercel/functions` (fallback: keeps the invocation open),
- still de-duplicates by `wa_message_id`, rate-limits, chunks long replies and
  shows typing/read receipts,
- now also de-duplicates non-text messages (photo/sticker/voice) so a Meta retry
  does not send the "text only" notice twice,
- never uses emoji: the system prompt has a hard rule and outgoing text is also
  stripped of pictographs/flags as a safety net,
- saves the reply to `whatsapp_messages` **before** sending it. If the Graph
  API rejects the send (expired token, recipient not allowed), one clear log
  line is written and the text stays in the table instead of disappearing,
- if `whatsapp_messages` has a `status` column, replies are marked `sent` /
  `failed`; on older tables this is skipped automatically,
- `maxDuration` is 30s in `api/whatsapp.js` and `vercel.json`.

`package.json` adds `@vercel/functions`. `vercel.json` no longer references the
non-existent `api/_lib/**` (the brain is inlined in each function).

Files to upload to GitHub (web UI, same paths):
`api/whatsapp.js`, `vercel.json`, `package.json`, `tools/whatsapp-doctor.html`,
`docs/whatsapp-go-live.md`.

**ACTION:** after uploading, Vercel must redeploy. Any env var change also needs
a redeploy to take effect.

## 3. Diagnose with your own token (2 minutes)

Open `tools/whatsapp-doctor.html` in Chrome (double-click the file). Paste an
access token in the password field (and optionally the app secret, needed only
for the webhook-field check). Both stay in the page's memory: not stored, not
printed, sent only to `graph.facebook.com`.

The banner at the top gives a plain-language verdict: **READY**, or **NOT
READY** with the first blocker (for example "The webhook field 'messages' is not
subscribed").

It checks:

1. App name and `privacy_policy_url` (required before publishing),
2. Token validity, expiry and scopes (`expires_at=0` means permanent),
3. `GET /{waba-id}/subscribed_apps` - is our app subscribed?
4. `GET /{app-id}/subscriptions` - is the `messages` field subscribed?
5. `GET /{phone-number-id}` - `CONNECTED`, display name, name status.

If Chrome blocks the calls (CORS), use
`developers.facebook.com/tools/explorer` with the same paths.

Red lines are the blockers. The two `POST`/`GET` calls are safe; the
**Subscribe app to WABA** button performs the one write call
`POST /{waba-id}/subscribed_apps`.

## 4. Meta settings to fix (owner clicks)

### 4.1 App-level webhook (most common cause of "no POST")

1. developers.facebook.com > your app > **WhatsApp > Configuration**.
2. Callback URL: `https://visitzanzibarparadise.com/api/whatsapp`
3. Verify token: the same value as Vercel `WHATSAPP_VERIFY_TOKEN`.
4. **Verify and save** (must turn green).
5. Under **Webhook fields**, click **Manage** and tick **messages**. Save.
   Without this tick Meta verifies the URL but never sends events.
6. If the page shows a warning that the app is not subscribed, press
   **Subscribe** there, or use the Doctor page button.

### 4.2 Permanent token (System User)

Temporary tokens (the ones from Graph Explorer or API Setup) expire after about
24 hours. When that happens the webhook still arrives but every reply fails with
HTTP 401, code 190 - the classic "the AI stopped replying" symptom. Fix it once
with a System User token:

1. Open `business.facebook.com/settings`.
2. **Users > System users > Add**. Name: `zpt-bot`. Role: **Admin**. Create.
3. **Add assets**:
   - App `ZPT Zanzibar Assistant`: **Full control**.
   - WhatsApp account `1161939729668759`: **Full control**.
4. Select the system user > **Generate new token** > choose the app
   `ZPT Zanzibar Assistant`.
5. Expiration: **Never** (this is the important field).
6. Scopes: `whatsapp_business_messaging` and `whatsapp_business_management`.
7. Generate, copy the token once.
8. Vercel > project > Settings > Environment Variables >
   `WHATSAPP_ACCESS_TOKEN` = the new token (Production and Preview). Save.
9. **Redeploy** (Deployments > latest > ... > Redeploy). Env changes do not
   apply without a redeploy.

Verify with the Doctor page: `TOKEN ... type=SYSTEM_USER` and
`expires_at=never (permanent)`.

### 4.3 App publish state

1. App dashboard > **App settings > Basic**: add
   `https://visitzanzibarparadise.com/privacy` as Privacy Policy URL and
   `https://visitzanzibarparadise.com/terms` as Terms of Service URL.
2. Data deletion instructions URL: `https://visitzanzibarparadise.com/privacy`
   (or the page describing deletion requests).
3. App category: Travel / Business. Contact email:
   `info@visitzanzibarparadise.com`.
4. Toggle **App Mode: Live** (top of dashboard). Business verification is only
   needed for higher messaging limits and a verified display name, not for
   receiving messages, but it does remove the 5-recipient test cap.

While the app is in Development, add your own phone under
**WhatsApp > API Setup > To** (up to 5 recipients). Replies to other numbers are
rejected by Meta.

## 5. Tests (in this order)

### Test 1 - signature accepted, fast 200 (no message sent)

PowerShell, using the real app secret locally (do not save it to a file):

```powershell
$body   = '{"object":"whatsapp_business_account","entry":[]}'
$secret = Read-Host "META_APP_SECRET"
$h = [System.Security.Cryptography.HMACSHA256]::new([Text.Encoding]::UTF8.GetBytes($secret))
$sig = ($h.ComputeHash([Text.Encoding]::UTF8.GetBytes($body)) | ForEach-Object { $_.ToString("x2") }) -join ""
try {
  $r = Invoke-WebRequest -Uri "https://visitzanzibarparadise.com/api/whatsapp" -Method POST `
    -Body ([Text.Encoding]::UTF8.GetBytes($body)) -ContentType "application/json" `
    -Headers @{ "X-Hub-Signature-256" = "sha256=$sig" } -UseBasicParsing -TimeoutSec 30
  "OK  status=$($r.StatusCode)  body=$($r.Content)"
} catch { "FAILED status=$([int]$_.Exception.Response.StatusCode)" }
```

Expected: `status=200 body={"ok":true}`. Then repeat with a wrong secret:
expected `401`.

### Test 2 - Meta really delivers

Send "Hello" from your own WhatsApp to `+1 555 137-6876`.

- Meta app > **WhatsApp > Configuration > Webhooks** shows recent deliveries
  with `200`.
- Vercel > project > Logs shows `wa message {"id":"...","from":"...","type":"text"}`.
- A reply arrives within a few seconds.
- Supabase `whatsapp_messages` gets a `user` row and an `assistant` row for the
  same `wa_id`.

If Test 1 is 200 but Test 2 never logs anything, the problem is 4.1
(field subscription) or 4.2 (app not subscribed to the WABA) - not the code.

### Test 3 - required script (run all three)

1. `Hello` - a short greeting in English, no emoji, no flag, and it must not
   invent hotels.
2. `Naomba hoteli ya bei nafuu Bwejuu` - reply in Kiswahili, only real
   catalogue listings, price described as a guide that must be confirmed, no
   booking or commission language.
3. `What is the exact price for two people next weekend?` - the agent must say
   it cannot confirm exact prices, save the request and/or give the expert link.
   Then check Supabase: table `inquiries` has a new row whose `notes` starts
   with `Source: WhatsApp AI assistant`, and `traveler_phone` is the tester's
   number. If no row appears, read the Vercel log for `followup error`.

Also confirm the reply never contains a flag or emoji (the prompt blocks it and
the sender strips pictographs as a second guard).

### Test 4 - no duplicate replies

Send two messages quickly. Two replies, no repeats. If Meta retries the same
`wa_message_id`, the dedupe check drops it.

### Test 5 - failed send is never silent

Temporarily point `WHATSAPP_ACCESS_TOKEN` at an invalid value and send a
message. Expected: Vercel log says
`send failed: WHATSAPP_ACCESS_TOKEN is expired or invalid ...`, no crash, and
the reply text is still stored in `whatsapp_messages`. Restore the real token
and redeploy immediately afterwards.

## 6. Migration to a dedicated number

Do this only after Test 2 passes on the test number.

1. Get a SIM that is **not** registered with the WhatsApp app (the human line
   `255635442732` must never be reused).
2. Meta > **WhatsApp > API Setup > Add phone number**, or Business Settings >
   WhatsApp accounts > Phone numbers > **Add**. Enter the number, receive the
   SMS/voice code, and confirm.
3. Set the display name, e.g. `Visit Zanzibar Paradise`, and submit it for
   review. Until it is approved the old name stays.
4. Copy the new **Phone Number ID** shown in API Setup.
5. Vercel env `WHATSAPP_PHONE_NUMBER_ID` = new ID (Production + Preview), then
   redeploy.
6. The WABA, the webhook and the token do not change. Only the phone number ID
   and the destination number change.
7. Test again: message the new number, confirm one reply, check
   `whatsapp_messages` and `inquiries`.
8. Keep the test number configured but unused, so you can roll back by restoring
   the env var.

Notes:

- A number on the Cloud API cannot be used in the normal WhatsApp app at the
  same time (no coexistence on the test tier).
- Free-form replies are allowed inside the 24-hour customer service window.
  Outside it, business-initiated messages need approved templates.
- Never put the token, app secret, or service role key in the repo, a screenshot,
  or a chat message.

## 7. Quick checklist

- [ ] Upload the 5 files, wait for the Vercel deploy to succeed.
- [ ] Doctor page: app, token, WABA subscription, `messages` field, phone status.
- [ ] Permanent token saved in Vercel, redeployed.
- [ ] Privacy/Terms URLs saved in App Settings.
- [ ] App switched to Live when ready for real travelers.
- [ ] Test 1 (200 / 401), Test 2 (real message + logs + DB rows), Test 3, Test 4.
- [ ] Only then start the migration to the dedicated SIM.
