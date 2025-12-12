import { 
  officers, eventLogs, sosAlerts,
  type Officer, type InsertOfficer,
  type EventLog, type InsertEventLog,
  type SosAlert, type InsertSosAlert
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Officers
  getOfficer(id: string): Promise<Officer | undefined>;
  getOfficerByBadge(badge: string): Promise<Officer | undefined>;
  getAllOfficers(): Promise<Officer[]>;
  createOfficer(officer: InsertOfficer): Promise<Officer>;
  updateOfficerStatus(id: string, status: string): Promise<Officer | undefined>;
  
  // Event Logs
  createEventLog(log: InsertEventLog): Promise<EventLog>;
  getEventLogsByOfficer(officerId: string, limit?: number): Promise<EventLog[]>;
  getAllEventLogs(limit?: number): Promise<EventLog[]>;
  
  // SOS Alerts
  createSosAlert(alert: InsertSosAlert): Promise<SosAlert>;
  getSosAlertsByOfficer(officerId: string): Promise<SosAlert[]>;
  getActiveSosAlerts(): Promise<SosAlert[]>;
  resolveSosAlert(id: string, notes?: string): Promise<SosAlert | undefined>;
}

export class DatabaseStorage implements IStorage {
  // Officers
  async getOfficer(id: string): Promise<Officer | undefined> {
    const [officer] = await db.select().from(officers).where(eq(officers.id, id));
    return officer || undefined;
  }

  async getOfficerByBadge(badge: string): Promise<Officer | undefined> {
    const [officer] = await db.select().from(officers).where(eq(officers.badge, badge));
    return officer || undefined;
  }

  async getAllOfficers(): Promise<Officer[]> {
    return await db.select().from(officers);
  }

  async createOfficer(insertOfficer: InsertOfficer): Promise<Officer> {
    const [officer] = await db.insert(officers).values(insertOfficer).returning();
    return officer;
  }

  async updateOfficerStatus(id: string, status: string): Promise<Officer | undefined> {
    const [officer] = await db
      .update(officers)
      .set({ status, lastSeen: new Date() })
      .where(eq(officers.id, id))
      .returning();
    return officer || undefined;
  }

  // Event Logs
  async createEventLog(insertLog: InsertEventLog): Promise<EventLog> {
    const [log] = await db.insert(eventLogs).values(insertLog).returning();
    return log;
  }

  async getEventLogsByOfficer(officerId: string, limit: number = 50): Promise<EventLog[]> {
    return await db
      .select()
      .from(eventLogs)
      .where(eq(eventLogs.officerId, officerId))
      .orderBy(desc(eventLogs.timestamp))
      .limit(limit);
  }

  async getAllEventLogs(limit: number = 100): Promise<EventLog[]> {
    return await db
      .select()
      .from(eventLogs)
      .orderBy(desc(eventLogs.timestamp))
      .limit(limit);
  }

  // SOS Alerts
  async createSosAlert(insertAlert: InsertSosAlert): Promise<SosAlert> {
    const [alert] = await db.insert(sosAlerts).values(insertAlert).returning();
    return alert;
  }

  async getSosAlertsByOfficer(officerId: string): Promise<SosAlert[]> {
    return await db
      .select()
      .from(sosAlerts)
      .where(eq(sosAlerts.officerId, officerId))
      .orderBy(desc(sosAlerts.timestamp));
  }

  async getActiveSosAlerts(): Promise<SosAlert[]> {
    return await db
      .select()
      .from(sosAlerts)
      .where(eq(sosAlerts.resolved, null as any))
      .orderBy(desc(sosAlerts.timestamp));
  }

  async resolveSosAlert(id: string, notes?: string): Promise<SosAlert | undefined> {
    const [alert] = await db
      .update(sosAlerts)
      .set({ resolved: new Date(), notes })
      .where(eq(sosAlerts.id, id))
      .returning();
    return alert || undefined;
  }
}

export const storage = new DatabaseStorage();
