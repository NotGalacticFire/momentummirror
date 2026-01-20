import { prisma } from "../db";
import { addDays, startOfDayUTC, toDateKey } from "../dates";
import { createFrictionLogForUser, type FrictionLogInput } from "./friction";
import { generateInterventionForUser } from "./interventions";
import { runClusteringForUser } from "./clustering";
import { recomputeDailyStats } from "./stats";
import { sanitizeString } from "../validation";
import { createHash } from "crypto";

const PATTERNS = [
  {
    intent: "Start weekly planning",
    blocker: "Not sure which goals matter most",
    tags: "planning,unclear",
    energy: [2, 3, 3],
    time: [10, 15, 20]
  },
  {
    intent: "Draft status update",
    blocker: "Keep editing the first paragraph",
    tags: "perfection,writing",
    energy: [2, 2, 3],
    time: [10, 15, 20]
  },
  {
    intent: "Review pull requests",
    blocker: "Too many tabs and contexts open",
    tags: "context_switch,focus",
    energy: [3, 4],
    time: [10, 15, 25]
  },
  {
    intent: "Start product brief",
    blocker: "Scope feels too big to begin",
    tags: "scope,too_big",
    energy: [2, 3],
    time: [15, 20, 30]
  },
  {
    intent: "Clean up backlog",
    blocker: "Low energy after meetings",
    tags: "low_energy",
    energy: [1, 2],
    time: [5, 10, 15]
  },
  {
    intent: "Prepare demo script",
    blocker: "No clear payoff for the work",
    tags: "motivation,unclear_reward",
    energy: [2, 3, 4],
    time: [10, 15, 20]
  }
];

const TIME_SLOTS = [9, 11, 14, 16, 19];

export async function loadDemoDataForUser(userId: string) {
  const now = new Date();
  const start = addDays(startOfDayUTC(now), -6);

  const existingLogs = await prisma.frictionLog.findMany({
    where: {
      userId,
      createdAt: {
        gte: start
      }
    },
    select: { intent: true, blocker: true, createdAt: true }
  });

  const existingKeys = new Set(
    existingLogs.map(
      (log) => `${toDateKey(log.createdAt)}|${sanitizeString(log.intent)}|${sanitizeString(log.blocker)}`
    )
  );

  const seedLogs = generateSeedLogs(userId, now);
  const toInsert = seedLogs.filter((log) => {
    const key = `${toDateKey(log.createdAt ?? now)}|${sanitizeString(log.intent)}|${sanitizeString(
      log.blocker
    )}`;
    return !existingKeys.has(key);
  });

  if (toInsert.length > 0) {
    await prisma.$transaction(
      toInsert.map((log) => createFrictionLogForUser(userId, log))
    );
  }

  const totalLogs = await prisma.frictionLog.count({ where: { userId } });
  const existingCluster = await prisma.clusterRun.findFirst({ where: { userId } });
  const shouldCluster = totalLogs > 0 && (toInsert.length > 0 || !existingCluster);

  if (shouldCluster) {
    await runClusteringForUser(userId, { windowDays: 7, maxLogs: 60 });
  }

  const pending = await prisma.intervention.findFirst({
    where: { userId, status: "PENDING" }
  });

  if (!pending) {
    await generateInterventionForUser(userId, { energy: 3, timeAvailableMin: 10 });
  }

  await recomputeDailyStats(userId);

  return { inserted: toInsert.length };
}

function generateSeedLogs(userId: string, now: Date): FrictionLogInput[] {
  const seed = hashToInt(`${userId}:demo`);
  const dayCounts = Array(7).fill(4);
  dayCounts[seed % 7] += 1;
  dayCounts[(seed + 3) % 7] += 1;

  const logs: FrictionLogInput[] = [];
  let counter = 0;

  for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
    const day = addDays(startOfDayUTC(now), -dayIndex);
    const count = dayCounts[dayIndex];

    for (let i = 0; i < count; i += 1) {
      const pattern = PATTERNS[(seed + counter) % PATTERNS.length];
      const hour = TIME_SLOTS[(seed + counter) % TIME_SLOTS.length];
      const minute = ((seed + counter * 7) % 4) * 10;
      const createdAt = new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), hour, minute));

      logs.push({
        intent: pattern.intent,
        blocker: pattern.blocker,
        energy: pattern.energy[(seed + counter) % pattern.energy.length],
        timeAvailableMin: pattern.time[(seed + counter) % pattern.time.length],
        contextTags: pattern.tags,
        createdAt
      });

      counter += 1;
    }
  }

  return logs;
}

function hashToInt(value: string): number {
  const hash = createHash("sha256").update(value).digest("hex");
  return Number.parseInt(hash.slice(0, 8), 16);
}
