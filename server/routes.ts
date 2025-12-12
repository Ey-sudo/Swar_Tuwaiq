import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertOfficerSchema, insertEventLogSchema, insertSosAlertSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // ============ Officers Routes ============
  
  // Get all officers
  app.get("/api/officers", async (req, res) => {
    try {
      const officers = await storage.getAllOfficers();
      res.json(officers);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch officers" });
    }
  });

  // Get officer by ID
  app.get("/api/officers/:id", async (req, res) => {
    try {
      const officer = await storage.getOfficer(req.params.id);
      if (!officer) {
        return res.status(404).json({ error: "Officer not found" });
      }
      res.json(officer);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch officer" });
    }
  });

  // Get officer by badge
  app.get("/api/officers/badge/:badge", async (req, res) => {
    try {
      const officer = await storage.getOfficerByBadge(req.params.badge);
      if (!officer) {
        return res.status(404).json({ error: "Officer not found" });
      }
      res.json(officer);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch officer" });
    }
  });

  // Create new officer
  app.post("/api/officers", async (req, res) => {
    try {
      const validatedData = insertOfficerSchema.parse(req.body);
      const officer = await storage.createOfficer(validatedData);
      res.status(201).json(officer);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create officer" });
    }
  });

  // Update officer status
  app.patch("/api/officers/:id/status", async (req, res) => {
    try {
      const { status } = req.body;
      if (!status) {
        return res.status(400).json({ error: "Status is required" });
      }
      const officer = await storage.updateOfficerStatus(req.params.id, status);
      if (!officer) {
        return res.status(404).json({ error: "Officer not found" });
      }
      res.json(officer);
    } catch (error) {
      res.status(500).json({ error: "Failed to update officer status" });
    }
  });

  // ============ Event Logs Routes ============
  
  // Get all event logs
  app.get("/api/logs", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const logs = await storage.getAllEventLogs(limit);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch logs" });
    }
  });

  // Get event logs for specific officer
  app.get("/api/logs/officer/:officerId", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const logs = await storage.getEventLogsByOfficer(req.params.officerId, limit);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch officer logs" });
    }
  });

  // Create new event log
  app.post("/api/logs", async (req, res) => {
    try {
      const validatedData = insertEventLogSchema.parse(req.body);
      const log = await storage.createEventLog(validatedData);
      res.status(201).json(log);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create log" });
    }
  });

  // ============ SOS Alerts Routes ============
  
  // Get all active SOS alerts
  app.get("/api/sos/active", async (req, res) => {
    try {
      const alerts = await storage.getActiveSosAlerts();
      res.json(alerts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch active SOS alerts" });
    }
  });

  // Get SOS alerts for specific officer
  app.get("/api/sos/officer/:officerId", async (req, res) => {
    try {
      const alerts = await storage.getSosAlertsByOfficer(req.params.officerId);
      res.json(alerts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch officer SOS alerts" });
    }
  });

  // Create new SOS alert
  app.post("/api/sos", async (req, res) => {
    try {
      const validatedData = insertSosAlertSchema.parse(req.body);
      const alert = await storage.createSosAlert(validatedData);
      res.status(201).json(alert);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create SOS alert" });
    }
  });

  // Resolve SOS alert
  app.patch("/api/sos/:id/resolve", async (req, res) => {
    try {
      const { notes } = req.body;
      const alert = await storage.resolveSosAlert(req.params.id, notes);
      if (!alert) {
        return res.status(404).json({ error: "SOS alert not found" });
      }
      res.json(alert);
    } catch (error) {
      res.status(500).json({ error: "Failed to resolve SOS alert" });
    }
  });

  return httpServer;
}
