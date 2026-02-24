import { useMemo, useState, useCallback, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { api } from "@/lib/api";
import { useUser } from "@/lib/user-context";
import { ChevronRight, Star, ArrowRight, Sparkles, BookOpen, CalendarDays, Target, CheckCircle2, Clock, TrendingUp, GraduationCap, Users, Briefcase, Award, ExternalLink, GripVertical, RotateCcw } from "lucide-react";

interface ActivityItem {
  name: string;
  url: string;
}

const LEVEL_LABELS: Record<number, string> = {
  1: "Senior Analyst",
  2: "Senior Associate",
  3: "Associate Director",
  4: "Director / Executive Director",
};

const LEVEL_COLORS: Record<number, { bg: string; border: string; text: string; accent: string }> = {
  1: { bg: "bg-emerald-50", border: "border-emerald-200", text: "text-emerald-700", accent: "bg-emerald-500" },
  2: { bg: "bg-blue-50", border: "border-blue-200", text: "text-blue-700", accent: "bg-blue-500" },
  3: { bg: "bg-violet-50", border: "border-violet-200", text: "text-violet-700", accent: "bg-violet-500" },
  4: { bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-700", accent: "bg-amber-500" },
};

const ACTIVITY_SUGGESTIONS: Record<string, { icon: any; activities: ActivityItem[] }> = {
  "Java": { icon: GraduationCap, activities: [
    { name: "Complete Advanced Java Certification", url: "https://www.coursera.org/specializations/java-programming" },
    { name: "Java Microservices with Spring Boot", url: "https://www.udemy.com/course/microservices-with-spring-boot-and-spring-cloud/" },
    { name: "Effective Java - Best Practices", url: "https://www.linkedin.com/learning/advanced-java-programming-2" },
  ]},
  "Python": { icon: GraduationCap, activities: [
    { name: "Python for Data Analysis", url: "https://www.coursera.org/learn/python-data-analysis" },
    { name: "Automate the Boring Stuff with Python", url: "https://www.udemy.com/course/automate/" },
    { name: "Python Professional Certificate", url: "https://www.edx.org/professional-certificate/python-data-science" },
  ]},
  "SQL": { icon: GraduationCap, activities: [
    { name: "Advanced SQL for Data Scientists", url: "https://www.coursera.org/learn/advanced-sql" },
    { name: "SQL Performance Tuning", url: "https://www.linkedin.com/learning/advanced-sql-for-query-tuning-and-performance-optimization" },
    { name: "SQL Certification Prep", url: "https://www.w3schools.com/sql/sql_certification.asp" },
  ]},
  "Cloud (AWS/Azure)": { icon: GraduationCap, activities: [
    { name: "AWS Solutions Architect Certification", url: "https://aws.amazon.com/certification/certified-solutions-architect-associate/" },
    { name: "Azure Fundamentals (AZ-900)", url: "https://learn.microsoft.com/en-us/certifications/azure-fundamentals/" },
    { name: "Cloud Security Best Practices", url: "https://www.coursera.org/learn/cloud-security" },
  ]},
  "Agile/Scrum": { icon: Users, activities: [
    { name: "Certified Scrum Master (CSM)", url: "https://www.scrumalliance.org/get-certified/scrum-master-track/certified-scrummaster" },
    { name: "Agile with Atlassian Jira", url: "https://www.coursera.org/learn/agile-atlassian-jira" },
    { name: "SAFe Agilist Certification", url: "https://scaledagile.com/training/leading-safe/" },
  ]},
  "Communication": { icon: Users, activities: [
    { name: "Business Communication Skills", url: "https://www.coursera.org/specializations/business-english-networking" },
    { name: "Executive Presentation Skills", url: "https://www.linkedin.com/learning/executive-presence-on-video-calls" },
    { name: "Effective Business Writing", url: "https://www.edx.org/learn/business-writing" },
  ]},
  "Team Leadership": { icon: Users, activities: [
    { name: "Leadership Development Program", url: "https://www.coursera.org/specializations/leading-teams" },
    { name: "Coaching Skills for Managers", url: "https://www.linkedin.com/learning/coaching-skills-for-leaders-and-managers" },
    { name: "Strategic Leadership & Management", url: "https://www.coursera.org/specializations/strategic-leadership" },
  ]},
  "Financial Markets": { icon: Briefcase, activities: [
    { name: "Financial Markets (Yale)", url: "https://www.coursera.org/learn/financial-markets-global" },
    { name: "SIE Exam Prep", url: "https://www.kaplanfinancial.com/securities/sie" },
    { name: "Capital Markets Overview", url: "https://www.linkedin.com/learning/financial-markets-and-institutions" },
  ]},
  "Regulatory Knowledge": { icon: Briefcase, activities: [
    { name: "Securities Industry Essentials", url: "https://www.finra.org/registration-exams-ce/qualification-exams/securities-industry-essentials-exam" },
    { name: "Financial Regulation Fundamentals", url: "https://www.coursera.org/learn/financial-regulation" },
    { name: "Compliance & Risk Management", url: "https://www.edx.org/learn/compliance" },
  ]},
  "Stakeholder Management": { icon: Users, activities: [
    { name: "Stakeholder Management Strategy", url: "https://www.coursera.org/learn/stakeholder-management" },
    { name: "Influencing Without Authority", url: "https://www.linkedin.com/learning/influencing-others" },
    { name: "Negotiation & Conflict Resolution", url: "https://www.coursera.org/learn/negotiation" },
  ]},
  "Strategic Planning": { icon: TrendingUp, activities: [
    { name: "Business Strategy Specialization", url: "https://www.coursera.org/specializations/business-strategy" },
    { name: "Strategic Thinking Skills", url: "https://www.linkedin.com/learning/strategic-thinking" },
    { name: "OKRs & Goal Setting", url: "https://www.coursera.org/learn/objectives-key-results" },
  ]},
  "Product Strategy": { icon: TrendingUp, activities: [
    { name: "Product Management Certification", url: "https://www.coursera.org/professional-certificates/google-product-management" },
    { name: "Digital Product Management", url: "https://www.coursera.org/specializations/uva-darden-digital-product-management" },
    { name: "Product-Led Growth Strategy", url: "https://www.linkedin.com/learning/product-management-building-a-product-strategy" },
  ]},
  "Cybersecurity": { icon: Award, activities: [
    { name: "CompTIA Security+ Certification", url: "https://www.comptia.org/certifications/security" },
    { name: "Cybersecurity Specialization", url: "https://www.coursera.org/specializations/cyber-security" },
    { name: "CISSP Certification Prep", url: "https://www.isc2.org/certifications/cissp" },
  ]},
  "Blockchain/DLT": { icon: GraduationCap, activities: [
    { name: "Blockchain Specialization", url: "https://www.coursera.org/specializations/blockchain" },
    { name: "Ethereum & Smart Contracts", url: "https://www.udemy.com/course/ethereum-and-solidity-the-complete-developers-guide/" },
    { name: "DLT in Financial Services", url: "https://www.edx.org/learn/blockchain/the-linux-foundation-blockchain-understanding-its-uses-and-implications" },
  ]},
  "Digital Assets": { icon: GraduationCap, activities: [
    { name: "Digital Assets & Tokenization", url: "https://www.coursera.org/learn/digital-assets" },
    { name: "Crypto & Digital Assets Overview", url: "https://www.linkedin.com/learning/cryptocurrency-foundations" },
    { name: "DTCC Digital Assets Working Group", url: "https://www.dtcc.com/dtcc-connection/articles/2023/september/06/digital-assets" },
  ]},
  "Data Analysis": { icon: GraduationCap, activities: [
    { name: "Google Data Analytics Certificate", url: "https://www.coursera.org/professional-certificates/google-data-analytics" },
    { name: "Data Visualization with Tableau", url: "https://www.coursera.org/specializations/data-visualization" },
    { name: "Excel to SQL for Data Analysis", url: "https://www.linkedin.com/learning/transition-from-excel-to-sql" },
  ]},
  "Risk Modeling": { icon: Briefcase, activities: [
    { name: "FRM Certification Prep", url: "https://www.garp.org/frm" },
    { name: "Risk Management Specialization", url: "https://www.coursera.org/specializations/financialengineering" },
    { name: "Quantitative Risk Analysis", url: "https://www.edx.org/learn/risk-management" },
  ]},
  "Budget Management": { icon: Briefcase, activities: [
    { name: "Financial Planning & Budgeting", url: "https://www.coursera.org/learn/financial-planning-budgeting" },
    { name: "Corporate Finance Fundamentals", url: "https://www.linkedin.com/learning/corporate-finance-foundations" },
    { name: "Cost Management Strategies", url: "https://www.edx.org/learn/corporate-finance" },
  ]},
  "Project Management": { icon: Award, activities: [
    { name: "Google Project Management Certificate", url: "https://www.coursera.org/professional-certificates/google-project-management" },
    { name: "PMP Certification Prep", url: "https://www.pmi.org/certifications/project-management-pmp" },
    { name: "Project Management Fundamentals", url: "https://www.linkedin.com/learning/project-management-foundations-4" },
  ]},
  "Process Improvement": { icon: TrendingUp, activities: [
    { name: "Lean Six Sigma Green Belt", url: "https://www.coursera.org/specializations/six-sigma-green-belt" },
    { name: "Business Process Management", url: "https://www.linkedin.com/learning/business-process-improvement" },
    { name: "Continuous Improvement Foundations", url: "https://www.edx.org/learn/process-improvement" },
  ]},
};

function getActivitiesForSkill(skill: string): { icon: any; activities: ActivityItem[] } {
  if (ACTIVITY_SUGGESTIONS[skill]) return ACTIVITY_SUGGESTIONS[skill];
  return { icon: GraduationCap, activities: [
    { name: `${skill} online course`, url: `https://www.coursera.org/search?query=${encodeURIComponent(skill)}` },
    { name: `Hands-on ${skill} project`, url: `https://www.linkedin.com/learning/search?keywords=${encodeURIComponent(skill)}` },
    { name: `Find a ${skill} mentor`, url: `https://www.udemy.com/courses/search/?q=${encodeURIComponent(skill)}` },
  ]};
}

interface QuarterPlan {
  quarter: string;
  label: string;
  focus: string;
  skills: { skill: string; current: number; required: number; gap: number; priority: string; targetLevel: number; activities: ActivityItem[]; icon: any }[];
}

function buildQuarterlyPlan(
  gaps: { skill: string; current: number; required: number; gap: number; priority: string }[],
): QuarterPlan[] {
  const activeGaps = gaps.filter(g => g.gap > 0).sort((a, b) => b.gap - a.gap);
  if (activeGaps.length === 0) return [];

  const totalQuarters = Math.max(2, Math.min(4, Math.ceil(activeGaps.length / 2)));
  const quarters: QuarterPlan[] = [];

  const quarterLabels = ["Q1", "Q2", "Q3", "Q4"];
  const quarterFocus = [
    "Foundation & Quick Wins",
    "Core Skill Building",
    "Advanced Development",
    "Mastery & Leadership",
  ];

  const skillsPerQuarter = Math.ceil(activeGaps.length / totalQuarters);

  for (let q = 0; q < totalQuarters; q++) {
    const start = q * skillsPerQuarter;
    const end = Math.min(start + skillsPerQuarter, activeGaps.length);
    const quarterSkills = activeGaps.slice(start, end);

    const skills = quarterSkills.map(g => {
      const increment = Math.min(g.gap, Math.ceil(g.gap * ((q + 1) / totalQuarters)));
      const targetLevel = Math.min(g.required, g.current + increment);
      const { icon, activities } = getActivitiesForSkill(g.skill);
      return {
        ...g,
        targetLevel,
        activities: activities.slice(0, 2),
        icon,
      };
    });

    quarters.push({
      quarter: quarterLabels[q],
      label: `Quarter ${q + 1}`,
      focus: quarterFocus[q],
      skills,
    });
  }

  return quarters;
}

export default function Roadmap() {
  const { currentUser, setTargetRoleId, targetRoleId: sharedTargetId } = useUser();
  const [, navigate] = useLocation();
  const [expandedDept, setExpandedDept] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<number | null>(null);
  const { currentUserId } = useUser();

  const { data: roles = [], isLoading } = useQuery({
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

  const targetRole = useMemo(() => {
    if (!sharedTargetId) return null;
    return roles.find((r: any) => r.id === sharedTargetId);
  }, [sharedTargetId, roles]);

  const skillGaps = useMemo(() => {
    if (!targetRole) return [];
    return Object.entries(targetRole.skills)
      .map(([skill, req]: [string, any]) => {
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
  }, [targetRole, userSkills]);

  const defaultPlan = useMemo(() => buildQuarterlyPlan(skillGaps), [skillGaps]);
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

    const source = customPlan || defaultPlan;
    const plan: QuarterPlan[] = source.map(q => ({
      ...q,
      skills: q.skills.map(s => ({ ...s, activities: [...s.activities] })),
    }));
    const fromQ = plan[dragSkill.fromQuarter];
    const toQ = plan[toQuarter];

    const skillIndex = fromQ.skills.findIndex(s => s.skill === dragSkill.skill);
    if (skillIndex === -1) { setDragSkill(null); return; }

    const [movedSkill] = fromQ.skills.splice(skillIndex, 1);
    toQ.skills.push(movedSkill);

    setCustomPlan(plan);
    setIsCustomized(true);
    setDragSkill(null);
  }, [dragSkill, customPlan, defaultPlan]);

  const handleDragEnd = useCallback(() => {
    setDragSkill(null);
    setDropTarget(null);
  }, []);

  const resetPlan = useCallback(() => {
    setCustomPlan(null);
    setIsCustomized(false);
  }, []);

  const currentRole = useMemo(() => {
    if (!currentUser?.currentRoleId) return null;
    return roles.find((r: any) => r.id === currentUser.currentRoleId);
  }, [currentUser, roles]);

  const departments = useMemo(() => {
    const deptMap: Record<string, any[]> = {};
    roles.forEach((r: any) => {
      if (!deptMap[r.dept]) deptMap[r.dept] = [];
      deptMap[r.dept].push(r);
    });
    Object.values(deptMap).forEach((arr) => arr.sort((a: any, b: any) => a.level - b.level));
    return deptMap;
  }, [roles]);

  const currentDept = currentRole?.dept || "";

  const sameDeptPath = useMemo(() => {
    if (!currentRole) return [];
    const deptRoles = departments[currentDept] || [];
    return deptRoles.filter((r: any) => r.level >= currentRole.level).sort((a: any, b: any) => a.level - b.level);
  }, [currentRole, departments, currentDept]);

  const crossDeptOpportunities = useMemo(() => {
    if (!currentRole) return {};
    const result: Record<string, any[]> = {};
    Object.entries(departments).forEach(([dept, deptRoles]) => {
      if (dept === currentDept) return;
      const reachable = deptRoles.filter((r: any) => r.level >= currentRole.level && r.level <= currentRole.level + 1);
      if (reachable.length > 0) {
        result[dept] = reachable.sort((a: any, b: any) => a.level - b.level);
      }
    });
    return result;
  }, [currentRole, departments, currentDept]);

  const getSkillOverlap = (role: any) => {
    if (!currentRole) return { shared: 0, total: 0, pct: 0 };
    const currentSkills = new Set(Object.keys(currentRole.skills ?? {}));
    const targetSkills = Object.keys(role.skills ?? {});
    if (targetSkills.length === 0) return { shared: 0, total: 0, pct: 0 };
    const shared = targetSkills.filter((s) => currentSkills.has(s)).length;
    return { shared, total: targetSkills.length, pct: Math.round((shared / targetSkills.length) * 100) };
  };

  const selectedRoleData = roles.find((r: any) => r.id === selectedNode);

  if (isLoading) {
    return <div className="text-center text-muted-foreground py-20">Loading roadmap...</div>;
  }

  if (!currentRole) {
    return (
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
        <h1 className="font-display text-3xl font-bold mb-2">Career Roadmap</h1>
        <div className="text-center p-12 bg-secondary/50 border border-dashed rounded-xl text-muted-foreground mt-8">
          <Star className="w-12 h-12 mx-auto mb-3 opacity-20" />
          Select a user from the header to see their career roadmap.
        </div>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h1 className="font-display text-3xl font-bold mb-2">Career Roadmap</h1>
      <p className="text-muted-foreground mb-8">
        Explore all possible career paths from your current role across departments.
      </p>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <div className="bg-white border rounded-xl p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center text-xl">
                {currentRole.icon}
              </div>
              <div>
                <div className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Your Current Position</div>
                <h2 className="font-display font-bold text-lg leading-tight">{currentRole.title}</h2>
                <div className="text-xs text-muted-foreground">{currentRole.dept} &middot; {currentRole.corporateTitle}</div>
              </div>
            </div>

            <h3 className="font-display font-bold text-base mb-4 flex items-center gap-2">
              <ArrowRight className="w-4 h-4 text-primary" /> Progression in {currentDept}
            </h3>

            <div className="relative">
              <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary via-primary/50 to-primary/20" />
              <div className="space-y-4">
                {sameDeptPath.map((role: any, i: number) => {
                  const isCurrent = role.id === currentRole.id;
                  const colors = LEVEL_COLORS[role.level] || LEVEL_COLORS[1];
                  const overlap = !isCurrent ? getSkillOverlap(role) : null;
                  return (
                    <div
                      key={role.id}
                      className={`relative pl-12 cursor-pointer group`}
                      onClick={() => {
                        const newSelected = selectedNode === role.id ? null : role.id;
                        setSelectedNode(newSelected);
                        if (!isCurrent && newSelected) {
                          setTargetRoleId(role.id);
                        }
                      }}
                      data-testid={`roadmap-node-${role.id}`}
                    >
                      <div className={`absolute left-3 top-4 w-5 h-5 rounded-full border-2 flex items-center justify-center z-10 ${
                        isCurrent
                          ? "bg-primary border-primary"
                          : selectedNode === role.id
                          ? `${colors.accent} border-white`
                          : `bg-white ${colors.border}`
                      }`}>
                        {isCurrent && <div className="w-2 h-2 bg-white rounded-full" />}
                      </div>

                      <div className={`p-4 rounded-xl border-2 transition-all ${
                        isCurrent
                          ? "border-primary bg-primary/5 shadow-md shadow-primary/10"
                          : selectedNode === role.id
                          ? `${colors.border} ${colors.bg} shadow-md`
                          : `border-border bg-white hover:${colors.border} hover:shadow-sm`
                      }`}>
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-lg">{role.icon}</span>
                              <h4 className="font-display font-bold text-sm leading-tight">{role.title}</h4>
                            </div>
                            <div className="flex items-center gap-2 mt-1.5">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${colors.bg} ${colors.text}`}>
                                {role.corporateTitle}
                              </span>
                              <span className="text-[11px] text-muted-foreground">{role.yrs}</span>
                            </div>
                          </div>
                          {isCurrent && (
                            <span className="px-2.5 py-1 bg-primary text-primary-foreground rounded-full text-[10px] font-bold uppercase tracking-wider">
                              You are here
                            </span>
                          )}
                        </div>

                        {overlap && (
                          <div className="mt-3 pt-3 border-t flex items-center gap-3">
                            <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
                              <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${overlap.pct}%` }} />
                            </div>
                            <span className="text-[11px] font-semibold text-muted-foreground whitespace-nowrap">
                              {overlap.pct}% skill match
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="bg-white border rounded-xl p-6 shadow-sm">
            <h3 className="font-display font-bold text-base mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" /> Cross-Department Opportunities
            </h3>
            <p className="text-sm text-muted-foreground mb-6">
              Roles in other departments that match your experience level.
            </p>

            {Object.keys(crossDeptOpportunities).length === 0 ? (
              <div className="text-center p-6 text-muted-foreground border border-dashed rounded-lg bg-secondary/50">
                No lateral moves available at your current level.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(crossDeptOpportunities).map(([dept, deptRoles]) => (
                  <div
                    key={dept}
                    className={`border rounded-xl overflow-hidden transition-all cursor-pointer ${
                      expandedDept === dept ? "border-primary shadow-md" : "border-border hover:border-primary/40"
                    }`}
                    onClick={() => setExpandedDept(expandedDept === dept ? null : dept)}
                    data-testid={`cross-dept-${dept}`}
                  >
                    <div className="p-4 flex items-center justify-between">
                      <div>
                        <div className="font-display font-bold text-sm">{dept}</div>
                        <div className="text-xs text-muted-foreground">{deptRoles.length} reachable role{deptRoles.length > 1 ? 's' : ''}</div>
                      </div>
                      <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform ${expandedDept === dept ? 'rotate-90' : ''}`} />
                    </div>
                    {expandedDept === dept && (
                      <div className="border-t bg-secondary/30 p-3 space-y-2 animate-in slide-in-from-top-2 duration-200">
                        {deptRoles.map((role: any) => {
                          const overlap = getSkillOverlap(role);
                          const colors = LEVEL_COLORS[role.level] || LEVEL_COLORS[1];
                          return (
                            <div
                              key={role.id}
                              className={`p-3 bg-white rounded-lg border cursor-pointer transition-all hover:shadow-sm ${
                                selectedNode === role.id ? "border-primary shadow-sm" : "border-border"
                              }`}
                              onClick={(e) => {
                                e.stopPropagation();
                                const newSelected = selectedNode === role.id ? null : role.id;
                                setSelectedNode(newSelected);
                                if (newSelected) {
                                  setTargetRoleId(role.id);
                                }
                              }}
                              data-testid={`cross-role-${role.id}`}
                            >
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-lg">{role.icon}</span>
                                <div>
                                  <h4 className="font-bold text-sm leading-tight">{role.title}</h4>
                                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${colors.bg} ${colors.text}`}>
                                    {role.corporateTitle}
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
                                  <div className="h-full bg-primary rounded-full" style={{ width: `${overlap.pct}%` }} />
                                </div>
                                <span className="text-[10px] font-semibold text-muted-foreground">{overlap.pct}% match</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white border rounded-xl p-6 shadow-sm">
            <h3 className="font-display font-bold text-base mb-4">Career Levels at DTCC</h3>
            <div className="space-y-3">
              {Object.entries(LEVEL_LABELS).map(([lvl, label]) => {
                const level = parseInt(lvl);
                const colors = LEVEL_COLORS[level];
                const isCurrent = currentRole.level === level;
                const count = roles.filter((r: any) => r.level === level).length;
                return (
                  <div
                    key={lvl}
                    className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                      isCurrent ? `${colors.border} ${colors.bg}` : "border-transparent"
                    }`}
                    data-testid={`level-indicator-${lvl}`}
                  >
                    <div className={`w-3 h-3 rounded-full ${colors.accent}`} />
                    <div className="flex-1">
                      <div className={`text-sm font-semibold ${isCurrent ? colors.text : ''}`}>{label}</div>
                      <div className="text-[11px] text-muted-foreground">{count} role{count !== 1 ? 's' : ''}</div>
                    </div>
                    {isCurrent && (
                      <span className="text-[10px] font-bold text-primary uppercase tracking-wider">Current</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {selectedRoleData && (
            <div className="bg-white border border-primary rounded-xl p-6 shadow-md animate-in zoom-in-95 duration-300" data-testid="roadmap-detail">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center text-xl">
                  {selectedRoleData.icon}
                </div>
                <div>
                  <h3 className="font-display font-bold text-sm leading-tight">{selectedRoleData.title}</h3>
                  <div className="text-xs text-muted-foreground">{selectedRoleData.dept}</div>
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Corporate Title</span>
                  <span className="font-semibold">{selectedRoleData.corporateTitle}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Experience</span>
                  <span className="font-semibold">{selectedRoleData.yrs}</span>
                </div>
                {(() => {
                  const overlap = getSkillOverlap(selectedRoleData);
                  return (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Skill Match</span>
                      <span className="font-semibold text-primary">{overlap.shared}/{overlap.total} skills ({overlap.pct}%)</span>
                    </div>
                  );
                })()}
              </div>

              <div className="mb-4">
                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Required Skills</div>
                <div className="flex flex-wrap gap-1.5">
                  {Object.keys(selectedRoleData.skills ?? {}).map((skill: string) => {
                    const hasSkill = currentRole && (currentRole.skills ?? {})[skill];
                    return (
                      <span
                        key={skill}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          hasSkill
                            ? "bg-primary/10 text-primary border border-primary/20"
                            : "bg-destructive/5 text-destructive border border-destructive/20"
                        }`}
                      >
                        {hasSkill ? "✓" : "+"} {skill}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setTargetRoleId(selectedRoleData.id);
                    navigate(`/gap-analysis`);
                  }}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-primary text-primary-foreground rounded-lg text-xs font-bold hover:bg-primary/90 transition-colors"
                  data-testid="btn-roadmap-gap-analysis"
                >
                  <BookOpen className="w-3.5 h-3.5" /> Gap Analysis
                </button>
                <button
                  onClick={() => {
                    setTargetRoleId(selectedRoleData.id);
                    navigate(`/career-path`);
                  }}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-secondary text-secondary-foreground rounded-lg text-xs font-bold hover:bg-secondary/80 transition-colors border"
                  data-testid="btn-roadmap-career-path"
                >
                  <ArrowRight className="w-3.5 h-3.5" /> Career Path
                </button>
              </div>
            </div>
          )}

          {!selectedNode && (
            <div className="bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/20 rounded-xl p-6">
              <h3 className="font-display font-bold text-sm mb-3 text-primary">How to use this roadmap</h3>
              <div className="space-y-3 text-xs text-muted-foreground">
                <div className="flex gap-2">
                  <span className="font-bold text-primary">1.</span>
                  <span>Your current role is highlighted at the top of your department's progression ladder.</span>
                </div>
                <div className="flex gap-2">
                  <span className="font-bold text-primary">2.</span>
                  <span>Click any role to see skill requirements and how they compare to your current skills.</span>
                </div>
                <div className="flex gap-2">
                  <span className="font-bold text-primary">3.</span>
                  <span>Explore cross-department opportunities for lateral career moves.</span>
                </div>
                <div className="flex gap-2">
                  <span className="font-bold text-primary">4.</span>
                  <span>Use "Gap Analysis" on any role to see exactly what skills to develop.</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {targetRole && quarterlyPlan.length > 0 && (
        <div className="mt-8 animate-in fade-in slide-in-from-bottom-4 duration-500" data-testid="quarterly-plan-section">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <CalendarDays className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold">Quarterly Development Plan</h2>
              <p className="text-sm text-muted-foreground">
                Your personalized plan to reach <span className="font-semibold text-foreground">{targetRole.title}</span>
                <span className="mx-1.5">&middot;</span>
                <span>{targetRole.dept}</span>
                <span className="mx-1.5">&middot;</span>
                <span>{targetRole.yrs} experience</span>
              </p>
            </div>
          </div>

          <div className="bg-white border rounded-xl p-5 shadow-sm mb-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-6">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-primary" />
                  <span className="text-sm"><span className="font-semibold">{skillGaps.filter(g => g.gap > 0).length}</span> skills to develop</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary" />
                  <span className="text-sm"><span className="font-semibold">{quarterlyPlan.length} quarters</span> estimated timeline</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span className="text-sm"><span className="font-semibold">{skillGaps.filter(g => g.priority === "Met").length}</span> skills already met</span>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-amber-500" />
                  <span className="text-sm"><span className="font-semibold">{skillGaps.filter(g => g.priority === "High").length}</span> high priority gaps</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {isCustomized && (
                  <button
                    onClick={resetPlan}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground bg-secondary hover:bg-secondary/80 rounded-lg border transition-colors"
                    data-testid="btn-reset-plan"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset to suggested
                  </button>
                )}
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/5 border border-primary/20 rounded-lg">
                  <GripVertical className="w-3 h-3 text-primary" />
                  <span className="text-[11px] font-medium text-primary">Drag skills between quarters to customize</span>
                </div>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-primary via-primary/50 to-emerald-500 hidden lg:block" />

            <div className="space-y-6">
              {quarterlyPlan.map((q, qi) => {
                const quarterColors = [
                  { bg: "bg-sky-50", border: "border-sky-200", text: "text-sky-700", accent: "bg-sky-500", light: "bg-sky-100" },
                  { bg: "bg-violet-50", border: "border-violet-200", text: "text-violet-700", accent: "bg-violet-500", light: "bg-violet-100" },
                  { bg: "bg-teal-50", border: "border-teal-200", text: "text-teal-700", accent: "bg-teal-500", light: "bg-teal-100" },
                  { bg: "bg-emerald-50", border: "border-emerald-200", text: "text-emerald-700", accent: "bg-emerald-500", light: "bg-emerald-100" },
                ];
                const colors = quarterColors[qi] || quarterColors[0];

                const isDropping = dropTarget === qi;
                const hasSkills = q.skills.length > 0;

                return (
                  <div key={q.quarter} className="relative lg:pl-14" data-testid={`quarter-${q.quarter}`}>
                    <div className={`absolute left-4 top-6 w-5 h-5 rounded-full ${colors.accent} border-2 border-white shadow-md z-10 hidden lg:flex items-center justify-center`}>
                      <span className="text-[8px] font-bold text-white">{qi + 1}</span>
                    </div>

                    <div
                      className={`bg-white border-2 rounded-xl shadow-sm overflow-hidden transition-all ${
                        isDropping
                          ? "border-primary ring-2 ring-primary/20 shadow-lg"
                          : colors.border
                      }`}
                      onDragOver={(e) => handleDragOver(e, qi)}
                      onDragLeave={handleDragLeave}
                      onDrop={(e) => handleDrop(e, qi)}
                      data-testid={`quarter-drop-${q.quarter}`}
                    >
                      <div className={`${colors.bg} px-6 py-4 flex items-center justify-between`}>
                        <div className="flex items-center gap-3">
                          <span className={`px-3 py-1 rounded-full text-sm font-bold ${colors.accent} text-white`}>
                            {q.quarter}
                          </span>
                          <div>
                            <h3 className={`font-display font-bold text-base ${colors.text}`}>{q.focus}</h3>
                            <p className="text-xs text-muted-foreground">{q.skills.length} skill{q.skills.length > 1 ? "s" : ""} to develop this quarter</p>
                          </div>
                        </div>
                      </div>

                      <div className="p-6">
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
                            const Icon = s.icon;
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
                                className={`border rounded-lg p-4 transition-all cursor-grab active:cursor-grabbing select-none ${
                                  isDragging
                                    ? "opacity-40 scale-95 border-primary/50 shadow-inner"
                                    : "hover:shadow-sm hover:border-primary/30"
                                }`}
                                data-testid={`plan-skill-${s.skill}`}
                              >
                                <div className="flex items-start justify-between mb-3">
                                  <div className="flex items-center gap-2">
                                    <GripVertical className="w-4 h-4 text-muted-foreground/40 flex-shrink-0 cursor-grab active:cursor-grabbing" />
                                    <div className={`w-8 h-8 rounded-lg ${colors.light} flex items-center justify-center`}>
                                      <Icon className={`w-4 h-4 ${colors.text}`} />
                                    </div>
                                    <div>
                                      <h4 className="font-semibold text-sm">{s.skill}</h4>
                                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold uppercase ${
                                        s.priority === "High" ? "bg-red-100 text-red-700" :
                                        s.priority === "Medium" ? "bg-amber-100 text-amber-700" :
                                        "bg-blue-100 text-blue-700"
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
                                  {s.activities.map((activity, ai) => (
                                    <a
                                      key={ai}
                                      href={activity.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="flex items-start gap-2 text-xs text-primary hover:text-primary/80 hover:underline transition-colors group"
                                      data-testid={`activity-${s.skill}-${ai}`}
                                    >
                                      <ExternalLink className="w-3 h-3 mt-0.5 text-primary/50 group-hover:text-primary flex-shrink-0" />
                                      <span>{activity.name}</span>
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

              <div className="relative lg:pl-14" data-testid="quarter-goal">
                <div className="absolute left-4 top-6 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white shadow-md z-10 hidden lg:flex items-center justify-center">
                  <CheckCircle2 className="w-3 h-3 text-white" />
                </div>
                <div className="bg-gradient-to-r from-emerald-50 to-primary/5 border-2 border-emerald-200 rounded-xl p-6 shadow-sm">
                  <div className="flex items-center gap-3">
                    <Award className="w-8 h-8 text-emerald-500" />
                    <div>
                      <h3 className="font-display font-bold text-base text-emerald-700">Goal: {targetRole.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        Complete all quarters to be fully prepared for your target role in {targetRole.dept}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {!targetRole && (
        <div className="mt-8 bg-gradient-to-br from-primary/5 to-accent/5 border border-dashed border-primary/30 rounded-xl p-8 text-center" data-testid="no-target-plan">
          <CalendarDays className="w-10 h-10 mx-auto mb-3 text-primary/30" />
          <h3 className="font-display font-bold text-lg mb-2">Quarterly Development Plan</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Set a target role from the Role Library or click a role above to generate your personalized quarterly skill development plan.
          </p>
        </div>
      )}
    </div>
  );
}
