import nodemailer from "nodemailer";

export async function sendMail(to: string, subject: string, text: string) {
  const user = process.env.MAIL_USER;
  const pass = process.env.MAIL_APP_PASSWORD;
  if (!user || !pass || !to) return false;
  try {
    const t = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user, pass },
      connectionTimeout: 10000,
      socketTimeout: 15000,
    });
    await t.sendMail({ from: `"Care for You" <${user}>`, to, subject, text });
    return true;
  } catch (e) {
    console.error("mail failed", e instanceof Error ? e.message : e);
    return false;
  }
}
