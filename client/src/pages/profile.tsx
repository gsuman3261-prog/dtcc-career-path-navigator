import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useUser } from "@/lib/user-context";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { User, Briefcase, BarChart2, GraduationCap, Award, CheckCircle2, Circle, Users, Plus, Pencil, Trash2, X, Check, History, ArrowUp, Star } from "lucide-react";

export default function Profile() {
  const { currentUserId, currentUser } = useUser();
  const queryClient = useQueryClient();

  const [addingSkill, setAddingSkill] = useState(false);
  const [newSkillName, setNewSkillName] = useState("");
  const [newSkillLevel, setNewSkillLevel] = useState(50);
  const [editingSkillId, setEditingSkillId] = useState<number | null>(null);
  const [editLevel, setEditLevel] = useState(50);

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

  const { data: roleHistoryData = [] } = useQuery({
    queryKey: ["/api/role-history", currentUserId],
    queryFn: () => api.roleHistory.list(currentUserId),
  });

  const upsertMutation = useMutation({
    mutationFn: ({ skillName, level }: { skillName: string; level: number }) =>
      api.userSkills.upsert(currentUserId, skillName, level),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user-skills", currentUserId] });
      queryClient.invalidateQueries({ predicate: (query) => (query.queryKey[0] as string)?.includes?.("/api/team") });
      setAddingSkill(false);
      setNewSkillName("");
      setNewSkillLevel(50);
      setEditingSkillId(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (skillName: string) => api.userSkills.delete(currentUserId, skillName),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user-skills", currentUserId] });
      queryClient.invalidateQueries({ predicate: (query) => (query.queryKey[0] as string)?.includes?.("/api/team") });
    },
  });

  const currentRole = useMemo(() => {
    if (!currentUser?.currentRoleId) return null;
    return roles.find((r: any) => r.id === currentUser.currentRoleId);
  }, [currentUser, roles]);

  const sortedSkills = useMemo(() => {
    return [...userSkillsData].sort((a: any, b: any) => b.level - a.level);
  }, [userSkillsData]);

  const sortedHistory = useMemo(() => {
    return [...roleHistoryData].sort((a: any, b: any) => b.startDate.localeCompare(a.startDate));
  }, [roleHistoryData]);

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

  const handleAddSkill = () => {
    if (!newSkillName.trim()) return;
    upsertMutation.mutate({ skillName: newSkillName.trim(), level: newSkillLevel });
  };

  const handleUpdateSkill = (skillName: string) => {
    upsertMutation.mutate({ skillName, level: editLevel });
  };

  const handleDeleteSkill = (skillName: string) => {
    deleteMutation.mutate(skillName);
  };

  const startEditing = (skill: any) => {
    setEditingSkillId(skill.id);
    setEditLevel(skill.level);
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
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display font-bold text-lg flex items-center gap-2">
                <BarChart2 className="w-5 h-5 text-primary" /> My Skills
              </h3>
              {!addingSkill && (
                <button
                  onClick={() => setAddingSkill(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                  data-testid="btn-add-skill"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Skill
                </button>
              )}
            </div>

            {addingSkill && (
              <div className="mb-5 p-4 bg-secondary/50 rounded-xl border border-primary/20 animate-in slide-in-from-top-2 duration-200" data-testid="add-skill-form">
                <div className="flex items-center gap-2 mb-3">
                  <input
                    type="text"
                    value={newSkillName}
                    onChange={(e) => setNewSkillName(e.target.value)}
                    placeholder="Skill name (e.g. Python, Project Management)"
                    className="flex-1 px-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                    data-testid="input-new-skill-name"
                    onKeyDown={(e) => e.key === 'Enter' && handleAddSkill()}
                    autoFocus
                  />
                </div>
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-xs font-medium text-muted-foreground w-20">Level: {newSkillLevel}%</span>
                  <input
                    type="range"
                    min="5"
                    max="100"
                    step="5"
                    value={newSkillLevel}
                    onChange={(e) => setNewSkillLevel(parseInt(e.target.value))}
                    className="flex-1 accent-primary"
                    data-testid="input-new-skill-level"
                  />
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    newSkillLevel >= 80 ? 'bg-primary/10 text-primary' :
                    newSkillLevel >= 60 ? 'bg-accent/10 text-accent' :
                    newSkillLevel >= 40 ? 'bg-warning/10 text-warning' :
                    'bg-destructive/10 text-destructive'
                  }`}>
                    {getSkillLabel(newSkillLevel)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleAddSkill}
                    disabled={!newSkillName.trim() || upsertMutation.isPending}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
                    data-testid="btn-save-new-skill"
                  >
                    <Check className="w-3.5 h-3.5" /> Save
                  </button>
                  <button
                    onClick={() => { setAddingSkill(false); setNewSkillName(""); setNewSkillLevel(50); }}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors border"
                    data-testid="btn-cancel-add-skill"
                  >
                    <X className="w-3.5 h-3.5" /> Cancel
                  </button>
                </div>
              </div>
            )}

            {sortedSkills.length === 0 ? (
              <div className="text-center p-8 text-muted-foreground border border-dashed rounded-lg bg-secondary/50">
                <User className="w-8 h-8 mx-auto mb-2 opacity-50" />
                No skills rated yet. Click "Add Skill" above to get started.
              </div>
            ) : (
              <div className="space-y-2">
                {sortedSkills.map((skill: any) => (
                  <div key={skill.id} data-testid={`skill-row-${skill.skillName}`}>
                    {editingSkillId === skill.id ? (
                      <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-xl border border-primary/20 animate-in fade-in duration-200">
                        <div className="w-36 text-sm font-medium truncate">{skill.skillName}</div>
                        <input
                          type="range"
                          min="5"
                          max="100"
                          step="5"
                          value={editLevel}
                          onChange={(e) => setEditLevel(parseInt(e.target.value))}
                          className="flex-1 accent-primary"
                          data-testid={`input-edit-level-${skill.skillName}`}
                        />
                        <div className="w-10 text-right text-sm font-bold text-primary">{editLevel}%</div>
                        <button
                          onClick={() => handleUpdateSkill(skill.skillName)}
                          disabled={upsertMutation.isPending}
                          className="p-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
                          data-testid={`btn-save-edit-${skill.skillName}`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setEditingSkillId(null)}
                          className="p-1.5 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors border"
                          data-testid={`btn-cancel-edit-${skill.skillName}`}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3 group hover:bg-secondary/30 rounded-xl p-2 -mx-2 transition-colors">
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
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => startEditing(skill)}
                            className="p-1.5 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors"
                            data-testid={`btn-edit-skill-${skill.skillName}`}
                            title="Edit level"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteSkill(skill.skillName)}
                            disabled={deleteMutation.isPending}
                            className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors disabled:opacity-50"
                            data-testid={`btn-delete-skill-${skill.skillName}`}
                            title="Remove skill"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border rounded-xl p-6 shadow-sm" data-testid="profile-role-history">
            <h3 className="font-display font-bold text-lg mb-6 flex items-center gap-2">
              <History className="w-5 h-5 text-primary" /> Role History
            </h3>
            {sortedHistory.length === 0 ? (
              <div className="text-center p-8 text-muted-foreground border border-dashed rounded-lg bg-secondary/50">
                <Briefcase className="w-8 h-8 mx-auto mb-2 opacity-50" />
                No role history available yet.
              </div>
            ) : (
              <div className="relative">
                <div className="absolute left-[18px] top-3 bottom-3 w-0.5 bg-gradient-to-b from-primary via-primary/40 to-border" />
                <div className="space-y-0">
                  {sortedHistory.map((entry: any, index: number) => {
                    const isCurrent = !entry.endDate;
                    const formatDate = (d: string) => {
                      const [year, month] = d.split('-');
                      const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
                      return `${months[parseInt(month) - 1]} ${year}`;
                    };
                    const dateRange = isCurrent
                      ? `${formatDate(entry.startDate)} - Present`
                      : `${formatDate(entry.startDate)} - ${formatDate(entry.endDate)}`;

                    return (
                      <div key={entry.id} className="relative pl-11 pb-6 last:pb-0 group" data-testid={`role-history-${entry.id}`}>
                        <div className={`absolute left-2 top-1.5 w-[14px] h-[14px] rounded-full border-2 transition-colors ${
                          isCurrent
                            ? 'bg-primary border-primary shadow-sm shadow-primary/30'
                            : 'bg-white border-primary/40 group-hover:border-primary'
                        }`}>
                          {isCurrent && <div className="absolute inset-0 rounded-full animate-ping bg-primary/20" />}
                        </div>

                        <div className={`rounded-xl p-4 transition-all ${
                          isCurrent
                            ? 'bg-primary/5 border border-primary/20'
                            : 'bg-secondary/30 border border-transparent hover:border-border hover:bg-secondary/50'
                        }`}>
                          <div className="flex items-start justify-between gap-3 mb-1">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4 className="font-display font-bold text-sm">{entry.roleTitle}</h4>
                                {isCurrent && (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary text-primary-foreground">
                                    Current
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-xs font-medium text-primary/80">{entry.corporateTitle}</span>
                                <span className="text-xs text-muted-foreground">|</span>
                                <span className="text-xs text-muted-foreground">{entry.dept}</span>
                              </div>
                            </div>
                            <div className="text-xs text-muted-foreground whitespace-nowrap font-medium">{dateRange}</div>
                          </div>
                          {entry.achievement && (
                            <div className="flex items-start gap-2 mt-2 pt-2 border-t border-border/50">
                              <Star className="w-3.5 h-3.5 text-warning flex-shrink-0 mt-0.5" />
                              <p className="text-xs text-muted-foreground leading-relaxed">{entry.achievement}</p>
                            </div>
                          )}
                          {index < sortedHistory.length - 1 && !isCurrent && (
                            <div className="absolute -left-[1px] top-6 opacity-0 group-hover:opacity-100 transition-opacity">
                              <ArrowUp className="w-3 h-3 text-primary/40" />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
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
