import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useUser } from "@/lib/user-context";
import { CheckCircle2, Circle, Plus, GraduationCap, Award, Briefcase, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Progress() {
  const { currentUserId } = useUser();
  const [showForm, setShowForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState("course");
  const [newSkill, setNewSkill] = useState("React");

  const { data: activities = [], isLoading } = useQuery({
    queryKey: ["/api/activities", currentUserId],
    queryFn: () => api.activities.list(currentUserId),
  });

  const toggleMutation = useMutation({
    mutationFn: (id: number) => api.activities.toggle(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/activities", currentUserId] }),
  });

  const createMutation = useMutation({
    mutationFn: (data: { name: string; type: string; skill: string; done?: boolean }) =>
      api.activities.create(currentUserId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/activities", currentUserId] });
      setShowForm(false);
      setNewName("");
    },
  });

  const doneCount = activities.filter((a: any) => a.done).length;
  const totalCount = activities.length;
  const completionRate = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;

  const getTypeStyle = (type: string) => {
    switch (type) {
      case 'course': return { bg: 'bg-accent/10', text: 'text-accent', icon: GraduationCap, label: 'Course' };
      case 'cert': return { bg: 'bg-warning/10', text: 'text-warning', icon: Award, label: 'Certification' };
      case 'project': return { bg: 'bg-primary/10', text: 'text-primary', icon: Briefcase, label: 'Project' };
      case 'mentor': return { bg: 'bg-destructive/10', text: 'text-destructive', icon: Users, label: 'Mentorship' };
      default: return { bg: 'bg-muted', text: 'text-muted-foreground', icon: Circle, label: 'Task' };
    }
  };

  const milestones = [
    { icon: '🌱', label: 'Started your journey', done: true },
    { icon: '📚', label: 'Complete 3 learning activities', done: doneCount >= 3 },
    { icon: '🏆', label: 'Achieve 80% readiness score', done: false },
    { icon: '🚀', label: 'Complete all planned activities', done: doneCount === totalCount && totalCount > 0 },
  ];

  const handleAdd = () => {
    if (!newName.trim()) return;
    createMutation.mutate({ name: newName, type: newType, skill: newSkill, done: false });
  };

  if (isLoading) {
    return <div className="text-center text-muted-foreground py-20">Loading progress...</div>;
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold mb-2">Development Progress</h1>
          <p className="text-muted-foreground">Track your learning activities and milestones.</p>
        </div>
        <Button className="rounded-full shadow-md" onClick={() => setShowForm(!showForm)} data-testid="btn-add-activity">
          {showForm ? <X className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
          {showForm ? "Cancel" : "Add Activity"}
        </Button>
      </div>

      {showForm && (
        <div className="bg-white border rounded-xl p-6 mb-8 shadow-sm animate-in slide-in-from-top-4 duration-300">
          <h3 className="font-display font-bold mb-4">New Activity</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2 space-y-2">
              <Label>Activity Name</Label>
              <Input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g., AWS Cloud Practitioner" data-testid="input-activity-name" />
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={newType} onValueChange={setNewType}>
                <SelectTrigger data-testid="select-activity-type"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="course">Course</SelectItem>
                  <SelectItem value="cert">Certification</SelectItem>
                  <SelectItem value="project">Project</SelectItem>
                  <SelectItem value="mentor">Mentorship</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Skill Focus</Label>
              <Input value={newSkill} onChange={(e) => setNewSkill(e.target.value)} placeholder="e.g., React" data-testid="input-activity-skill" />
            </div>
          </div>
          <Button className="mt-4" onClick={handleAdd} disabled={createMutation.isPending} data-testid="btn-submit-activity">
            {createMutation.isPending ? "Adding..." : "Add Activity"}
          </Button>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Activities", value: totalCount, color: "text-foreground" },
          { label: "Completed", value: doneCount, color: "text-primary" },
          { label: "In Progress", value: totalCount - doneCount, color: "text-warning" },
          { label: "Completion Rate", value: `${completionRate}%`, color: "text-foreground" }
        ].map((stat, i) => (
          <div key={i} className="bg-white border rounded-xl p-5 text-center shadow-sm" data-testid={`stat-card-${i}`}>
            <div className={`font-display text-3xl font-extrabold mb-1 ${stat.color}`}>{stat.value}</div>
            <div className="text-xs text-muted-foreground font-medium uppercase tracking-wide">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-display font-bold text-xl mb-4 border-b pb-2">Your Action Plan</h3>
          <div className="space-y-3">
            {activities.map((activity: any) => {
              const typeStyle = getTypeStyle(activity.type);
              const TypeIcon = typeStyle.icon;
              return (
                <div
                  key={activity.id}
                  className={`flex items-center gap-4 p-4 rounded-xl border transition-all cursor-pointer hover:shadow-md ${
                    activity.done ? 'bg-secondary/30 border-border/50 opacity-70' : 'bg-white border-border hover:border-primary/50'
                  }`}
                  onClick={() => toggleMutation.mutate(activity.id)}
                  data-testid={`activity-${activity.id}`}
                >
                  <button className={`w-6 h-6 flex-shrink-0 rounded-full flex items-center justify-center transition-colors ${
                    activity.done ? 'text-primary' : 'text-muted-foreground hover:text-primary'
                  }`}>
                    {activity.done ? <CheckCircle2 className="w-6 h-6" /> : <Circle className="w-6 h-6 stroke-[1.5]" />}
                  </button>
                  <div className="flex-1">
                    <h4 className={`font-medium ${activity.done ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                      {activity.name}
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5">Skill focus: {activity.skill}</p>
                  </div>
                  <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${typeStyle.bg} ${typeStyle.text}`}>
                    <TypeIcon className="w-3.5 h-3.5" />
                    {typeStyle.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-white border rounded-xl p-6 shadow-sm">
            <h3 className="font-display font-bold text-lg mb-6 flex items-center gap-2">
              <Award className="w-5 h-5 text-warning" /> Milestones
            </h3>
            <div className="space-y-4">
              {milestones.map((m, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="text-2xl w-8 text-center">{m.icon}</div>
                  <div className={`text-sm font-medium flex-1 ${m.done ? 'text-foreground' : 'text-muted-foreground'}`}>{m.label}</div>
                  {m.done && <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/20 rounded-xl p-6">
            <h3 className="font-display font-bold text-lg mb-4 text-primary">Recommendations</h3>
            <div className="space-y-4">
              <div className="bg-white/60 p-3 rounded-lg border border-white/40">
                <div className="text-sm font-bold mb-1 flex items-center gap-2">🎯 Focus on Top Gaps</div>
                <div className="text-xs text-muted-foreground">Use the Gap Analysis tab to find your top skills to develop and tailor your learning.</div>
              </div>
              <div className="bg-white/60 p-3 rounded-lg border border-white/40">
                <div className="text-sm font-bold mb-1 flex items-center gap-2">🤝 Find a Mentor</div>
                <div className="text-xs text-muted-foreground">Mentorship accelerates career growth significantly. Look for Senior Engineers.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
