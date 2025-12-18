import { Link, useLocation } from "react-router-dom";
import { Lightbulb, History, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { UserMenu } from "./UserMenu";

interface HeaderProps {
  onLogoClick?: () => void;
}

export function Header({ onLogoClick }: HeaderProps) {
  const location = useLocation();

  const handleLogoClick = () => {
    if (onLogoClick) {
      onLogoClick();
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-lg">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5" onClick={handleLogoClick}>
          <div className="flex h-9 w-9 items-center justify-center rounded-xl gradient-primary shadow-soft">
            <Lightbulb className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="font-display text-xl font-semibold text-foreground">
            Solve Anything
          </span>
        </Link>

        <nav className="flex items-center gap-1">
          <Link
            to="/"
            onClick={handleLogoClick}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
              location.pathname === "/"
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            )}
          >
            <Sparkles className="h-4 w-4" />
            <span className="hidden sm:inline">Solve</span>
          </Link>
          <Link
            to="/history"
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
              location.pathname === "/history"
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            )}
          >
            <History className="h-4 w-4" />
            <span className="hidden sm:inline">History</span>
          </Link>
          
          <div className="ml-2 border-l border-border pl-3">
            <UserMenu />
          </div>
        </nav>
      </div>
    </header>
  );
}
