import { sql } from "drizzle-orm";
import { pgTable, text, varchar, serial, integer, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const roles = pgTable("roles", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  dept: text("dept").notNull(),
  level: integer("level").notNull(),
  icon: text("icon").notNull(),
  yrs: text("yrs").notNull(),
  desc: text("desc").notNull(),
  skills: jsonb("skills").notNull().$type<Record<string, number>>(),
});

export const insertRoleSchema = createInsertSchema(roles).omit({ id: true });
export type InsertRole = z.infer<typeof insertRoleSchema>;
export type Role = typeof roles.$inferSelect;

export const userSkills = pgTable("user_skills", {
  id: serial("id").primaryKey(),
  skillName: text("skill_name").notNull().unique(),
  level: integer("level").notNull().default(0),
});

export const insertUserSkillSchema = createInsertSchema(userSkills).omit({ id: true });
export type InsertUserSkill = z.infer<typeof insertUserSkillSchema>;
export type UserSkill = typeof userSkills.$inferSelect;

export const activities = pgTable("activities", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  skill: text("skill").notNull(),
  done: boolean("done").notNull().default(false),
});

export const insertActivitySchema = createInsertSchema(activities).omit({ id: true });
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Activity = typeof activities.$inferSelect;
