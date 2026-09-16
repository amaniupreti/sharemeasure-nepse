import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import DashboardNav from "./components/DashboardNav";
import Home from "./pages/Home";
import StockAnalysis from "./pages/StockAnalysis";
import MarketSummary from "./pages/MarketSummary";
import Recommendations from "./pages/Recommendations";
import Portfolio from "./pages/Portfolio";
import About from "./pages/About";
import PaperTrading from "./pages/PaperTrading";

function Router() {
  const [location] = useLocation();

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar Navigation */}
      <DashboardNav currentPath={location} />

      {/* Main Content */}
      <main className="min-w-0 flex-1 overflow-auto">
        <div className="p-4 sm:p-6 lg:p-8">
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/analysis" component={StockAnalysis} />
            <Route path="/stock-analysis" component={StockAnalysis} />
            <Route path="/recommendations" component={Recommendations} />
            <Route path="/portfolio" component={Portfolio} />
            <Route path="/paper-trading" component={PaperTrading} />
            <Route path="/market" component={MarketSummary} />
            <Route path="/about" component={About} />
            <Route path="/404" component={NotFound} />
            {/* Final fallback route */}
            <Route component={NotFound} />
          </Switch>
        </div>
      </main>
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
