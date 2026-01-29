import { Hono } from "hono";
import { emailService } from "../services/emailService";
import { FileService } from "../services/fileService";
import { userDatabase } from "../services/userDatabase";
import type { EmailJob, EmailConfig } from "../types";

const app = new Hono();

app.post("/", async (c) => {
  try {
    const formData = await c.req.formData();
    const configId = formData.get("configId") as string;
    const subject = formData.get("subject") as string;
    const htmlContent = formData.get("htmlContent") as string;
    const excelFile = formData.get("excelFile") as File;
    const useBatch = formData.get("useBatch") === "on";

    if (!configId || !excelFile) return c.json({ success: false, message: "Missing Data" }, 400);

    const allConfigs = userDatabase.getSMTPConfigById(configId);
    if (!allConfigs) return c.json({ success: false, message: "Config Not Found" }, 404);

    // ✅ WAAPS DATABASE SE CONFIG LE RHE HAIN
    const emailConfig: EmailConfig = {
      // @ts-ignore
      host: allConfigs.host,
      // @ts-ignore
      port: allConfigs.port,
      // @ts-ignore
      secure: !!allConfigs.secure,
      // @ts-ignore
      auth: { user: allConfigs.user, pass: allConfigs.pass }
    };

    const arrayBuffer = await excelFile.arrayBuffer();
    const fileBuffer = new Uint8Array(arrayBuffer);
    const contacts = await FileService.parseExcelFile(fileBuffer);

    if (contacts.length === 0) return c.json({ success: false, message: "Empty File" }, 400);

    const emailJob: EmailJob = {
      contacts,
      subject,
      htmlContent,
      // @ts-ignore
      fromEmail: allConfigs.from_email,
      // @ts-ignore
      fromName: allConfigs.from_name || "Sender",
      config: emailConfig,
      delay: useBatch ? 2 : 1
    };

    emailService.createTransport(emailConfig);
    
    // Email Bhejo
    emailService.sendBulkEmails(emailJob, (allConfigs as any).user_id).catch(console.error);

    return c.json({ success: true, message: `🚀 Campaign Started for ${contacts.length} contacts!` });

  } catch (error: any) {
    return c.json({ success: false, message: error.message }, 500);
  }
});

export default app;