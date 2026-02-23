import { 
  type Role, type InsertRole,
  type UserSkill, type InsertUserSkill,
  type Activity, type InsertActivity,
  roles, userSkills, activities 
} from "@shared/schema";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";

export interface IStorage {
  getRoles(): Promise<Role[]>;
  getRole(id: number): Promise<Role | undefined>;
  createRole(role: InsertRole): Promise<Role>;

  getUserSkills(): Promise<UserSkill[]>;
  upsertUserSkill(skill: InsertUserSkill): Promise<UserSkill>;

  getActivities(): Promise<Activity[]>;
  createActivity(activity: InsertActivity): Promise<Activity>;
  toggleActivity(id: number): Promise<Activity | undefined>;
}

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});
const db = drizzle(pool);

export class DatabaseStorage implements IStorage {
  async getRoles(): Promise<Role[]> {
    return db.select().from(roles);
  }

  async getRole(id: number): Promise<Role | undefined> {
    const [role] = await db.select().from(roles).where(eq(roles.id, id));
    return role;
  }

  async createRole(role: InsertRole): Promise<Role> {
    const [created] = await db.insert(roles).values(role).returning();
    return created;
  }

  async getUserSkills(): Promise<UserSkill[]> {
    return db.select().from(userSkills);
  }

  async upsertUserSkill(skill: InsertUserSkill): Promise<UserSkill> {
    const [existing] = await db.select().from(userSkills).where(eq(userSkills.skillName, skill.skillName));
    if (existing) {
      const [updated] = await db.update(userSkills).set({ level: skill.level }).where(eq(userSkills.skillName, skill.skillName)).returning();
      return updated;
    }
    const [created] = await db.insert(userSkills).values(skill).returning();
    return created;
  }

  async getActivities(): Promise<Activity[]> {
    return db.select().from(activities);
  }

  async createActivity(activity: InsertActivity): Promise<Activity> {
    const [created] = await db.insert(activities).values(activity).returning();
    return created;
  }

  async toggleActivity(id: number): Promise<Activity | undefined> {
    const [activity] = await db.select().from(activities).where(eq(activities.id, id));
    if (!activity) return undefined;
    const [updated] = await db.update(activities).set({ done: !activity.done }).where(eq(activities.id, id)).returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
