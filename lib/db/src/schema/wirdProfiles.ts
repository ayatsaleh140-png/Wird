import { jsonb, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const wirdProfilesTable = pgTable("wird_profiles", {
  id: serial("id").primaryKey(),
  contactKey: text("contact_key").notNull().unique(),
  contactType: text("contact_type").notNull(),
  contactValue: text("contact_value").notNull(),
  profileName: text("profile_name").notNull().default(""),
  profileIntention: text("profile_intention").notNull().default(""),
  wirdData: jsonb("wird_data").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type WirdProfileRow = typeof wirdProfilesTable.$inferSelect;
export type NewWirdProfileRow = typeof wirdProfilesTable.$inferInsert;
