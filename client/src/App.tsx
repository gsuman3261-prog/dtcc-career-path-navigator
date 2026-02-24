import { Switch, Route, useLocation } from "wouter";
import { useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { UserProvider } from "@/lib/user-context";
import NotFound from "@/pages/not-found";
import { Layout } from "@/components/layout";
import { MentorChat } from "@/components/mentor-chat";
import { QuickTour, useTour } from "@/components/quick-tour";

import Roles from "@/pages/roles";
import GapAnalysis from "@/pages/gap-analysis";
import CareerPath from "@/pages/career-path";
import Progress from "@/pages/progress";
import Profile from "@/pages/profile";
import Roadmap from "@/pages/roadmap";
import TeamDashboard from "@/pages/team";
import CareerDirections from "@/pages/career-directions";

function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location]);
  return null;
}

function Router({ onStartTour }: { onStartTour: () => void }) {
  return (
    <Layout onStartTour={onStartTour}>
      <ScrollToTop />
      <Switch>
        <Route path="/" component={Roles}/>
        <Route path="/gap-analysis" component={GapAnalysis}/>
        <Route path="/career-path" component={CareerPath}/>
        <Route path="/roadmap" component={Roadmap}/>
        <Route path="/career-directions" component={CareerDirections}/>
        <Route path="/progress" component={Progress}/>
        <Route path="/profile" component={Profile}/>
        <Route path="/team" component={TeamDashboard}/>
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  const { showTour, startTour, closeTour } = useTour();
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <UserProvider>
          <Toaster />
          <Router onStartTour={startTour} />
          <MentorChat />
          {showTour && <QuickTour onClose={closeTour} />}
        </UserProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
