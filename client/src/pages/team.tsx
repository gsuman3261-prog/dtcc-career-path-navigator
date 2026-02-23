import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { api } from "@/lib/api";
import { useUser } from "@/lib/user-context";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, AlertTriangle, BookOpen, ExternalLink, ChevronDown, ChevronUp, TrendingUp, ShieldAlert, Briefcase } from "lucide-react";

export default function TeamDashboard() {
  const { currentUserId } = useUser();
  const [, setLocation] = useLocation();
  const [expandedMember, setExpandedMember] = useState<number | null>(null);
  const [selectedSkillFilter, setSelectedSkillFilter] = useState<string>("all");

  const { data: managerCheck, isLoading: checkingManager } = useQuery({
    queryKey: ["/api/is-manager", currentUserId],
    queryFn: () => api.team.isManager(currentUserId),
  });

  const { data: teamMembers = [], isLoading } = useQuery({
    queryKey: ["/api/team", currentUserId],
    queryFn: () => api.team.getMembers(currentUserId),
    staleTime: 0,
    refetchInterval: 10000,
    refetchOnWindowFocus: true,
  });

  const { data: openRoles = [] } = useQuery({
    queryKey: ["/api/open-roles", currentUserId],
    queryFn: () => api.team.getOpenRoles(currentUserId),
  });

  const { data: allCourses = [] } = useQuery({
    queryKey: ["/api/courses"],
    queryFn: api.courses.list,
  });

  const teamSkillAnalysis = useMemo(() => {
    if (teamMembers.length === 0) return { allSkills: [], gaps: [], strengths: [] };

    const skillMap: Record<string, { total: number; count: number; members: { name: string; level: number; avatar: string }[] }> = {};

    teamMembers.forEach((member: any) => {
      if (member.role?.skills) {
        const requiredSkills = member.role.skills as Record<string, number>;
        const memberSkills: Record<string, number> = {};
        member.skills?.forEach((s: any) => { memberSkills[s.skillName] = s.level; });

        Object.entries(requiredSkills).forEach(([skill, required]) => {
          if (!skillMap[skill]) skillMap[skill] = { total: 0, count: 0, members: [] };
          const current = memberSkills[skill] || 0;
          const gap = Math.max(0, required - current);
          skillMap[skill].total += gap;
          skillMap[skill].count++;
          skillMap[skill].members.push({ name: member.name, level: current, avatar: member.avatar });
        });
      }
    });

    const allSkills = Object.entries(skillMap).map(([name, data]) => ({
      name,
      avgGap: Math.round(data.total / data.count),
      members: data.members,
    })).sort((a, b) => b.avgGap - a.avgGap);

    const gaps = allSkills.filter(s => s.avgGap > 0);
    const strengths = allSkills.filter(s => s.avgGap <= 0);

    return { allSkills, gaps, strengths };
  }, [teamMembers]);

  const uniqueSkills = useMemo(() => {
    const skills = new Set<string>();
    teamMembers.forEach((m: any) => {
      m.skills?.forEach((s: any) => skills.add(s.skillName));
      if (m.role?.skills) Object.keys(m.role.skills).forEach(s => skills.add(s));
    });
    return Array.from(skills).sort();
  }, [teamMembers]);

  const getCoursesForSkill = (skill: string) => {
    return allCourses.filter((c: any) => c.skill === skill);
  };

  if (isLoading || checkingManager) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  if (!managerCheck?.isManager) {
    return (
      <div className="text-center py-20">
        <ShieldAlert className="w-16 h-16 mx-auto text-muted-foreground/40 mb-4" />
        <h2 className="font-display text-2xl font-bold mb-2">Access Restricted</h2>
        <p className="text-muted-foreground mb-4">This page is only available to team managers.</p>
        <button onClick={() => setLocation("/")} className="text-primary hover:underline text-sm font-medium" data-testid="btn-go-home">Go to Role Library</button>
      </div>
    );
  }

  if (teamMembers.length === 0) {
    return (
      <div className="text-center py-20">
        <Users className="w-16 h-16 mx-auto text-muted-foreground/40 mb-4" />
        <h2 className="font-display text-2xl font-bold mb-2">No Team Members</h2>
        <p className="text-muted-foreground">You don't have any direct reports assigned yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight" data-testid="text-team-title">
          Team Skills Dashboard
        </h1>
        <p className="text-muted-foreground mt-1">
          View your team's skill gaps and recommend training courses
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-border p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Users className="w-5 h-5 text-primary" />
            </div>
            <div>
              <div className="text-2xl font-bold font-display" data-testid="text-team-count">{teamMembers.length}</div>
              <div className="text-sm text-muted-foreground">Team Members</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-border p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <div className="text-2xl font-bold font-display" data-testid="text-open-roles-count">{openRoles.length}</div>
              <div className="text-sm text-muted-foreground">Open Roles</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-border p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-500" />
            </div>
            <div>
              <div className="text-2xl font-bold font-display" data-testid="text-gap-count">{teamSkillAnalysis.gaps.length}</div>
              <div className="text-sm text-muted-foreground">Skill Gaps Found</div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-border p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-emerald-500" />
            </div>
            <div>
              <div className="text-2xl font-bold font-display" data-testid="text-strength-count">{teamSkillAnalysis.strengths.length}</div>
              <div className="text-sm text-muted-foreground">Skills on Track</div>
            </div>
          </div>
        </div>
      </div>

      {openRoles.length > 0 && (
        <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-border">
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-blue-600" />
              Open Roles
              <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-medium">{openRoles.length}</span>
            </h2>
            <p className="text-xs text-muted-foreground mt-1">Job vacancies you are currently hiring for</p>
          </div>
          <div className="divide-y divide-border">
            {openRoles.map((role: any) => (
              <div key={role.id} className="px-6 py-4 flex items-center justify-between hover:bg-secondary/30 transition-colors" data-testid={`open-role-${role.id}`}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-lg">
                    {role.icon}
                  </div>
                  <div>
                    <div className="font-semibold text-sm">{role.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {role.dept} · {role.corporateTitle} · Level {role.level}
                    </div>
                    {role.reqNumber && (
                      <div className="text-xs text-blue-600 font-medium mt-0.5">Req #{role.reqNumber}</div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs px-2.5 py-1 rounded-full bg-green-100 text-green-700 font-medium">Open</span>
                  <button
                    onClick={() => setLocation(`/roles/${role.id}`)}
                    className="text-xs px-3 py-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium"
                    data-testid={`btn-view-role-${role.id}`}
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            Team Members Overview
          </h2>
        </div>
        <div className="divide-y divide-border">
          {teamMembers.map((member: any) => {
            const isExpanded = expandedMember === member.id;
            const memberSkills: Record<string, number> = {};
            member.skills?.forEach((s: any) => { memberSkills[s.skillName] = s.level; });
            const requiredSkills = member.role?.skills as Record<string, number> || {};
            const memberGaps = Object.entries(requiredSkills)
              .map(([skill, required]) => ({ skill, required, current: memberSkills[skill] || 0, gap: required - (memberSkills[skill] || 0) }))
              .filter(g => g.gap > 0)
              .sort((a, b) => b.gap - a.gap);
            const completedActivities = member.activities?.filter((a: any) => a.done).length || 0;
            const totalActivities = member.activities?.length || 0;

            return (
              <div key={member.id} data-testid={`team-member-${member.id}`}>
                <button
                  onClick={() => setExpandedMember(isExpanded ? null : member.id)}
                  className="w-full px-6 py-4 flex items-center justify-between hover:bg-secondary/50 transition-colors cursor-pointer"
                  data-testid={`btn-expand-member-${member.id}`}
                >
                  <div className="flex items-center gap-4">
                    <Avatar className="w-10 h-10 rounded-full border-2 border-primary/20 bg-gradient-to-br from-primary to-accent">
                      <AvatarFallback className="text-sm text-primary-foreground font-bold bg-transparent">{member.avatar}</AvatarFallback>
                    </Avatar>
                    <div className="text-left">
                      <div className="font-semibold text-sm">{member.name}</div>
                      <div className="text-xs text-muted-foreground">{member.role?.title || 'No role assigned'} · {member.role?.dept}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {memberGaps.length > 0 && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 font-medium">
                        {memberGaps.length} gaps
                      </span>
                    )}
                    <span className="text-xs text-muted-foreground">
                      {completedActivities}/{totalActivities} activities done
                    </span>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                  </div>
                </button>
                {isExpanded && (
                  <div className="px-6 pb-5 pt-1 bg-secondary/20">
                    <div className="mb-4">
                      <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Current Skills</h4>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {member.skills?.sort((a: any, b: any) => b.level - a.level).map((s: any) => {
                          const required = requiredSkills[s.skillName];
                          const hasGap = required !== undefined && s.level < required;
                          const meetsReq = required !== undefined && s.level >= required;
                          return (
                            <div key={s.skillName} className={`rounded-lg px-3 py-2 text-xs border ${hasGap ? 'bg-red-50/50 border-red-200' : meetsReq ? 'bg-emerald-50/50 border-emerald-200' : 'bg-white border-border'}`} data-testid={`skill-${member.id}-${s.skillName}`}>
                              <div className="flex justify-between items-center mb-1">
                                <span className="font-medium truncate mr-1">{s.skillName}</span>
                                <span className={`font-bold shrink-0 ${hasGap ? 'text-red-600' : meetsReq ? 'text-emerald-600' : 'text-foreground'}`}>{s.level}%</span>
                              </div>
                              <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                <div className={`h-full rounded-full ${hasGap ? 'bg-gradient-to-r from-red-400 to-amber-400' : meetsReq ? 'bg-gradient-to-r from-emerald-400 to-teal-400' : 'bg-primary/60'}`} style={{ width: `${s.level}%` }} />
                              </div>
                              {required !== undefined && (
                                <div className="text-[10px] text-muted-foreground mt-0.5">Required: {required}%</div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Skill Gaps</h4>
                        {memberGaps.length === 0 ? (
                          <p className="text-xs text-muted-foreground">No significant skill gaps</p>
                        ) : (
                          <div className="space-y-2">
                            {memberGaps.slice(0, 6).map(g => (
                              <div key={g.skill} className="text-xs">
                                <div className="flex justify-between mb-1">
                                  <span className="font-medium">{g.skill}</span>
                                  <span className="text-red-600">{g.current}% → {g.required}% needed</span>
                                </div>
                                <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                  <div className="h-full rounded-full bg-gradient-to-r from-red-400 to-amber-400" style={{ width: `${(g.current / g.required) * 100}%` }} />
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Recommended Courses</h4>
                        {memberGaps.length === 0 ? (
                          <p className="text-xs text-muted-foreground">No recommendations at this time</p>
                        ) : (
                          <div className="space-y-1.5">
                            {memberGaps.slice(0, 4).flatMap(g => {
                              const courses = getCoursesForSkill(g.skill);
                              return courses.slice(0, 1).map((course: any) => (
                                <a
                                  key={course.id}
                                  href={course.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-2 bg-white rounded-lg px-3 py-2 text-xs border border-border hover:border-primary/40 transition-colors group"
                                  data-testid={`link-member-course-${course.id}`}
                                >
                                  <BookOpen className="w-3.5 h-3.5 text-primary shrink-0" />
                                  <div className="min-w-0">
                                    <div className="font-medium truncate">{course.name}</div>
                                    <div className="text-muted-foreground">{course.provider} · {course.level}</div>
                                  </div>
                                  <ExternalLink className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                                </a>
                              ));
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            Team Skill Gaps & Recommended Training
          </h2>
          <Select value={selectedSkillFilter} onValueChange={setSelectedSkillFilter}>
            <SelectTrigger className="w-[200px]" data-testid="select-skill-filter">
              <SelectValue placeholder="Filter by skill" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Skills</SelectItem>
              {uniqueSkills.map(skill => (
                <SelectItem key={skill} value={skill}>{skill}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="divide-y divide-border">
          {(selectedSkillFilter === "all" ? teamSkillAnalysis.gaps : teamSkillAnalysis.gaps.filter(g => g.name === selectedSkillFilter)).length === 0 ? (
            <div className="px-6 py-8 text-center text-muted-foreground">
              {selectedSkillFilter === "all" ? "No significant skill gaps found across the team!" : `No gaps found for "${selectedSkillFilter}".`}
            </div>
          ) : (
            (selectedSkillFilter === "all" ? teamSkillAnalysis.gaps : teamSkillAnalysis.gaps.filter(g => g.name === selectedSkillFilter)).map((gap) => {
              const courses = getCoursesForSkill(gap.name);
              return (
                <div key={gap.name} className="px-6 py-4" data-testid={`gap-row-${gap.name}`}>
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <span className="font-semibold text-sm">{gap.name}</span>
                      <span className="ml-3 text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-700 font-medium">
                        Avg gap: {gap.avgGap}%
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {gap.members.map((m, i) => (
                      <div key={i} className="flex items-center gap-1.5 bg-secondary rounded-full px-2.5 py-1 text-xs">
                        <Avatar className="w-5 h-5 rounded-full border border-primary/20 bg-gradient-to-br from-primary to-accent">
                          <AvatarFallback className="text-[8px] text-primary-foreground font-bold bg-transparent">{m.avatar}</AvatarFallback>
                        </Avatar>
                        <span>{m.name.split(' ')[0]}</span>
                        <span className="text-muted-foreground">({m.level}%)</span>
                      </div>
                    ))}
                  </div>
                  {courses.length > 0 && (
                    <div className="mt-2 space-y-1.5">
                      <div className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                        <BookOpen className="w-3.5 h-3.5" /> Recommended Courses
                      </div>
                      {courses.map((course: any) => (
                        <a
                          key={course.id}
                          href={course.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between bg-blue-50/50 hover:bg-blue-50 rounded-lg px-3 py-2 text-xs transition-colors group"
                          data-testid={`link-course-${course.id}`}
                        >
                          <div>
                            <span className="font-medium text-foreground">{course.name}</span>
                            <span className="text-muted-foreground ml-2">{course.provider} · {course.duration} · {course.level}</span>
                          </div>
                          <ExternalLink className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
