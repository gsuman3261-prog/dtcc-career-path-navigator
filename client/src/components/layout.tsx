import { Link, useLocation } from "wouter";
import dtccLogo from "@assets/dtcc_logo_1771887226692.png";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { FolderGit2, ChartBar, Map, CheckCircle2, ChevronDown, UserCircle, Milestone, Users, Compass, HelpCircle } from "lucide-react";
import { useUser } from "@/lib/user-context";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Layout({ children, onStartTour }: { children: React.ReactNode; onStartTour?: () => void }) {
  const [location] = useLocation();
  const { currentUser, users, setCurrentUserId } = useUser();

  const { data: managerData } = useQuery({
    queryKey: ["/api/is-manager", currentUser?.id],
    queryFn: () => api.team.isManager(currentUser!.id),
    enabled: !!currentUser?.id,
  });

  const isManager = managerData?.isManager || false;

  const tabs = [
    { href: "/", label: "Role Library", icon: FolderGit2 },
    { href: "/gap-analysis", label: "Gap Analysis", icon: ChartBar },
    { href: "/career-path", label: "Career Path", icon: Map },
    { href: "/roadmap", label: "Roadmap", icon: Milestone },
    { href: "/career-directions", label: "Career Directions", icon: Compass },
    { href: "/progress", label: "Progress", icon: CheckCircle2 },
    { href: "/profile", label: "My Profile", icon: UserCircle },
    ...(isManager ? [{ href: "/team", label: "My Team", icon: Users }] : []),
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 flex items-center justify-between px-6 md:px-10 py-4 bg-white/80 backdrop-blur-md border-b border-border shadow-sm">
        <div className="flex items-center gap-3 shrink-0">
          <img src={dtccLogo} alt="DTCC" className="h-8" />
          <div className="hidden sm:block">
            <div className="font-display font-bold text-base tracking-tight leading-tight">Career Path Navigator</div>
            <div className="text-[11px] text-muted-foreground font-medium tracking-wide leading-tight">Depository Trust & Clearing Corporation</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {onStartTour && (
            <button
              onClick={onStartTour}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-primary bg-secondary border border-border rounded-full hover:border-primary/40 transition-colors"
              data-testid="btn-start-tour"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Quick Tour</span>
            </button>
          )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-3 bg-secondary border border-border rounded-full py-1.5 pl-1.5 pr-4 text-sm font-medium hover:border-primary/40 transition-colors cursor-pointer" data-testid="btn-user-switcher">
              <Avatar className="w-8 h-8 rounded-full border border-primary/20 bg-gradient-to-br from-primary to-accent">
                <AvatarFallback className="text-xs text-primary-foreground font-bold bg-transparent">
                  {currentUser?.avatar || '??'}
                </AvatarFallback>
              </Avatar>
              {currentUser?.name || 'Select User'}
              <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            {users.map((user: any) => (
              <DropdownMenuItem
                key={user.id}
                onClick={() => setCurrentUserId(user.id)}
                className={`cursor-pointer ${user.id === currentUser?.id ? 'bg-primary/5 font-semibold' : ''}`}
                data-testid={`menu-user-${user.id}`}
              >
                <Avatar className="w-7 h-7 rounded-full border border-primary/20 bg-gradient-to-br from-primary to-accent mr-3">
                  <AvatarFallback className="text-[10px] text-primary-foreground font-bold bg-transparent">
                    {user.avatar}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="text-sm">{user.name}</div>
                  <div className="text-xs text-muted-foreground">{user.email}</div>
                </div>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        </div>
      </header>

      <nav className="flex gap-2 px-6 md:px-10 pt-5 border-b border-border bg-white overflow-x-auto">
        {tabs.map((tab) => {
          const isActive = location === tab.href;
          const Icon = tab.icon;
          return (
            <Link key={tab.href} href={tab.href}>
              <a
                className={`flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-t-xl transition-all border-b-2 whitespace-nowrap ${
                  isActive
                    ? "text-primary border-primary bg-white -mb-[1px]"
                    : "text-muted-foreground border-transparent hover:text-secondary-foreground hover:bg-secondary"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </a>
            </Link>
          );
        })}
      </nav>

      <main className="p-6 md:p-10 max-w-[1200px] mx-auto">
        {children}
      </main>
    </div>
  );
}
