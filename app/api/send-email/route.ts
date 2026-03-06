import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: NextRequest) {
  try {
    const { to, subject, body } = await request.json();

    if (!to || !subject || !body) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const recipients = Array.isArray(to) ? to : [to];
    const senderEmail = process.env.SENDER_EMAIL || 'shop@ayvalabs.com';

    const results = await Promise.allSettled(
      recipients.map((email: string) =>
        resend.emails.send({
          from: `PawMe Shop <${senderEmail}>`,
          to: email,
          subject,
          html: `
            <div style="font-family:system-ui,-apple-system,sans-serif;max-width:600px;margin:0 auto;background:#fff;">
              <div style="background:#E12878;padding:30px;text-align:center;border-radius:12px 12px 0 0;">
                <h1 style="margin:0;color:#fff;font-size:24px;">🐾 PawMe Shop</h1>
              </div>
              <div style="padding:30px;">
                <h2 style="color:#111;margin:0 0 16px;font-size:20px;">${subject}</h2>
                <div style="color:#374151;font-size:15px;line-height:1.7;">
                  ${body.replace(/\n/g, '<br/>')}
                </div>
              </div>
              <div style="background:#f9fafb;padding:20px;text-align:center;border-radius:0 0 12px 12px;">
                <p style="margin:0;color:#9ca3af;font-size:12px;">© ${new Date().getFullYear()} PawMe Shop by Ayva Labs</p>
              </div>
            </div>
          `,
        })
      )
    );

    const successful = results.filter((r) => r.status === 'fulfilled').length;
    const failed = results.filter((r) => r.status === 'rejected').length;

    return NextResponse.json({
      success: true,
      sent: successful,
      failed,
      total: recipients.length,
    });
  } catch (error: any) {
    console.error('Send email error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
