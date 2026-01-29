// src/routes/dashboard.ts
import { Hono } from "hono";
import { requireAuth } from "../middleware/auth";

// Simple in-memory cache for dashboard state
let dashboardState = {
  lastBatchCheck: 0,
  lastScheduledCheck: 0,
  hasBatchJobs: false,
  hasScheduledJobs: false,
  cacheValidFor: 5000, // Cache valid for 5 seconds
};

const app = new Hono();

// Optimized dashboard endpoint
app.get("/dashboard/poll-status", async (c) => {
  const user = requireAuth(c);

  try {
    const now = Date.now();
    let hasActiveBatch = false;
    let hasScheduledJobs = false;
    let hasRunningScheduledJobs = false;

    // Use cached values if recent enough
    if (now - dashboardState.lastBatchCheck < dashboardState.cacheValidFor) {
      hasActiveBatch = dashboardState.hasBatchJobs;
    } else {
      try {
        // ✅ FIX: Dynamic import instead of require
        const { batchService } = await import("../services/batchService");
        const batchStatus = batchService.getBatchStatus();
        hasActiveBatch = batchStatus.isRunning;
        dashboardState.hasBatchJobs = hasActiveBatch;
        dashboardState.lastBatchCheck = now;
      } catch (error) {
        hasActiveBatch = false;
      }
    }

    if (now - dashboardState.lastScheduledCheck < dashboardState.cacheValidFor) {
      hasScheduledJobs = dashboardState.hasScheduledJobs;
    } else {
      try {
        // ✅ FIX: Dynamic import instead of require
        const { schedulerService } = await import("../services/schedulerService");
        const scheduledJobs = schedulerService.getScheduledJobs();
        hasScheduledJobs = scheduledJobs && scheduledJobs.length > 0;
        hasRunningScheduledJobs = scheduledJobs && scheduledJobs.some((job: any) => job.status === "running");
        dashboardState.hasScheduledJobs = hasScheduledJobs;
        dashboardState.lastScheduledCheck = now;
      } catch (error) {
        hasScheduledJobs = false;
      }
    }

    let pollNeeded = false;
    let pollInterval = 30000;

    if (hasActiveBatch) {
      pollNeeded = true;
      pollInterval = 3000;
    } else if (hasRunningScheduledJobs) {
      pollNeeded = true;
      pollInterval = 10000;
    } else if (hasScheduledJobs) {
      pollNeeded = true;
      pollInterval = 30000;
    }

    return c.json({
      success: true,
      data: {
        pollNeeded,
        pollInterval,
        hasActiveBatch,
        hasScheduledJobs,
        hasRunningScheduledJobs,
        activeBatchCount: hasActiveBatch ? 1 : 0,
        scheduledJobCount: hasScheduledJobs ? 1 : 0,
        lastUpdated: new Date().toISOString(),
        cached: true,
      },
    });
  } catch (error) {
    return c.json({
      success: true,
      data: {
        pollNeeded: false,
        pollInterval: 30000,
        error: "Service unavailable",
      },
    });
  }
});

app.get("/dashboard/data", async (c) => {
  requireAuth(c);
  try {
    let batchStatus = null;
    let scheduledJobs: any[] = [];

    if (dashboardState.hasBatchJobs) {
      const { batchService } = await import("../services/batchService");
      batchStatus = batchService.getBatchStatus();
    }

    if (dashboardState.hasScheduledJobs) {
      const { schedulerService } = await import("../services/schedulerService");
      const allJobs = schedulerService.getScheduledJobs();
      scheduledJobs = allJobs
        .filter((job: any) => job.status === "scheduled" || job.status === "running")
        .slice(0, 5);
    }

    return c.json({
      success: true,
      data: {
        batch: batchStatus,
        scheduledJobs: scheduledJobs || [],
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    return c.json({ success: false, message: "Failed to fetch dashboard data" }, 500);
  }
});

export default app;