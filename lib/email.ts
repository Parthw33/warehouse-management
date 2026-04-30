// Ensure this module uses Node.js runtime
export const runtime = 'nodejs';

// Dynamic import to avoid bundling in edge runtime
let nodemailer: any;
let transporter: any;

async function getTransporter() {
  if (!transporter) {
    // Dynamically import nodemailer only when needed
    nodemailer = (await import('nodemailer')).default;
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER || process.env.SMTP_USER,
        pass: process.env.EMAIL_PASS || process.env.SMTP_PASSWORD,
      },
    });
  }
  return transporter;
}

export async function sendVerificationEmail({ to, token }: { to: string; token: string }) {
  const verifyUrl = `${process.env.NEXT_PUBLIC_APP_URL}/api/verify-email?token=${token}`;

  const mailOptions = {
    from: `"WarehousePro" <${process.env.SMTP_USER}>`,
    to,
    subject: 'Verify Your Email Address',
    html: `
      <h2>Welcome to WarehousePro 👋</h2>
      <p>Click the button below to verify your email address:</p>
      <a href="${verifyUrl}" style="background:#2563eb;padding:10px 20px;border-radius:4px;color:white;text-decoration:none;">Verify Email</a>
      <p>If you didn't create an account, you can ignore this email.</p>
    `,
  };

  const emailTransporter = await getTransporter();
  await emailTransporter.sendMail(mailOptions);
}

export async function sendVerificationOTP({ to, otp }: { to: string; otp: string }) {
  const mailOptions = {
    from: `"WarehousePro" <${process.env.EMAIL_USER || process.env.SMTP_USER}>`,
    to,
    subject: 'Welcome to WarehousePro - Verify Your Email',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #2563eb;">Welcome to WarehousePro! 👋</h2>
        <p style="font-size: 16px; color: #333;">Thank you for signing up. Your verification code is:</p>
        <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0;">
          <h1 style="color: #2563eb; font-size: 36px; letter-spacing: 8px; margin: 0;">${otp}</h1>
        </div>
        <p style="font-size: 14px; color: #666;">Please enter this code to verify your email address and complete your registration.</p>
        <p style="font-size: 14px; color: #666;">This code will expire in 1 hour.</p>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;" />
        <p style="font-size: 12px; color: #999;">If you didn't request this code, you can safely ignore this email.</p>
        <p style="font-size: 12px; color: #999;">Best regards,<br/>The WarehousePro Team</p>
      </div>
    `,
    text: `Welcome to WarehousePro!\n\nYour verification code is: ${otp}\n\nPlease enter this code to verify your email address and complete your registration.\n\nThis code will expire in 1 hour.\n\nIf you didn't request this code, you can safely ignore this email.\n\nBest regards,\nThe WarehousePro Team`,
  };

  try {
    const emailTransporter = await getTransporter();
    await emailTransporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, error: 'Failed to send verification email' };
  }
}

export async function sendEmail({
  to,
  subject,
  text,
  html,
}: {
  to: string;
  subject: string;
  text: string;
  html?: string;
}) {
  const mailOptions = {
    from: `"WarehousePro" <${process.env.EMAIL_USER || process.env.SMTP_USER}>`,
    to,
    subject,
    text,
    html: html || text,
  };

  try {
    const emailTransporter = await getTransporter();
    await emailTransporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, error: 'Failed to send email' };
  }
}
