import axios from "axios";

/**
 * Thin wrapper around Meta's WhatsApp Cloud API.
 *
 * Requires a pre-approved message template (see WHATSAPP_TEMPLATE.md at the
 * project root for the exact template text to submit in Meta Business
 * Manager). Business-initiated messages like this status alert can ONLY use
 * an approved template - free-form text messages are only allowed as a
 * reply within a 24-hour customer-service window, which does not apply
 * here since the thana is notifying a third party, not replying to one.
 *
 * Required env vars:
 *   WHATSAPP_TOKEN            - permanent/system-user access token
 *   WHATSAPP_PHONE_NUMBER_ID  - the "Phone number ID" from Meta App dashboard
 *   WHATSAPP_TEMPLATE_NAME    - template name as approved in Meta (default: hs_status_alert)
 *   WHATSAPP_TEMPLATE_LANG    - template language code (default: en)
 *   WHATSAPP_API_VERSION      - Graph API version (default: v20.0)
 */

const GRAPH_VERSION = process.env.WHATSAPP_API_VERSION || "v20.0";
const TEMPLATE_NAME = process.env.WHATSAPP_TEMPLATE_NAME || "hs_status_alert";
const TEMPLATE_LANG = process.env.WHATSAPP_TEMPLATE_LANG || "en";

const isConfigured = () =>
    Boolean(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);

/**
 * Sends one WhatsApp template message to a single number.
 * @param {string} toPhone - E.164 number, e.g. "+919876543210"
 * @param {string[]} bodyParams - values for the template's {{1}}, {{2}}, ... placeholders, in order
 */
async function sendTemplateMessage(toPhone, bodyParams) {
    if (!isConfigured()) {
        throw new Error(
            "WhatsApp is not configured. Set WHATSAPP_TOKEN and WHATSAPP_PHONE_NUMBER_ID in backend/.env"
        );
    }

    const url = `https://graph.facebook.com/${GRAPH_VERSION}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`;

    const payload = {
        messaging_product: "whatsapp",
        to: toPhone.replace(/[^\d+]/g, ""), // strip spaces/dashes, keep leading +
        type: "template",
        template: {
            name: TEMPLATE_NAME,
            language: { code: TEMPLATE_LANG },
            components: [
                {
                    type: "body",
                    parameters: bodyParams.map((text) => ({ type: "text", text: String(text) })),
                },
            ],
        },
    };

    const { data } = await axios.post(url, payload, {
        headers: {
            Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
            "Content-Type": "application/json",
        },
        timeout: 15000,
    });

    return data;
}

/**
 * Sends a single message with one automatic retry on transient failure.
 * A WhatsApp delivery failure for one number must never prevent delivery
 * to the remaining numbers in the list - callers should always use
 * Promise.allSettled (see notifyHsStatusChange below), never a plain loop
 * with an early return on error.
 */
async function sendWithRetry(toPhone, bodyParams, attempt = 1) {
    try {
        return await sendTemplateMessage(toPhone, bodyParams);
    } catch (err) {
        if (attempt < 2) {
            await new Promise((r) => setTimeout(r, 1000));
            return sendWithRetry(toPhone, bodyParams, attempt + 1);
        }
        throw err;
    }
}

/**
 * Notifies every configured number for a thana that an HS record's custody
 * status changed. Returns a per-number result list so the caller can log
 * / surface delivery failures without ever skipping the remaining sends.
 *
 * @param {Array<{phone:string,label?:string}>} numbers
 * @param {{hs_no:string,name:string,status:string,thanaName:string,updatedAt:Date}} details
 */
export async function notifyHsStatusChange(numbers, details) {
    if (!numbers || numbers.length === 0) return [];

    const statusLabel = details.status === "in_prison" ? "In Prison" : "Bailed";
    const bodyParams = [
        details.hs_no,
        details.name,
        statusLabel,
        details.thanaName || "N/A",
        new Date(details.updatedAt || Date.now()).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
        }),
    ];

    const results = await Promise.allSettled(
        numbers.map((n) => sendWithRetry(n.phone, bodyParams))
    );

    return results.map((result, i) => {
        const phone = numbers[i].phone;
        if (result.status === "fulfilled") {
            return { phone, success: true };
        }
        const errMessage =
            result.reason?.response?.data?.error?.message || result.reason?.message || "Unknown error";
        console.error(`[WhatsApp] Failed to notify ${phone}:`, errMessage);
        return { phone, success: false, error: errMessage };
    });
}

export { isConfigured as isWhatsAppConfigured };
