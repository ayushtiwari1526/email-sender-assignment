// src/services/logService.ts
import { appendFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import { dirname } from "path";

export interface EmailLog {
  id: string;
  email: string;
  status: "Sent" | "Failed" | "Error";
  timestamp: string;
  messageId?: string;
  message?: string;
  firstName?: string;
  company?: string;
  subject?: string;
}

class LogService {
  private logs: EmailLog[] = [];
  private readonly logFile = "./logs/email-logs.json";

  constructor() {
    this.ensureLogDirectory();
  }

  private async ensureLogDirectory() {
    const dir = dirname(this.logFile);
    if (!existsSync(dir)) {
      await mkdir(dir, { recursive: true });
    }
  }

  addLog(log: EmailLog) {
    this.logs.unshift(log);
    // Keep only last 1000 logs in memory
    if (this.logs.length > 1000) {
      this.logs = this.logs.slice(0, 1000);
    }
    this.persistLog(log);
  }

  private async persistLog(log: EmailLog) {
    try {
      const logEntry = JSON.stringify(log) + "\n";
      await appendFile(this.logFile, logEntry);
    } catch (error) {
      console.error("Failed to write to log file:", error);
    }
  }

  getLogs(): EmailLog[] {
    return this.logs;
  }

  getStats() {
    return {
      total: this.logs.length,
      sent: this.logs.filter((l) => l.status === "Sent").length,
      failed: this.logs.filter((l) => l.status === "Failed").length,
    };
  }

  getLogsAsCSV(): string {
    const header = "Timestamp,Email,Status,Subject,FirstName,Company,MessageId,Error\n";
    const rows = this.logs.map((log) => {
      return `${log.timestamp},${log.email},${log.status},"${log.subject || ""}",${
        log.firstName || ""
      },"${log.company || ""}",${log.messageId || ""},"${log.message || ""}"`;
    });
    return header + rows.join("\n");
  }

  getLogsAsJSON(): string {
    return JSON.stringify(this.logs, null, 2);
  }

  clearLogs() {
    this.logs = [];
  }
}

export const logService = new LogService();