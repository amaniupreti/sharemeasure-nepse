import { Link } from "wouter";
import { BarChart3, Home, TrendingUp, Info, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";

interface DashboardNavProps {
  currentPath: string;
}

const navItems = [
  { path: "/", label: "Home", icon: Home },
  { path: "/analysis", label: "Stock Analysis", icon: TrendingUp },
  { path: "/market", label: "Market Summary", icon: BarChart3 },
  { path: "/about", label: "About/Algorithms", icon: Info },
];

export default function DashboardNav({ currentPath }: DashboardNavProps) {
  const { isAuthenticated, logout } = useAuth();

  return (
    <aside className="w-64 bg-sidebar border-r border-sidebar-border min-h-screen flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-sidebar-border">
        <h1 className="text-2xl font-bold text-sidebar-primary flex items-center gap-2">
          <BarChart3 className="w-7 h-7" />
          ShareMeasure
        </h1>
        <p className="text-sm text-sidebar-foreground/60 mt-1">NEPSE Analysis</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPath === item.path;

          return (
            <Link key={item.path} href={item.path} asChild>
              <button
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground font-medium"
                    : "text-sidebar-foreground hover:bg-sidebar-accent"
                }`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                <span>{item.label}</span>
              </button>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-sidebar-border space-y-2">
        {isAuthenticated ? (
          <Button
            onClick={logout}
            variant="outline"
            className="w-full flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </Button>
        ) : (
          <Button
            onClick={() => startLogin()}
            className="w-full"
          >
            Login
          </Button>
        )}
      </div>
    </aside>
  );
}
