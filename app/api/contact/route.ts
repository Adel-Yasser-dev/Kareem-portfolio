import { NextResponse } from "next/server";

interface ContactPayload {
  name?: string;
  company?: string;
  email?: string;
  message?: string;
  targetEmail?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildEmailHtml({
  name,
  company,
  email,
  message,
}: {
  name: string;
  company: string;
  email: string;
  message: string;
}) {
  const safeName = escapeHtml(name);
  const safeCompany = escapeHtml(company || "Not specified");
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br />");
  const replySubject = encodeURIComponent(`Re: Portfolio Inquiry from ${name}`);

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>New Portfolio Inquiry</title>
  </head>
  <body style="margin:0;padding:0;background-color:#F3F5FB;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#15172B;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F3F5FB;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#FFFFFF;border:1px solid #E2E6F0;border-radius:20px;overflow:hidden;">
            <tr>
              <td style="background-color:#15172B;padding:28px 32px;">
                <p style="margin:0 0 8px 0;font-size:11px;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:#7C8FFF;">
                  Portfolio Contact
                </p>
                <h1 style="margin:0;font-size:22px;line-height:1.3;font-weight:700;color:#FFFFFF;">
                  New Inquiry from ${safeName}
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 32px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F8FAFC;border:1px solid #E2E6F0;border-radius:14px;margin-bottom:24px;">
                  <tr>
                    <td style="padding:16px 20px;border-bottom:1px solid #E2E6F0;">
                      <p style="margin:0;font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:#6B7089;font-weight:600;">Sender</p>
                      <p style="margin:4px 0 0 0;font-size:15px;font-weight:600;color:#15172B;">${safeName}</p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:16px 20px;border-bottom:1px solid #E2E6F0;">
                      <p style="margin:0;font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:#6B7089;font-weight:600;">Email</p>
                      <p style="margin:4px 0 0 0;font-size:15px;color:#3D5AFE;">
                        <a href="mailto:${safeEmail}" style="color:#3D5AFE;text-decoration:none;font-weight:500;">${safeEmail}</a>
                      </p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:16px 20px;">
                      <p style="margin:0;font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:#6B7089;font-weight:600;">Company / Organization</p>
                      <p style="margin:4px 0 0 0;font-size:15px;color:#15172B;">${safeCompany}</p>
                    </td>
                  </tr>
                </table>

                <p style="margin:0 0 8px 0;font-size:11px;text-transform:uppercase;letter-spacing:1.2px;color:#6B7089;font-weight:600;">
                  Message
                </p>
                <div style="background-color:#FFFFFF;border:1px solid #E2E6F0;border-radius:14px;padding:18px 20px;font-size:15px;line-height:1.65;color:#15172B;margin-bottom:28px;">
                  ${safeMessage}
                </div>

                <table role="presentation" cellspacing="0" cellpadding="0">
                  <tr>
                    <td style="border-radius:9999px;background-color:#3D5AFE;">
                      <a href="mailto:${safeEmail}?subject=${replySubject}" style="display:inline-block;padding:12px 24px;font-size:14px;font-weight:600;color:#FFFFFF;text-decoration:none;">
                        Reply to ${safeName} &rarr;
                      </a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 32px;background-color:#F8FAFC;border-top:1px solid #E2E6F0;font-size:12px;color:#6B7089;">
                Sent from your portfolio contact form. Simply hit Reply to respond directly to ${safeName}.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ContactPayload;
    const name = body.name?.trim() || "";
    const company = body.company?.trim() || "";
    const email = body.email?.trim() || "";
    const message = body.message?.trim() || "";
    const toEmail =
      process.env.CONTACT_TO_EMAIL?.trim() ||
      body.targetEmail?.trim() ||
      "kareemyasser.ui@gmail.com";

    if (!name || !email || !message) {
      return NextResponse.json(
        { ok: false, error: "Please fill in your name, email, and message." },
        { status: 400 },
      );
    }

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid email address." },
        { status: 400 },
      );
    }

    const subject = `Portfolio Inquiry from ${name}${company ? ` (${company})` : ""}`;

    // 1. Resend (recommended for production — set RESEND_API_KEY in .env.local)
    const resendKey = process.env.RESEND_API_KEY?.trim();
    if (resendKey) {
      const fromAddress =
        process.env.RESEND_FROM_EMAIL?.trim() ||
        "Portfolio Contact <onboarding@resend.dev>";

      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [toEmail],
          reply_to: email,
          subject,
          html: buildEmailHtml({ name, company, email, message }),
          text: `New Portfolio Inquiry\n\nName: ${name}\nCompany: ${company || "Not specified"}\nEmail: ${email}\n\nMessage:\n${message}`,
        }),
      });

      if (!resendRes.ok) {
        const errData = await resendRes.json().catch(() => ({}));
        console.error("Resend API error:", errData);
        return NextResponse.json(
          { ok: false, error: "Failed to send email via Resend." },
          { status: 502 },
        );
      }

      return NextResponse.json({ ok: true, provider: "resend" });
    }

    // 2. Web3Forms (set WEB3FORMS_ACCESS_KEY in .env.local)
    const web3FormsKey = process.env.WEB3FORMS_ACCESS_KEY?.trim();
    if (web3FormsKey) {
      const w3Res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: web3FormsKey,
          subject,
          from_name: name,
          email,
          company: company || "N/A",
          message,
        }),
      });

      const w3Data = (await w3Res.json().catch(() => ({}))) as {
        success?: boolean;
        message?: string;
      };

      if (!w3Res.ok || !w3Data.success) {
        console.error("Web3Forms error:", w3Data);
        return NextResponse.json(
          { ok: false, error: w3Data.message || "Failed to send message." },
          { status: 502 },
        );
      }

      return NextResponse.json({ ok: true, provider: "web3forms" });
    }

    // 3. No server-side key configured -> tell client to use FormSubmit AJAX directly
    return NextResponse.json({ ok: false, fallback: true, toEmail });
  } catch (error) {
    console.error("Contact API error:", error);
    return NextResponse.json(
      { ok: false, error: "Unexpected error while sending message." },
      { status: 500 },
    );
  }
}
