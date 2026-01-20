import { prisma } from "../db";

export type FrictionLogInput = {
  intent: string;
  blocker: string;
  energy: number;
  timeAvailableMin: number;
  contextTags: string | null;
  createdAt?: Date;
};

export async function createFrictionLogForUser(userId: string, data: FrictionLogInput) {
  return prisma.frictionLog.create({
    data: {
      userId,
      intent: data.intent,
      blocker: data.blocker,
      energy: data.energy,
      timeAvailableMin: data.timeAvailableMin,
      contextTags: data.contextTags,
      createdAt: data.createdAt
    }
  });
}
