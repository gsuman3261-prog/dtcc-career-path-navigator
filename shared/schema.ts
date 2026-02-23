import { sql } from "drizzle-orm";
import { pgTable, text, varchar, serial, integer, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  avatar: text("avatar").notNull(),
  currentRoleId: integer("current_role_id"),
  managerId: integer("manager_id"),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const roles = pgTable("roles", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  corporateTitle: text("corporate_title").notNull().default(""),
  dept: text("dept").notNull(),
  level: integer("level").notNull(),
  icon: text("icon").notNull(),
  yrs: text("yrs").notNull(),
  desc: text("desc").notNull(),
  skills: jsonb("skills").notNull().$type<Record<string, number>>(),
  reqNumber: text("req_number").notNull().default(""),
  hiringManagerId: integer("hiring_manager_id"),
});

export const insertRoleSchema = createInsertSchema(roles).omit({ id: true });
export type InsertRole = z.infer<typeof insertRoleSchema>;
export type Role = typeof roles.$inferSelect;

export const userSkills = pgTable("user_skills", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  skillName: text("skill_name").notNull(),
  level: integer("level").notNull().default(0),
});

export const insertUserSkillSchema = createInsertSchema(userSkills).omit({ id: true });
export type InsertUserSkill = z.infer<typeof insertUserSkillSchema>;
export type UserSkill = typeof userSkills.$inferSelect;

export const activities = pgTable("activities", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  skill: text("skill").notNull(),
  done: boolean("done").notNull().default(false),
});

export const insertActivitySchema = createInsertSchema(activities).omit({ id: true });
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Activity = typeof activities.$inferSelect;

export const roleHistory = pgTable("role_history", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  roleTitle: text("role_title").notNull(),
  corporateTitle: text("corporate_title").notNull().default(""),
  dept: text("dept").notNull(),
  startDate: text("start_date").notNull(),
  endDate: text("end_date"),
  achievement: text("achievement"),
});

export const insertRoleHistorySchema = createInsertSchema(roleHistory).omit({ id: true });
export type InsertRoleHistory = z.infer<typeof insertRoleHistorySchema>;
export type RoleHistory = typeof roleHistory.$inferSelect;

export const courses = pgTable("courses", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  provider: text("provider").notNull(),
  skill: text("skill").notNull(),
  duration: text("duration").notNull(),
  level: text("level").notNull(),
  url: text("url").notNull().default(""),
});

export const insertCourseSchema = createInsertSchema(courses).omit({ id: true });
export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type Course = typeof courses.$inferSelect;
