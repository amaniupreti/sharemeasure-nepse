import { BarChart3, Home, TrendingUp, Info, LogOut, ListChecks, Briefcase, ClipboardCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { Link } from "wouter";

interface DashboardNavProps {
  currentPath: string;
}

const navItems = [
  { path: "/", label: "Home", icon: Home },
  { path: "/analysis", label: "Stock Analysis", icon: TrendingUp },
  { path: "/recommendations", label: "Buy/Sell/Hold", icon: ListChecks },
  { path: "/portfolio", label: "My Portfolio", icon: Briefcase },
  { path: "/paper-trading", label: "Paper Audit", icon: ClipboardCheck },
  { path: "/market", label: "Market Summary", icon: BarChart3 },
  { path: "/about", label: "About/Algorithms", icon: Info },
];

export default function DashboardNav({ currentPath }: DashboardNavProps) {
  const { isAuthenticated, logout } = useAuth();

  return (
    <aside className="flex min-h-screen w-16 shrink-0 flex-col border-r border-sidebar-border bg-sidebar sm:w-64">
      <div className="border-b border-sidebar-border p-3 sm:p-6">
        <div className="flex items-center justify-center gap-2 sm:justify-start">
          <BarChart3 className="h-7 w-7 shrink-0 text-sidebar-primary" />
          <h1 className="hidden text-2xl font-bold text-sidebar-primary sm:block">ShareMeasure</h1>
        </div>
        <p className="mt-1 hidden text-sm text-sidebar-foreground/60 sm:block">NEPSE Analysis</p>
      </div>

      <nav className="flex-1 space-y-2 p-2 sm:p-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPath === item.path;
          return (
            <Link key={item.path} href={item.path}>
              <span
                title={item.label}
                className={`flex w-full cursor-pointer items-center justify-center gap-3 rounded-lg px-2 py-3 text-left transition-colors sm:justify-start sm:px-4 ${
                  isActive
                    ? "bg-sidebar-primary font-medium text-sidebar-primary-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent"
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="hidden sm:inline">{item.label}</span>
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-sidebar-border p-2 sm:p-4">
        {isAuthenticated ? (
          <Button onClick={logout} variant="outline" className="w-full justify-center gap-2 sm:justify-start">
            <LogOut className="h-4 w-4 shrink-0" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        ) : (
          <Button onClick={() => startLogin()} className="w-full justify-center sm:justify-start">
            <span className="hidden sm:inline">Login</span>
            <span className="text-xs sm:hidden">Log in</span>
          </Button>
        )}
      </div>
    </aside>
  );
}
