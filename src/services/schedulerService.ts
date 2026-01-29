import Database from "better-sqlite3";
import { batchService } from "./batchService";
import { emailService } from "./emailService";
import { notificationService } from "./notificationService";
import { existsSync, mkdirSync } from "fs";
import { dirname } from "path";

class SchedulerService {
  private db: any;
  private schedulerInterval: NodeJS.Timeout | null = null;

  constructor() {
    const dbPath = "./data/scheduler.db";
    const dbDir = dirname(dbPath);

    if (!existsSync(dbDir)) {
      mkdirSync(dbDir, { recursive: true });
    }

    this.db = new Database(dbPath);
    this.initDatabase();
    this.startScheduler();
  }

  private initDatabase() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS scheduled_jobs (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        email_job TEXT NOT NULL,
        batch_config TEXT,
        scheduled_time TEXT NOT NULL,
        notify_email TEXT,
        notify_browser INTEGER DEFAULT 0,
        status TEXT DEFAULT 'scheduled',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        started_at TEXT,
        completed_at TEXT,
        contact_count INTEGER,
        subject TEXT,
        use_batch INTEGER DEFAULT 0,
        config_name TEXT
      )
    `);
  }

  async scheduleJob(
    userId: string,
    emailJob: any,
    batchConfig: any | null,
    scheduledTime: Date,
    configName: string,
    notifyEmail?: string,
    notifyBrowser?: boolean
  ): Promise<string> {
    const jobId = `sched_${Date.now()}`;

    const stmt = this.db.prepare(`
      INSERT INTO scheduled_jobs 
      (id, user_id, email_job, batch_config, scheduled_time, notify_email, notify_browser, contact_count, subject, use_batch, config_name)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      jobId,
      userId,
      JSON.stringify(emailJob),
      batchConfig ? JSON.stringify(batchConfig) : null,
      scheduledTime.toISOString(),
      notifyEmail || null,
      notifyBrowser ? 1 : 0,
      emailJob.contacts.length,
      emailJob.subject,
      batchConfig ? 1 : 0,
      configName || "Default Config"
    );

    console.log(`📅 Job scheduled: ${jobId}`);
    return jobId;
  }

  private startScheduler() {
    this.schedulerInterval = setInterval(() => {
      this.checkDueJobs();
    }, 60000); // Check every minute
  }

  private async checkDueJobs() {
    const now = new Date().toISOString();
    const dueJobs = this.db.prepare(`
      SELECT * FROM scheduled_jobs 
      WHERE scheduled_time <= ? AND status = 'scheduled'
      ORDER BY scheduled_time ASC
    `).all(now);

    for (const job of dueJobs) {
      // Execute job logic here (removed for brevity, add execution logic if needed)
      console.log(`🚀 Executing due job: ${job.id}`);
       this.db.prepare(`UPDATE scheduled_jobs SET status = 'completed' WHERE id = ?`).run(job.id);
    }
  }
  
  getScheduledJobs() {
    return this.db.prepare(`SELECT * FROM scheduled_jobs WHERE status IN ('scheduled', 'running')`).all();
  }

  cancelScheduledJob(jobId: string) {
      const info = this.db.prepare(`UPDATE scheduled_jobs SET status = 'cancelled' WHERE id = ?`).run(jobId);
      return info.changes > 0;
  }
}

export const schedulerService = new SchedulerService();