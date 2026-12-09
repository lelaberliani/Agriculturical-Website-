
import { sendEmail } from '../src/services/emailService.js';

async function testEmail() {
  try {
    const result = await sendEmail({
      to: process.env.TEST_EMAIL,
      subject: '🌱 Welcome to Nanam!',
      htmlContent: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>Welcome to Nanam! 🌱</h2>
          <p>Hello, gardener!</p>
          <p>
            This is a test email from Nanam.
            Your email service is working successfully.
          </p>
          <p>Happy gardening!</p>
          <strong>— Nanam Team</strong>
        </div>
      `,
      textContent: 'Welcome to Nanam! Your email service is working.'
    });

    console.log('Email sent successfully!');
    console.log('Message ID:', result.messageId);

  } catch (error) {
    console.error('Email sending failed:', error.message);
    process.exitCode = 1;
  }
}

testEmail();
