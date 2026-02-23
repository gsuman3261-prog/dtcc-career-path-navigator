import { Link, useLocation } from "wouter";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { FolderGit2, ChartBar, Map, CheckCircle2 } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const tabs = [
    { href: "/", label: "Role Library", icon: FolderGit2 },
    { href: "/gap-analysis", label: "Gap Analysis", icon: ChartBar },
    { href: "/career-path", label: "Career Path", icon: Map },
    { href: "/progress", label: "Progress", icon: CheckCircle2 },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 flex items-center justify-between px-6 md:px-10 py-4 bg-white/80 backdrop-blur-md border-b border-border shadow-sm">
        <div className="font-display font-extrabold text-2xl tracking-tight">
          DTCC <span className="text-primary">— Career Path Navigator</span>
        </div>
        <div className="flex items-center gap-3 bg-secondary border border-border rounded-full py-1.5 pl-1.5 pr-4 text-sm font-medium">
          <Avatar className="w-8 h-8 rounded-full border border-primary/20 bg-gradient-to-br from-primary to-accent">
            <AvatarFallback className="text-xs text-primary-foreground font-bold bg-transparent">AJ</AvatarFallback>
          </Avatar>
          Alex Johnson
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
