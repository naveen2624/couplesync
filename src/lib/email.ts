import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_SERVER_HOST,
  port: Number(process.env.EMAIL_SERVER_PORT || 465),
  secure: true,
  auth: {
    user: process.env.EMAIL_SERVER_USER,
    pass: process.env.EMAIL_SERVER_PASSWORD,
  },
});

export async function sendOtpEmail(to: string, code: string) {
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject: `${code} is your CoupleSync code`,
    html: `
      <div style="font-family:sans-serif;max-width:420px;margin:0 auto;padding:32px;background:#0A0814;color:#fff;border-radius:16px">
        <h1 style="font-size:20px;background:linear-gradient(135deg,#FF4F9A,#8B5CF6,#4F8DFF);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">CoupleSync</h1>
        <p style="font-size:15px;color:#cfcad9">Your sign-in code is:</p>
        <p style="font-size:32px;font-weight:700;letter-spacing:6px;margin:12px 0">${code}</p>
        <p style="font-size:13px;color:#9892AB">This code expires in 10 minutes. If you didn't request this, ignore this email.</p>
      </div>
    `,
  });
}
