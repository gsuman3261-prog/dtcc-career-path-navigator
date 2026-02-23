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
  { name: 'Maria Chen', email: 'maria.chen@dtcc.com', avatar: 'MC', currentRoleId: 5 },
  { name: 'David Park', email: 'david.park@dtcc.com', avatar: 'DP', currentRoleId: 7 },
  { name: 'Sarah Williams', email: 'sarah.williams@dtcc.com', avatar: 'SW', currentRoleId: 10 },
];

const SEED_ROLES = [
  // Information Technology track
  { title: 'Technology Analyst', dept: 'Information Technology', level: 1, icon: '💻', yrs: '0–3 yrs', desc: 'Entry-level technology professional supporting DTCC\'s clearing and settlement platforms. Assists with development, testing, and production support of core financial systems.', skills: { 'Java': 50, 'SQL': 45, 'Python': 35, 'Linux': 40, 'Agile/Scrum': 50, 'Git': 55, 'Financial Markets': 30 } },
  { title: 'Senior Technology Analyst', dept: 'Information Technology', level: 2, icon: '⚙️', yrs: '3–5 yrs', desc: 'Develops and maintains critical clearing and settlement applications. Participates in system design reviews and ensures platform reliability for DTC, NSCC, and FICC systems.', skills: { 'Java': 70, 'SQL': 65, 'Python': 55, 'Cloud (AWS/Azure)': 50, 'Linux': 60, 'Agile/Scrum': 65, 'Git': 75, 'System Design': 40, 'Financial Markets': 50, 'CI/CD': 55 } },
  { title: 'Technology Manager', dept: 'Information Technology', level: 3, icon: '🚀', yrs: '5–8 yrs', desc: 'Leads technology teams delivering high-availability solutions for trade processing and risk management platforms. Drives cloud migration and modernization initiatives across DTCC infrastructure.', skills: { 'Java': 85, 'SQL': 75, 'Python': 70, 'Cloud (AWS/Azure)': 75, 'System Design': 75, 'Agile/Scrum': 80, 'CI/CD': 70, 'Team Leadership': 65, 'Financial Markets': 65, 'Cybersecurity': 50, 'Stakeholder Management': 60 } },
  { title: 'Associate Director, Technology', dept: 'Information Technology', level: 4, icon: '👑', yrs: '8–12 yrs', desc: 'Oversees multiple technology teams and strategic initiatives. Responsible for architecture decisions, vendor management, and aligning technology strategy with DTCC\'s business objectives across clearing and settlement services.', skills: { 'System Design': 90, 'Cloud (AWS/Azure)': 85, 'Team Leadership': 85, 'Stakeholder Management': 80, 'Financial Markets': 75, 'Cybersecurity': 65, 'Agile/Scrum': 85, 'Budget Management': 60, 'Vendor Management': 70, 'Regulatory Knowledge': 65 } },

  // Risk Management track
  { title: 'Risk Analyst', dept: 'Risk Management', level: 1, icon: '🛡️', yrs: '0–3 yrs', desc: 'Supports risk assessment and monitoring for DTCC\'s central counterparty clearing operations. Assists with margin calculations, stress testing, and risk reporting for NSCC and FICC.', skills: { 'Risk Modeling': 45, 'SQL': 50, 'Excel/VBA': 60, 'Statistics': 55, 'Financial Markets': 45, 'Regulatory Knowledge': 35, 'Data Analysis': 50 } },
  { title: 'Senior Risk Analyst', dept: 'Risk Management', level: 2, icon: '📊', yrs: '3–6 yrs', desc: 'Conducts quantitative risk analysis for clearing fund adequacy and member risk profiles. Develops and validates risk models for margin methodology and counterparty credit risk.', skills: { 'Risk Modeling': 70, 'SQL': 65, 'Python': 55, 'Statistics': 75, 'Financial Markets': 65, 'Regulatory Knowledge': 55, 'Data Analysis': 70, 'Stress Testing': 65, 'Communication': 60 } },
  { title: 'Risk Manager', dept: 'Risk Management', level: 3, icon: '🎯', yrs: '6–10 yrs', desc: 'Manages risk frameworks for DTCC\'s central counterparty clearing services. Leads model validation, regulatory reporting, and works with SEC/CFTC on compliance matters.', skills: { 'Risk Modeling': 85, 'Python': 70, 'Statistics': 80, 'Financial Markets': 80, 'Regulatory Knowledge': 80, 'Stress Testing': 80, 'Team Leadership': 65, 'Stakeholder Management': 70, 'Communication': 75, 'Model Validation': 75 } },

  // Global Operations track
  { title: 'Operations Associate', dept: 'Global Operations', level: 1, icon: '📋', yrs: '0–3 yrs', desc: 'Supports daily clearing, settlement, and asset servicing operations at DTC and NSCC. Monitors trade flows, resolves exceptions, and ensures SLA compliance for post-trade processing.', skills: { 'Trade Processing': 50, 'Settlement Operations': 45, 'Excel/VBA': 55, 'Communication': 50, 'Financial Markets': 40, 'Problem Solving': 50, 'Attention to Detail': 60 } },
  { title: 'Operations Manager', dept: 'Global Operations', level: 2, icon: '⚡', yrs: '3–6 yrs', desc: 'Manages clearing and settlement workflows across equities, fixed income, and derivatives. Ensures operational resilience, drives process improvements, and manages client relationships.', skills: { 'Trade Processing': 75, 'Settlement Operations': 70, 'Corporate Actions': 60, 'Client Relations': 65, 'Financial Markets': 60, 'Problem Solving': 70, 'Team Leadership': 55, 'Process Improvement': 65, 'Regulatory Knowledge': 50 } },
  { title: 'Associate Director, Operations', dept: 'Global Operations', level: 3, icon: '🏛️', yrs: '6–10 yrs', desc: 'Leads operational teams across DTCC\'s clearing and settlement subsidiaries. Drives automation and operational excellence initiatives, manages regulatory examinations, and ensures business continuity.', skills: { 'Settlement Operations': 85, 'Corporate Actions': 75, 'Client Relations': 80, 'Financial Markets': 80, 'Team Leadership': 80, 'Process Improvement': 80, 'Regulatory Knowledge': 75, 'Stakeholder Management': 75, 'Budget Management': 60, 'Risk Awareness': 70 } },

  // Product Management track
  { title: 'Product Analyst', dept: 'Product Management', level: 1, icon: '📱', yrs: '0–3 yrs', desc: 'Supports product development for DTCC\'s clearing, settlement, and data services. Gathers requirements, analyzes market needs, and assists in defining product roadmaps for financial infrastructure solutions.', skills: { 'Requirements Gathering': 55, 'Data Analysis': 50, 'Financial Markets': 40, 'Agile/Scrum': 50, 'Communication': 55, 'SQL': 40, 'User Research': 45 } },
  { title: 'Product Manager', dept: 'Product Management', level: 2, icon: '🗺️', yrs: '3–6 yrs', desc: 'Owns product strategy for DTCC services such as trade reporting, matching, or data solutions. Works with technology teams and clients to deliver products that meet evolving market and regulatory requirements.', skills: { 'Product Strategy': 70, 'Requirements Gathering': 70, 'Financial Markets': 65, 'Agile/Scrum': 75, 'Communication': 75, 'Data Analysis': 60, 'Stakeholder Management': 65, 'Regulatory Knowledge': 55, 'User Research': 60 } },
  { title: 'Director, Product Management', dept: 'Product Management', level: 3, icon: '🌐', yrs: '8+ yrs', desc: 'Leads product vision and strategy across multiple DTCC service lines. Defines multi-year roadmaps, manages P&L, and represents DTCC in industry forums with broker-dealers, custodians, and regulators.', skills: { 'Product Strategy': 90, 'Financial Markets': 85, 'Stakeholder Management': 85, 'Communication': 90, 'Regulatory Knowledge': 75, 'Team Leadership': 80, 'Budget Management': 70, 'Data Analysis': 65, 'Industry Networking': 80, 'Strategic Planning': 85 } },

  // Human Resources track
  { title: 'HR Coordinator', dept: 'Human Resources', level: 1, icon: '🤝', yrs: '0–3 yrs', desc: 'Supports day-to-day HR operations including onboarding, benefits administration, and employee records management. Assists with recruitment coordination and HRIS data entry for DTCC employees across offices.', skills: { 'HRIS Systems': 50, 'Employee Relations': 45, 'Communication': 55, 'Onboarding': 60, 'Benefits Administration': 45, 'Attention to Detail': 60, 'Employment Law': 30 } },
  { title: 'HR Business Partner', dept: 'Human Resources', level: 2, icon: '🧑‍💼', yrs: '3–6 yrs', desc: 'Partners with business leaders across DTCC departments to align people strategy with organizational goals. Advises on talent planning, performance management, and employee engagement initiatives.', skills: { 'Employee Relations': 70, 'Talent Management': 65, 'Communication': 75, 'Performance Management': 70, 'Organizational Development': 55, 'Employment Law': 55, 'Coaching': 65, 'Stakeholder Management': 60, 'Data Analysis': 45 } },
  { title: 'Director, Human Resources', dept: 'Human Resources', level: 3, icon: '🏆', yrs: '8+ yrs', desc: 'Leads HR strategy across DTCC, overseeing talent acquisition, compensation, learning & development, and diversity & inclusion programs. Partners with senior leadership on workforce planning and organizational design.', skills: { 'Talent Management': 85, 'Organizational Development': 80, 'Communication': 90, 'Employment Law': 75, 'Team Leadership': 85, 'Stakeholder Management': 85, 'Strategic Planning': 80, 'Budget Management': 65, 'Compensation & Benefits': 75, 'Change Management': 80 } },

  // Finance track
  { title: 'Financial Analyst', dept: 'Finance', level: 1, icon: '💰', yrs: '0–3 yrs', desc: 'Supports financial planning, reporting, and analysis for DTCC\'s business units. Prepares budgets, variance analyses, and monthly financial packages. Assists with revenue recognition and cost allocation across clearing subsidiaries.', skills: { 'Financial Reporting': 50, 'Excel/VBA': 60, 'Budgeting & Forecasting': 45, 'GAAP/IFRS': 40, 'Data Analysis': 50, 'SQL': 35, 'Communication': 45, 'Attention to Detail': 60 } },
  { title: 'Senior Financial Analyst', dept: 'Finance', level: 2, icon: '📈', yrs: '3–6 yrs', desc: 'Leads financial modeling, forecasting, and strategic analysis for DTCC service lines. Develops business cases for new initiatives, manages intercompany billing, and supports regulatory capital reporting for SEC and Federal Reserve requirements.', skills: { 'Financial Reporting': 70, 'Excel/VBA': 75, 'Budgeting & Forecasting': 70, 'GAAP/IFRS': 60, 'Financial Modeling': 65, 'Data Analysis': 65, 'SQL': 50, 'Communication': 60, 'Regulatory Knowledge': 50, 'Stakeholder Management': 50 } },
  { title: 'Finance Manager', dept: 'Finance', level: 3, icon: '🏦', yrs: '6–10 yrs', desc: 'Manages financial operations and controls for DTCC subsidiaries. Oversees month-end close, audit coordination, and regulatory financial filings. Leads a team of analysts supporting revenue management and expense optimization.', skills: { 'Financial Reporting': 85, 'Budgeting & Forecasting': 80, 'GAAP/IFRS': 75, 'Financial Modeling': 75, 'Team Leadership': 65, 'Regulatory Knowledge': 65, 'Stakeholder Management': 70, 'Internal Controls': 70, 'Communication': 75, 'Strategic Planning': 60 } },
  { title: 'Director, Finance', dept: 'Finance', level: 4, icon: '📊', yrs: '10+ yrs', desc: 'Directs financial strategy and planning across DTCC. Owns P&L oversight for major business lines, leads annual planning processes, and partners with the CFO on capital allocation, investment decisions, and board-level financial reporting.', skills: { 'Strategic Planning': 90, 'Budgeting & Forecasting': 85, 'GAAP/IFRS': 80, 'Team Leadership': 85, 'Stakeholder Management': 85, 'Financial Modeling': 80, 'Regulatory Knowledge': 75, 'Budget Management': 85, 'Communication': 85, 'Internal Controls': 75 } },
];

const SEED_USER_SKILLS: { userId: number; skills: Record<string, number> }[] = [
  // Alex Johnson - Senior Technology Analyst aiming for Technology Manager
  { userId: 1, skills: { 'Java': 70, 'SQL': 65, 'Python': 50, 'Cloud (AWS/Azure)': 40, 'Linux': 60, 'Agile/Scrum': 65, 'Git': 75, 'System Design': 35, 'Financial Markets': 45, 'CI/CD': 50 } },
  // Maria Chen - Senior Risk Analyst building toward Risk Manager
  { userId: 2, skills: { 'Risk Modeling': 65, 'SQL': 60, 'Python': 50, 'Statistics': 70, 'Financial Markets': 60, 'Regulatory Knowledge': 45, 'Data Analysis': 65, 'Stress Testing': 55, 'Communication': 55 } },
  // David Park - Risk Manager, experienced
  { userId: 3, skills: { 'Risk Modeling': 80, 'Python': 65, 'Statistics': 75, 'Financial Markets': 75, 'Regulatory Knowledge': 70, 'Stress Testing': 75, 'Team Leadership': 55, 'Stakeholder Management': 60, 'Communication': 70, 'Model Validation': 65 } },
  // Sarah Williams - Operations Manager aiming for Associate Director
  { userId: 4, skills: { 'Trade Processing': 70, 'Settlement Operations': 65, 'Corporate Actions': 50, 'Client Relations': 60, 'Financial Markets': 55, 'Problem Solving': 65, 'Team Leadership': 45, 'Process Improvement': 55, 'Regulatory Knowledge': 40 } },
];

const SEED_ACTIVITIES_BY_USER: { userId: number; activities: { name: string; type: string; skill: string; done: boolean }[] }[] = [
  { userId: 1, activities: [
    { name: 'AWS Solutions Architect Associate', type: 'cert', skill: 'Cloud (AWS/Azure)', done: false },
    { name: 'Microservices Architecture Patterns', type: 'course', skill: 'System Design', done: true },
    { name: 'DTCC Cloud Migration Initiative', type: 'project', skill: 'Cloud (AWS/Azure)', done: false },
    { name: 'Securities Industry Essentials (SIE)', type: 'cert', skill: 'Financial Markets', done: true },
    { name: 'CI/CD Pipeline Optimization for NSCC', type: 'project', skill: 'CI/CD', done: false },
  ]},
  { userId: 2, activities: [
    { name: 'FRM Part I – Financial Risk Manager', type: 'cert', skill: 'Risk Modeling', done: false },
    { name: 'Python for Quantitative Finance', type: 'course', skill: 'Python', done: true },
    { name: 'SEC Rule 17Ad-22 Compliance Review', type: 'project', skill: 'Regulatory Knowledge', done: false },
    { name: 'Advanced Stress Testing Methodologies', type: 'course', skill: 'Stress Testing', done: false },
    { name: 'Presentation Skills for Risk Committees', type: 'course', skill: 'Communication', done: true },
  ]},
  { userId: 3, activities: [
    { name: 'DTCC Leadership Development Program', type: 'mentor', skill: 'Team Leadership', done: false },
    { name: 'CFA Level III', type: 'cert', skill: 'Financial Markets', done: false },
    { name: 'Model Risk Management Framework', type: 'project', skill: 'Model Validation', done: true },
    { name: 'Executive Communication Workshop', type: 'course', skill: 'Stakeholder Management', done: true },
    { name: 'CCAR/DFAST Stress Testing Lead', type: 'project', skill: 'Stress Testing', done: true },
  ]},
  { userId: 4, activities: [
    { name: 'DTCC Emerging Leaders Program', type: 'mentor', skill: 'Team Leadership', done: false },
    { name: 'Corporate Actions Processing Deep Dive', type: 'course', skill: 'Corporate Actions', done: true },
    { name: 'Lean Six Sigma Green Belt', type: 'cert', skill: 'Process Improvement', done: false },
    { name: 'Client Onboarding Automation Project', type: 'project', skill: 'Process Improvement', done: false },
    { name: 'Securities Regulations Overview', type: 'course', skill: 'Regulatory Knowledge', done: false },
    { name: 'Stakeholder Engagement Training', type: 'course', skill: 'Client Relations', done: true },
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
