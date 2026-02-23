import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertRoleSchema, insertActivitySchema } from "@shared/schema";
import { getMentorResponse } from "./mentor";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get("/api/users", async (_req, res) => {
    const users = await storage.getUsers();
    res.json(users);
  });

  app.get("/api/users/:id", async (req, res) => {
    const user = await storage.getUser(parseInt(req.params.id));
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  });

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

  app.get("/api/users/:userId/skills", async (req, res) => {
    const skills = await storage.getUserSkills(parseInt(req.params.userId));
    res.json(skills);
  });

  app.post("/api/users/:userId/skills", async (req, res) => {
    const userId = parseInt(req.params.userId);
    const { skillName, level } = req.body;
    if (!skillName || level === undefined) return res.status(400).json({ message: "skillName and level required" });
    const skill = await storage.upsertUserSkill(userId, skillName, level);
    res.json(skill);
  });

  app.delete("/api/users/:userId/skills/:skillName", async (req, res) => {
    const userId = parseInt(req.params.userId);
    const skillName = decodeURIComponent(req.params.skillName);
    const deleted = await storage.deleteUserSkill(userId, skillName);
    if (!deleted) return res.status(404).json({ message: "Skill not found" });
    res.json({ success: true });
  });

  app.get("/api/users/:userId/activities", async (req, res) => {
    const activities = await storage.getActivities(parseInt(req.params.userId));
    res.json(activities);
  });

  app.post("/api/users/:userId/activities", async (req, res) => {
    const userId = parseInt(req.params.userId);
    const { name, type, skill, done } = req.body;
    if (!name || !type || !skill) return res.status(400).json({ message: "name, type, and skill required" });
    const activity = await storage.createActivity({ userId, name, type, skill, done: done ?? false });
    res.status(201).json(activity);
  });

  app.patch("/api/activities/:id/toggle", async (req, res) => {
    const activity = await storage.toggleActivity(parseInt(req.params.id));
    if (!activity) return res.status(404).json({ message: "Activity not found" });
    res.json(activity);
  });

  app.get("/api/users/:userId/role-history", async (req, res) => {
    const history = await storage.getRoleHistory(parseInt(req.params.userId));
    res.json(history);
  });

  app.get("/api/courses", async (_req, res) => {
    const allCourses = await storage.getCourses();
    res.json(allCourses);
  });

  app.get("/api/courses/by-skill/:skill", async (req, res) => {
    const courses = await storage.getCoursesBySkill(req.params.skill);
    res.json(courses);
  });

  app.get("/api/users/:userId/is-manager", async (req, res) => {
    const isManager = await storage.isManager(parseInt(req.params.userId));
    res.json({ isManager });
  });

  app.get("/api/users/:userId/open-roles", async (req, res) => {
    const userId = parseInt(req.params.userId);
    const openRoles = await storage.getOpenRolesForManager(userId);
    res.json(openRoles);
  });

  app.get("/api/users/:userId/team", async (req, res) => {
    res.set("Cache-Control", "no-store, no-cache, must-revalidate");
    res.set("Pragma", "no-cache");
    res.set("Expires", "0");
    const userId = parseInt(req.params.userId);
    const teamMembers = await storage.getTeamMembers(userId);
    const teamData = await Promise.all(teamMembers.map(async (member) => {
      const skills = await storage.getUserSkills(member.id);
      const memberActivities = await storage.getActivities(member.id);
      let role = null;
      if (member.currentRoleId) {
        role = await storage.getRole(member.currentRoleId);
      }
      return { ...member, skills, activities: memberActivities, role };
    }));
    res.json(teamData);
  });

  app.post("/api/mentor/chat", async (req, res) => {
    try {
      const { userId, messages, targetRoleId } = req.body;
      if (!userId || typeof userId !== "number") {
        return res.status(400).json({ message: "Valid userId required" });
      }
      if (!messages || !Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ message: "Messages array required" });
      }
      const validRoles = ["user", "assistant"];
      const sanitized = messages
        .filter((m: any) => validRoles.includes(m.role) && typeof m.content === "string" && m.content.trim().length > 0)
        .slice(-20)
        .map((m: any) => ({ role: m.role, content: m.content.slice(0, 2000) }));
      if (sanitized.length === 0) {
        return res.status(400).json({ message: "At least one valid message required" });
      }

      const user = await storage.getUser(userId);
      if (!user) return res.status(404).json({ message: "User not found" });

      const userSkillsData = await storage.getUserSkills(userId);
      const userSkills: Record<string, number> = {};
      userSkillsData.forEach((s: any) => { userSkills[s.skillName] = s.level; });

      let currentRole = null;
      if (user.currentRoleId) {
        const r = await storage.getRole(user.currentRoleId);
        if (r) currentRole = { title: r.title, department: r.dept, level: r.level, skills: r.skills as Record<string, number> };
      }

      let targetRole = null;
      if (targetRoleId) {
        const r = await storage.getRole(targetRoleId);
        if (r) targetRole = { title: r.title, department: r.dept, level: r.level, skills: r.skills as Record<string, number> };
      }

      const gaps: { skill: string; current: number; required: number; gap: number; priority: string }[] = [];
      if (targetRole) {
        for (const [skill, req] of Object.entries(targetRole.skills)) {
          const current = userSkills[skill] || 0;
          const gap = Math.max(0, req - current);
          const pct = req > 0 ? (current / req) * 100 : 100;
          let priority = "Met";
          if (current < req) {
            if (pct < 50) priority = "High";
            else if (pct < 80) priority = "Medium";
            else priority = "Low";
          }
          gaps.push({ skill, current, required: req, gap, priority });
        }
        gaps.sort((a, b) => b.gap - a.gap);
      }

      const activities = await storage.getActivities(userId);

      const reply = await getMentorResponse(sanitized, {
        userName: user.name,
        currentRole,
        targetRole,
        userSkills,
        activities: activities.map((a: any) => ({ name: a.name, type: a.type, skill: a.skill, done: a.done })),
        gaps,
      });

      res.json({ reply });
    } catch (error: any) {
      console.error("Mentor chat error:", error);
      res.status(500).json({ message: error.message || "Failed to get mentor response" });
    }
  });

  return httpServer;
}
