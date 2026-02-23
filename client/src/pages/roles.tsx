import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useSearch } from "wouter";
import { api } from "@/lib/api";
import { useUser } from "@/lib/user-context";
import { Search, Target, ArrowUp } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function Roles() {
  const [, navigate] = useLocation();
  const searchParams = useSearch();
  const { setTargetRoleId } = useUser();
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState("all");
  const [filterTitle, setFilterTitle] = useState("all");
  const [selectedRole, setSelectedRole] = useState<number | null>(null);
  const roleDetailRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    const roleId = params.get("role");
    if (roleId) {
      setSelectedRole(parseInt(roleId));
      setTimeout(() => {
        roleDetailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 300);
    }
  }, [searchParams]);

  const { data: roles = [], isLoading } = useQuery({
    queryKey: ["/api/roles"],
    queryFn: api.roles.list,
  });

  const depts = ["all", ...Array.from(new Set(roles.map((r: any) => r.dept)))];
  const corporateTitles = ["all", ...Array.from(new Set(roles.map((r: any) => r.corporateTitle).filter(Boolean)))];

  const filteredRoles = roles.filter((r: any) => {
    const matchesSearch =
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.dept.toLowerCase().includes(search.toLowerCase());
    const matchesDept = filterDept === "all" || r.dept === filterDept;
    const matchesTitle = filterTitle === "all" || r.corporateTitle === filterTitle;
    return matchesSearch && matchesDept && matchesTitle;
  });

  const selectedRoleData = roles.find((r: any) => r.id === selectedRole);

  const getLevelColor = (level: number) => {
    switch (level) {
      case 1: return "bg-accent/10 text-accent";
      case 2: return "bg-primary/10 text-primary";
      case 3: return "bg-warning/10 text-warning";
      case 4: return "bg-destructive/10 text-destructive";
      default: return "bg-muted text-muted-foreground";
    }
  };

  if (isLoading) {
    return <div className="text-center text-muted-foreground py-20">Loading roles...</div>;
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <h1 className="font-display text-3xl font-bold mb-2">Role Library</h1>
      <p className="text-muted-foreground mb-8">
        Browse all roles across the organization. Click a role to see required skills.
      </p>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search roles, departments, skills..."
          className="pl-10 h-11 bg-white"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          data-testid="input-search-roles"
        />
      </div>

      <div className="space-y-3 mb-8">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Department</div>
          <div className="flex flex-wrap gap-2" data-testid="dept-filters">
            {depts.map((dept: string) => (
              <Button
                key={dept}
                variant={filterDept === dept ? "default" : "outline"}
                className="rounded-full capitalize"
                onClick={() => setFilterDept(dept)}
                data-testid={`btn-filter-${dept}`}
              >
                {dept}
              </Button>
            ))}
          </div>
        </div>
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Corporate Title</div>
          <div className="flex flex-wrap gap-2" data-testid="title-filters">
            {corporateTitles.map((title: string) => (
              <Button
                key={title}
                variant={filterTitle === title ? "default" : "outline"}
                className="rounded-full capitalize"
                onClick={() => setFilterTitle(title)}
                data-testid={`btn-filter-title-${title}`}
              >
                {title}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
        {filteredRoles.map((role: any) => {
          const isSelected = selectedRole === role.id;
          const roleData = isSelected ? selectedRoleData : null;
          return (
            <div key={role.id} className={`${isSelected ? "md:col-span-2 lg:col-span-3" : ""}`}>
              <div
                onClick={() => {
                  setSelectedRole(isSelected ? null : role.id);
                  if (!isSelected) {
                    setTimeout(() => {
                      roleDetailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }, 100);
                  }
                }}
                data-testid={`card-role-${role.id}`}
                className={`bg-secondary border rounded-xl p-5 cursor-pointer transition-all relative overflow-hidden group hover:-translate-y-1 hover:shadow-lg hover:border-primary ${
                  isSelected ? "border-primary ring-1 ring-primary" : "border-border"
                }`}
              >
                <div className="absolute top-0 left-0 w-1 h-full bg-primary opacity-0 transition-opacity group-hover:opacity-100" />
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-display font-bold text-lg leading-tight">{role.title}</h3>
                    <div className="text-xs text-muted-foreground">{role.dept}</div>
                    {role.reqNumber && (
                      <div className="text-[10px] text-muted-foreground/70 font-mono mt-0.5" data-testid={`text-req-${role.id}`}>Req #{role.reqNumber}</div>
                    )}
                  </div>
                  <div className="text-2xl">{role.icon}</div>
                </div>
                
                <div className="flex flex-wrap gap-2 mb-4">
                  {role.corporateTitle && (
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-primary/10 text-primary" data-testid={`badge-corporate-title-${role.id}`}>
                      {role.corporateTitle}
                    </span>
                  )}
                  <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${getLevelColor(role.level)}`}>
                    Level {role.level}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5 mt-3">
                  {Object.keys(role.skills).slice(0, 3).map((skill: string) => (
                    <span key={skill} className="px-2 py-0.5 bg-black/5 border border-border rounded-full text-[11px] text-muted-foreground">
                      {skill}
                    </span>
                  ))}
                  {Object.keys(role.skills).length > 3 && (
                    <span className="px-2 py-0.5 bg-black/5 border border-border rounded-full text-[11px] text-muted-foreground">
                      +{Object.keys(role.skills).length - 3} more
                    </span>
                  )}
                </div>
              </div>

              {roleData && (
                <div ref={roleDetailRef} className="bg-white border border-border rounded-xl p-6 shadow-sm animate-in slide-in-from-top-2 duration-300 mt-3" data-testid="role-detail">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-3xl">
                      {roleData.icon}
                    </div>
                    <div>
                      <h2 className="font-display text-2xl font-bold">{roleData.title}</h2>
                      {roleData.corporateTitle && (
                        <div className="text-sm font-semibold text-primary mt-0.5" data-testid="detail-corporate-title">{roleData.corporateTitle}</div>
                      )}
                      <div className="text-sm text-muted-foreground flex flex-wrap gap-4 mt-1">
                        <span>🏢 {roleData.dept}</span>
                        <span>📈 Level {roleData.level}</span>
                        <span>⏱️ {roleData.yrs}</span>
                        {roleData.reqNumber && (
                          <span className="font-mono text-xs" data-testid="detail-req-number">Req #{roleData.reqNumber}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-sm mb-6 space-y-2" data-testid="role-description">
                    {roleData.desc.split('\n').map((line: string, i: number) => {
                      const trimmed = line.trim();
                      if (!trimmed) return null;
                      if (trimmed.startsWith('•')) {
                        return <div key={i} className="pl-4 text-muted-foreground">{trimmed}</div>;
                      }
                      if (trimmed.endsWith(':')) {
                        return <div key={i} className="font-semibold mt-3">{trimmed}</div>;
                      }
                      return <p key={i}>{trimmed}</p>;
                    })}
                  </div>

                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      setTargetRoleId(roleData.id);
                      navigate(`/gap-analysis`);
                    }}
                    className="mb-6"
                    data-testid="btn-set-target-role"
                  >
                    <Target className="w-4 h-4 mr-2" /> Set as Target Role
                  </Button>

                  <h4 className="font-display font-bold mb-4 border-b pb-2">Required Skills Profile</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8">
                    {Object.entries(roleData.skills).map(([skill, req]: [string, any]) => (
                      <div key={skill} className="flex items-center gap-4">
                        <div className="w-32 text-sm font-medium truncate">{skill}</div>
                        <div className="flex-1 h-2 bg-border rounded-full overflow-hidden relative">
                          <div className="absolute top-0 left-0 h-full bg-primary/20 border-r-2 border-primary" style={{ width: `${req}%` }} />
                        </div>
                        <div className="text-xs text-muted-foreground w-8 text-right">{req}%</div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 pt-4 border-t border-border flex justify-center">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedRole(null);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors cursor-pointer"
                      data-testid="btn-back-to-top"
                    >
                      <ArrowUp className="w-4 h-4" />
                      Back to Top
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
