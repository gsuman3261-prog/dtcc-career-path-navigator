import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useUser } from "@/lib/user-context";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { User, Briefcase, BarChart2, GraduationCap, Award, CheckCircle2, Circle, Users } from "lucide-react";

export default function Profile() {
  const { currentUserId, currentUser } = useUser();

  const { data: roles = [] } = useQuery({
    queryKey: ["/api/roles"],
    queryFn: api.roles.list,
  });

  const { data: userSkillsData = [] } = useQuery({
    queryKey: ["/api/user-skills", currentUserId],
    queryFn: () => api.userSkills.list(currentUserId),
  });

  const { data: activities = [] } = useQuery({
    queryKey: ["/api/activities", currentUserId],
    queryFn: () => api.activities.list(currentUserId),
  });

  const currentRole = useMemo(() => {
    if (!currentUser?.currentRoleId) return null;
    return roles.find((r: any) => r.id === currentUser.currentRoleId);
  }, [currentUser, roles]);

  const sortedSkills = useMemo(() => {
    return [...userSkillsData].sort((a: any, b: any) => b.level - a.level);
  }, [userSkillsData]);

  const completedActivities = activities.filter((a: any) => a.done);
  const inProgressActivities = activities.filter((a: any) => !a.done);

  const getTypeStyle = (type: string) => {
    switch (type) {
      case 'course': return { bg: 'bg-accent/10', text: 'text-accent', icon: GraduationCap, label: 'Course' };
      case 'cert': return { bg: 'bg-warning/10', text: 'text-warning', icon: Award, label: 'Certification' };
      case 'project': return { bg: 'bg-primary/10', text: 'text-primary', icon: Briefcase, label: 'Project' };
      case 'mentor': return { bg: 'bg-destructive/10', text: 'text-destructive', icon: Users, label: 'Mentorship' };
      default: return { bg: 'bg-muted', text: 'text-muted-foreground', icon: Circle, label: 'Task' };
    }
  };

  const getSkillColor = (level: number) => {
    if (level >= 80) return "bg-primary";
    if (level >= 60) return "bg-accent";
    if (level >= 40) return "bg-warning";
    return "bg-destructive/60";
  };

  const getSkillLabel = (level: number) => {
    if (level >= 80) return "Expert";
    if (level >= 60) return "Proficient";
    if (level >= 40) return "Intermediate";
    return "Beginner";
  };

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h1 className="font-display text-3xl font-bold mb-2">My Profile</h1>
      <p className="text-muted-foreground mb-8">
        View your skills, completed courses, and career summary.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-6">
          <div className="bg-white border rounded-xl p-6 shadow-sm text-center" data-testid="profile-card">
            <Avatar className="w-20 h-20 mx-auto rounded-full border-2 border-primary/20 bg-gradient-to-br from-primary to-accent mb-4">
              <AvatarFallback className="text-2xl text-primary-foreground font-bold bg-transparent">
                {currentUser?.avatar || '??'}
              </AvatarFallback>
            </Avatar>
            <h2 className="font-display text-xl font-bold" data-testid="text-profile-name">{currentUser?.name || 'Select a user'}</h2>
            <p className="text-sm text-muted-foreground mt-1" data-testid="text-profile-email">{currentUser?.email}</p>
            {currentRole && (
              <div className="mt-4 pt-4 border-t space-y-2">
                <div className="flex items-center justify-center gap-2 text-sm font-medium">
                  <Briefcase className="w-4 h-4 text-primary" />
                  <span data-testid="text-profile-role">{currentRole.title}</span>
                </div>
                <div className="text-xs text-muted-foreground">{currentRole.dept}</div>
                {currentRole.corporateTitle && (
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-primary/10 text-primary">
                    {currentRole.corporateTitle}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="bg-white border rounded-xl p-6 shadow-sm" data-testid="profile-stats">
            <h3 className="font-display font-bold text-base mb-4 flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-primary" /> Quick Stats
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-secondary/50 rounded-lg">
                <div className="font-display text-2xl font-extrabold text-primary">{sortedSkills.length}</div>
                <div className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide">Skills</div>
              </div>
              <div className="text-center p-3 bg-secondary/50 rounded-lg">
                <div className="font-display text-2xl font-extrabold text-accent">{completedActivities.length}</div>
                <div className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide">Completed</div>
              </div>
              <div className="text-center p-3 bg-secondary/50 rounded-lg">
                <div className="font-display text-2xl font-extrabold text-warning">{inProgressActivities.length}</div>
                <div className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide">In Progress</div>
              </div>
              <div className="text-center p-3 bg-secondary/50 rounded-lg">
                <div className="font-display text-2xl font-extrabold text-foreground">
                  {sortedSkills.length > 0 ? Math.round(sortedSkills.reduce((sum: number, s: any) => sum + s.level, 0) / sortedSkills.length) : 0}%
                </div>
                <div className="text-[11px] text-muted-foreground font-medium uppercase tracking-wide">Avg Level</div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border rounded-xl p-6 shadow-sm" data-testid="profile-skills">
            <h3 className="font-display font-bold text-lg mb-6 flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-primary" /> My Skills
            </h3>
            {sortedSkills.length === 0 ? (
              <div className="text-center p-8 text-muted-foreground border border-dashed rounded-lg bg-secondary/50">
                <User className="w-8 h-8 mx-auto mb-2 opacity-50" />
                No skills rated yet. Use the Gap Analysis page to rate your skills.
              </div>
            ) : (
              <div className="space-y-3">
                {sortedSkills.map((skill: any) => (
                  <div key={skill.id} className="flex items-center gap-3" data-testid={`skill-row-${skill.skillName}`}>
                    <div className="w-36 text-sm font-medium truncate">{skill.skillName}</div>
                    <div className="flex-1 h-2.5 bg-border rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${getSkillColor(skill.level)}`}
                        style={{ width: `${skill.level}%` }}
                      />
                    </div>
                    <div className="w-10 text-right text-sm font-bold text-primary">{skill.level}%</div>
                    <div className={`w-24 text-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      skill.level >= 80 ? 'bg-primary/10 text-primary' :
                      skill.level >= 60 ? 'bg-accent/10 text-accent' :
                      skill.level >= 40 ? 'bg-warning/10 text-warning' :
                      'bg-destructive/10 text-destructive'
                    }`}>
                      {getSkillLabel(skill.level)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border rounded-xl p-6 shadow-sm" data-testid="profile-completed">
            <h3 className="font-display font-bold text-lg mb-6 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-primary" /> Completed Activities
            </h3>
            {completedActivities.length === 0 ? (
              <div className="text-center p-8 text-muted-foreground border border-dashed rounded-lg bg-secondary/50">
                <GraduationCap className="w-8 h-8 mx-auto mb-2 opacity-50" />
                No completed activities yet. Track your progress on the Progress tab.
              </div>
            ) : (
              <div className="space-y-3">
                {completedActivities.map((activity: any) => {
                  const typeStyle = getTypeStyle(activity.type);
                  const TypeIcon = typeStyle.icon;
                  return (
                    <div key={activity.id} className="flex items-center gap-4 p-3 bg-secondary/30 rounded-lg border" data-testid={`completed-activity-${activity.id}`}>
                      <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm">{activity.name}</div>
                        <div className="text-xs text-muted-foreground">Skill: {activity.skill}</div>
                      </div>
                      <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${typeStyle.bg} ${typeStyle.text}`}>
                        <TypeIcon className="w-3.5 h-3.5" />
                        {typeStyle.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {inProgressActivities.length > 0 && (
            <div className="bg-white border rounded-xl p-6 shadow-sm" data-testid="profile-in-progress">
              <h3 className="font-display font-bold text-lg mb-6 flex items-center gap-2">
                <Circle className="w-5 h-5 text-warning" /> In Progress
              </h3>
              <div className="space-y-3">
                {inProgressActivities.map((activity: any) => {
                  const typeStyle = getTypeStyle(activity.type);
                  const TypeIcon = typeStyle.icon;
                  return (
                    <div key={activity.id} className="flex items-center gap-4 p-3 bg-warning/5 rounded-lg border border-warning/20" data-testid={`in-progress-activity-${activity.id}`}>
                      <Circle className="w-5 h-5 text-warning flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm">{activity.name}</div>
                        <div className="text-xs text-muted-foreground">Skill: {activity.skill}</div>
                      </div>
                      <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${typeStyle.bg} ${typeStyle.text}`}>
                        <TypeIcon className="w-3.5 h-3.5" />
                        {typeStyle.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
