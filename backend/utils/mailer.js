import dotenv from 'dotenv';
dotenv.config();

import nodemailer from 'nodemailer';

// Create a transporter object using SMTP transport
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    }
});

//
export const buildEmailTemplate = ({
  title,
  greeting,
  message,
  otp,
  footerNote = "If you didn't request this email, you can safely ignore it.",
}) => `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#062e2f;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#e2e8f0;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#062e2f;padding:36px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background-color:#0d4443;border:1px solid #1b5e5a;border-radius:16px;overflow:hidden;box-shadow:0 16px 40px rgba(0,0,0,0.35);">
            <tr>
              <td style="padding:24px 28px;background:linear-gradient(135deg,#059669,#0d9488);text-align:center;">
                <span style="font-size:20px;font-weight:700;letter-spacing:0.5px;color:#ffffff;">Ping Me</span>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;">
                <h1 style="margin:0 0 12px;font-size:22px;font-weight:700;color:#ffffff;">${title}</h1>
                <p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#d1fae5;">${greeting}</p>
                <p style="margin:0 0 22px;font-size:15px;line-height:1.6;color:#cbd5e1;">${message}</p>
                ${
                  otp
                    ? `<div style="margin:24px 0;padding:18px;background-color:#062e2f;border:1px dashed #34d399;border-radius:12px;text-align:center;">
                        <span style="display:block;font-size:11px;text-transform:uppercase;letter-spacing:1.5px;color:#a7f3d0;margin-bottom:6px;">Your Verification Code</span>
                        <span style="font-size:30px;font-weight:800;letter-spacing:8px;color:#6ee7b7;user-select:all;">${otp}</span>
                      </div>`
                    : ""
                }
                <p style="margin:20px 0 0;font-size:12px;line-height:1.5;color:#94a3b8;">${footerNote}</p>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 28px;background-color:#083333;border-top:1px solid #1b5e5a;text-align:center;font-size:12px;color:#94a3b8;">
                &copy; ${new Date().getFullYear()} Ping Me. All rights reserved.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`;

export const createMailOptions = ({ to, subject, text, html }) => ({ // Create mail options
  from: process.env.SENDER_EMAIL,
  to,
  subject,
  text,
  html,
});

// Send email function (uses Brevo HTTPS API when BREVO_API_KEY is set, otherwise SMTP)
export const sendEmail = async (mailOptions) => {
  try {
    if (process.env.BREVO_API_KEY) {
      const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "accept": "application/json",
          "api-key": process.env.BREVO_API_KEY,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          sender: {
            email: mailOptions.from || process.env.SENDER_EMAIL,
          },
          to: [{ email: mailOptions.to }],
          subject: mailOptions.subject,
          textContent: mailOptions.text,
          htmlContent: mailOptions.html,
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text();
        console.error("❌ Brevo API error:", response.status, errorBody);
        return false;
      }

      console.log("✅ Email sent successfully via Brevo API");
      return true;
    }

    // Fallback to SMTP for local development
    await transporter.sendMail(mailOptions);
    console.log("✅ Email sent successfully via SMTP");
    return true;
  } catch (error) {
    console.error("❌ Error sending email:", error);
    return false;
  }
};
