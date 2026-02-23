import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertRoleSchema, insertUserSkillSchema, insertActivitySchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // --- Roles ---
  app.get("/api/roles", async (_req, res) => {
    const roles = await storage.getRoles();
    res.json(roles);
  });

  app.get("/api/roles/:id", async (req, res) => {
    const role = await storage.getRole(parseInt(req.params.id));
    if (!role) return res.status(404).json({ message: "Role not found" });
    res.json(role);
  });

  app.post("/api/roles", async (req, res) => {
    const parsed = insertRoleSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    const role = await storage.createRole(parsed.data);
    res.status(201).json(role);
  });

  // --- User Skills ---
  app.get("/api/user-skills", async (_req, res) => {
    const skills = await storage.getUserSkills();
    res.json(skills);
  });

  app.post("/api/user-skills", async (req, res) => {
    const parsed = insertUserSkillSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    const skill = await storage.upsertUserSkill(parsed.data);
    res.json(skill);
  });

  // --- Activities ---
  app.get("/api/activities", async (_req, res) => {
    const activities = await storage.getActivities();
    res.json(activities);
  });

  app.post("/api/activities", async (req, res) => {
    const parsed = insertActivitySchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    const activity = await storage.createActivity(parsed.data);
    res.status(201).json(activity);
  });

  app.patch("/api/activities/:id/toggle", async (req, res) => {
    const activity = await storage.toggleActivity(parseInt(req.params.id));
    if (!activity) return res.status(404).json({ message: "Activity not found" });
    res.json(activity);
  });

  return httpServer;
}
