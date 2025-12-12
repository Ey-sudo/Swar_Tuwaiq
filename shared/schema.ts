import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// جدول العناصر الأمنية (Security Officers)
export const officers = pgTable("officers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  badge: text("badge").notNull().unique(), // رقم الشارة
  bloodType: text("blood_type").notNull(), // فصيلة الدم
  age: integer("age").notNull(),
  yearsOfService: integer("years_of_service").notNull(),
  unit: text("unit").notNull(), // الوحدة
  status: text("status").notNull().default("normal"), // normal, warning, critical, offline
  lastSeen: timestamp("last_seen").defaultNow(),
});

// جدول سجل الأحداث (Event Logs)
export const eventLogs = pgTable("event_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  officerId: varchar("officer_id").references(() => officers.id).notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  message: text("message").notNull(),
  type: text("type").notNull(), // normal, warning, critical, offline
}, (table) => ({
  officerIdx: index("officer_idx").on(table.officerId),
  timestampIdx: index("timestamp_idx").on(table.timestamp),
}));

// جدول حالات الطوارئ SOS
export const sosAlerts = pgTable("sos_alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  officerId: varchar("officer_id").references(() => officers.id).notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  latitude: decimal("latitude", { precision: 10, scale: 7 }).notNull(),
  longitude: decimal("longitude", { precision: 10, scale: 7 }).notNull(),
  heartRate: integer("heart_rate"),
  bodyTemp: decimal("body_temp", { precision: 4, scale: 1 }),
  resolved: timestamp("resolved"), // null = لم يتم حلها بعد
  notes: text("notes"),
}, (table) => ({
  officerIdx: index("sos_officer_idx").on(table.officerId),
  timestampIdx: index("sos_timestamp_idx").on(table.timestamp),
}));

// Insert Schemas
export const insertOfficerSchema = createInsertSchema(officers).omit({
  id: true,
  lastSeen: true,
});

export const insertEventLogSchema = createInsertSchema(eventLogs).omit({
  id: true,
  timestamp: true,
});

export const insertSosAlertSchema = createInsertSchema(sosAlerts).omit({
  id: true,
  timestamp: true,
});

// Types
export type InsertOfficer = z.infer<typeof insertOfficerSchema>;
export type Officer = typeof officers.$inferSelect;

export type InsertEventLog = z.infer<typeof insertEventLogSchema>;
export type EventLog = typeof eventLogs.$inferSelect;

export type InsertSosAlert = z.infer<typeof insertSosAlertSchema>;
export type SosAlert = typeof sosAlerts.$inferSelect;
