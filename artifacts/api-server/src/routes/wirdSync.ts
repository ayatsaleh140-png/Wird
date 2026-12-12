import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { z } from "zod/v4";
import { db, wirdProfilesTable } from "@workspace/db";

const router: IRouter = Router();

const contactTypeSchema = z.enum(["email", "phone"]);

function normalizeContactKey(type: "email" | "phone", value: string): string {
  const trimmed = value.trim();
  if (type === "email") {
    return `email:${trimmed.toLowerCase()}`;
  }
  const digits = trimmed.replace(/[^\d+]/g, "");
  return `phone:${digits}`;
}

const syncBodySchema = z.object({
  contactType: contactTypeSchema,
  contactValue: z.string().trim().min(3).max(160),
  profileName: z.string().max(120).optional().default(""),
  profileIntention: z.string().max(400).optional().default(""),
  wirdData: z.object({
    sunnahs: z.array(z.record(z.string(), z.unknown())),
    dailyHistory: z.record(z.string(), z.unknown()),
    settings: z.record(z.string(), z.unknown()).optional(),
  }),
});

router.post("/wird/sync", async (req, res) => {
  const parsed = syncBodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid sync payload" });
    return;
  }

  const { contactType, contactValue, profileName, profileIntention, wirdData } =
    parsed.data;
  const contactKey = normalizeContactKey(contactType, contactValue);

  try {
    const now = new Date();
    await db
      .insert(wirdProfilesTable)
      .values({
        contactKey,
        contactType,
        contactValue,
        profileName,
        profileIntention,
        wirdData,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: wirdProfilesTable.contactKey,
        set: {
          contactValue,
          profileName,
          profileIntention,
          wirdData,
          updatedAt: now,
        },
      });

    res.json({
      ok: true,
      contactType,
      contactValue,
      syncedAt: now.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to sync Wird profile");
    res.status(500).json({ error: "Failed to save profile data" });
  }
});

router.get("/wird/restore", async (req, res) => {
  const contactTypeRaw = String(req.query["contactType"] ?? "");
  const contactValueRaw = String(req.query["contactValue"] ?? "").trim();

  const typeResult = contactTypeSchema.safeParse(contactTypeRaw);
  if (!typeResult.success || contactValueRaw.length < 3) {
    res.status(400).json({ error: "Valid contactType and contactValue are required" });
    return;
  }

  const contactKey = normalizeContactKey(typeResult.data, contactValueRaw);

  try {
    const rows = await db
      .select()
      .from(wirdProfilesTable)
      .where(eq(wirdProfilesTable.contactKey, contactKey))
      .limit(1);

    const row = rows[0];
    if (!row) {
      res.json({ found: false });
      return;
    }

    res.json({
      found: true,
      contactType: row.contactType,
      contactValue: row.contactValue,
      profileName: row.profileName,
      profileIntention: row.profileIntention,
      wirdData: row.wirdData,
      updatedAt: row.updatedAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to restore Wird profile");
    res.status(500).json({ error: "Failed to check saved profile" });
  }
});

export default router;
