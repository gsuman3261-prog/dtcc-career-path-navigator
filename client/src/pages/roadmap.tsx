import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { api } from "@/lib/api";
import { useUser } from "@/lib/user-context";
import { ChevronRight, Star, ArrowRight, Sparkles, BookOpen } from "lucide-react";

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

export default function Roadmap() {
  const { currentUser, setTargetRoleId } = useUser();
  const [, navigate] = useLocation();
  const [expandedDept, setExpandedDept] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<number | null>(null);

  const { data: roles = [], isLoading } = useQuery({
    queryKey: ["/api/roles"],
    queryFn: api.roles.list,
  });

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
                      onClick={() => setSelectedNode(selectedNode === role.id ? null : role.id)}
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
                                setSelectedNode(selectedNode === role.id ? null : role.id);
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
    </div>
  );
}
