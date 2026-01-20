-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "FrictionLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "intent" TEXT NOT NULL,
    "blocker" TEXT NOT NULL,
    "energy" INTEGER NOT NULL,
    "timeAvailableMin" INTEGER NOT NULL,
    "contextTags" TEXT,
    FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ClusterRun" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "windowStart" DATETIME NOT NULL,
    "windowEnd" DATETIME NOT NULL,
    "model" TEXT NOT NULL,
    "clustersJson" TEXT NOT NULL,
    "dominantClusterKey" TEXT NOT NULL,
    FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Intervention" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "clusterKey" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "instruction" TEXT NOT NULL,
    "whyJson" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "completedAt" DATETIME,
    "source" TEXT NOT NULL,
    FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DailyStats" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "momentumScore" INTEGER NOT NULL,
    "streakCount" INTEGER NOT NULL,
    "interventionsDone" INTEGER NOT NULL,
    "interventionsSkipped" INTEGER NOT NULL,
    "dominantClusterKey" TEXT,
    FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "FrictionLog_userId_createdAt_idx" ON "FrictionLog"("userId", "createdAt");
CREATE INDEX "FrictionLog_userId_intent_idx" ON "FrictionLog"("userId", "intent");

-- CreateIndex
CREATE INDEX "ClusterRun_userId_createdAt_idx" ON "ClusterRun"("userId", "createdAt");
CREATE INDEX "ClusterRun_userId_windowStart_windowEnd_idx" ON "ClusterRun"("userId", "windowStart", "windowEnd");

-- CreateIndex
CREATE INDEX "Intervention_userId_status_createdAt_idx" ON "Intervention"("userId", "status", "createdAt");
CREATE INDEX "Intervention_userId_clusterKey_idx" ON "Intervention"("userId", "clusterKey");

-- CreateIndex
CREATE UNIQUE INDEX "DailyStats_userId_date_key" ON "DailyStats"("userId", "date");
CREATE INDEX "DailyStats_userId_date_idx" ON "DailyStats"("userId", "date");
