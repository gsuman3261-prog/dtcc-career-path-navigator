import { 
  type Role, type InsertRole,
  type UserSkill, type InsertUserSkill,
  type Activity, type InsertActivity,
  type User, type InsertUser,
  type Course,
  type RoleHistory, type InsertRoleHistory,
  roles, userSkills, activities, users, courses, roleHistory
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
  deleteUserSkill(userId: number, skillName: string): Promise<boolean>;

  getActivities(userId: number): Promise<Activity[]>;
  createActivity(activity: InsertActivity): Promise<Activity>;
  toggleActivity(id: number): Promise<Activity | undefined>;

  getRoleHistory(userId: number): Promise<RoleHistory[]>;

  getCourses(): Promise<Course[]>;
  getCoursesBySkill(skill: string): Promise<Course[]>;

  getTeamMembers(managerId: number): Promise<User[]>;
  isManager(userId: number): Promise<boolean>;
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

  async deleteUserSkill(userId: number, skillName: string): Promise<boolean> {
    const [existing] = await db.select().from(userSkills).where(
      and(eq(userSkills.userId, userId), eq(userSkills.skillName, skillName))
    );
    if (!existing) return false;
    await db.delete(userSkills).where(eq(userSkills.id, existing.id));
    return true;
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

  async getRoleHistory(userId: number): Promise<RoleHistory[]> {
    return db.select().from(roleHistory).where(eq(roleHistory.userId, userId));
  }

  async getCourses(): Promise<Course[]> {
    return db.select().from(courses);
  }

  async getCoursesBySkill(skill: string): Promise<Course[]> {
    return db.select().from(courses).where(eq(courses.skill, skill));
  }

  async getTeamMembers(managerId: number): Promise<User[]> {
    return db.select().from(users).where(eq(users.managerId, managerId));
  }

  async isManager(userId: number): Promise<boolean> {
    const team = await db.select().from(users).where(eq(users.managerId, userId));
    return team.length > 0;
  }
}

export const storage = new DatabaseStorage();

const SEED_USERS: InsertUser[] = [
  { name: 'Gurvinder Suman', email: 'gurvinder.suman@dtcc.com', avatar: 'GS', currentRoleId: 5, managerId: null },
  { name: 'Nicholas LaCombe', email: 'nicholas.lacombe@dtcc.com', avatar: 'NL', currentRoleId: 7, managerId: 1 },
  { name: 'Johnny Garcia', email: 'johnny.garcia@dtcc.com', avatar: 'JG', currentRoleId: 12, managerId: 1 },
  { name: 'Brandon Potyrala', email: 'brandon.potyrala@dtcc.com', avatar: 'BP', currentRoleId: 18, managerId: null },
  { name: 'Victor Arimas', email: 'victor.arimas@dtcc.com', avatar: 'VA', currentRoleId: 6, managerId: null },
  { name: 'Joel Mateo', email: 'joel.mateo@dtcc.com', avatar: 'JM', currentRoleId: 3, managerId: 4 },
  { name: 'Naven McBay', email: 'naven.mcbay@dtcc.com', avatar: 'NM', currentRoleId: 4, managerId: 4 },
  { name: 'Stephanie Pinos', email: 'stephanie.pinos@dtcc.com', avatar: 'SP', currentRoleId: 13, managerId: null },
  { name: 'Balaji Sarathkumar', email: 'balaji.sarathkumar@dtcc.com', avatar: 'BS', currentRoleId: 9, managerId: 1 },
  { name: 'Priya Mehta', email: 'priya.mehta@dtcc.com', avatar: 'PM', currentRoleId: 19, managerId: 1 },
];

const SEED_ROLES = [
  // Information Technology (6 roles — IDs 1–6)
  { title: 'Software Engineer', corporateTitle: 'Senior Analyst', dept: 'Information Technology', level: 1, icon: '💻', yrs: '0–3 yrs', reqNumber: '210983', desc: 'As the premier post-trade market infrastructure for the global financial services industry, DTCC simplifies the complexities of clearing and settlement across asset classes. The Software Engineer is responsible for designing, developing, and maintaining applications that support DTCC\'s Identity & Access Management and core platform services.\n\nPrimary Responsibilities:\n• Design, develop, and test software solutions for DTCC\'s clearing and settlement platforms using Java and modern frameworks\n• Participate in Agile ceremonies and contribute to sprint planning, daily stand-ups, and retrospectives\n• Write unit tests and integration tests to ensure code quality and reliability\n• Collaborate with senior engineers on code reviews and architectural design discussions\n• Support production deployments and incident resolution during release cycles\n• Contribute to CI/CD pipeline improvements and automated testing coverage\n\nQualifications: Minimum of 1 year of related experience. Bachelor\'s degree in Computer Science or related field preferred.', skills: { 'Java': 50, 'SQL': 45, 'Python': 35, 'Linux': 40, 'Agile/Scrum': 50, 'Git': 55, 'Financial Markets': 30, 'CI/CD': 35 } },

  { title: 'SDET (Java Automation Engineer)', corporateTitle: 'Senior Associate', dept: 'Information Technology', level: 2, icon: '🧪', yrs: '3–5 yrs', reqNumber: '212145', desc: 'DTCC simplifies the complexities of clearing and settlement, increasing transparency, mitigating risk, and driving efficiencies for financial firms. The SDET (Java Automation Engineer) is a core member of the Quality Engineering team responsible for building and maintaining automated test frameworks that validate DTCC\'s mission-critical trade processing systems.\n\nPrimary Responsibilities:\n• Design, develop, and maintain automated test frameworks using Java, Selenium, and REST-assured\n• Build and execute API, integration, and end-to-end test suites for clearing and settlement applications\n• Partner with development squads to implement shift-left testing strategies and improve test coverage\n• Develop performance and load testing scripts to validate system throughput under peak volumes\n• Analyze test results, identify defects, and collaborate with engineers to resolve issues\n• Contribute to CI/CD pipeline integration for automated regression testing\n• Mentor junior QA analysts on test automation best practices\n\nQualifications: Minimum of 3 years of related experience. Bachelor\'s degree preferred.\n\nTalents: Java, Selenium, REST API testing, CI/CD pipelines, Agile Software Development (Scrum and Kanban).', skills: { 'Java': 70, 'Test Automation': 75, 'SQL': 60, 'CI/CD': 65, 'Agile/Scrum': 65, 'API Testing': 70, 'Python': 45, 'Git': 70, 'Performance Testing': 55, 'Financial Markets': 40 } },

  { title: 'Business Analysis Senior Associate', corporateTitle: 'Senior Associate', dept: 'Information Technology', level: 2, icon: '📊', yrs: '3–6 yrs', reqNumber: '210718', desc: 'DTCC automates, centralizes, and standardizes the processing of financial transactions across the global financial services industry. The Business Analysis Senior Associate translates business requirements into technical specifications for DTCC\'s clearing and settlement platforms, working closely with technology squads and business stakeholders.\n\nPrimary Responsibilities:\n• Elicit, analyze, and document business requirements from internal and external stakeholders\n• Translate business needs into user stories, acceptance criteria, and process flow documentation\n• Partner with technology squads to ensure accurate implementation of requirements\n• Facilitate requirements workshops, sprint reviews, and user acceptance testing\n• Serve as Scrum Master for Agile squads, facilitating ceremonies and removing impediments\n• Analyze data to identify trends, gaps, and opportunities for process improvement\n• Support regulatory-driven enhancements and industry mandate implementations\n\nQualifications: Minimum of 3 years of related experience. Bachelor\'s degree preferred.\n\nTalents: Business analysis, SQL, Agile Software Development (Scrum and Kanban), financial services operations.', skills: { 'Business Analysis': 70, 'SQL': 60, 'Agile/Scrum': 70, 'Requirements Gathering': 75, 'Communication': 70, 'Data Analysis': 60, 'Financial Markets': 55, 'Stakeholder Management': 55, 'Process Improvement': 50 } },

  { title: 'Data Analytics Senior Associate', corporateTitle: 'Senior Associate', dept: 'Information Technology', level: 2, icon: '📈', yrs: '3–6 yrs', reqNumber: '212412', desc: 'DTCC is the premier post-trade market infrastructure for the global financial services industry. The Data Analytics Senior Associate leverages data engineering and analytics capabilities to derive insights from DTCC\'s trade processing, risk, and settlement data, supporting data-driven decision-making across the enterprise.\n\nPrimary Responsibilities:\n• Design and build data pipelines and ETL processes to support analytical reporting\n• Develop dashboards and visualizations using Tableau, Power BI, or similar tools\n• Write complex SQL queries and Python scripts to analyze large-scale financial datasets\n• Partner with business teams to define KPIs and build metrics frameworks\n• Support data quality initiatives and master data management programs\n• Collaborate with Data Engineering on data lake and data warehouse architecture\n• Present analytical findings and recommendations to senior leadership\n\nQualifications: Minimum of 3 years of related experience. Bachelor\'s degree preferred.\n\nTalents: SQL, Python, data visualization, ETL pipelines, financial services data analysis.', skills: { 'SQL': 75, 'Python': 70, 'Data Analysis': 75, 'Data Visualization': 65, 'ETL/Data Pipelines': 60, 'Statistics': 55, 'Communication': 55, 'Financial Markets': 45, 'Cloud (AWS/Azure)': 45 } },

  { title: 'Associate Director, Software Engineering', corporateTitle: 'Associate Director', dept: 'Information Technology', level: 3, icon: '🚀', yrs: '8–12 yrs', reqNumber: '211331', desc: 'DTCC simplifies the complexities of clearing and settlement across transaction types and asset classes. The Associate Director, Software Engineering leads engineering squads delivering mission-critical applications for DTCC\'s clearing, settlement, and risk management platforms, driving technical excellence and cloud modernization initiatives.\n\nPrimary Responsibilities:\n• Lead multiple engineering squads delivering high-availability clearing and settlement systems\n• Own technical roadmap and architecture decisions for assigned platform domains\n• Drive cloud migration strategies from on-premises infrastructure to AWS/Azure environments\n• Establish engineering best practices, coding standards, and technical governance frameworks\n• Coordinate cross-team initiatives with Risk Management, Product, and Enterprise Operations groups\n• Manage project budgets, timelines, and resource allocation for engineering initiatives\n• Ensure compliance with DTCC cybersecurity standards and SOX controls\n• Conduct performance reviews and career development planning for direct reports\n\nQualifications: Minimum of 8 years of related experience. Bachelor\'s degree preferred.\n\nTalents: Java, cloud architecture (AWS/Azure), microservices, system design, Agile Software Development, team leadership.', skills: { 'Java': 85, 'System Design': 80, 'Cloud (AWS/Azure)': 75, 'Agile/Scrum': 80, 'Team Leadership': 75, 'CI/CD': 70, 'Python': 65, 'Stakeholder Management': 65, 'Financial Markets': 60, 'Cybersecurity': 55, 'Budget Management': 50 } },

  { title: 'Director, Cyber Defensive Operations', corporateTitle: 'Director', dept: 'Information Technology', level: 4, icon: '🛡️', yrs: '10+ yrs', reqNumber: '211241', desc: 'With over 50 years of experience, DTCC is the premier post-trade market infrastructure for the global financial services industry, processing securities transactions valued at U.S. $3.7 quadrillion. The Director, Cyber Defensive Operations leads DTCC\'s cyber defense strategy, overseeing threat detection, incident response, and security operations center (SOC) functions to protect critical financial market infrastructure.\n\nPrimary Responsibilities:\n• Lead the Cyber Defensive Operations team including SOC analysts, threat hunters, and incident responders\n• Define and execute DTCC\'s cyber defense strategy aligned with NIST, ISO 27001, and financial sector frameworks\n• Oversee 24/7 security monitoring, threat detection, and incident response for critical market infrastructure\n• Direct threat intelligence programs and coordinate with FS-ISAC and government agencies\n• Manage vulnerability management, penetration testing, and red team exercises\n• Present cybersecurity posture and risk metrics to the Board Risk Committee and senior leadership\n• Ensure compliance with SEC, CFTC, and Federal Reserve cybersecurity examination requirements\n• Drive security automation and SOAR platform capabilities to improve mean-time-to-detect and respond\n\nQualifications: Minimum of 10 years of related experience. Bachelor\'s degree required; CISSP, CISM, or equivalent certification preferred.\n\nTalents: Cybersecurity operations, threat intelligence, incident response, SIEM/SOAR, regulatory compliance, team leadership.', skills: { 'Cybersecurity': 90, 'Incident Response': 85, 'Team Leadership': 80, 'Threat Intelligence': 80, 'Regulatory Knowledge': 75, 'Stakeholder Management': 75, 'Cloud (AWS/Azure)': 60, 'Risk Modeling': 55, 'Communication': 80, 'Strategic Planning': 70, 'Budget Management': 60 } },

  // Risk Management (3 roles — IDs 7–9)
  { title: 'Market Risk Senior Associate', corporateTitle: 'Senior Associate', dept: 'Risk Management', level: 2, icon: '📉', yrs: '3–6 yrs', reqNumber: '209778', desc: 'DTCC mitigates risk and drives efficiencies for the global financial services industry. The Market Risk Senior Associate conducts quantitative risk analysis for clearing fund adequacy and member risk profiles, developing and validating risk models for margin methodology and counterparty credit risk across NSCC and FICC.\n\nPrimary Responsibilities:\n• Develop and enhance quantitative risk models for margin methodology and VaR calculations\n• Perform independent model validation and document findings for audit and regulatory review\n• Lead clearing fund adequacy analysis and scenario-based stress testing\n• Monitor market events and assess potential impact on DTCC\'s risk exposure and clearing fund\n• Collaborate with Technology on risk system enhancements and data pipelines\n• Present risk assessments to the Risk Committee and senior management\n• Support SEC and CFTC regulatory inquiries related to risk management\n\nQualifications: Minimum of 3 years of related experience. Bachelor\'s degree preferred; CFA or FRM a plus.\n\nTalents: Quantitative risk analysis, margin methodology, stress testing, Python, SQL, financial markets knowledge.', skills: { 'Risk Modeling': 70, 'SQL': 65, 'Python': 60, 'Statistics': 75, 'Financial Markets': 65, 'Regulatory Knowledge': 55, 'Data Analysis': 70, 'Stress Testing': 65, 'Communication': 55 } },

  { title: 'Systemic Risk Associate Director', corporateTitle: 'Associate Director', dept: 'Risk Management', level: 3, icon: '🎯', yrs: '8–12 yrs', reqNumber: '210552', desc: 'DTCC is the premier post-trade market infrastructure for the global financial services industry. The Systemic Risk Associate Director manages systemic risk frameworks for DTCC\'s central counterparty clearing services, leading model validation, regulatory reporting, and engagement with SEC, CFTC, and Federal Reserve on compliance matters related to financial stability.\n\nPrimary Responsibilities:\n• Own the systemic risk management framework for DTCC\'s clearing subsidiaries (NSCC/FICC/DTC)\n• Lead a team of risk analysts conducting daily surveillance, model development, and validation\n• Direct model validation programs and ensure compliance with SR 11-7 guidance\n• Manage relationships with SEC, CFTC, and Federal Reserve examiners on risk-related matters\n• Present risk metrics and strategic recommendations to the Board Risk Committee\n• Drive enhancements to margin methodology in response to market evolution and regulatory guidance\n• Coordinate with industry working groups on systemic risk, resilience, and recovery/resolution planning\n• Analyze interconnectedness risks across clearing members, CCPs, and market infrastructure\n\nQualifications: Minimum of 8 years of related experience. Bachelor\'s degree required; advanced degree preferred.\n\nTalents: Systemic risk analysis, model validation, regulatory compliance, stress testing, financial stability frameworks.', skills: { 'Risk Modeling': 85, 'Python': 70, 'Statistics': 80, 'Financial Markets': 80, 'Regulatory Knowledge': 80, 'Stress Testing': 80, 'Team Leadership': 70, 'Stakeholder Management': 70, 'Communication': 75, 'Model Validation': 75, 'Strategic Planning': 60 } },

  { title: 'Senior IT Security Analyst (PKI)', corporateTitle: 'Senior Associate', dept: 'Risk Management', level: 2, icon: '🔐', yrs: '3–6 yrs', reqNumber: '210550', desc: 'DTCC automates, centralizes, and standardizes financial transaction processing from 20 locations around the world. The Senior IT Security Analyst (PKI) manages DTCC\'s Public Key Infrastructure and certificate lifecycle to ensure secure communications across clearing and settlement systems.\n\nPrimary Responsibilities:\n• Manage and maintain DTCC\'s PKI infrastructure including certificate authorities and certificate lifecycle\n• Administer SSL/TLS certificates across production, UAT, and development environments\n• Implement and monitor cryptographic standards and key management procedures\n• Collaborate with application teams on secure communication protocols and mutual TLS configurations\n• Conduct security assessments and vulnerability analysis related to PKI and cryptographic controls\n• Support regulatory examinations and audit inquiries related to encryption and key management\n• Drive automation of certificate provisioning and renewal processes\n\nQualifications: Minimum of 3 years of related experience. Bachelor\'s degree preferred.\n\nTalents: PKI management, certificate lifecycle, cryptography, security operations, regulatory compliance.', skills: { 'Cybersecurity': 70, 'PKI/Cryptography': 80, 'Linux': 65, 'Cloud (AWS/Azure)': 50, 'Regulatory Knowledge': 55, 'Communication': 50, 'Incident Response': 45, 'Python': 40, 'Automation': 55 } },

  // Enterprise Services (2 roles — IDs 10–11)
  { title: 'Client Connectivity Services Senior Analyst', corporateTitle: 'Senior Analyst', dept: 'Enterprise Services', level: 1, icon: '🔗', yrs: '1–3 yrs', reqNumber: '210479', desc: 'DTCC simplifies the complexities of clearing and settlement across the global financial services industry. The Client Connectivity Services Senior Analyst supports DTCC\'s client connectivity platforms, ensuring reliable and secure network connections for broker-dealers, custodians, and other financial institutions accessing DTCC\'s clearing and settlement services.\n\nPrimary Responsibilities:\n• Monitor and maintain client connectivity infrastructure including MQ, SFTP, and API gateway services\n• Onboard new clients to DTCC\'s network connectivity platforms and troubleshoot connection issues\n• Coordinate with network engineering on firewall rules, VPN configurations, and circuit provisioning\n• Analyze connectivity metrics and prepare SLA compliance reports for client-facing teams\n• Support production incidents related to client connectivity and escalate per established procedures\n• Document connectivity standards, runbooks, and client onboarding procedures\n\nQualifications: Minimum of 1 year of related experience. Bachelor\'s degree preferred.', skills: { 'Networking': 55, 'Client Relations': 50, 'Communication': 55, 'Linux': 45, 'Problem Solving': 55, 'SQL': 35, 'Financial Markets': 35, 'Attention to Detail': 60 } },

  { title: 'Client Interfaces Platform Executive Director', corporateTitle: 'Executive Director', dept: 'Enterprise Services', level: 4, icon: '🌐', yrs: '12+ yrs', reqNumber: '212488', desc: 'With over 50 years of experience, DTCC is the premier post-trade market infrastructure for the global financial services industry. The Client Interfaces Platform Executive Director leads the strategic direction and operational management of DTCC\'s client-facing technology platforms, overseeing API gateways, messaging infrastructure, and connectivity services used by thousands of financial institutions worldwide.\n\nPrimary Responsibilities:\n• Define and execute the strategic vision for DTCC\'s client interfaces platform portfolio\n• Lead multiple engineering and operations teams supporting client connectivity infrastructure\n• Drive API modernization and cloud-native platform transformation initiatives\n• Manage relationships with key clearing member firms and technology vendors\n• Present platform strategy and investment plans to the Executive Committee\n• Oversee platform reliability, performance, and capacity planning for peak trading volumes\n• Ensure compliance with regulatory requirements for market infrastructure resilience\n• Own departmental P&L, budget planning, and headcount management\n\nQualifications: Minimum of 12 years of related experience. Bachelor\'s degree required.\n\nTalents: Platform engineering, API architecture, team leadership, financial services technology, strategic planning.', skills: { 'System Design': 85, 'Team Leadership': 90, 'Stakeholder Management': 85, 'Cloud (AWS/Azure)': 75, 'Strategic Planning': 85, 'Budget Management': 80, 'Financial Markets': 75, 'Communication': 85, 'Regulatory Knowledge': 65, 'Vendor Management': 75 } },

  // Enterprise Business Operations (3 roles — IDs 12–14)
  { title: 'Portfolio Management Senior Associate', corporateTitle: 'Senior Associate', dept: 'Enterprise Business Operations', level: 2, icon: '📋', yrs: '3–6 yrs', reqNumber: '207783', desc: 'DTCC automates, centralizes, and standardizes the processing of financial transactions. The Portfolio Management Senior Associate supports the planning, tracking, and governance of DTCC\'s enterprise project portfolio, ensuring alignment with strategic priorities and effective resource allocation across business and technology initiatives.\n\nPrimary Responsibilities:\n• Track and report on portfolio health metrics including budget, schedule, and scope across enterprise initiatives\n• Facilitate portfolio governance meetings and prepare executive-level status reports\n• Coordinate resource allocation and capacity planning across project teams\n• Analyze project interdependencies and identify risks to portfolio delivery\n• Maintain portfolio management tools and dashboards (Planview, Jira, Confluence)\n• Partner with Finance on capital expenditure tracking and project cost management\n• Support annual strategic planning and initiative prioritization processes\n\nQualifications: Minimum of 3 years of related experience. Bachelor\'s degree preferred; PMP certification a plus.\n\nTalents: Portfolio management, project governance, financial analysis, stakeholder communication, Agile delivery.', skills: { 'Project Management': 70, 'Data Analysis': 65, 'Communication': 70, 'Stakeholder Management': 65, 'Financial Markets': 50, 'Budgeting & Forecasting': 55, 'Agile/Scrum': 55, 'Process Improvement': 55, 'Excel/VBA': 60 } },

  { title: 'Clearance & Settlement Senior Analyst', corporateTitle: 'Senior Analyst', dept: 'Enterprise Business Operations', level: 1, icon: '⚡', yrs: '1–3 yrs', reqNumber: '212603', desc: 'DTCC simplifies the complexities of clearing and settlement across transaction types and asset classes. The Clearance & Settlement Senior Analyst supports daily clearing, settlement, and asset servicing operations at DTC and NSCC, monitoring trade flows, resolving exceptions, and ensuring SLA compliance for post-trade processing.\n\nPrimary Responsibilities:\n• Monitor real-time trade flows and settlement cycles for equities and fixed income securities\n• Investigate and resolve trade exceptions, fails, and reconciliation breaks\n• Process corporate action events including dividends, mergers, and reorganizations\n• Respond to client inquiries and provide operational support during market hours\n• Generate daily operational reports and escalate issues per established procedures\n• Ensure adherence to SLA commitments and regulatory processing deadlines\n\nQualifications: Minimum of 1 year of related experience. Bachelor\'s degree preferred.', skills: { 'Trade Processing': 55, 'Settlement Operations': 50, 'Excel/VBA': 55, 'Communication': 50, 'Financial Markets': 45, 'Problem Solving': 50, 'Attention to Detail': 60, 'Regulatory Knowledge': 35 } },

  { title: 'Enterprise Transformation Operations Executive Director', corporateTitle: 'Executive Director', dept: 'Enterprise Business Operations', level: 4, icon: '🏛️', yrs: '12+ yrs', reqNumber: '210448', desc: 'DTCC is the premier post-trade market infrastructure for the global financial services industry. The Enterprise Transformation Operations Executive Director leads large-scale operational transformation programs across DTCC, driving automation, process re-engineering, and organizational change to improve efficiency, reduce risk, and enhance client value.\n\nPrimary Responsibilities:\n• Lead enterprise-wide operational transformation programs aligned with DTCC\'s strategic plan\n• Drive automation and straight-through processing initiatives to reduce manual intervention\n• Oversee organizational change management for major transformation initiatives\n• Manage relationships with external consulting partners and technology vendors\n• Present transformation progress, ROI metrics, and strategic recommendations to the Executive Committee\n• Coordinate across business units to identify process improvement opportunities\n• Own transformation program budgets, staffing plans, and milestone tracking\n• Champion operational excellence culture and continuous improvement across the enterprise\n\nQualifications: Minimum of 12 years of related experience. Bachelor\'s degree required; MBA or Lean Six Sigma Black Belt preferred.\n\nTalents: Operational transformation, change management, process re-engineering, strategic planning, financial services operations.', skills: { 'Strategic Planning': 85, 'Team Leadership': 85, 'Process Improvement': 90, 'Stakeholder Management': 85, 'Communication': 85, 'Budget Management': 75, 'Financial Markets': 70, 'Change Management': 80, 'Vendor Management': 70, 'Regulatory Knowledge': 60 } },

  // Chief Client Office (1 role — ID 15)
  { title: 'Client Support Senior Analyst', corporateTitle: 'Senior Analyst', dept: 'Chief Client Office', level: 1, icon: '🤝', yrs: '1–3 yrs', reqNumber: '210750', desc: 'DTCC simplifies the complexities of clearing and settlement, increasing transparency and driving efficiencies for financial firms. The Client Support Senior Analyst provides front-line support to DTCC\'s clearing member firms, custodians, and other participants, resolving inquiries related to trade processing, settlement, and account services.\n\nPrimary Responsibilities:\n• Serve as primary point of contact for client inquiries related to clearing, settlement, and asset servicing\n• Troubleshoot and resolve client-reported issues related to trade processing, margin, and connectivity\n• Coordinate with internal operations and technology teams to resolve complex client issues\n• Monitor client satisfaction metrics and escalate trends to management\n• Support client onboarding activities including testing, documentation, and training coordination\n• Maintain client interaction records in CRM systems and prepare service reports\n\nQualifications: Minimum of 1 year of related experience. Bachelor\'s degree preferred.', skills: { 'Client Relations': 60, 'Communication': 60, 'Trade Processing': 45, 'Problem Solving': 55, 'Financial Markets': 40, 'Settlement Operations': 40, 'Attention to Detail': 55, 'CRM Systems': 45 } },

  // Product Management (3 roles — IDs 16–18)
  { title: 'Technical Product Manager, DTCC Digital', corporateTitle: 'Senior Associate', dept: 'Product Management', level: 2, icon: '🔮', yrs: '3–6 yrs', reqNumber: '212203', desc: 'DTCC drives innovation in post-trade market infrastructure for the global financial services industry. The Technical Product Manager for DTCC Digital owns the product backlog and roadmap for DTCC\'s digital asset and blockchain-based products, translating the product vision into deliverables for engineering squads.\n\nPrimary Responsibilities:\n• Define and manage the product backlog for DTCC Digital products including blockchain and tokenization initiatives\n• Translate product vision and strategy into user stories, acceptance criteria, and release plans\n• Partner with engineering squads on implementation of new features and platform capabilities\n• Engage with clients and industry partners to gather feedback on digital asset product offerings\n• Monitor competitive landscape and emerging trends in digital assets, DLT, and tokenization\n• Present product roadmap and demo new capabilities to internal and external stakeholders\n• Collaborate with Legal, Compliance, and Risk on regulatory considerations for digital products\n\nQualifications: Minimum of 3 years of related experience. Bachelor\'s degree preferred.\n\nTalents: Digital assets, blockchain/DLT, tokenization, Agile Software Development, product management, financial services technology.', skills: { 'Product Strategy': 65, 'Agile/Scrum': 70, 'Blockchain/DLT': 70, 'Communication': 65, 'Requirements Gathering': 65, 'Financial Markets': 55, 'Data Analysis': 50, 'Stakeholder Management': 55, 'Digital Assets': 65 } },

  { title: 'Product Owner Associate Director (Equity Clearing & Settlement)', corporateTitle: 'Associate Director', dept: 'Product Management', level: 3, icon: '🗺️', yrs: '8–12 yrs', reqNumber: '210595', desc: 'As the premier post-trade market infrastructure for the global financial services industry, DTCC simplifies the complexities of clearing & settlement across transaction types and asset classes, increasing transparency, mitigating risk and driving efficiencies for financial firms. The Equity Clearing & Settlement Product Owner Associate Director is a core member of the Equity Clearing & Settlement team responsible for translating the product vision into squad deliverables to achieve the product strategy, aligned with improving value to the client. This is done through handling scope and product backlog in collaboration with the squad, Product Manager, clients (internal/external) and key partners.\n\nPrimary Responsibilities:\n• Translate the Equity Clearing & Settlement product vision into a roadmap, squad deliverables and release plans\n• Engage with Product Management leads and customers to deliver on specific initiatives\n• As Product Owner in an Agile squad, partner with internal teams for implementation of new features\n• Effectively plan and organize multiple demands and competing priorities\n• Identify potential risks to achieving project objectives\n• Collaborate across all partner groups to elicit business requirements\n• Manage, create and refine the backlog of user stories\n• Bring the voice of the client (external/internal) into the squad\n• Cultivate relationships with the Tribe Lead and key customers\n• Incorporate and prioritize technical work\n• Improve product value by evaluating implementation alternatives\n• Craft and deliver clear and concise high quality presentations\n\nQualifications: Minimum of 8 years of related experience. Bachelor\'s degree preferred.\n\nTalents: Understanding of trade lifecycle and DTCC\'s Equity Clearing & Settlement products, knowledge of financial services operations and technology, Digital Assets and Tokenization, Agile Software Development (Scrum and Kanban).', skills: { 'Product Strategy': 80, 'Agile/Scrum': 85, 'Requirements Gathering': 80, 'Financial Markets': 75, 'Communication': 80, 'Stakeholder Management': 75, 'Trade Processing': 65, 'Data Analysis': 60, 'Team Leadership': 60, 'Settlement Operations': 60 } },

  { title: 'Product Owner Director', corporateTitle: 'Director', dept: 'Product Management', level: 4, icon: '🌟', yrs: '10+ yrs', reqNumber: '210786', desc: 'DTCC is the premier post-trade market infrastructure for the global financial services industry. The Product Owner Director leads product vision and strategy across multiple DTCC service lines, defining multi-year roadmaps, managing P&L, and representing DTCC in industry forums with broker-dealers, custodians, and regulators.\n\nPrimary Responsibilities:\n• Set strategic vision and multi-year product roadmaps across assigned service lines\n• Own P&L responsibility for assigned product portfolio\n• Represent DTCC at industry conferences, regulatory roundtables, and client advisory boards\n• Build and lead a team of product owners and managers across multiple squads\n• Drive innovation initiatives including DLT, APIs, and T+1/real-time settlement capabilities\n• Negotiate partnership agreements with fintech vendors and market infrastructure providers\n• Report product performance and strategic direction to the Executive Committee\n\nQualifications: Minimum of 10 years of related experience. Bachelor\'s degree required.\n\nTalents: Product strategy, financial services operations, Agile at scale, stakeholder management, digital transformation.', skills: { 'Product Strategy': 90, 'Financial Markets': 85, 'Stakeholder Management': 85, 'Communication': 90, 'Regulatory Knowledge': 70, 'Team Leadership': 80, 'Budget Management': 70, 'Agile/Scrum': 80, 'Strategic Planning': 85, 'Digital Assets': 55 } },

  // Information Technology — Additional Roles (IDs 22–27)
  { title: 'Lead Problem Management Associate', corporateTitle: 'Senior Associate', dept: 'Information Technology', level: 2, icon: '🔧', yrs: '3–6 yrs', reqNumber: '209748', desc: 'DTCC simplifies the complexities of clearing and settlement across the global financial services industry. The Lead Problem Management Associate plays a pivotal role in overseeing the entire lifecycle of IT problems, from identification and investigation to documentation, critical issue management, and resolution. This position is dedicated to minimizing the adverse impact of IT incidents on the business by conducting thorough root cause analysis and proactively preventing the recurrence of issues.\n\nPrimary Responsibilities:\n• Orchestrate and direct all aspects of the problem management process across DTCC platforms\n• Conduct thorough root cause analysis for major incidents affecting clearing and settlement systems\n• Coordinate cross-functional investigation teams to resolve complex, recurring problems\n• Maintain problem records, known error databases, and workaround documentation\n• Present problem management metrics and trend analysis to IT leadership\n• Drive continuous improvement initiatives to reduce incident recurrence rates\n• Delegate subtasks to team members ensuring efficient and effective problem resolution\n\nQualifications: Minimum of 3 years of related experience. Bachelor\'s degree preferred; ITIL certification a plus.\n\nTalents: ITIL problem management, root cause analysis, incident management, stakeholder coordination, financial services IT operations.', skills: { 'Problem Solving': 75, 'Communication': 70, 'ITIL/Service Management': 70, 'Data Analysis': 55, 'Stakeholder Management': 60, 'Process Improvement': 65, 'SQL': 45, 'Agile/Scrum': 50, 'Financial Markets': 40 } },

  { title: 'Database Engineer', corporateTitle: 'Senior Associate', dept: 'Information Technology', level: 2, icon: '🗄️', yrs: '3–6 yrs', reqNumber: '210722', desc: 'DTCC is the premier post-trade market infrastructure for the global financial services industry. The Database Engineer provides database administrative support for all DTCC environments including Development, QA, client test, and the critical high availability production environment and DR Data Centers. Requires extensive knowledge on all aspects of Oracle database administration and the ability to support other database platforms including Aurora PostgreSQL and MSSQL-Server.\n\nPrimary Responsibilities:\n• Administer and maintain Oracle, Aurora PostgreSQL, and MSSQL-Server databases across all DTCC environments\n• Perform database performance tuning, capacity planning, and optimization for mission-critical financial systems\n• Implement and manage database backup, recovery, and disaster recovery procedures\n• Support database migrations and upgrades with zero-downtime strategies\n• Collaborate with application teams on schema design, query optimization, and data modeling\n• Implement database security controls including encryption, access management, and audit logging\n• Automate routine DBA tasks using scripting (Python, Shell, PL/SQL)\n\nQualifications: Minimum of 3 years of related experience. Bachelor\'s degree preferred.\n\nTalents: Oracle DBA, PostgreSQL, MSSQL-Server, database performance tuning, disaster recovery, shell scripting.', skills: { 'SQL': 80, 'Database Administration': 80, 'Linux': 65, 'Python': 55, 'Cloud (AWS/Azure)': 50, 'Performance Testing': 55, 'Automation': 60, 'Financial Markets': 35, 'Attention to Detail': 65 } },

  { title: 'Senior Network Security Engineer (WAF & Edge Security)', corporateTitle: 'Senior Associate', dept: 'Information Technology', level: 2, icon: '🔒', yrs: '3–6 yrs', reqNumber: '212691', desc: 'DTCC automates, centralizes, and standardizes the processing of financial transactions across the global financial services industry. The Senior Network Security Engineer specializes in Web Application Firewall (WAF) and edge security technologies to protect DTCC\'s critical market infrastructure from cyber threats at the network perimeter.\n\nPrimary Responsibilities:\n• Design, implement, and manage WAF policies and rules to protect DTCC\'s client-facing applications\n• Configure and maintain edge security solutions including CDN security, DDoS protection, and bot management\n• Conduct security assessments of web applications and API endpoints\n• Monitor and analyze network traffic patterns to detect and respond to security threats\n• Collaborate with application teams on secure deployment practices and vulnerability remediation\n• Develop and maintain security automation scripts for WAF rule management\n• Support incident response activities related to network and application-layer attacks\n\nQualifications: Minimum of 3 years of related experience. Bachelor\'s degree preferred.\n\nTalents: WAF management, edge security, network security, DDoS mitigation, application security, incident response.', skills: { 'Cybersecurity': 75, 'Networking': 70, 'Linux': 60, 'Cloud (AWS/Azure)': 55, 'Automation': 55, 'Incident Response': 55, 'Python': 45, 'Communication': 50, 'Regulatory Knowledge': 40, 'Attention to Detail': 60 } },

  { title: 'Business Systems Analyst – Blockchain & Web3', corporateTitle: 'Senior Associate', dept: 'Information Technology', level: 2, icon: '⛓️', yrs: '3–6 yrs', reqNumber: '211540', desc: 'DTCC drives innovation in post-trade market infrastructure for the global financial services industry. The Business Systems Analyst for Blockchain & Web3 bridges business requirements and technology solutions for DTCC\'s digital asset and distributed ledger technology initiatives, supporting the evolution of clearing and settlement infrastructure.\n\nPrimary Responsibilities:\n• Analyze and document business requirements for blockchain-based clearing and settlement solutions\n• Evaluate DLT platforms and Web3 technologies for integration with DTCC\'s existing infrastructure\n• Partner with engineering squads on smart contract development and testing requirements\n• Conduct feasibility studies and prepare business cases for digital asset product offerings\n• Map existing clearing workflows to potential blockchain-based alternatives\n• Coordinate with Legal, Compliance, and Risk on regulatory considerations for DLT implementations\n• Monitor industry developments in tokenization, digital assets, and decentralized finance (DeFi)\n\nQualifications: Minimum of 3 years of related experience. Bachelor\'s degree preferred.\n\nTalents: Blockchain/DLT, smart contracts, business analysis, digital assets, financial services technology.', skills: { 'Blockchain/DLT': 70, 'Business Analysis': 65, 'Requirements Gathering': 60, 'Digital Assets': 65, 'Communication': 60, 'Financial Markets': 55, 'SQL': 45, 'Agile/Scrum': 55, 'Data Analysis': 50, 'Stakeholder Management': 50 } },

  { title: 'Associate Director, Project Management', corporateTitle: 'Associate Director', dept: 'Information Technology', level: 3, icon: '📐', yrs: '8–12 yrs', reqNumber: '212292', desc: 'DTCC is the premier post-trade market infrastructure for the global financial services industry. The Associate Director, Project Management leads the Technology Lifecycle Management function within IT, driving effective lifecycle changes across the organization with minimal disruptions to clients through a data-driven approach, cross-team visibility, and clear ownership and accountability.\n\nPrimary Responsibilities:\n• Lead multiple project management teams delivering technology lifecycle initiatives across DTCC\n• Drive effective lifecycle changes across the organization with minimal disruption to clients\n• Implement data-driven project governance frameworks ensuring cross-team visibility\n• Manage program budgets, resource allocation, and vendor relationships\n• Coordinate cross-functional initiatives with Engineering, Risk, and Business Operations teams\n• Present project status, risks, and strategic recommendations to senior leadership\n• Ensure compliance with DTCC project management standards and SOX controls\n• Mentor and develop project managers and coordinators\n\nQualifications: Minimum of 8 years of related experience. Bachelor\'s degree required; PMP or PgMP certification preferred.\n\nTalents: Program management, technology lifecycle management, stakeholder coordination, budget management, Agile delivery.', skills: { 'Project Management': 85, 'Team Leadership': 75, 'Stakeholder Management': 80, 'Budget Management': 70, 'Communication': 80, 'Agile/Scrum': 70, 'Process Improvement': 65, 'Financial Markets': 55, 'Strategic Planning': 65, 'Vendor Management': 60, 'Risk Modeling': 45 } },

  { title: 'Technical Business Analyst (SQL / Data Validation)', corporateTitle: 'Senior Associate', dept: 'Information Technology', level: 2, icon: '🔎', yrs: '3–6 yrs', reqNumber: '211772', desc: 'DTCC delivers secure, reliable technology solutions that enable DTCC to be the trusted infrastructure of the global capital markets. The Technical Business Analyst specializes in acting as the primary interface between Technology and specific business/product areas, identifying, documenting, and analyzing business requirements. Requires expertise in SQL and data validation to ensure end-to-end data integrity across clearing and settlement systems.\n\nPrimary Responsibilities:\n• Act as the primary interface between Technology and business/product areas for data-intensive projects\n• Write complex SQL queries to validate data accuracy, completeness, and consistency across systems\n• Participate in Agile development as a key stakeholder validating user stories for INVEST and Definition of Ready criteria\n• Act as product owner for non-functional requirements, ensuring data quality standards are met\n• Coordinate with project teams to ensure end-to-end data flow requirements are captured\n• Address inquiries by regulators, auditors, and business users regarding data integrity\n• Design and execute data reconciliation tests between source and target systems\n\nQualifications: Minimum of 3 years of related experience. Bachelor\'s degree preferred.\n\nTalents: SQL, data validation, business analysis, Agile development, financial services data management.', skills: { 'SQL': 75, 'Business Analysis': 65, 'Data Analysis': 70, 'Requirements Gathering': 65, 'Agile/Scrum': 60, 'Communication': 60, 'Financial Markets': 50, 'Process Improvement': 50, 'Attention to Detail': 70, 'Stakeholder Management': 50 } },

  // Human Resources (1 role — ID 19)
  { title: 'Talent Sourcer, Senior Associate', corporateTitle: 'Senior Associate', dept: 'Human Resources', level: 2, icon: '🔍', yrs: '3–6 yrs', reqNumber: '212111', desc: 'DTCC automates, centralizes, and standardizes the processing of financial transactions from 20 locations around the world. The Talent Sourcer Senior Associate identifies and engages top talent for DTCC\'s Product, Client Relations, and Marketing teams, leveraging creative sourcing strategies to build diverse talent pipelines for critical roles.\n\nPrimary Responsibilities:\n• Develop and execute sourcing strategies to identify passive candidates for hard-to-fill roles across Product, Client Relations, and Marketing functions\n• Build and maintain diverse talent pipelines through LinkedIn Recruiter, industry networks, and referral programs\n• Partner with hiring managers to understand role requirements, team culture, and candidate profiles\n• Conduct initial candidate screenings and present qualified talent to recruiting partners\n• Track sourcing metrics including pipeline conversion rates, time-to-fill, and diversity representation\n• Represent DTCC at career fairs, industry events, and university recruiting programs\n• Contribute to employer branding initiatives and candidate experience improvements\n\nQualifications: Minimum of 3 years of related experience. Bachelor\'s degree preferred.\n\nTalents: Talent sourcing, LinkedIn Recruiter, diversity recruiting, financial services talent market, employer branding.', skills: { 'Talent Sourcing': 75, 'Communication': 70, 'Employee Relations': 55, 'Data Analysis': 50, 'Stakeholder Management': 55, 'Talent Management': 60, 'Attention to Detail': 60, 'Employer Branding': 55 } },

  // Finance (1 role — ID 20)
  { title: 'Financial Analyst', corporateTitle: 'Senior Analyst', dept: 'Finance', level: 1, icon: '💰', yrs: '1–3 yrs', reqNumber: '209229', desc: 'DTCC simplifies the complexities of clearing and settlement across the global financial services industry. The Financial Analyst supports financial planning, reporting, and analysis for DTCC\'s business units, preparing budgets, variance analyses, and monthly financial packages, and assisting with revenue recognition and cost allocation across clearing subsidiaries.\n\nPrimary Responsibilities:\n• Prepare monthly financial close packages including P&L, balance sheet, and variance analysis\n• Build and maintain budget templates and rolling forecasts for assigned business units\n• Process journal entries and ensure proper revenue recognition across DTC, NSCC, and FICC subsidiaries\n• Assist with intercompany billing and cost allocation between clearing subsidiaries\n• Support internal and external audit requests with documentation and analysis\n• Create ad-hoc financial analyses for business decision support\n\nQualifications: Minimum of 1 year of related experience. Bachelor\'s degree in Finance or Accounting preferred.', skills: { 'Financial Reporting': 55, 'Excel/VBA': 60, 'Budgeting & Forecasting': 50, 'GAAP/IFRS': 45, 'Data Analysis': 50, 'SQL': 40, 'Communication': 50, 'Attention to Detail': 60 } },

  // Legal, Compliance & Regulatory Relations (1 role — ID 21)
  { title: 'Compliance Associate Director', corporateTitle: 'Associate Director', dept: 'Legal, Compliance & Regulatory Relations', level: 3, icon: '⚖️', yrs: '8–12 yrs', reqNumber: '203922', desc: 'DTCC is the premier post-trade market infrastructure for the global financial services industry, operating as a systemically important financial market utility (SIFMU). The Compliance Associate Director manages regulatory compliance programs for DTCC\'s clearing subsidiaries, ensuring adherence to SEC, CFTC, and Federal Reserve requirements governing registered clearing agencies.\n\nPrimary Responsibilities:\n• Manage compliance monitoring and testing programs for DTCC\'s clearing subsidiaries\n• Advise business units on regulatory requirements including SEC Rule 17Ad-22 and CFTC regulations\n• Lead regulatory examination preparation and coordinate responses to SEC, CFTC, and Federal Reserve inquiries\n• Conduct compliance risk assessments and develop remediation plans for identified issues\n• Monitor regulatory developments and assess impact on DTCC\'s business operations and policies\n• Partner with Legal on regulatory filings, rule submissions, and policy interpretations\n• Develop and deliver compliance training programs for business and technology teams\n• Prepare compliance reports for the Board, Risk Committee, and senior management\n\nQualifications: Minimum of 8 years of related experience. Bachelor\'s degree required; JD or compliance certification (CRCM, CCEP) preferred.\n\nTalents: Securities regulation, compliance program management, regulatory examination management, risk assessment, financial services compliance.', skills: { 'Regulatory Knowledge': 85, 'Communication': 80, 'Stakeholder Management': 75, 'Financial Markets': 75, 'Risk Modeling': 50, 'Data Analysis': 55, 'Team Leadership': 65, 'Employment Law': 60, 'Strategic Planning': 55, 'Process Improvement': 50 } },
];

const SEED_USER_SKILLS: { userId: number; skills: Record<string, number> }[] = [
  // Gurvinder Suman - SDET (Java Automation Engineer) aiming for Associate Director, Software Engineering
  { userId: 1, skills: { 'Java': 70, 'Test Automation': 72, 'SQL': 58, 'CI/CD': 60, 'Agile/Scrum': 63, 'API Testing': 68, 'Python': 42, 'Git': 68, 'Performance Testing': 50, 'Financial Markets': 38, 'System Design': 35, 'Cloud (AWS/Azure)': 30 } },
  // Nicholas LaCombe - Market Risk Senior Associate building toward Systemic Risk Associate Director
  { userId: 2, skills: { 'Risk Modeling': 68, 'SQL': 62, 'Python': 58, 'Statistics': 72, 'Financial Markets': 62, 'Regulatory Knowledge': 48, 'Data Analysis': 68, 'Stress Testing': 58, 'Communication': 52, 'Model Validation': 40, 'Team Leadership': 30 } },
  // Johnny Garcia - Portfolio Management Senior Associate aiming for Enterprise Transformation Executive Director
  { userId: 3, skills: { 'Project Management': 68, 'Data Analysis': 62, 'Communication': 67, 'Stakeholder Management': 60, 'Financial Markets': 48, 'Budgeting & Forecasting': 52, 'Agile/Scrum': 53, 'Process Improvement': 50, 'Excel/VBA': 58, 'Strategic Planning': 35, 'Team Leadership': 30 } },
  // Brandon Potyrala - Client Support Senior Analyst aiming for Technical Product Manager
  { userId: 4, skills: { 'Client Relations': 58, 'Communication': 57, 'Trade Processing': 43, 'Problem Solving': 52, 'Financial Markets': 38, 'Settlement Operations': 38, 'Attention to Detail': 53, 'CRM Systems': 42, 'Agile/Scrum': 30, 'Product Strategy': 25 } },
  // Victor Arimas - Software Engineer aiming for Associate Director, Software Engineering
  { userId: 5, skills: { 'Java': 55, 'SQL': 48, 'Python': 40, 'Linux': 45, 'Agile/Scrum': 52, 'Git': 60, 'Financial Markets': 32, 'CI/CD': 40, 'System Design': 28, 'Cloud (AWS/Azure)': 25 } },
  // Joel Mateo - Business Analysis Senior Associate aiming for Product Owner Associate Director
  { userId: 6, skills: { 'Business Analysis': 65, 'Requirements Gathering': 62, 'Communication': 60, 'Stakeholder Management': 55, 'Data Analysis': 50, 'Agile/Scrum': 58, 'SQL': 42, 'Financial Markets': 45, 'Process Improvement': 48, 'Excel/VBA': 52 } },
  // Naven McBay - Data Analytics Senior Associate aiming for Associate Director
  { userId: 7, skills: { 'SQL': 72, 'Python': 68, 'Data Analysis': 70, 'Data Visualization': 62, 'ETL/Data Pipelines': 55, 'Statistics': 52, 'Communication': 50, 'Financial Markets': 42, 'Cloud (AWS/Azure)': 40, 'System Design': 30 } },
  // Stephanie Pinos - Clearance & Settlement Senior Analyst aiming for Portfolio Management Senior Associate
  { userId: 8, skills: { 'Trade Processing': 52, 'Settlement Operations': 48, 'Excel/VBA': 53, 'Communication': 48, 'Financial Markets': 43, 'Problem Solving': 50, 'Attention to Detail': 58, 'Regulatory Knowledge': 33, 'Data Analysis': 35, 'Project Management': 28 } },
  // Balaji Sarathkumar - Senior IT Security Analyst (PKI) aiming for Director, Cyber Defensive Operations
  { userId: 9, skills: { 'Cybersecurity': 68, 'PKI/Cryptography': 75, 'Linux': 62, 'Cloud (AWS/Azure)': 48, 'Regulatory Knowledge': 52, 'Communication': 48, 'Incident Response': 42, 'Python': 38, 'Automation': 53, 'Threat Intelligence': 35 } },
  // Priya Mehta - Talent Sourcer, Senior Associate (HR) reporting to Gurvinder
  { userId: 10, skills: { 'Talent Sourcing': 70, 'Communication': 65, 'Employee Relations': 50, 'Data Analysis': 45, 'Stakeholder Management': 48, 'Talent Management': 55, 'Attention to Detail': 58, 'Employer Branding': 48 } },
];

const SEED_ACTIVITIES_BY_USER: { userId: number; activities: { name: string; type: string; skill: string; done: boolean }[] }[] = [
  { userId: 1, activities: [
    { name: 'AWS Solutions Architect Associate Certification', type: 'cert', skill: 'Cloud (AWS/Azure)', done: false },
    { name: 'Microservices Architecture Design Patterns', type: 'course', skill: 'System Design', done: true },
    { name: 'DTCC Cloud Migration Initiative – Test Automation', type: 'project', skill: 'Cloud (AWS/Azure)', done: false },
    { name: 'Securities Industry Essentials (SIE) Exam', type: 'cert', skill: 'Financial Markets', done: true },
    { name: 'CI/CD Pipeline Optimization for NSCC Platform', type: 'project', skill: 'CI/CD', done: false },
  ]},
  { userId: 2, activities: [
    { name: 'FRM Part I – Financial Risk Manager Certification', type: 'cert', skill: 'Risk Modeling', done: false },
    { name: 'Python for Quantitative Finance', type: 'course', skill: 'Python', done: true },
    { name: 'SEC Rule 17Ad-22 Compliance Review', type: 'project', skill: 'Regulatory Knowledge', done: false },
    { name: 'Advanced Stress Testing & Scenario Analysis', type: 'course', skill: 'Stress Testing', done: false },
    { name: 'Model Validation Framework Development', type: 'project', skill: 'Model Validation', done: true },
  ]},
  { userId: 3, activities: [
    { name: 'PMP Certification – Project Management Professional', type: 'cert', skill: 'Project Management', done: false },
    { name: 'Lean Six Sigma Green Belt', type: 'cert', skill: 'Process Improvement', done: true },
    { name: 'DTCC Enterprise Portfolio Governance Dashboard', type: 'project', skill: 'Data Analysis', done: false },
    { name: 'Executive Communication & Stakeholder Engagement', type: 'course', skill: 'Stakeholder Management', done: true },
    { name: 'Strategic Planning for Financial Market Infrastructure', type: 'course', skill: 'Strategic Planning', done: false },
    { name: 'DTCC Emerging Leaders Program', type: 'mentor', skill: 'Team Leadership', done: false },
  ]},
  { userId: 4, activities: [
    { name: 'Certified Scrum Product Owner (CSPO)', type: 'cert', skill: 'Agile/Scrum', done: false },
    { name: 'Trade Lifecycle & Post-Trade Processing', type: 'course', skill: 'Trade Processing', done: true },
    { name: 'DTCC Client Onboarding Process Improvement', type: 'project', skill: 'Client Relations', done: false },
    { name: 'Digital Assets & Blockchain Fundamentals', type: 'course', skill: 'Financial Markets', done: false },
    { name: 'Product Management for Financial Services', type: 'course', skill: 'Product Strategy', done: false },
    { name: 'Stakeholder Communication Workshop', type: 'course', skill: 'Communication', done: true },
  ]},
  { userId: 5, activities: [
    { name: 'Java Programming and Software Engineering Fundamentals', type: 'course', skill: 'Java', done: true },
    { name: 'AWS Cloud Practitioner Essentials', type: 'cert', skill: 'Cloud (AWS/Azure)', done: false },
    { name: 'DTCC API Gateway Integration Project', type: 'project', skill: 'CI/CD', done: false },
    { name: 'Software Design and Architecture Specialization', type: 'course', skill: 'System Design', done: false },
    { name: 'Securities Industry Essentials (SIE) Exam', type: 'cert', skill: 'Financial Markets', done: true },
  ]},
  { userId: 6, activities: [
    { name: 'Business Analysis & Process Management', type: 'course', skill: 'Business Analysis', done: true },
    { name: 'Certified Business Analysis Professional (CBAP)', type: 'cert', skill: 'Business Analysis', done: false },
    { name: 'DTCC Requirements Documentation Automation', type: 'project', skill: 'Requirements Gathering', done: false },
    { name: 'Google Data Analytics Professional Certificate', type: 'course', skill: 'Data Analysis', done: true },
    { name: 'Agile with Atlassian Jira', type: 'course', skill: 'Agile/Scrum', done: true },
    { name: 'Stakeholder Management Workshop', type: 'course', skill: 'Stakeholder Management', done: false },
  ]},
  { userId: 7, activities: [
    { name: 'AWS Solutions Architect Associate', type: 'cert', skill: 'Cloud (AWS/Azure)', done: false },
    { name: 'ETL and Data Pipelines with Shell, Airflow and Kafka', type: 'course', skill: 'ETL/Data Pipelines', done: true },
    { name: 'DTCC Trade Data Lake Analytics Platform', type: 'project', skill: 'Data Analysis', done: false },
    { name: 'Data Visualization with Tableau', type: 'course', skill: 'Data Visualization', done: true },
    { name: 'Statistics with Python Specialization', type: 'course', skill: 'Statistics', done: false },
  ]},
  { userId: 8, activities: [
    { name: 'Trade Lifecycle Management', type: 'course', skill: 'Trade Processing', done: true },
    { name: 'Financial Markets', type: 'course', skill: 'Financial Markets', done: false },
    { name: 'DTCC Corporate Actions Processing Enhancement', type: 'project', skill: 'Settlement Operations', done: false },
    { name: 'Google Data Analytics Professional Certificate', type: 'course', skill: 'Data Analysis', done: false },
    { name: 'PMP Certification – Project Management Professional', type: 'cert', skill: 'Project Management', done: false },
    { name: 'Excel VBA for Financial Analysis', type: 'course', skill: 'Excel/VBA', done: true },
  ]},
  { userId: 9, activities: [
    { name: 'CISSP Certification Prep', type: 'cert', skill: 'Cybersecurity', done: false },
    { name: 'Incident Response and Handling', type: 'course', skill: 'Incident Response', done: true },
    { name: 'DTCC Certificate Automation Platform', type: 'project', skill: 'Automation', done: false },
    { name: 'AWS Cloud Practitioner Essentials', type: 'cert', skill: 'Cloud (AWS/Azure)', done: true },
    { name: 'Python for Cybersecurity Operations', type: 'course', skill: 'Python', done: false },
    { name: 'Threat Intelligence Fundamentals', type: 'course', skill: 'Threat Intelligence', done: false },
  ]},
  { userId: 10, activities: [
    { name: 'SHRM-CP Certification Prep', type: 'cert', skill: 'Employee Relations', done: false },
    { name: 'LinkedIn Recruiter Advanced Sourcing', type: 'course', skill: 'Talent Sourcing', done: true },
    { name: 'DTCC Diversity Talent Pipeline Initiative', type: 'project', skill: 'Talent Sourcing', done: false },
    { name: 'Employer Branding Strategy Workshop', type: 'course', skill: 'Employer Branding', done: false },
    { name: 'Data-Driven Recruiting Analytics', type: 'course', skill: 'Data Analysis', done: true },
  ]},
];

const SEED_COURSES = [
  { name: "Java Programming and Software Engineering Fundamentals", provider: "Coursera (Duke University)", skill: "Java", duration: "20 hours", level: "Beginner", url: "https://www.coursera.org/specializations/java-programming" },
  { name: "Java In-Depth: Become a Complete Java Engineer", provider: "Udemy", skill: "Java", duration: "60 hours", level: "Advanced", url: "https://www.udemy.com/course/java-in-depth-become-a-complete-java-engineer/" },
  { name: "Databases and SQL for Data Science", provider: "Coursera (IBM)", skill: "SQL", duration: "25 hours", level: "Beginner", url: "https://www.coursera.org/learn/sql-data-science" },
  { name: "Advanced SQL for Data Engineers", provider: "LinkedIn Learning", skill: "SQL", duration: "12 hours", level: "Advanced", url: "https://www.linkedin.com/learning/advanced-sql-for-data-scientists" },
  { name: "Python for Everybody Specialization", provider: "Coursera (University of Michigan)", skill: "Python", duration: "30 hours", level: "Beginner", url: "https://www.coursera.org/specializations/python" },
  { name: "Python for Finance and Algorithmic Trading", provider: "Udemy", skill: "Python", duration: "18 hours", level: "Intermediate", url: "https://www.udemy.com/course/python-for-finance-and-trading-algorithms/" },
  { name: "Introduction to Linux", provider: "edX (Linux Foundation)", skill: "Linux", duration: "14 hours", level: "Beginner", url: "https://www.edx.org/learn/linux/the-linux-foundation-introduction-to-linux" },
  { name: "Linux System Administration Essentials", provider: "LinkedIn Learning", skill: "Linux", duration: "10 hours", level: "Intermediate", url: "https://www.linkedin.com/learning/linux-system-engineer-network-and-security" },
  { name: "Agile with Atlassian Jira", provider: "Coursera (Atlassian)", skill: "Agile/Scrum", duration: "12 hours", level: "Beginner", url: "https://www.coursera.org/learn/agile-atlassian-jira" },
  { name: "ICAgile Certified Professional (ICP)", provider: "ICAgile", skill: "Agile/Scrum", duration: "16 hours", level: "Intermediate", url: "https://www.icagile.com/certification/agile-fundamentals" },
  { name: "Version Control with Git", provider: "Coursera (Atlassian)", skill: "Git", duration: "8 hours", level: "Beginner", url: "https://www.coursera.org/learn/version-control-with-git" },
  { name: "Financial Markets", provider: "Coursera (Yale University)", skill: "Financial Markets", duration: "33 hours", level: "Beginner", url: "https://www.coursera.org/learn/financial-markets-global" },
  { name: "Capital Markets Immersion Program", provider: "FINRA Institute", skill: "Financial Markets", duration: "40 hours", level: "Intermediate", url: "https://www.finra.org/rules-guidance/key-topics/finra-institute" },
  { name: "Continuous Integration and Continuous Delivery (CI/CD)", provider: "Coursera (IBM)", skill: "CI/CD", duration: "14 hours", level: "Intermediate", url: "https://www.coursera.org/learn/continuous-integration-and-continuous-delivery-ci-cd" },
  { name: "Selenium WebDriver with Java – Basics to Advanced", provider: "Udemy", skill: "Test Automation", duration: "32 hours", level: "Intermediate", url: "https://www.udemy.com/course/selenium-real-time-examplesinterview-questions/" },
  { name: "Test Automation Foundations", provider: "LinkedIn Learning", skill: "Test Automation", duration: "6 hours", level: "Beginner", url: "https://www.linkedin.com/learning/test-automation-foundations" },
  { name: "Postman: The Complete Guide – REST API Testing", provider: "Udemy", skill: "API Testing", duration: "15 hours", level: "Intermediate", url: "https://www.udemy.com/course/postman-the-complete-guide/" },
  { name: "API Testing Foundations", provider: "LinkedIn Learning", skill: "API Testing", duration: "4 hours", level: "Beginner", url: "https://www.linkedin.com/learning/api-testing-foundations" },
  { name: "Apache JMeter – Performance & Load Testing", provider: "Udemy", skill: "Performance Testing", duration: "12 hours", level: "Intermediate", url: "https://www.udemy.com/course/learn-jmeter-from-scratch/" },
  { name: "Business Analysis Foundations", provider: "LinkedIn Learning", skill: "Business Analysis", duration: "5 hours", level: "Beginner", url: "https://www.linkedin.com/learning/business-analysis-foundations-4" },
  { name: "Business Analysis & Process Management", provider: "Coursera (Rutgers University)", skill: "Business Analysis", duration: "16 hours", level: "Intermediate", url: "https://www.coursera.org/learn/business-analysis-process-management" },
  { name: "Requirements Elicitation and Analysis", provider: "LinkedIn Learning", skill: "Requirements Gathering", duration: "4 hours", level: "Beginner", url: "https://www.linkedin.com/learning/requirements-elicitation-and-analysis" },
  { name: "Improving Communication Skills", provider: "Coursera (University of Pennsylvania)", skill: "Communication", duration: "10 hours", level: "Beginner", url: "https://www.coursera.org/learn/wharton-communication-skills" },
  { name: "Executive Communication for Leaders", provider: "LinkedIn Learning", skill: "Communication", duration: "6 hours", level: "Advanced", url: "https://www.linkedin.com/learning/executive-communication" },
  { name: "Google Data Analytics Professional Certificate", provider: "Coursera (Google)", skill: "Data Analysis", duration: "44 hours", level: "Beginner", url: "https://www.coursera.org/professional-certificates/google-data-analytics" },
  { name: "Data Analysis with Python", provider: "edX (IBM)", skill: "Data Analysis", duration: "20 hours", level: "Intermediate", url: "https://www.edx.org/learn/data-analysis/ibm-data-analysis-with-python" },
  { name: "Stakeholder Management", provider: "LinkedIn Learning", skill: "Stakeholder Management", duration: "3 hours", level: "Intermediate", url: "https://www.linkedin.com/learning/project-management-foundations-stakeholders" },
  { name: "Lean Six Sigma Foundations", provider: "LinkedIn Learning", skill: "Process Improvement", duration: "5 hours", level: "Beginner", url: "https://www.linkedin.com/learning/lean-six-sigma-foundations" },
  { name: "Data Visualization with Tableau", provider: "Coursera (UC Davis)", skill: "Data Visualization", duration: "20 hours", level: "Intermediate", url: "https://www.coursera.org/specializations/data-visualization" },
  { name: "ETL and Data Pipelines with Shell, Airflow and Kafka", provider: "Coursera (IBM)", skill: "ETL/Data Pipelines", duration: "15 hours", level: "Intermediate", url: "https://www.coursera.org/learn/etl-and-data-pipelines-shell-airflow-kafka" },
  { name: "Statistics with Python Specialization", provider: "Coursera (University of Michigan)", skill: "Statistics", duration: "30 hours", level: "Intermediate", url: "https://www.coursera.org/specializations/statistics-with-python" },
  { name: "Probability and Statistics", provider: "edX (MIT)", skill: "Statistics", duration: "18 hours", level: "Advanced", url: "https://www.edx.org/learn/statistics/massachusetts-institute-of-technology-probability-the-science-of-uncertainty-and-data" },
  { name: "AWS Cloud Practitioner Essentials", provider: "AWS Training & Certification", skill: "Cloud (AWS/Azure)", duration: "6 hours", level: "Beginner", url: "https://aws.amazon.com/training/digital/aws-cloud-practitioner-essentials/" },
  { name: "AWS Solutions Architect Associate", provider: "AWS Training & Certification", skill: "Cloud (AWS/Azure)", duration: "40 hours", level: "Intermediate", url: "https://aws.amazon.com/certification/certified-solutions-architect-associate/" },
  { name: "Azure Fundamentals (AZ-900)", provider: "Microsoft Learn", skill: "Cloud (AWS/Azure)", duration: "10 hours", level: "Beginner", url: "https://learn.microsoft.com/en-us/credentials/certifications/azure-fundamentals/" },
  { name: "Software Design and Architecture Specialization", provider: "Coursera (University of Alberta)", skill: "System Design", duration: "28 hours", level: "Intermediate", url: "https://www.coursera.org/specializations/software-design-architecture" },
  { name: "Grokking System Design Fundamentals", provider: "Udemy", skill: "System Design", duration: "24 hours", level: "Advanced", url: "https://www.udemy.com/course/grokking-system-design-fundamentals/" },
  { name: "Leading Teams: Developing as a Leader", provider: "Coursera (University of Illinois)", skill: "Team Leadership", duration: "12 hours", level: "Intermediate", url: "https://www.coursera.org/learn/leading-teams" },
  { name: "Cybersecurity Specialization", provider: "Coursera (University of Maryland)", skill: "Cybersecurity", duration: "30 hours", level: "Beginner", url: "https://www.coursera.org/specializations/cyber-security" },
  { name: "CISSP Certification Prep", provider: "(ISC)²", skill: "Cybersecurity", duration: "40 hours", level: "Advanced", url: "https://www.isc2.org/certifications/cissp" },
  { name: "Budgeting and Finance for Managers", provider: "LinkedIn Learning", skill: "Budget Management", duration: "5 hours", level: "Intermediate", url: "https://www.linkedin.com/learning/budgeting-foundations" },
  { name: "Financial Risk Management (FRM Part I)", provider: "GARP", skill: "Risk Modeling", duration: "60 hours", level: "Advanced", url: "https://www.garp.org/frm" },
  { name: "Quantitative Risk Management Fundamentals", provider: "Coursera (University of Pennsylvania)", skill: "Risk Modeling", duration: "20 hours", level: "Intermediate", url: "https://www.coursera.org/learn/quantitative-risk-management" },
  { name: "Stress Testing and Scenario Analysis", provider: "GARP", skill: "Stress Testing", duration: "10 hours", level: "Advanced", url: "https://www.garp.org/frm" },
  { name: "Financial Regulation Fundamentals", provider: "FINRA Institute", skill: "Regulatory Knowledge", duration: "12 hours", level: "Beginner", url: "https://www.finra.org/rules-guidance/key-topics/finra-institute" },
  { name: "Regulatory Compliance in Financial Services", provider: "Coursera (Duke University)", skill: "Regulatory Knowledge", duration: "18 hours", level: "Intermediate", url: "https://www.coursera.org/learn/financial-regulations-compliance" },
  { name: "Model Risk Management and Validation", provider: "GARP", skill: "Model Validation", duration: "15 hours", level: "Advanced", url: "https://www.garp.org/frm" },
  { name: "Cryptography I", provider: "Coursera (Stanford University)", skill: "PKI/Cryptography", duration: "23 hours", level: "Intermediate", url: "https://www.coursera.org/learn/crypto" },
  { name: "PKI and Certificate Management Fundamentals", provider: "ISACA", skill: "PKI/Cryptography", duration: "8 hours", level: "Beginner", url: "https://www.isaca.org/training-and-events" },
  { name: "Incident Response and Handling", provider: "(ISC)²", skill: "Incident Response", duration: "12 hours", level: "Intermediate", url: "https://www.isc2.org/training/self-study-resources" },
  { name: "IT Automation with Python", provider: "Coursera (Google)", skill: "Automation", duration: "30 hours", level: "Beginner", url: "https://www.coursera.org/professional-certificates/google-it-automation" },
  { name: "Computer Networking Fundamentals", provider: "Coursera (Google)", skill: "Networking", duration: "20 hours", level: "Beginner", url: "https://www.coursera.org/learn/computer-networking" },
  { name: "Building Client Relationships", provider: "LinkedIn Learning", skill: "Client Relations", duration: "3 hours", level: "Beginner", url: "https://www.linkedin.com/learning/building-business-relationships" },
  { name: "Creative Problem Solving", provider: "Coursera (University of Minnesota)", skill: "Problem Solving", duration: "10 hours", level: "Beginner", url: "https://www.coursera.org/learn/creative-problem-solving" },
  { name: "Attention to Detail Training", provider: "LinkedIn Learning", skill: "Attention to Detail", duration: "2 hours", level: "Beginner", url: "https://www.linkedin.com/learning/improving-your-attention-to-detail" },
  { name: "Trade Lifecycle Management", provider: "FINRA Institute", skill: "Trade Processing", duration: "14 hours", level: "Intermediate", url: "https://www.finra.org/rules-guidance/key-topics/finra-institute" },
  { name: "Post-Trade Processing and Settlement", provider: "Coursera (NYIF)", skill: "Settlement Operations", duration: "10 hours", level: "Intermediate", url: "https://www.coursera.org/learn/post-trade-processing" },
  { name: "Excel Skills for Business Specialization", provider: "Coursera (Macquarie University)", skill: "Excel/VBA", duration: "24 hours", level: "Beginner", url: "https://www.coursera.org/specializations/excel" },
  { name: "VBA for Excel – Automate Everything", provider: "Udemy", skill: "Excel/VBA", duration: "18 hours", level: "Intermediate", url: "https://www.udemy.com/course/excel-vba-and-macros-course/" },
  { name: "Project Management Professional (PMP) Prep", provider: "PMI", skill: "Project Management", duration: "35 hours", level: "Advanced", url: "https://www.pmi.org/certifications/project-management-pmp" },
  { name: "Google Project Management Certificate", provider: "Coursera (Google)", skill: "Project Management", duration: "20 hours", level: "Beginner", url: "https://www.coursera.org/professional-certificates/google-project-management" },
  { name: "Financial Planning & Analysis (FP&A)", provider: "Coursera (University of Illinois)", skill: "Budgeting & Forecasting", duration: "16 hours", level: "Intermediate", url: "https://www.coursera.org/learn/financial-planning-analysis" },
  { name: "Leading Change Management", provider: "LinkedIn Learning", skill: "Change Management", duration: "5 hours", level: "Intermediate", url: "https://www.linkedin.com/learning/change-management-foundations" },
  { name: "Vendor Management Fundamentals", provider: "LinkedIn Learning", skill: "Vendor Management", duration: "3 hours", level: "Beginner", url: "https://www.linkedin.com/learning/vendor-management" },
  { name: "ITIL 4 Foundation – Complete Course", provider: "Udemy", skill: "ITIL/Service Management", duration: "20 hours", level: "Beginner", url: "https://www.udemy.com/course/itil-4-foundation-complete-course/" },
  { name: "ITIL Service Management for IT Professionals", provider: "LinkedIn Learning", skill: "ITIL/Service Management", duration: "6 hours", level: "Intermediate", url: "https://www.linkedin.com/learning/it-service-management-foundations-itil-4" },
  { name: "Oracle Database Administration", provider: "Udemy", skill: "Database Administration", duration: "30 hours", level: "Intermediate", url: "https://www.udemy.com/course/oracledbatraining/" },
  { name: "PostgreSQL Administration and Performance Tuning", provider: "Coursera (University of Michigan)", skill: "Database Administration", duration: "18 hours", level: "Intermediate", url: "https://www.coursera.org/learn/postgresql-databases" },
  { name: "Strategic Planning and Execution", provider: "Coursera (University of Virginia)", skill: "Strategic Planning", duration: "14 hours", level: "Intermediate", url: "https://www.coursera.org/learn/uva-darden-strategic-planning-execution" },
  { name: "Digital Product Management", provider: "Coursera (University of Virginia)", skill: "Product Strategy", duration: "16 hours", level: "Intermediate", url: "https://www.coursera.org/learn/uva-darden-digital-product-management" },
  { name: "Product Strategy: Build and Launch", provider: "LinkedIn Learning", skill: "Product Strategy", duration: "6 hours", level: "Advanced", url: "https://www.linkedin.com/learning/product-management-building-a-product-strategy" },
  { name: "Blockchain Specialization", provider: "Coursera (University at Buffalo)", skill: "Blockchain/DLT", duration: "20 hours", level: "Intermediate", url: "https://www.coursera.org/specializations/blockchain" },
  { name: "Digital Assets: Tokenization and DLT", provider: "CFA Institute", skill: "Digital Assets", duration: "10 hours", level: "Intermediate", url: "https://www.cfainstitute.org/en/programs/cfa" },
  { name: "CRM Fundamentals with Salesforce", provider: "Coursera (Salesforce)", skill: "CRM Systems", duration: "12 hours", level: "Beginner", url: "https://www.coursera.org/professional-certificates/salesforce-sales-operations" },
  { name: "Talent Sourcing and Recruiting", provider: "LinkedIn Learning", skill: "Talent Sourcing", duration: "4 hours", level: "Beginner", url: "https://www.linkedin.com/learning/talent-sourcing" },
  { name: "Employer Branding to Attract Talent", provider: "LinkedIn Learning", skill: "Employer Branding", duration: "3 hours", level: "Intermediate", url: "https://www.linkedin.com/learning/employer-branding-to-attract-talent" },
  { name: "Employee Relations and Engagement", provider: "SHRM", skill: "Employee Relations", duration: "8 hours", level: "Intermediate", url: "https://www.shrm.org/credentials/certification" },
  { name: "Talent Management Strategy", provider: "SHRM", skill: "Talent Management", duration: "10 hours", level: "Intermediate", url: "https://www.shrm.org/credentials/certification" },
  { name: "Employment Law Fundamentals", provider: "SHRM", skill: "Employment Law", duration: "12 hours", level: "Beginner", url: "https://www.shrm.org/credentials/certification" },
  { name: "Financial Reporting and Analysis", provider: "Coursera (University of Illinois)", skill: "Financial Reporting", duration: "20 hours", level: "Intermediate", url: "https://www.coursera.org/learn/financial-reporting" },
  { name: "GAAP and IFRS Accounting Standards", provider: "Coursera (AICPA)", skill: "GAAP/IFRS", duration: "15 hours", level: "Intermediate", url: "https://www.coursera.org/learn/accounting-standards" },
];

const SEED_ROLE_HISTORY: InsertRoleHistory[] = [
  // Gurvinder Suman (userId 1) — current: Associate Director, Software Engineering (ID 5)
  { userId: 1, roleTitle: 'Technology Intern', corporateTitle: 'Intern', dept: 'Information Technology', startDate: '2012-06', endDate: '2012-08', achievement: 'Built automated regression test suite for settlement reconciliation module' },
  { userId: 1, roleTitle: 'Software Engineer', corporateTitle: 'Senior Analyst', dept: 'Information Technology', startDate: '2013-01', endDate: '2016-03', achievement: 'Led migration of legacy COBOL batch processes to Java-based microservices' },
  { userId: 1, roleTitle: 'SDET (Java Automation Engineer)', corporateTitle: 'Senior Associate', dept: 'Information Technology', startDate: '2016-04', endDate: '2019-06', achievement: 'Designed end-to-end test automation framework adopted across 12 engineering squads' },
  { userId: 1, roleTitle: 'Software Engineering Manager', corporateTitle: 'Vice President', dept: 'Information Technology', startDate: '2019-07', endDate: '2022-12', achievement: 'Managed team of 8 engineers delivering NSCC clearing platform modernization' },
  { userId: 1, roleTitle: 'Associate Director, Software Engineering', corporateTitle: 'Associate Director', dept: 'Information Technology', startDate: '2023-01', endDate: null, achievement: 'Leading cloud migration initiative for core clearing infrastructure to AWS' },

  // Nicholas LaCombe (userId 2) — current: Market Risk Senior Associate (ID 7)
  { userId: 2, roleTitle: 'Risk Analytics Intern', corporateTitle: 'Intern', dept: 'Risk Management', startDate: '2019-06', endDate: '2019-08', achievement: 'Developed Python-based VaR backtesting tool for equity margin models' },
  { userId: 2, roleTitle: 'Credit Risk Analyst', corporateTitle: 'Analyst', dept: 'Risk Management', startDate: '2020-01', endDate: '2022-03', achievement: 'Automated clearing member credit exposure reporting, reducing manual effort by 60%' },
  { userId: 2, roleTitle: 'Market Risk Senior Associate', corporateTitle: 'Senior Associate', dept: 'Risk Management', startDate: '2022-04', endDate: null, achievement: 'Led stress testing enhancements for FICC margin methodology review' },

  // Johnny Garcia (userId 3) — current: Portfolio Management Senior Associate (ID 12)
  { userId: 3, roleTitle: 'Operations Analyst', corporateTitle: 'Analyst', dept: 'Enterprise Business Operations', startDate: '2017-06', endDate: '2019-08', achievement: 'Streamlined trade exception reporting process, reducing resolution time by 40%' },
  { userId: 3, roleTitle: 'Project Coordinator', corporateTitle: 'Senior Analyst', dept: 'Enterprise Business Operations', startDate: '2019-09', endDate: '2021-12', achievement: 'Coordinated cross-functional T+1 settlement readiness program across 5 departments' },
  { userId: 3, roleTitle: 'Portfolio Management Senior Associate', corporateTitle: 'Senior Associate', dept: 'Enterprise Business Operations', startDate: '2022-01', endDate: null, achievement: 'Implemented enterprise portfolio dashboard used by C-suite for strategic planning' },

  // Brandon Potyrala (userId 4) — current: Product Owner Director (ID 18)
  { userId: 4, roleTitle: 'Business Analyst', corporateTitle: 'Analyst', dept: 'Product Management', startDate: '2011-01', endDate: '2013-06', achievement: 'Documented requirements for DTCC\'s first real-time trade reporting platform' },
  { userId: 4, roleTitle: 'Technical Product Manager, DTCC Digital', corporateTitle: 'Senior Associate', dept: 'Product Management', startDate: '2013-07', endDate: '2017-03', achievement: 'Launched DTCC\'s blockchain pilot for credit default swap reporting' },
  { userId: 4, roleTitle: 'Product Owner Associate Director (Equity Clearing & Settlement)', corporateTitle: 'Associate Director', dept: 'Product Management', startDate: '2017-04', endDate: '2021-09', achievement: 'Drove T+1 settlement product strategy achieving 98% industry readiness' },
  { userId: 4, roleTitle: 'Product Owner Director (ITP/DTCC Digital)', corporateTitle: 'Director', dept: 'Product Management', startDate: '2021-10', endDate: null, achievement: 'Overseeing digital asset custody and tokenization product portfolio' },

  // Victor Arimas (userId 5) — current: Director, Cyber Defensive Operations (ID 6)
  { userId: 5, roleTitle: 'Security Operations Analyst', corporateTitle: 'Analyst', dept: 'Information Technology', startDate: '2010-03', endDate: '2012-12', achievement: 'Implemented SIEM monitoring for clearing platform infrastructure' },
  { userId: 5, roleTitle: 'Senior IT Security Analyst (PKI)', corporateTitle: 'Senior Associate', dept: 'Risk Management', startDate: '2013-01', endDate: '2016-06', achievement: 'Led PKI infrastructure overhaul, migrating to SHA-256 certificates enterprise-wide' },
  { userId: 5, roleTitle: 'Cybersecurity Manager', corporateTitle: 'Vice President', dept: 'Information Technology', startDate: '2016-07', endDate: '2020-03', achievement: 'Built threat intelligence program and established FS-ISAC partnership' },
  { userId: 5, roleTitle: 'Associate Director, Security Operations', corporateTitle: 'Associate Director', dept: 'Information Technology', startDate: '2020-04', endDate: '2023-06', achievement: 'Led incident response for critical market infrastructure during 2020 volatility events' },
  { userId: 5, roleTitle: 'Director, Cyber Defensive Operations', corporateTitle: 'Director', dept: 'Information Technology', startDate: '2023-07', endDate: null, achievement: 'Driving SOAR platform implementation reducing mean-time-to-respond by 70%' },

  // Joel Mateo (userId 6) — current: Business Analysis Senior Associate (ID 3)
  { userId: 6, roleTitle: 'Client Support Analyst', corporateTitle: 'Analyst', dept: 'Chief Client Office', startDate: '2020-01', endDate: '2021-09', achievement: 'Achieved highest client satisfaction scores in the Chief Client Office division' },
  { userId: 6, roleTitle: 'Junior Business Analyst', corporateTitle: 'Senior Analyst', dept: 'Information Technology', startDate: '2021-10', endDate: '2023-06', achievement: 'Documented requirements for NSCC risk engine modernization project' },
  { userId: 6, roleTitle: 'Business Analysis Senior Associate', corporateTitle: 'Senior Associate', dept: 'Information Technology', startDate: '2023-07', endDate: null, achievement: 'Serving as Scrum Master for two Agile squads on clearing platform enhancements' },

  // Naven McBay (userId 7) — current: Data Analytics Senior Associate (ID 4)
  { userId: 7, roleTitle: 'Data Engineering Intern', corporateTitle: 'Intern', dept: 'Information Technology', startDate: '2018-06', endDate: '2018-08', achievement: 'Built automated data quality monitoring dashboard for trade settlement data' },
  { userId: 7, roleTitle: 'Data Analyst', corporateTitle: 'Analyst', dept: 'Information Technology', startDate: '2019-01', endDate: '2021-06', achievement: 'Created Python-based ETL pipeline processing 2M+ daily trade records for risk reporting' },
  { userId: 7, roleTitle: 'Data Analytics Senior Associate', corporateTitle: 'Senior Associate', dept: 'Information Technology', startDate: '2021-07', endDate: null, achievement: 'Leading enterprise data lake analytics initiative for cross-asset trade surveillance' },

  // Stephanie Pinos (userId 8) — current: Clearance & Settlement Senior Analyst (ID 13)
  { userId: 8, roleTitle: 'Operations Support Intern', corporateTitle: 'Intern', dept: 'Enterprise Business Operations', startDate: '2021-06', endDate: '2021-08', achievement: 'Documented end-to-end settlement workflow for equity and fixed income operations' },
  { userId: 8, roleTitle: 'Clearance & Settlement Analyst', corporateTitle: 'Analyst', dept: 'Enterprise Business Operations', startDate: '2022-01', endDate: '2023-09', achievement: 'Resolved 500+ trade exceptions monthly with 99.2% SLA compliance rate' },
  { userId: 8, roleTitle: 'Clearance & Settlement Senior Analyst', corporateTitle: 'Senior Analyst', dept: 'Enterprise Business Operations', startDate: '2023-10', endDate: null, achievement: 'Leading corporate actions processing enhancement for T+1 settlement compliance' },

  // Balaji Sarathkumar (userId 9) — current: Senior IT Security Analyst (PKI) (ID 9)
  { userId: 9, roleTitle: 'IT Security Intern', corporateTitle: 'Intern', dept: 'Risk Management', startDate: '2016-06', endDate: '2016-08', achievement: 'Conducted vulnerability assessment of internal certificate management systems' },
  { userId: 9, roleTitle: 'Security Operations Analyst', corporateTitle: 'Analyst', dept: 'Information Technology', startDate: '2017-01', endDate: '2019-12', achievement: 'Implemented automated SSL certificate monitoring across 3,000+ endpoints' },
  { userId: 9, roleTitle: 'IT Security Analyst', corporateTitle: 'Senior Analyst', dept: 'Risk Management', startDate: '2020-01', endDate: '2022-06', achievement: 'Led migration to hardware security modules (HSMs) for key management' },
  { userId: 9, roleTitle: 'Senior IT Security Analyst (PKI)', corporateTitle: 'Senior Associate', dept: 'Risk Management', startDate: '2022-07', endDate: null, achievement: 'Driving zero-trust PKI architecture and automated certificate lifecycle management' },
];

export async function seedDatabase() {
  try {
    const existingRoles = await db.select().from(roles);
    const seedTitles = SEED_ROLES.map(r => r.title);
    const existingTitles = existingRoles.map(r => r.title);
    const firstRoleId = existingRoles.length > 0 ? Math.min(...existingRoles.map(r => r.id)) : 0;
    const dataOutdated = existingRoles.length === 0 ||
      existingTitles.some(t => !seedTitles.includes(t)) ||
      seedTitles.some(t => !existingTitles.includes(t)) ||
      firstRoleId !== 1;

    if (dataOutdated) {
      await db.delete(roleHistory);
      await db.delete(activities);
      await db.delete(userSkills);
      await db.delete(users);
      await db.delete(courses);
      await db.delete(roles);
      const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
      await pool.query("ALTER SEQUENCE roles_id_seq RESTART WITH 1");
      await pool.query("ALTER SEQUENCE users_id_seq RESTART WITH 1");
      await pool.query("ALTER SEQUENCE user_skills_id_seq RESTART WITH 1");
      await pool.query("ALTER SEQUENCE activities_id_seq RESTART WITH 1");
      await pool.query("ALTER SEQUENCE courses_id_seq RESTART WITH 1");
      await pool.query("ALTER SEQUENCE role_history_id_seq RESTART WITH 1");
      await pool.end();
      console.log("Cleared outdated data, re-seeding...");

      await db.insert(roles).values(SEED_ROLES);
      console.log(`Seeded ${SEED_ROLES.length} roles`);

      await db.insert(users).values(SEED_USERS);
      console.log(`Seeded ${SEED_USERS.length} users`);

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

      await db.insert(roleHistory).values(SEED_ROLE_HISTORY);
      console.log(`Seeded ${SEED_ROLE_HISTORY.length} role history entries`);

      await db.insert(courses).values(SEED_COURSES);
      console.log(`Seeded ${SEED_COURSES.length} courses`);
    } else {
      for (const seedUser of SEED_USERS) {
        const idx = SEED_USERS.indexOf(seedUser) + 1;
        const existing = (await db.select().from(users)).find(u => u.id === idx);
        if (existing && (existing.name !== seedUser.name || existing.email !== seedUser.email || existing.avatar !== seedUser.avatar || existing.currentRoleId !== seedUser.currentRoleId || existing.managerId !== (seedUser.managerId ?? null))) {
          await db.update(users).set({ name: seedUser.name, email: seedUser.email, avatar: seedUser.avatar, currentRoleId: seedUser.currentRoleId, managerId: seedUser.managerId ?? null }).where(eq(users.id, existing.id));
        }
      }
      const existingUsers = await db.select().from(users);
      const maxExistingId = existingUsers.length > 0 ? Math.max(...existingUsers.map(u => u.id)) : 0;
      const newUsers = SEED_USERS.filter((_, i) => i + 1 > maxExistingId);
      if (newUsers.length > 0) {
        const inserted = await db.insert(users).values(newUsers).returning();
        console.log(`Added ${inserted.length} new users`);
        for (const user of inserted) {
          const skillData = SEED_USER_SKILLS.find(s => s.userId === user.id);
          if (skillData) {
            const skillRows = Object.entries(skillData.skills).map(([skillName, level]) => ({
              userId: user.id, skillName, level,
            }));
            if (skillRows.length > 0) await db.insert(userSkills).values(skillRows);
          }
          const actData = SEED_ACTIVITIES_BY_USER.find(a => a.userId === user.id);
          if (actData) {
            const actRows = actData.activities.map(a => ({ ...a, userId: user.id }));
            if (actRows.length > 0) await db.insert(activities).values(actRows);
          }
        }
      }
      console.log("Synced user data");
    }
    const existingHistory = await db.select().from(roleHistory);
    if (existingHistory.length === 0) {
      await db.insert(roleHistory).values(SEED_ROLE_HISTORY);
      console.log(`Seeded ${SEED_ROLE_HISTORY.length} role history entries`);
    } else {
      const existingUserIds = new Set(existingHistory.map(h => h.userId));
      const newEntries = SEED_ROLE_HISTORY.filter(h => !existingUserIds.has(h.userId));
      if (newEntries.length > 0) {
        await db.insert(roleHistory).values(newEntries);
        console.log(`Added ${newEntries.length} new role history entries`);
      }
    }

    const existingCourses = await db.select().from(courses);
    if (existingCourses.length === 0) {
      await db.insert(courses).values(SEED_COURSES);
      console.log(`Seeded ${SEED_COURSES.length} courses`);
    } else {
      const urlMap = new Map(SEED_COURSES.map(c => [c.name, c.url]));
      const coursesNeedingUrls = existingCourses.filter(c => !c.url && urlMap.has(c.name));
      for (const course of coursesNeedingUrls) {
        const newUrl = urlMap.get(course.name);
        if (newUrl) {
          await db.update(courses).set({ url: newUrl }).where(eq(courses.id, course.id));
        }
      }
      if (coursesNeedingUrls.length > 0) {
        console.log(`Updated URLs for ${coursesNeedingUrls.length} courses`);
      }
    }
  } catch (err) {
    console.error("Seed error:", err);
  }
}
