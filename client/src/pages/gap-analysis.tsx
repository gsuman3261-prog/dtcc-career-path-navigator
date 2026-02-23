import { useState, useMemo, useCallback, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useSearch } from "wouter";
import { api } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useUser } from "@/lib/user-context";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Settings, Target, BarChart2 } from "lucide-react";

export default function GapAnalysis() {
  const { currentUserId, currentUser } = useUser();
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const targetFromUrl = params.get("target");

  const defaultCurrentRole = currentUser?.currentRoleId?.toString() || "1";
  const [currentRoleId, setCurrentRoleId] = useState<string>(defaultCurrentRole);
  const [targetRoleId, setTargetRoleId] = useState<string>(targetFromUrl || "");

  useEffect(() => {
    if (currentUser?.currentRoleId) {
      setCurrentRoleId(currentUser.currentRoleId.toString());
    }
  }, [currentUser]);

  useEffect(() => {
    if (targetFromUrl) {
      setTargetRoleId(targetFromUrl);
    }
  }, [targetFromUrl]);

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

  const skillMutation = useMutation({
    mutationFn: ({ skillName, level }: { skillName: string; level: number }) =>
      api.userSkills.upsert(currentUserId, skillName, level),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user-skills", currentUserId] });
    },
  });

  const handleSkillChange = useCallback((skill: string, val: number[]) => {
    skillMutation.mutate({ skillName: skill, level: val[0] });
  }, [skillMutation]);

  const currentRole = useMemo(() => roles.find((r: any) => r.id === parseInt(currentRoleId)), [currentRoleId, roles]);
  const targetRole = useMemo(() => roles.find((r: any) => r.id === parseInt(targetRoleId)), [targetRoleId, roles]);

  const getReadiness = () => {
    if (!targetRole) return { score: 0, label: "Select roles to calculate" };
    const skills = Object.entries(targetRole.skills);
    if (skills.length === 0) return { score: 0, label: "" };
    let metCount = 0;
    skills.forEach(([skill, req]: [string, any]) => {
      const current = userSkills[skill] || 0;
      if (current >= req) metCount++;
    });
    const score = Math.round((metCount / skills.length) * 100);
    const label = score >= 80 ? "🎉 You're nearly ready!" : score >= 50 ? "📈 Making good progress" : "🌱 You've got a journey ahead";
    return { score, label };
  };

  const readiness = getReadiness();
  const circumference = 327;
  const strokeDashoffset = circumference - (readiness.score / 100) * circumference;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h1 className="font-display text-3xl font-bold mb-2">Skill Gap Analysis</h1>
      <p className="text-muted-foreground mb-8">
        See exactly what skills you need to develop for your target role.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <div className="bg-white border rounded-xl p-6 shadow-sm">
            <h3 className="font-display font-bold text-lg mb-5 flex items-center gap-2">
              <Settings className="w-5 h-5 text-primary" /> Configure Analysis
            </h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Your Current Role</Label>
                <Select value={currentRoleId} onValueChange={setCurrentRoleId}>
                  <SelectTrigger className="bg-white" data-testid="select-current-role">
                    <SelectValue placeholder="Select current role" />
                  </SelectTrigger>
                  <SelectContent>
                    {roles.map((r: any) => (
                      <SelectItem key={r.id} value={r.id.toString()}>{r.icon} {r.title}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Target Role</Label>
                <Select value={targetRoleId} onValueChange={setTargetRoleId}>
                  <SelectTrigger className="bg-white" data-testid="select-target-role">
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
          </div>

          <div className="bg-white border rounded-xl p-6 shadow-sm">
            <h3 className="font-display font-bold text-lg mb-2 flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" /> Your Skill Self-Assessment
            </h3>
            <p className="text-sm text-muted-foreground mb-6">Rate your current proficiency for relevant skills (0–100)</p>
            {targetRole ? (
              <div className="space-y-5">
                {Object.keys(targetRole.skills).map((skill: string) => (
                  <div key={skill} className="flex items-center gap-4">
                    <div className="w-32 text-sm font-medium">{skill}</div>
                    <Slider
                      value={[userSkills[skill] || 0]}
                      onValueChange={(val) => handleSkillChange(skill, val)}
                      max={100}
                      step={5}
                      className="flex-1"
                      data-testid={`slider-skill-${skill}`}
                    />
                    <div className="w-10 text-right text-sm font-bold text-primary">
                      {userSkills[skill] || 0}%
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center p-8 text-muted-foreground">Select a target role to rate skills.</div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white border rounded-xl p-6 shadow-sm flex flex-col items-center justify-center text-center py-10">
            <h3 className="font-display font-bold text-lg mb-6 flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-primary" /> Readiness Score
            </h3>
            <div className="relative w-32 h-32 mb-4">
              <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                <circle cx="60" cy="60" r="52" fill="none" className="stroke-border" strokeWidth="10" />
                <circle cx="60" cy="60" r="52" fill="none" className="stroke-primary transition-all duration-1000 ease-out" strokeWidth="10" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-3xl font-extrabold text-primary">{readiness.score}%</span>
                <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider mt-1">Ready</span>
              </div>
            </div>
            <div className="text-sm font-medium text-foreground">{readiness.label}</div>
          </div>

          <div className="bg-white border rounded-xl p-6 shadow-sm">
            <h3 className="font-display font-bold text-lg mb-6">Skill Gap Breakdown</h3>
            {!targetRole ? (
              <div className="text-center p-8 text-muted-foreground border border-dashed rounded-lg bg-secondary/50">
                <Target className="w-8 h-8 mx-auto mb-2 opacity-50" />
                Select your current and target roles to see your gaps
              </div>
            ) : (
              <div className="space-y-4">
                {Object.entries(targetRole.skills).map(([skill, req]: [string, any]) => {
                  const current = userSkills[skill] || 0;
                  const met = current >= req;
                  const close = current >= req * 0.7;
                  return (
                    <div key={skill} className="flex items-center gap-3">
                      <div className="w-28 text-sm truncate">{skill}</div>
                      <div className="flex-1 h-2.5 bg-border rounded-full relative overflow-hidden">
                        <div className="absolute top-0 left-0 h-full bg-accent transition-all duration-500 z-10" style={{ width: `${current}%` }} />
                        <div className="absolute top-0 left-0 h-full bg-primary/30 border-r-2 border-primary z-0" style={{ width: `${req}%` }} />
                      </div>
                      <div className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider w-16 text-center ${
                        met ? "bg-primary/10 text-primary" : close ? "bg-warning/10 text-warning" : "bg-destructive/10 text-destructive"
                      }`}>
                        {met ? "Met" : close ? "Close" : "Gap"}
                      </div>
                    </div>
                  );
                })}
                <div className="mt-6 pt-4 border-t flex gap-4 text-xs text-muted-foreground font-medium">
                  <div className="flex items-center gap-1.5"><div className="w-3 h-1.5 bg-accent rounded-sm" /> Your level</div>
                  <div className="flex items-center gap-1.5"><div className="w-3 h-1.5 bg-primary rounded-sm" /> Required</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
