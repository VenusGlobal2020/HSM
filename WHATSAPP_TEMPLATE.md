# WhatsApp Notification Template (Meta Business Manager)

HSM sends a WhatsApp alert whenever a thana (base_admin) toggles an HS
record's custody status between **Bailed** and **In Prison**. WhatsApp's
Cloud API requires any business-initiated message (i.e. one your server
sends without the recipient having messaged you first) to use a
**pre-approved message template** — free-form text is not allowed here.

Submit the template below in **Meta Business Manager → WhatsApp Manager →
Message Templates → Create Template**, then set the matching values in
`backend/.env` once it's approved (usually within a few minutes to a few
hours).

---

## Template settings

| Field | Value |
|---|---|
| Template name | `hs_status_alert` |
| Category | **Utility** (this is a status/account-update notification, not marketing — choosing Utility gets faster approval and is the factually correct category) |
| Language | English (`en`) |

## Template body

Paste this exactly into the template body editor:

```
🚨 HS Status Update Alert

HS No: {{1}}
Name: {{2}}
Status: {{3}}
Thana: {{4}}
Updated: {{5}}

This is an automated alert from HSM. Please do not reply to this message.
```

## Sample values (Meta requires an example for each placeholder before it
will accept the template for review)

| Placeholder | Example value |
|---|---|
| `{{1}}` | HS-2024-0451 |
| `{{2}}` | Ramesh Kumar |
| `{{3}}` | In Prison |
| `{{4}}` | Kotwali Thana |
| `{{5}}` | 20 Jun 2026, 4:30 pm |

---

## After approval

1. In `backend/.env`, set:
   ```
   WHATSAPP_TOKEN=your-permanent-access-token
   WHATSAPP_PHONE_NUMBER_ID=your-phone-number-id
   WHATSAPP_TEMPLATE_NAME=hs_status_alert
   WHATSAPP_TEMPLATE_LANG=en
   ```
   Both values come from **Meta App Dashboard → WhatsApp → API Setup**.
   Use a permanent token from a System User (Business Settings → System
   Users), not the 24-hour temporary token shown by default — the
   temporary one will stop working after a day and silently break every
   notification.

2. No further code changes are needed — `backend/utils/whatsapp.js`
   already reads these values and sends the template whenever a thana
   toggles an HS record's status from the dossier detail page.

3. If you ever change the body text or placeholder count/order, update
   both the approved template in Meta **and** the `bodyParams` array in
   `notifyHsStatusChange()` inside `backend/utils/whatsapp.js` to match —
   the order of values sent must exactly match the order of `{{1}}`,
   `{{2}}`, ... placeholders in the approved template, or Meta will reject
   the send.
