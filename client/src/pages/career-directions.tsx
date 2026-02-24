import { useMemo, useState, useCallback, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useUser } from "@/lib/user-context";
import {
  Compass, Shield, BarChart3, Cpu, Users, TrendingUp, Briefcase,
  ChevronRight, Target, CheckCircle2, Clock, GraduationCap, Award,
  ExternalLink, CalendarDays, Zap, ArrowRight, Layers, GripVertical, RotateCcw
} from "lucide-react";

interface ActivityItem {
  name: string;
  url: string;
}

interface CareerDirection {
  id: string;
  title: string;
  description: string;
  icon: any;
  color: { bg: string; border: string; text: string; accent: string; gradient: string };
  keySkills: Record<string, number>;
  relatedRoleKeywords: string[];
  timelineEstimate: string;
}

const CAREER_DIRECTIONS: CareerDirection[] = [
  {
    id: "cybersecurity",
    title: "Cybersecurity & Information Security",
    description: "Protect DTCC's critical infrastructure and data. Build expertise in threat detection, incident response, and security architecture across cloud and on-premise systems.",
    icon: Shield,
    color: { bg: "bg-red-50", border: "border-red-200", text: "text-red-700", accent: "bg-red-500", gradient: "from-red-500 to-rose-600" },
    keySkills: { "Cybersecurity": 80, "Incident Response": 70, "Cloud (AWS/Azure)": 60, "Python": 50, "Linux": 60, "Regulatory Knowledge": 55, "Threat Intelligence": 65, "PKI/Cryptography": 60 },
    relatedRoleKeywords: ["Security", "Cyber", "PKI"],
    timelineEstimate: "12–18 months",
  },
  {
    id: "data-analytics",
    title: "Data & Analytics",
    description: "Drive data-informed decisions at DTCC. Master analytics, visualization, and statistical modeling to uncover insights from complex financial datasets.",
    icon: BarChart3,
    color: { bg: "bg-blue-50", border: "border-blue-200", text: "text-blue-700", accent: "bg-blue-500", gradient: "from-blue-500 to-indigo-600" },
    keySkills: { "SQL": 80, "Python": 70, "Data Analysis": 75, "Data Visualization": 65, "Statistics": 60, "ETL/Data Pipelines": 55, "Cloud (AWS/Azure)": 50, "Communication": 55 },
    relatedRoleKeywords: ["Data", "Analytics", "Database"],
    timelineEstimate: "9–15 months",
  },
  {
    id: "product-management",
    title: "Product Management",
    description: "Shape DTCC's product strategy and roadmap. Lead cross-functional teams, define requirements, and drive product vision from concept to delivery.",
    icon: Layers,
    color: { bg: "bg-violet-50", border: "border-violet-200", text: "text-violet-700", accent: "bg-violet-500", gradient: "from-violet-500 to-purple-600" },
    keySkills: { "Product Strategy": 80, "Agile/Scrum": 75, "Communication": 80, "Stakeholder Management": 70, "Requirements Gathering": 70, "Data Analysis": 55, "Financial Markets": 60, "Strategic Planning": 60 },
    relatedRoleKeywords: ["Product"],
    timelineEstimate: "12–18 months",
  },
  {
    id: "engineering-leadership",
    title: "Engineering Leadership",
    description: "Lead engineering teams building the backbone of global financial markets. Combine deep technical skills with people management and strategic thinking.",
    icon: Cpu,
    color: { bg: "bg-emerald-50", border: "border-emerald-200", text: "text-emerald-700", accent: "bg-emerald-500", gradient: "from-emerald-500 to-teal-600" },
    keySkills: { "Java": 80, "System Design": 80, "Team Leadership": 75, "Cloud (AWS/Azure)": 70, "CI/CD": 65, "Agile/Scrum": 75, "Stakeholder Management": 65, "Budget Management": 50, "Strategic Planning": 55, "Financial Markets": 55 },
    relatedRoleKeywords: ["Software", "Engineer", "SDET", "Associate Director, Software"],
    timelineEstimate: "18–24 months",
  },
  {
    id: "risk-management",
    title: "Risk Management",
    description: "Quantify and mitigate financial risk across DTCC's clearing and settlement operations. Develop expertise in modeling, stress testing, and regulatory frameworks.",
    icon: TrendingUp,
    color: { bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-700", accent: "bg-amber-500", gradient: "from-amber-500 to-orange-600" },
    keySkills: { "Risk Modeling": 80, "Statistics": 75, "Python": 65, "Stress Testing": 70, "Financial Markets": 70, "Regulatory Knowledge": 65, "Communication": 60, "Data Analysis": 60, "Model Validation": 60 },
    relatedRoleKeywords: ["Risk"],
    timelineEstimate: "15–24 months",
  },
  {
    id: "operations-transformation",
    title: "Operations & Transformation",
    description: "Drive operational excellence and transformation at DTCC. Lead process improvement, change management, and strategic initiatives across the enterprise.",
    icon: Briefcase,
    color: { bg: "bg-sky-50", border: "border-sky-200", text: "text-sky-700", accent: "bg-sky-500", gradient: "from-sky-500 to-cyan-600" },
    keySkills: { "Process Improvement": 80, "Communication": 80, "Stakeholder Management": 75, "Strategic Planning": 70, "Change Management": 65, "Project Management": 70, "Budget Management": 55, "Financial Markets": 55, "Team Leadership": 60 },
    relatedRoleKeywords: ["Operations", "Transformation", "Project Management"],
    timelineEstimate: "12–18 months",
  },
  {
    id: "blockchain-digital",
    title: "Blockchain & Digital Assets",
    description: "Be at the forefront of DTCC's digital transformation. Build skills in distributed ledger technology, tokenization, and digital asset infrastructure for capital markets.",
    icon: Zap,
    color: { bg: "bg-fuchsia-50", border: "border-fuchsia-200", text: "text-fuchsia-700", accent: "bg-fuchsia-500", gradient: "from-fuchsia-500 to-pink-600" },
    keySkills: { "Blockchain/DLT": 75, "Digital Assets": 70, "Financial Markets": 60, "Communication": 60, "Agile/Scrum": 55, "Business Analysis": 55, "Product Strategy": 50, "Regulatory Knowledge": 45 },
    relatedRoleKeywords: ["Blockchain", "Digital", "Web3"],
    timelineEstimate: "12–18 months",
  },
];

const ACTIVITY_SUGGESTIONS: Record<string, { icon: any; activities: ActivityItem[] }> = {
  "Java": { icon: GraduationCap, activities: [
    { name: "Complete Advanced Java Certification", url: "https://www.coursera.org/specializations/java-programming" },
    { name: "Java Microservices with Spring Boot", url: "https://www.udemy.com/course/microservices-with-spring-boot-and-spring-cloud/" },
  ]},
  "Python": { icon: GraduationCap, activities: [
    { name: "Python for Data Analysis", url: "https://www.coursera.org/learn/python-data-analysis" },
    { name: "Python Professional Certificate", url: "https://www.edx.org/professional-certificate/python-data-science" },
  ]},
  "SQL": { icon: GraduationCap, activities: [
    { name: "Advanced SQL for Data Scientists", url: "https://www.coursera.org/learn/advanced-sql" },
    { name: "SQL Performance Tuning", url: "https://www.linkedin.com/learning/advanced-sql-for-query-tuning-and-performance-optimization" },
  ]},
  "Cloud (AWS/Azure)": { icon: GraduationCap, activities: [
    { name: "AWS Solutions Architect Certification", url: "https://aws.amazon.com/certification/certified-solutions-architect-associate/" },
    { name: "Azure Fundamentals (AZ-900)", url: "https://learn.microsoft.com/en-us/certifications/azure-fundamentals/" },
  ]},
  "Agile/Scrum": { icon: Users, activities: [
    { name: "Certified Scrum Master (CSM)", url: "https://www.scrumalliance.org/get-certified/scrum-master-track/certified-scrummaster" },
    { name: "SAFe Agilist Certification", url: "https://scaledagile.com/training/leading-safe/" },
  ]},
  "Communication": { icon: Users, activities: [
    { name: "Business Communication Skills", url: "https://www.coursera.org/specializations/business-english-networking" },
    { name: "Executive Presentation Skills", url: "https://www.linkedin.com/learning/executive-presence-on-video-calls" },
  ]},
  "Team Leadership": { icon: Users, activities: [
    { name: "Leadership Development Program", url: "https://www.coursera.org/specializations/leading-teams" },
    { name: "Coaching Skills for Managers", url: "https://www.linkedin.com/learning/coaching-skills-for-leaders-and-managers" },
  ]},
  "Financial Markets": { icon: Briefcase, activities: [
    { name: "Financial Markets (Yale)", url: "https://www.coursera.org/learn/financial-markets-global" },
    { name: "SIE Exam Prep", url: "https://www.kaplanfinancial.com/securities/sie" },
  ]},
  "Regulatory Knowledge": { icon: Briefcase, activities: [
    { name: "Securities Industry Essentials", url: "https://www.finra.org/registration-exams-ce/qualification-exams/securities-industry-essentials-exam" },
    { name: "Compliance & Risk Management", url: "https://www.edx.org/learn/compliance" },
  ]},
  "Stakeholder Management": { icon: Users, activities: [
    { name: "Stakeholder Management Strategy", url: "https://www.coursera.org/learn/stakeholder-management" },
    { name: "Influencing Without Authority", url: "https://www.linkedin.com/learning/influencing-others" },
  ]},
  "Strategic Planning": { icon: TrendingUp, activities: [
    { name: "Business Strategy Specialization", url: "https://www.coursera.org/specializations/business-strategy" },
    { name: "OKRs & Goal Setting", url: "https://www.coursera.org/learn/objectives-key-results" },
  ]},
  "Product Strategy": { icon: TrendingUp, activities: [
    { name: "Product Management Certification", url: "https://www.coursera.org/professional-certificates/google-product-management" },
    { name: "Digital Product Management", url: "https://www.coursera.org/specializations/uva-darden-digital-product-management" },
  ]},
  "Cybersecurity": { icon: Award, activities: [
    { name: "CompTIA Security+ Certification", url: "https://www.comptia.org/certifications/security" },
    { name: "CISSP Certification Prep", url: "https://www.isc2.org/certifications/cissp" },
  ]},
  "Blockchain/DLT": { icon: GraduationCap, activities: [
    { name: "Blockchain Specialization", url: "https://www.coursera.org/specializations/blockchain" },
    { name: "DLT in Financial Services", url: "https://www.edx.org/learn/blockchain/the-linux-foundation-blockchain-understanding-its-uses-and-implications" },
  ]},
  "Digital Assets": { icon: GraduationCap, activities: [
    { name: "Digital Assets & Tokenization", url: "https://www.coursera.org/learn/digital-assets" },
    { name: "Crypto & Digital Assets Overview", url: "https://www.linkedin.com/learning/cryptocurrency-foundations" },
  ]},
  "Data Analysis": { icon: GraduationCap, activities: [
    { name: "Google Data Analytics Certificate", url: "https://www.coursera.org/professional-certificates/google-data-analytics" },
    { name: "Data Visualization with Tableau", url: "https://www.coursera.org/specializations/data-visualization" },
  ]},
  "Risk Modeling": { icon: Briefcase, activities: [
    { name: "FRM Certification Prep", url: "https://www.garp.org/frm" },
    { name: "Risk Management Specialization", url: "https://www.coursera.org/specializations/financialengineering" },
  ]},
  "Budget Management": { icon: Briefcase, activities: [
    { name: "Financial Planning & Budgeting", url: "https://www.coursera.org/learn/financial-planning-budgeting" },
    { name: "Corporate Finance Fundamentals", url: "https://www.linkedin.com/learning/corporate-finance-foundations" },
  ]},
  "Project Management": { icon: Award, activities: [
    { name: "Google Project Management Certificate", url: "https://www.coursera.org/professional-certificates/google-project-management" },
    { name: "PMP Certification Prep", url: "https://www.pmi.org/certifications/project-management-pmp" },
  ]},
  "Process Improvement": { icon: TrendingUp, activities: [
    { name: "Lean Six Sigma Green Belt", url: "https://www.coursera.org/specializations/six-sigma-green-belt" },
    { name: "Business Process Management", url: "https://www.linkedin.com/learning/business-process-improvement" },
  ]},
  "System Design": { icon: GraduationCap, activities: [
    { name: "System Design Interview Course", url: "https://www.educative.io/courses/grokking-modern-system-design-interview-for-engineers-managers" },
    { name: "Designing Data-Intensive Applications", url: "https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/" },
  ]},
  "Statistics": { icon: GraduationCap, activities: [
    { name: "Statistics with Python", url: "https://www.coursera.org/specializations/statistics-with-python" },
    { name: "Bayesian Statistics", url: "https://www.coursera.org/learn/bayesian-statistics" },
  ]},
  "CI/CD": { icon: GraduationCap, activities: [
    { name: "DevOps CI/CD with Jenkins", url: "https://www.coursera.org/learn/continuous-integration-and-continuous-delivery-ci-cd" },
    { name: "GitHub Actions & Automation", url: "https://www.linkedin.com/learning/learning-github-actions-2" },
  ]},
  "Incident Response": { icon: Award, activities: [
    { name: "Incident Response & Handling", url: "https://www.sans.org/cyber-security-courses/hacker-techniques-incident-handling/" },
    { name: "GIAC Certified Incident Handler", url: "https://www.giac.org/certifications/certified-incident-handler-gcih/" },
  ]},
  "Threat Intelligence": { icon: Award, activities: [
    { name: "Cyber Threat Intelligence", url: "https://www.coursera.org/learn/ibm-cyber-threat-intelligence" },
    { name: "SANS Threat Intelligence", url: "https://www.sans.org/cyber-security-courses/cyber-threat-intelligence/" },
  ]},
  "PKI/Cryptography": { icon: Award, activities: [
    { name: "Cryptography I (Stanford)", url: "https://www.coursera.org/learn/crypto" },
    { name: "Applied Cryptography Certificate", url: "https://www.sans.org/cyber-security-courses/applied-crypto-engineering/" },
  ]},
  "Stress Testing": { icon: Briefcase, activities: [
    { name: "Stress Testing & Scenario Analysis", url: "https://www.coursera.org/learn/financial-risk-management-with-r" },
    { name: "Advanced Risk Analytics", url: "https://www.edx.org/learn/risk-management" },
  ]},
  "Model Validation": { icon: Briefcase, activities: [
    { name: "Model Risk Management", url: "https://www.garp.org/frm" },
    { name: "Quantitative Model Validation", url: "https://www.coursera.org/learn/financial-engineering-1" },
  ]},
  "Change Management": { icon: TrendingUp, activities: [
    { name: "Prosci Change Management", url: "https://www.prosci.com/solutions/training-programs/change-management-certification" },
    { name: "Leading Change", url: "https://www.coursera.org/learn/leading-change" },
  ]},
  "Data Visualization": { icon: GraduationCap, activities: [
    { name: "Data Visualization with Tableau", url: "https://www.coursera.org/specializations/data-visualization" },
    { name: "D3.js & Interactive Visualization", url: "https://www.udemy.com/course/d3jsbasics/" },
  ]},
  "ETL/Data Pipelines": { icon: GraduationCap, activities: [
    { name: "ETL & Data Pipelines with Shell", url: "https://www.coursera.org/learn/etl-and-data-pipelines-shell-airflow-kafka" },
    { name: "Apache Spark & Big Data", url: "https://www.coursera.org/learn/big-data-analysis-spark" },
  ]},
  "Requirements Gathering": { icon: Users, activities: [
    { name: "Business Analysis Fundamentals", url: "https://www.coursera.org/learn/business-analysis-process" },
    { name: "Requirements Engineering", url: "https://www.linkedin.com/learning/requirements-elicitation-and-analysis" },
  ]},
  "Business Analysis": { icon: Users, activities: [
    { name: "IIBA CBAP Certification Prep", url: "https://www.iiba.org/business-analysis-certifications/cbap/" },
    { name: "Business Analysis Foundations", url: "https://www.linkedin.com/learning/business-analysis-foundations-4" },
  ]},
  "Linux": { icon: GraduationCap, activities: [
    { name: "Linux Administration", url: "https://www.coursera.org/specializations/linux-administration" },
    { name: "RHCSA Certification Prep", url: "https://www.redhat.com/en/services/certification/rhcsa" },
  ]},
};

function getActivitiesForSkill(skill: string): { icon: any; activities: ActivityItem[] } {
  if (ACTIVITY_SUGGESTIONS[skill]) return ACTIVITY_SUGGESTIONS[skill];
  return { icon: GraduationCap, activities: [
    { name: `${skill} online course`, url: `https://www.coursera.org/search?query=${encodeURIComponent(skill)}` },
    { name: `Hands-on ${skill} project`, url: `https://www.linkedin.com/learning/search?keywords=${encodeURIComponent(skill)}` },
  ]};
}

interface QuarterPlan {
  quarter: string;
  label: string;
  focus: string;
  skills: { skill: string; current: number; required: number; gap: number; pct: number; priority: string; targetLevel: number; activities: ActivityItem[]; icon: any }[];
}

function buildQuarterlyPlan(
  gaps: { skill: string; current: number; required: number; gap: number; pct: number; priority: string }[],
): QuarterPlan[] {
  const activeGaps = gaps.filter(g => g.gap > 0).sort((a, b) => b.gap - a.gap);
  if (activeGaps.length === 0) return [];
  const totalQuarters = Math.max(2, Math.min(4, Math.ceil(activeGaps.length / 2)));
  const quarters: QuarterPlan[] = [];
  const quarterLabels = ["Q1", "Q2", "Q3", "Q4"];
  const quarterFocus = ["Foundation & Quick Wins", "Core Skill Building", "Advanced Development", "Mastery & Leadership"];
  const skillsPerQuarter = Math.ceil(activeGaps.length / totalQuarters);
  for (let q = 0; q < totalQuarters; q++) {
    const start = q * skillsPerQuarter;
    const end = Math.min(start + skillsPerQuarter, activeGaps.length);
    const quarterSkills = activeGaps.slice(start, end);
    const skills = quarterSkills.map(g => {
      const increment = Math.min(g.gap, Math.ceil(g.gap * ((q + 1) / totalQuarters)));
      const targetLevel = Math.min(g.required, g.current + increment);
      const { icon, activities } = getActivitiesForSkill(g.skill);
      return { ...g, targetLevel, activities: activities.slice(0, 2), icon };
    });
    quarters.push({ quarter: quarterLabels[q], label: `Quarter ${q + 1}`, focus: quarterFocus[q], skills });
  }
  return quarters;
}

export default function CareerDirections() {
  const { currentUserId } = useUser();
  const [selectedDirection, setSelectedDirection] = useState<string | null>(null);

  const { data: roles = [] } = useQuery({
    queryKey: ["/api/roles"],
    queryFn: api.roles.list,
  });

  const { data: userSkillsData = [] } = useQuery({
    queryKey: ["/api/user-skills", currentUserId],
    queryFn: () => api.userSkills.list(currentUserId),
  });

  const userSkills = useMemo(() => {
    const map: Record<string, number> = {};
    userSkillsData.forEach((s: any) => { map[s.skillName] = s.level; });
    return map;
  }, [userSkillsData]);

  const direction = useMemo(() => {
    if (!selectedDirection) return null;
    return CAREER_DIRECTIONS.find(d => d.id === selectedDirection) || null;
  }, [selectedDirection]);

  const directionGaps = useMemo(() => {
    if (!direction) return [];
    return Object.entries(direction.keySkills)
      .map(([skill, req]) => {
        const current = userSkills[skill] || 0;
        const gap = Math.max(0, req - current);
        const pct = req > 0 ? (current / req) * 100 : 100;
        let priority: string;
        if (current >= req) priority = "Met";
        else if (pct < 50) priority = "High";
        else if (pct < 80) priority = "Medium";
        else priority = "Low";
        return { skill, required: req, current, gap, pct, priority };
      })
      .sort((a, b) => b.gap - a.gap);
  }, [direction, userSkills]);

  const readinessScore = useMemo(() => {
    if (directionGaps.length === 0) return 0;
    const total = directionGaps.reduce((sum, g) => sum + Math.min(100, g.pct), 0);
    return Math.round(total / directionGaps.length);
  }, [directionGaps]);

  const defaultPlan = useMemo(() => buildQuarterlyPlan(directionGaps), [directionGaps]);
  const [customPlan, setCustomPlan] = useState<QuarterPlan[] | null>(null);
  const [isCustomized, setIsCustomized] = useState(false);
  const [dragSkill, setDragSkill] = useState<{ skill: string; fromQuarter: number } | null>(null);
  const [dropTarget, setDropTarget] = useState<number | null>(null);

  useEffect(() => {
    setCustomPlan(null);
    setIsCustomized(false);
  }, [defaultPlan]);

  const quarterlyPlan = customPlan || defaultPlan;

  const handleDragStart = useCallback((skill: string, fromQuarter: number) => {
    setDragSkill({ skill, fromQuarter });
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent, quarterIndex: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDropTarget(quarterIndex);
  }, []);

  const handleDragLeave = useCallback(() => {
    setDropTarget(null);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent, toQuarter: number) => {
    e.preventDefault();
    setDropTarget(null);
    if (!dragSkill || dragSkill.fromQuarter === toQuarter) {
      setDragSkill(null);
      return;
    }
    const current = customPlan || defaultPlan;
    const newPlan = current.map(q => ({ ...q, skills: [...q.skills] }));
    const fromSkills = newPlan[dragSkill.fromQuarter].skills;
    const skillIndex = fromSkills.findIndex(s => s.skill === dragSkill.skill);
    if (skillIndex === -1) { setDragSkill(null); return; }
    const [movedSkill] = fromSkills.splice(skillIndex, 1);
    newPlan[toQuarter].skills.push(movedSkill);
    setCustomPlan(newPlan);
    setIsCustomized(true);
    setDragSkill(null);
  }, [dragSkill, customPlan, defaultPlan]);

  const handleDragEnd = useCallback(() => {
    setDragSkill(null);
    setDropTarget(null);
  }, []);

  const handleReset = useCallback(() => {
    setCustomPlan(null);
    setIsCustomized(false);
  }, []);

  const relatedRoles = useMemo(() => {
    if (!direction) return [];
    return roles.filter((r: any) =>
      direction.relatedRoleKeywords.some(kw =>
        r.title.toLowerCase().includes(kw.toLowerCase()) ||
        r.dept.toLowerCase().includes(kw.toLowerCase())
      )
    );
  }, [direction, roles]);

  const directionsWithReadiness = useMemo(() => {
    return CAREER_DIRECTIONS.map(d => {
      const skills = Object.entries(d.keySkills);
      const total = skills.reduce((sum, [skill, req]) => {
        const current = userSkills[skill] || 0;
        return sum + Math.min(100, req > 0 ? (current / req) * 100 : 100);
      }, 0);
      const readiness = skills.length > 0 ? Math.round(total / skills.length) : 0;
      return { ...d, readiness };
    }).sort((a, b) => b.readiness - a.readiness);
  }, [userSkills]);

  const quarterColors = [
    { bg: "bg-sky-50", border: "border-sky-200", text: "text-sky-700", accent: "bg-sky-500", light: "bg-sky-100" },
    { bg: "bg-violet-50", border: "border-violet-200", text: "text-violet-700", accent: "bg-violet-500", light: "bg-violet-100" },
    { bg: "bg-teal-50", border: "border-teal-200", text: "text-teal-700", accent: "bg-teal-500", light: "bg-teal-100" },
    { bg: "bg-emerald-50", border: "border-emerald-200", text: "text-emerald-700", accent: "bg-emerald-500", light: "bg-emerald-100" },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-300" data-testid="career-directions-page">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <Compass className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight" data-testid="text-page-title">Career Directions</h1>
            <p className="text-sm text-muted-foreground">Explore career paths based on your interests — no open role required</p>
          </div>
        </div>
        <p className="text-sm text-muted-foreground mt-3 max-w-2xl">
          Choose a career direction that excites you. We'll show you the skills you need, how ready you are today, and a personalized development plan to get there — so when the right role opens, you'll be ready.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="directions-grid">
        {directionsWithReadiness.map((d) => {
          const Icon = d.icon;
          const isSelected = selectedDirection === d.id;
          return (
            <button
              key={d.id}
              onClick={() => setSelectedDirection(isSelected ? null : d.id)}
              className={`text-left p-5 rounded-xl border-2 transition-all hover:shadow-md ${
                isSelected
                  ? `${d.color.border} ${d.color.bg} shadow-md ring-2 ring-offset-1 ring-${d.color.text.replace('text-', '')}`
                  : "border-border bg-white hover:border-primary/30"
              }`}
              data-testid={`direction-card-${d.id}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${d.color.gradient} flex items-center justify-center shadow-sm`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-8 h-8 rounded-full border-2 border-border flex items-center justify-center">
                    <span className={`text-xs font-bold ${d.readiness >= 60 ? 'text-emerald-600' : d.readiness >= 35 ? 'text-amber-600' : 'text-muted-foreground'}`}>
                      {d.readiness}%
                    </span>
                  </div>
                </div>
              </div>
              <h3 className="font-display font-bold text-sm mb-1.5">{d.title}</h3>
              <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{d.description}</p>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${d.readiness >= 60 ? 'bg-emerald-500' : d.readiness >= 35 ? 'bg-amber-500' : 'bg-primary'}`}
                    style={{ width: `${d.readiness}%` }}
                  />
                </div>
                <span className="text-[10px] font-semibold text-muted-foreground whitespace-nowrap">
                  {d.readiness >= 70 ? "Ready" : d.readiness >= 40 ? "Developing" : "Emerging"}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {direction && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500" data-testid="direction-detail">
          <div className={`rounded-xl border-2 ${direction.color.border} ${direction.color.bg} p-6 shadow-sm`}>
            <div className="flex items-start gap-4 mb-5">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${direction.color.gradient} flex items-center justify-center shadow-md shrink-0`}>
                {(() => { const Icon = direction.icon; return <Icon className="w-6 h-6 text-white" />; })()}
              </div>
              <div className="flex-1">
                <h2 className="font-display text-xl font-bold mb-1">{direction.title}</h2>
                <p className="text-sm text-muted-foreground">{direction.description}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-white rounded-lg p-3 border shadow-sm">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                  <Target className="w-3.5 h-3.5" /> Readiness
                </div>
                <div className="text-2xl font-bold">{readinessScore}%</div>
              </div>
              <div className="bg-white rounded-lg p-3 border shadow-sm">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                  <TrendingUp className="w-3.5 h-3.5" /> Skills to Build
                </div>
                <div className="text-2xl font-bold">{directionGaps.filter(g => g.gap > 0).length}</div>
              </div>
              <div className="bg-white rounded-lg p-3 border shadow-sm">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                  <Clock className="w-3.5 h-3.5" /> Est. Timeline
                </div>
                <div className="text-lg font-bold">{direction.timelineEstimate}</div>
              </div>
              <div className="bg-white rounded-lg p-3 border shadow-sm">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                  <Briefcase className="w-3.5 h-3.5" /> Related Roles
                </div>
                <div className="text-2xl font-bold">{relatedRoles.length}</div>
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 border shadow-sm">
              <h3 className="font-display font-bold text-sm mb-3 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-primary" /> Skill Assessment
              </h3>
              <div className="space-y-2.5">
                {directionGaps.map((g) => (
                  <div key={g.skill} className="flex items-center gap-3" data-testid={`direction-skill-${g.skill}`}>
                    <span className="text-xs font-medium w-36 truncate" title={g.skill}>{g.skill}</span>
                    <div className="flex-1 h-2 bg-border rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          g.priority === "Met" ? "bg-emerald-500" :
                          g.priority === "Low" ? "bg-sky-500" :
                          g.priority === "Medium" ? "bg-amber-500" :
                          "bg-red-400"
                        }`}
                        style={{ width: `${Math.min(100, g.pct)}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-mono text-muted-foreground w-12 text-right">{g.current}/{g.required}</span>
                    {g.priority === "Met" ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    ) : (
                      <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                        g.priority === "High" ? "bg-red-100 text-red-700" :
                        g.priority === "Medium" ? "bg-amber-100 text-amber-700" :
                        "bg-sky-100 text-sky-700"
                      }`}>{g.priority}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {relatedRoles.length > 0 && (
            <div className="bg-white border rounded-xl p-5 shadow-sm">
              <h3 className="font-display font-bold text-sm mb-3 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-primary" /> Related Roles at DTCC
              </h3>
              <p className="text-xs text-muted-foreground mb-4">
                These roles align with this career direction. When one opens, you'll be prepared.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {relatedRoles.map((role: any) => {
                  const skillOverlap = (() => {
                    const roleSkills = Object.keys(role.skills);
                    const directionSkills = Object.keys(direction.keySkills);
                    const overlap = roleSkills.filter(s => directionSkills.includes(s));
                    return Math.round((overlap.length / Math.max(roleSkills.length, 1)) * 100);
                  })();
                  return (
                    <div key={role.id} className="p-3 rounded-lg border bg-secondary/30 flex items-center gap-3" data-testid={`related-role-${role.id}`}>
                      <span className="text-lg">{role.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold text-xs truncate">{role.title}</div>
                        <div className="text-[10px] text-muted-foreground">{role.dept} &middot; {role.yrs}</div>
                      </div>
                      <div className="text-xs font-semibold text-muted-foreground">{skillOverlap}% overlap</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {quarterlyPlan.length > 0 && (
            <div data-testid="direction-quarterly-plan">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                  <CalendarDays className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold">Your Development Plan</h2>
                  <p className="text-sm text-muted-foreground">
                    Personalized plan for <span className="font-semibold text-foreground">{direction.title}</span>
                    <span className="mx-1.5">&middot;</span>
                    <span>{direction.timelineEstimate} estimated</span>
                  </p>
                </div>
              </div>

              <div className="bg-white border rounded-xl p-5 shadow-sm mb-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-6">
                    <div className="flex items-center gap-2">
                      <Target className="w-4 h-4 text-primary" />
                      <span className="text-sm"><span className="font-semibold">{directionGaps.filter(g => g.gap > 0).length}</span> skills to develop</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CalendarDays className="w-4 h-4 text-primary" />
                      <span className="text-sm"><span className="font-semibold">{quarterlyPlan.length}</span> quarters</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-primary" />
                      <span className="text-sm">{direction.timelineEstimate}</span>
                    </div>
                  </div>
                  {isCustomized && (
                    <button
                      onClick={handleReset}
                      className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
                      data-testid="btn-reset-direction-plan"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reset to suggested
                    </button>
                  )}
                </div>
                {isCustomized && (
                  <p className="text-[10px] text-amber-600 mt-2 font-medium">
                    You've customized this plan. Skills can be dragged between quarters.
                  </p>
                )}
              </div>

              <div className="relative">
                <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary via-primary/50 to-emerald-500 hidden lg:block" />

                <div className="space-y-5">
                  {quarterlyPlan.map((q, qi) => {
                    const colors = quarterColors[qi] || quarterColors[0];
                    const isDropping = dropTarget === qi;
                    const hasSkills = q.skills.length > 0;
                    return (
                      <div key={q.quarter} className="relative lg:pl-14" data-testid={`direction-quarter-${q.quarter}`}>
                        <div className={`absolute left-4 top-6 w-5 h-5 rounded-full ${colors.accent} border-2 border-white shadow-md z-10 hidden lg:flex items-center justify-center`}>
                          <span className="text-[8px] font-bold text-white">{qi + 1}</span>
                        </div>

                        <div
                          className={`rounded-xl border-2 overflow-hidden transition-all shadow-sm ${
                            isDropping
                              ? "border-primary ring-2 ring-primary/20 shadow-lg"
                              : colors.border
                          }`}
                          onDragOver={(e) => handleDragOver(e, qi)}
                          onDragLeave={handleDragLeave}
                          onDrop={(e) => handleDrop(e, qi)}
                          data-testid={`direction-quarter-drop-${q.quarter}`}
                        >
                          <div className={`${colors.bg} px-5 py-4`}>
                            <h3 className="font-display font-bold text-base flex items-center gap-2">
                              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${colors.accent} text-white`}>
                                {q.quarter}
                              </span>
                              {q.focus}
                            </h3>
                            <p className="text-xs text-muted-foreground mt-1">{q.skills.length} skill{q.skills.length !== 1 ? "s" : ""} to develop this quarter</p>
                          </div>

                          <div className="p-5 bg-white/50">
                            {isDropping && (
                              <div className="mb-4 border-2 border-dashed border-primary/40 bg-primary/5 rounded-lg p-3 text-center text-xs font-medium text-primary animate-in fade-in duration-200">
                                Drop skill here to move it to {q.quarter}
                              </div>
                            )}
                            {!hasSkills && !isDropping && (
                              <div className="border-2 border-dashed border-border rounded-lg p-6 text-center text-xs text-muted-foreground">
                                No skills assigned — drag a skill here from another quarter
                              </div>
                            )}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {q.skills.map((s) => {
                                const SkillIcon = s.icon;
                                const progressPct = s.required > 0 ? Math.round((s.current / s.required) * 100) : 0;
                                const targetPct = s.required > 0 ? Math.round((s.targetLevel / s.required) * 100) : 0;
                                const isDragging = dragSkill?.skill === s.skill;
                                return (
                                  <div
                                    key={s.skill}
                                    draggable
                                    onDragStart={(e) => {
                                      e.dataTransfer.effectAllowed = "move";
                                      e.dataTransfer.setData("text/plain", s.skill);
                                      handleDragStart(s.skill, qi);
                                    }}
                                    onDragEnd={handleDragEnd}
                                    className={`border rounded-lg p-4 transition-all cursor-grab active:cursor-grabbing select-none bg-white ${
                                      isDragging
                                        ? "opacity-40 scale-95 border-primary/50 shadow-inner"
                                        : "hover:shadow-sm hover:border-primary/30"
                                    }`}
                                    data-testid={`direction-skill-drag-${s.skill}`}
                                  >
                                    <div className="flex items-start justify-between mb-3">
                                      <div className="flex items-center gap-2">
                                        <GripVertical className="w-4 h-4 text-muted-foreground/40 flex-shrink-0 cursor-grab active:cursor-grabbing" />
                                        <div className={`w-8 h-8 rounded-lg ${colors.light} flex items-center justify-center`}>
                                          <SkillIcon className={`w-4 h-4 ${colors.text}`} />
                                        </div>
                                        <div>
                                          <h4 className="font-semibold text-sm">{s.skill}</h4>
                                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold uppercase ${
                                            s.priority === "High" ? "bg-red-100 text-red-700" :
                                            s.priority === "Medium" ? "bg-amber-100 text-amber-700" :
                                            "bg-sky-100 text-sky-700"
                                          }`}>
                                            {s.priority} priority
                                          </span>
                                        </div>
                                      </div>
                                    </div>

                                    <div className="mb-3">
                                      <div className="flex justify-between text-xs text-muted-foreground mb-1">
                                        <span>Current: {s.current}%</span>
                                        <span>Target: {s.required}%</span>
                                      </div>
                                      <div className="h-2.5 bg-border rounded-full relative overflow-hidden">
                                        <div className="absolute top-0 left-0 h-full bg-accent rounded-full z-10 transition-all" style={{ width: `${progressPct}%` }} />
                                        <div className={`absolute top-0 left-0 h-full ${colors.accent} opacity-30 rounded-full`} style={{ width: `${targetPct}%` }} />
                                      </div>
                                      <div className="flex justify-between text-[10px] mt-1">
                                        <span className="text-accent font-semibold">Now: {s.current}%</span>
                                        <span className={`${colors.text} font-semibold`}>Q{qi + 1} goal: {s.targetLevel}%</span>
                                      </div>
                                    </div>

                                    <div className="space-y-1.5">
                                      <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Suggested Activities</div>
                                      {s.activities.map((act, ai) => (
                                        <a
                                          key={ai}
                                          href={act.url}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="flex items-start gap-2 text-xs text-primary hover:text-primary/80 hover:underline transition-colors group"
                                          data-testid={`direction-activity-${s.skill}-${ai}`}
                                        >
                                          <ExternalLink className="w-3 h-3 mt-0.5 text-primary/50 group-hover:text-primary flex-shrink-0" />
                                          <span>{act.name}</span>
                                        </a>
                                      ))}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {directionGaps.every(g => g.priority === "Met") && (
            <div className="bg-emerald-50 border-2 border-emerald-200 rounded-xl p-6 text-center" data-testid="direction-ready">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
              <h3 className="font-display font-bold text-lg text-emerald-800 mb-1">You're Ready!</h3>
              <p className="text-sm text-emerald-700">
                You have all the skills needed for this career direction. Keep an eye on the Role Library for matching openings.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
