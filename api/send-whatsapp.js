export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  try {
    const {
      to,
      phone,
      whatsapp,
      message,
      text,
      referenceNumber = '',
      eventType = 'DIRECT_AUTOMATIC_WHATSAPP'
    } = req.body || {};

    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
    const templateName = (process.env.WHATSAPP_TEMPLATE_NAME || '').trim();
    const templateLang = (process.env.WHATSAPP_TEMPLATE_LANG || 'en').trim();

    if (!phoneNumberId || !accessToken) {
      return res.status(500).json({
        ok: false,
        error:
          'WHATSAPP_PHONE_NUMBER_ID or WHATSAPP_ACCESS_TOKEN is missing in Vercel Environment Variables.'
      });
    }

    const rawRecipient = String(to || whatsapp || phone || '').replace(/\D/g, '');
    const formattedRecipient =
      rawRecipient.startsWith('0') && rawRecipient.length === 10
        ? `233${rawRecipient.slice(1)}`
        : rawRecipient;

    const bodyText = String(message || text || '').trim();
    if (!formattedRecipient || !bodyText) {
      return res.status(400).json({
        ok: false,
        error: 'Recipient WhatsApp number and message text are required.'
      });
    }

    // Use a pre-approved Meta template when WHATSAPP_TEMPLATE_NAME is configured,
    // otherwise send a standard text message (works within an active 24h customer service window).
    const payload = templateName
      ? {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: formattedRecipient,
          type: 'template',
          template: {
            name: templateName,
            language: { code: templateLang },
            components: [
              {
                type: 'body',
                parameters: [
                  { type: 'text', text: bodyText },
                  ...(referenceNumber ? [{ type: 'text', text: String(referenceNumber) }] : [])
                ]
              }
            ]
          }
        }
      : {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: formattedRecipient,
          type: 'text',
          text: {
            preview_url: false,
            body: bodyText
          }
        };

    const metaResponse = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(phoneNumberId)}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      }
    );

    const metaData = await metaResponse.json().catch(() => ({}));
    if (!metaResponse.ok || metaData?.error) {
      return res.status(metaResponse.status || 400).json({
        ok: false,
        error:
          metaData?.error?.message ||
          metaData?.error?.error_user_msg ||
          'Meta WhatsApp Cloud API rejected the request.'
      });
    }

    const messageId = metaData?.messages?.[0]?.id || `wa-${Date.now()}`;
    return res.status(200).json({
      ok: true,
      messageId,
      to: formattedRecipient,
      eventType
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err?.message || 'Unexpected error in /api/send-whatsapp relay.'
    });
  }
}
