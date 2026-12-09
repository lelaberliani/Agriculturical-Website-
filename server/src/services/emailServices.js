
const BREVO_API_URL = 'https://api.brevo.com/v3/smtp/email';

/**
 * Normalize recipients into Brevo's expected format.
 * Accepts a single email string, an object, or an array.
 */
function normalizeRecipients(to) {
  const recipients = Array.isArray(to) ? to : [to];

  if (recipients.length === 0) {
    throw new Error('At least one email recipient is required.');
  }

  return recipients.map((recipient) => {
    const email =
      typeof recipient === 'string'
        ? recipient.trim()
        : recipient?.email?.trim();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error(`Invalid recipient email: ${email || 'empty'}`);
    }

    return {
      email,
      ...(typeof recipient === 'object' && recipient.name
        ? { name: recipient.name }
        : {})
    };
  });
}

/**
 * Send a transactional email using Brevo API.
 *
 * @param {Object} options
 * @param {string|Object|Array} options.to - Recipient email(s).
 * @param {string} options.subject - Email subject.
 * @param {string} [options.htmlContent] - HTML email body.
 * @param {string} [options.textContent] - Plain text email body.
 */
export async function sendEmail({
  to,
  subject,
  htmlContent,
  textContent
}) {
  // 1. Validate required environment variables
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.MAIL_FROM_EMAIL;
  const senderName = process.env.MAIL_FROM_NAME || 'Nanam';

  if (!apiKey) {
    throw new Error('BREVO_API_KEY is not configured.');
  }

  if (!senderEmail) {
    throw new Error('MAIL_FROM_EMAIL is not configured.');
  }

  // 2. Validate email content
  if (!subject?.trim()) {
    throw new Error('Email subject is required.');
  }

  if (!htmlContent && !textContent) {
    throw new Error('Email content is required.');
  }

  const recipients = normalizeRecipients(to);

  // 3. Prepare Brevo API payload
  const payload = {
    sender: {
      name: senderName,
      email: senderEmail
    },
    to: recipients,
    subject: subject.trim(),
    ...(htmlContent ? { htmlContent } : {}),
    ...(textContent ? { textContent } : {})
  };

  try {
    // 4. Send request to Brevo
    const response = await fetch(BREVO_API_URL, {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'api-key': apiKey,
        'content-type': 'application/json'
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(20000)
    });

    // 5. Read API response
    const responseText = await response.text();

    let result;
    try {
      result = responseText ? JSON.parse(responseText) : {};
    } catch {
      result = { message: responseText };
    }

    // 6. Handle unsuccessful responses
    if (!response.ok) {
      throw new Error(
        `Brevo API error (${response.status}): ${
          result.message || response.statusText
        }`
      );
    }

    // 7. Return successful result
    return {
      success: true,
      messageId: result.messageId || null
    };

  } catch (error) {
    if (error.name === 'TimeoutError' || error.name === 'AbortError') {
      throw new Error('Brevo request timed out. Please try again.');
    }

    throw error;
  }
}
