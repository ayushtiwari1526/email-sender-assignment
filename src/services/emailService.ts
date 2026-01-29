import nodemailer from "nodemailer";
import type { EmailConfig, EmailJob } from "../types";
import { userDatabase } from "./userDatabase"; // 👈 Ye Import Bahut Zaroori hai

class EmailService {
  private transporter: nodemailer.Transporter | null = null;

  createTransport(config: EmailConfig) {
    this.transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: { user: config.auth.user, pass: config.auth.pass },
      tls: { rejectUnauthorized: false }
    });
  }

  // 👇 userId parameter receive karna zaroori hai
  async sendBulkEmails(job: EmailJob, userId: string) {
    if (!this.transporter) throw new Error("Transporter not configured");

    console.log(`🚀 Sending ${job.contacts.length} emails...`);

    for (const contact of job.contacts) {
      let status = "Failed";
      let errorMsg = "";

      try {
        // Content Replace Logic
        let personalizedContent = job.htmlContent;
        let personalizedSubject = job.subject;

        Object.keys(contact).forEach(key => {
            const regex = new RegExp(`{{${key}}}`, "g");
            personalizedContent = personalizedContent.replace(regex, contact[key] || "");
            personalizedSubject = personalizedSubject.replace(regex, contact[key] || "");
        });

        // Email Send
        await this.transporter.sendMail({
          from: `"${job.fromName}" <${job.fromEmail}>`,
          to: contact.Email,
          subject: personalizedSubject,
          html: personalizedContent,
        });

        console.log(`✅ Sent to ${contact.Email}`);
        status = "Sent";

      } catch (error: any) {
        console.error(`❌ Failed: ${contact.Email}`);
        status = "Failed";
        errorMsg = error.message;
      }

      // 👇👇 YEH WO MAGIC CODE HAI JO DATABASE MEIN LIKHTA HAI 👇👇
      if (userId) {
        console.log("📝 Saving to Database for User:", userId); // Debugging ke liye
        try {
          userDatabase.logEmail(userId, contact.Email, job.subject, status, errorMsg);
        } catch (e) {
          console.error("❌ Database Save Error:", e);
        }
      } else {
        console.error("⚠️ User ID missing, cannot save log!");
      }
    }
  }
}

export const emailService = new EmailService();