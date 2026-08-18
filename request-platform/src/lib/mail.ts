import nodemailer from "nodemailer";

let transporter: nodemailer.Transporter | null = null;

function getTransporter() {
  if (transporter) return transporter;

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  return transporter;
}

export async function sendOtpEmail(to: string, otp: string, purpose: "register" | "login") {
  const appName = process.env.NEXT_PUBLIC_APP_NAME || "RequestHub";
  const subject =
    purpose === "register"
      ? `Your ${appName} verification code`
      : `Your ${appName} login code`;

  const html = `
  <div style="font-family: -apple-system, Segoe UI, Roboto, sans-serif; background:#0b0b14; padding:32px; color:#f1f1f7;">
    <div style="max-width:480px; margin:0 auto; background:#14141f; border-radius:16px; padding:32px; border:1px solid #2b2b3d;">
      <h1 style="font-size:20px; margin:0 0 8px; background:linear-gradient(135deg,#7C5CFF,#38E8E1); -webkit-background-clip:text; background-clip:text; color:transparent;">${appName}</h1>
      <p style="color:#a4a4b8; font-size:14px; margin:0 0 24px;">
        ${purpose === "register" ? "Verify your email to finish creating your account." : "Use this code to finish signing in."}
      </p>
      <div style="font-size:36px; font-weight:700; letter-spacing:8px; text-align:center; padding:20px; background:#1c1c2b; border-radius:12px; border:1px solid #3a3a52;">
        ${otp}
      </div>
      <p style="color:#6f6f85; font-size:12px; margin-top:24px;">
        This code expires in 10 minutes. If you didn't request this, you can safely ignore this email.
      </p>
    </div>
  </div>`;

  await getTransporter().sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject,
    html,
  });
}
