CREATE TABLE "NotificationSetting" (
    "userId" TEXT NOT NULL,
    "seenAt" TIMESTAMP(3),
    "mailedAt" TIMESTAMP(3),
    "hidden" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "emailed" TEXT[] DEFAULT ARRAY[]::TEXT[],

    CONSTRAINT "NotificationSetting_pkey" PRIMARY KEY ("userId")
);

ALTER TABLE "NotificationSetting" ADD CONSTRAINT "NotificationSetting_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
