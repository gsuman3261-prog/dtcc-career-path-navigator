import { useState, useMemo, useCallback, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useUser } from "@/lib/user-context";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { ArrowRight, Sparkles, TrendingUp, Clock, BookOpen, GraduationCap } from "lucide-react";

export default function CareerPath() {
  const { currentUser, targetRoleId: sharedTargetId, setTargetRoleId: setSharedTargetId } = useUser();
  const [fromId, setFromId] = useState<string>(currentUser?.currentRoleId?.toString() || "1");
  const toId = sharedTargetId ? sharedTargetId.toString() : "";
  const setToId = useCallback((val: string) => {
    setSharedTargetId(val ? parseInt(val) : null);
  }, [setSharedTargetId]);

  useEffect(() => {
    if (currentUser?.currentRoleId) {
      setFromId(currentUser.currentRoleId.toString());
    }
  }, [currentUser]);

  const { data: roles = [] } = useQuery({
    queryKey: ["/api/roles"],
    queryFn: api.roles.list,
  });

  const { data: courses = [] } = useQuery({
    queryKey: ["/api/courses"],
    queryFn: api.courses.list,
  });

  const fromRole = useMemo(() => roles.find((r: any) => r.id === parseInt(fromId)), [fromId, roles]);
  const toRole = useMemo(() => roles.find((r: any) => r.id === parseInt(toId)), [toId, roles]);

  const path = useMemo(() => {
    if (!fromRole || !toRole || fromRole.id === toRole.id) return [];
    if (fromRole.dept === toRole.dept) {
      const intermediaries = roles.filter((r: any) =>
        r.dept === fromRole.dept && r.level > fromRole.level && r.level < toRole.level
      ).sort((a: any, b: any) => a.level - b.level);
      return [fromRole, ...intermediaries, toRole];
    }
    return [fromRole, toRole];
  }, [fromRole, toRole, roles]);

  const insights = useMemo(() => {
    if (!fromRole || !toRole || path.length === 0) return null;
    const toSkills = Object.entries(toRole.skills);
    const newSkills = toSkills.filter(([s]) => !fromRole.skills[s]).map(([s]) => s);
    const upgradeSkills = toSkills.filter(([s, v]: [string, any]) => fromRole.skills[s] && fromRole.skills[s] < v).map(([s]) => s);
    const est = path.length <= 2 ? '1–2 years' : path.length === 3 ? '2–4 years' : '4–6 years';
    return { newSkills, upgradeSkills, est };
  }, [fromRole, toRole, path]);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h1 className="font-display text-3xl font-bold mb-2">Career Path Visualization</h1>
      <p className="text-muted-foreground mb-8">
        Explore possible career trajectories from where you are to where you want to be.
      </p>

      <div className="bg-white border rounded-xl p-6 mb-8 flex flex-col md:flex-row gap-6 shadow-sm">
        <div className="flex-1 space-y-2">
          <Label>Starting Role</Label>
          <Select value={fromId} onValueChange={setFromId}>
            <SelectTrigger className="bg-white" data-testid="select-path-from">
              <SelectValue placeholder="Select start role" />
            </SelectTrigger>
            <SelectContent>
              {roles.map((r: any) => (
                <SelectItem key={r.id} value={r.id.toString()}>{r.icon} {r.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center justify-center md:pt-6 text-muted-foreground hidden md:flex">
          <ArrowRight className="w-5 h-5" />
        </div>
        <div className="flex-1 space-y-2">
          <Label>Destination Role</Label>
          <Select value={toId} onValueChange={setToId}>
            <SelectTrigger className="bg-white" data-testid="select-path-to">
              <SelectValue placeholder="Select target role" />
            </SelectTrigger>
            <SelectContent>
              {roles.map((r: any) => (
                <SelectItem key={r.id} value={r.id.toString()}>{r.icon} {r.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {path.length === 0 ? (
        <div className="text-center p-12 bg-secondary/50 border border-dashed rounded-xl text-muted-foreground">
          <MapIcon className="w-12 h-12 mx-auto mb-3 opacity-20" />
          Select a start and destination role to see your path
        </div>
      ) : (
        <>
          <div className="bg-secondary/40 border rounded-xl p-8 mb-8 overflow-x-auto">
            <div className="flex items-center min-w-max">
              {path.map((node: any, i: number) => (
                <div key={node.id} className="flex items-center">
                  <div className="flex flex-col items-center">
                    <div className={`w-36 bg-white border-2 rounded-xl p-4 text-center transition-all ${
                      i === 0 ? "border-accent shadow-lg shadow-accent/10" :
                      i === path.length - 1 ? "border-primary shadow-lg shadow-primary/10" :
                      "border-warning/80 opacity-90"
                    }`}>
                      <div className="text-3xl mb-2">{node.icon}</div>
                      <div className="font-display font-bold text-sm leading-tight">{node.title}</div>
                      <div className="text-xs text-muted-foreground mt-1">{node.yrs}</div>
                      {i === 0 && <div className="text-[10px] font-bold text-accent mt-3 tracking-wider uppercase">You are here</div>}
                      {i === path.length - 1 && <div className="text-[10px] font-bold text-primary mt-3 tracking-wider uppercase">Goal</div>}
                    </div>
                  </div>
                  {i < path.length - 1 && (
                    <div className="flex flex-col items-center px-4">
                      <div className="w-16 h-0.5 bg-gradient-to-r from-border to-primary relative">
                        <ArrowRight className="absolute -right-2 -top-[9px] w-5 h-5 text-primary" />
                      </div>
                      <div className="text-[10px] text-muted-foreground font-medium mt-2">~1 yr{i > 0 ? 's' : ''}</div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {insights && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white border rounded-xl p-6 shadow-sm">
                <h3 className="font-display font-bold text-base mb-4 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary" /> Estimated Timeline
                </h3>
                <div className="font-display text-3xl font-extrabold text-primary">{insights.est}</div>
                <p className="text-sm text-muted-foreground mt-2">Based on typical progression for this career path</p>
              </div>
              <div className="bg-white border rounded-xl p-6 shadow-sm">
                <h3 className="font-display font-bold text-base mb-4 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" /> New Skills to Build
                </h3>
                <div className="flex flex-wrap gap-2">
                  {insights.newSkills.length ? insights.newSkills.map((s: string) => (
                    <span key={s} className="px-2.5 py-1 bg-destructive/5 text-destructive border border-destructive/20 rounded-md text-xs font-bold">{s}</span>
                  )) : (
                    <p className="text-sm text-muted-foreground">No completely new skills needed!</p>
                  )}
                </div>
              </div>
              <div className="bg-white border rounded-xl p-6 shadow-sm">
                <h3 className="font-display font-bold text-base mb-4 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-primary" /> Skills to Upgrade
                </h3>
                <div className="flex flex-wrap gap-2">
                  {insights.upgradeSkills.length ? insights.upgradeSkills.map((s: string) => (
                    <span key={s} className="px-2.5 py-1 bg-warning/10 text-warning border border-warning/20 rounded-md text-xs font-bold">{s}</span>
                  )) : (
                    <p className="text-sm text-muted-foreground">All shared skills are already sufficient!</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {insights && (insights.newSkills.length > 0 || insights.upgradeSkills.length > 0) && (
            <div className="bg-white border rounded-xl p-6 shadow-sm mt-6">
              <h3 className="font-display font-bold text-lg mb-6 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" /> Recommended Courses
              </h3>
              <p className="text-sm text-muted-foreground mb-6">
                Based on your skill gaps, here are courses to help you prepare for your target role.
              </p>
              {(() => {
                const gapSkills = [...insights.newSkills, ...insights.upgradeSkills];
                const recommendedCourses = courses.filter((c: any) => gapSkills.includes(c.skill));
                const grouped = gapSkills.reduce((acc: Record<string, any[]>, skill: string) => {
                  acc[skill] = recommendedCourses.filter((c: any) => c.skill === skill);
                  return acc;
                }, {});
                
                return Object.entries(grouped).filter(([, courses]) => courses.length > 0).map(([skill, skillCourses]: [string, any[]]) => (
                  <div key={skill} className="mb-6 last:mb-0">
                    <div className="flex items-center gap-2 mb-3">
                      <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                        insights.newSkills.includes(skill) 
                          ? "bg-destructive/5 text-destructive border border-destructive/20" 
                          : "bg-warning/10 text-warning border border-warning/20"
                      }`}>
                        {insights.newSkills.includes(skill) ? "New Skill" : "Upgrade"}
                      </span>
                      <span className="font-display font-bold text-sm">{skill}</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {skillCourses.map((course: any) => {
                        const Wrapper = course.url ? 'a' : 'div';
                        const linkProps = course.url ? { href: course.url, target: "_blank", rel: "noopener noreferrer" } : {};
                        return (
                          <Wrapper
                            key={course.id}
                            {...linkProps}
                            className={`flex items-start gap-3 p-3 bg-secondary/50 border rounded-lg transition-colors ${
                              course.url ? "hover:bg-primary/5 hover:border-primary/30 group cursor-pointer" : ""
                            }`}
                            data-testid={`course-${course.id}`}
                          >
                            <div className={`w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0 mt-0.5 ${course.url ? "group-hover:bg-primary/20" : ""} transition-colors`}>
                              <GraduationCap className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className={`font-medium text-sm leading-tight ${course.url ? "text-primary group-hover:underline" : ""}`}>{course.name}</div>
                              <div className="text-xs text-muted-foreground mt-1 flex flex-wrap gap-x-3 gap-y-1">
                                <span>{course.provider}</span>
                                <span>{course.duration}</span>
                                <span className={`font-semibold ${
                                  course.level === 'Beginner' ? 'text-accent' : 
                                  course.level === 'Intermediate' ? 'text-warning' : 'text-destructive'
                                }`}>{course.level}</span>
                              </div>
                            </div>
                          </Wrapper>
                        );
                      })}
                    </div>
                  </div>
                ));
              })()}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function MapIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
      <line x1="9" x2="9" y1="3" y2="18" />
      <line x1="15" x2="15" y1="6" y2="21" />
    </svg>
  );
}
