import { 
  type Role, type InsertRole,
  type UserSkill, type InsertUserSkill,
  type Activity, type InsertActivity,
  type User, type InsertUser,
  roles, userSkills, activities, users
} from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";

export interface IStorage {
  getUsers(): Promise<User[]>;
  getUser(id: number): Promise<User | undefined>;

  getRoles(): Promise<Role[]>;
  getRole(id: number): Promise<Role | undefined>;
  createRole(role: InsertRole): Promise<Role>;

  getUserSkills(userId: number): Promise<UserSkill[]>;
  upsertUserSkill(userId: number, skillName: string, level: number): Promise<UserSkill>;

  getActivities(userId: number): Promise<Activity[]>;
  createActivity(activity: InsertActivity): Promise<Activity>;
  toggleActivity(id: number): Promise<Activity | undefined>;
}

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});
const db = drizzle(pool);

export class DatabaseStorage implements IStorage {
  async getUsers(): Promise<User[]> {
    return db.select().from(users);
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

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

  async getUserSkills(userId: number): Promise<UserSkill[]> {
    return db.select().from(userSkills).where(eq(userSkills.userId, userId));
  }

  async upsertUserSkill(userId: number, skillName: string, level: number): Promise<UserSkill> {
    const [existing] = await db.select().from(userSkills).where(
      and(eq(userSkills.userId, userId), eq(userSkills.skillName, skillName))
    );
    if (existing) {
      const [updated] = await db.update(userSkills).set({ level }).where(eq(userSkills.id, existing.id)).returning();
      return updated;
    }
    const [created] = await db.insert(userSkills).values({ userId, skillName, level }).returning();
    return created;
  }

  async getActivities(userId: number): Promise<Activity[]> {
    return db.select().from(activities).where(eq(activities.userId, userId));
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

const SEED_USERS: InsertUser[] = [
  { name: 'Alex Johnson', email: 'alex.johnson@dtcc.com', avatar: 'AJ', currentRoleId: 2 },
  { name: 'Maria Chen', email: 'maria.chen@dtcc.com', avatar: 'MC', currentRoleId: 1 },
  { name: 'David Park', email: 'david.park@dtcc.com', avatar: 'DP', currentRoleId: 3 },
  { name: 'Sarah Williams', email: 'sarah.williams@dtcc.com', avatar: 'SW', currentRoleId: 5 },
];

const SEED_ROLES = [
  { title: 'Junior Engineer', dept: 'Engineering', level: 1, icon: '👨‍💻', yrs: '0–2 yrs', desc: 'Entry-level engineer building features and fixing bugs under guidance.', skills: { 'JavaScript': 50, 'React': 40, 'Node.js': 30, 'Git': 60 } },
  { title: 'Software Engineer', dept: 'Engineering', level: 2, icon: '⚙️', yrs: '2–4 yrs', desc: 'Core team member developing robust components and participating in code reviews.', skills: { 'JavaScript': 75, 'React': 70, 'Node.js': 60, 'Git': 80, 'System Design': 30, 'Testing': 60 } },
  { title: 'Senior Engineer', dept: 'Engineering', level: 3, icon: '🚀', yrs: '4–7 yrs', desc: 'Leads complex projects, mentors juniors, and designs scalable architecture.', skills: { 'JavaScript': 90, 'React': 85, 'Node.js': 80, 'Git': 90, 'System Design': 70, 'Testing': 85, 'Mentorship': 60 } },
  { title: 'Lead Engineer', dept: 'Engineering', level: 4, icon: '👑', yrs: '7+ yrs', desc: 'Technical owner of entire domains, aligns engineering with business goals.', skills: { 'JavaScript': 95, 'React': 90, 'Node.js': 90, 'Git': 95, 'System Design': 90, 'Testing': 90, 'Mentorship': 85, 'Leadership': 70 } },
  { title: 'Product Manager', dept: 'Product', level: 3, icon: '📱', yrs: '3–6 yrs', desc: 'Owns product strategy, roadmap, and works closely with engineering.', skills: { 'Product Strategy': 80, 'Agile': 90, 'User Research': 75, 'Data Analysis': 60, 'Communication': 90 } },
  { title: 'Data Scientist', dept: 'Data', level: 2, icon: '📊', yrs: '2–5 yrs', desc: 'Analyzes complex datasets to drive business insights and decisions.', skills: { 'Python': 80, 'SQL': 90, 'Machine Learning': 60, 'Data Visualization': 85, 'Statistics': 80 } },
  { title: 'UX Designer', dept: 'Design', level: 2, icon: '🎨', yrs: '2–5 yrs', desc: 'Designs intuitive, accessible, and beautiful user experiences.', skills: { 'Figma': 90, 'Prototyping': 85, 'User Research': 70, 'HTML/CSS': 50 } },
];

const SEED_USER_SKILLS: { userId: number; skills: Record<string, number> }[] = [
  { userId: 1, skills: { 'JavaScript': 70, 'React': 65, 'Node.js': 55, 'Git': 80, 'System Design': 20, 'Testing': 50 } },
  { userId: 2, skills: { 'JavaScript': 40, 'React': 30, 'Node.js': 20, 'Git': 50 } },
  { userId: 3, skills: { 'JavaScript': 90, 'React': 80, 'Node.js': 75, 'Git': 90, 'System Design': 65, 'Testing': 80, 'Mentorship': 50 } },
  { userId: 4, skills: { 'Product Strategy': 70, 'Agile': 85, 'User Research': 60, 'Data Analysis': 45, 'Communication': 80 } },
];

const SEED_ACTIVITIES_BY_USER: { userId: number; activities: { name: string; type: string; skill: string; done: boolean }[] }[] = [
  { userId: 1, activities: [
    { name: 'Advanced React Patterns', type: 'course', skill: 'React', done: true },
    { name: 'System Design Interview Prep', type: 'course', skill: 'System Design', done: false },
    { name: 'AWS Cloud Practitioner', type: 'cert', skill: 'Infrastructure', done: false },
    { name: 'Lead feature epic XYZ', type: 'project', skill: 'Leadership', done: false },
  ]},
  { userId: 2, activities: [
    { name: 'JavaScript Fundamentals Bootcamp', type: 'course', skill: 'JavaScript', done: true },
    { name: 'React Getting Started', type: 'course', skill: 'React', done: true },
    { name: 'Git & GitHub Mastery', type: 'course', skill: 'Git', done: false },
  ]},
  { userId: 3, activities: [
    { name: 'Distributed Systems Design', type: 'course', skill: 'System Design', done: true },
    { name: 'Mentorship Training Workshop', type: 'course', skill: 'Mentorship', done: true },
    { name: 'Lead migration to microservices', type: 'project', skill: 'System Design', done: false },
    { name: 'AWS Solutions Architect', type: 'cert', skill: 'Infrastructure', done: false },
    { name: 'Engineering Leadership Program', type: 'mentor', skill: 'Leadership', done: false },
  ]},
  { userId: 4, activities: [
    { name: 'Product Analytics with Amplitude', type: 'course', skill: 'Data Analysis', done: true },
    { name: 'User Research Methods', type: 'course', skill: 'User Research', done: false },
    { name: 'Certified Scrum Product Owner', type: 'cert', skill: 'Agile', done: false },
  ]},
];

export async function seedDatabase() {
  try {
    const existingRoles = await db.select().from(roles);
    if (existingRoles.length === 0) {
      await db.insert(roles).values(SEED_ROLES);
      console.log(`Seeded ${SEED_ROLES.length} roles`);
    }

    const existingUsers = await db.select().from(users);
    if (existingUsers.length === 0) {
      const insertedUsers = await db.insert(users).values(SEED_USERS).returning();
      console.log(`Seeded ${insertedUsers.length} users`);

      for (const userSkillData of SEED_USER_SKILLS) {
        const skillRows = Object.entries(userSkillData.skills).map(([skillName, level]) => ({
          userId: userSkillData.userId,
          skillName,
          level,
        }));
        if (skillRows.length > 0) {
          await db.insert(userSkills).values(skillRows);
        }
      }
      console.log("Seeded user skills");

      for (const userData of SEED_ACTIVITIES_BY_USER) {
        const activityRows = userData.activities.map(a => ({
          ...a,
          userId: userData.userId,
        }));
        if (activityRows.length > 0) {
          await db.insert(activities).values(activityRows);
        }
      }
      console.log("Seeded user activities");
    }
  } catch (err) {
    console.error("Seed error:", err);
  }
}
