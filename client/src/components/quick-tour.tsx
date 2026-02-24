import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import {
  X, ChevronRight, ChevronLeft, FolderGit2, ChartBar, Map, Milestone,
  Compass, CheckCircle2, MessageCircle, Sparkles, Rocket
} from "lucide-react";

interface TourStep {
  title: string;
  description: string;
  icon: any;
  route: string;
  highlight?: string;
  color: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    title: "Welcome to Career Path Navigator",
    description: "This tool helps you explore career opportunities at DTCC, identify skill gaps, and build a personalized development plan. Let's take a quick tour of the key features!",
    icon: Rocket,
    route: "/",
    color: "from-primary to-accent",
  },
  {
    title: "Role Library",
    description: "Browse all open roles at DTCC with real requisition numbers. Filter by department, see required skills, and find opportunities that match your interests.",
    icon: FolderGit2,
    route: "/",
    color: "from-blue-500 to-indigo-600",
  },
  {
    title: "Gap Analysis",
    description: "Select any target role and instantly see how your current skills compare. The system highlights exactly which skills you need to develop and by how much.",
    icon: ChartBar,
    route: "/gap-analysis",
    color: "from-violet-500 to-purple-600",
  },
  {
    title: "Career Path",
    description: "Visualize your progression from your current role to higher positions. See the stepping stones and skill overlaps between roles in your department.",
    icon: Map,
    route: "/career-path",
    color: "from-emerald-500 to-teal-600",
  },
  {
    title: "Roadmap & Development Plan",
    description: "Get a personalized quarterly development plan with suggested courses and activities. Drag and drop skills between quarters to customize your timeline.",
    icon: Milestone,
    route: "/roadmap",
    color: "from-amber-500 to-orange-600",
  },
  {
    title: "Career Directions",
    description: "Explore broad career paths like Cybersecurity, Data & Analytics, or Product Management — independent of open roles. Build skills proactively so you're ready when opportunities arise.",
    icon: Compass,
    route: "/career-directions",
    color: "from-sky-500 to-cyan-600",
  },
  {
    title: "Progress Tracker",
    description: "Track your learning activities, courses, and certifications. Mark items complete as you work through your development plan and watch your skills grow.",
    icon: CheckCircle2,
    route: "/progress",
    color: "from-green-500 to-emerald-600",
  },
  {
    title: "Virtual Mentor AI",
    description: "Need personalized advice? Click the chat icon in the bottom-right corner anytime to talk with your AI-powered career mentor. It knows your skills, gaps, and goals.",
    icon: MessageCircle,
    route: "/progress",
    color: "from-fuchsia-500 to-pink-600",
  },
];

const TOUR_SEEN_KEY = "dtcc-tour-seen";

export function QuickTour({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(0);
  const [, navigate] = useLocation();
  const [isAnimating, setIsAnimating] = useState(false);

  const currentStep = TOUR_STEPS[step];
  const isFirst = step === 0;
  const isLast = step === TOUR_STEPS.length - 1;
  const progress = ((step + 1) / TOUR_STEPS.length) * 100;

  const goToStep = useCallback((newStep: number) => {
    setIsAnimating(true);
    setTimeout(() => {
      setStep(newStep);
      if (TOUR_STEPS[newStep].route !== TOUR_STEPS[step]?.route) {
        navigate(TOUR_STEPS[newStep].route);
      }
      setIsAnimating(false);
    }, 150);
  }, [navigate, step]);

  const handleNext = useCallback(() => {
    if (isLast) {
      localStorage.setItem(TOUR_SEEN_KEY, "true");
      onClose();
    } else {
      goToStep(step + 1);
    }
  }, [isLast, step, goToStep, onClose]);

  const handlePrev = useCallback(() => {
    if (!isFirst) goToStep(step - 1);
  }, [isFirst, step, goToStep]);

  const handleSkip = useCallback(() => {
    localStorage.setItem(TOUR_SEEN_KEY, "true");
    onClose();
  }, [onClose]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleSkip();
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleSkip, handleNext, handlePrev]);

  const Icon = currentStep.icon;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center" data-testid="quick-tour-overlay">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={handleSkip} />

      <div className={`relative w-full max-w-lg mx-4 transition-all duration-150 ${isAnimating ? "opacity-0 scale-95" : "opacity-100 scale-100"}`}>
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border" data-testid="quick-tour-card">
          <div className={`bg-gradient-to-r ${currentStep.color} p-6 pb-8 relative overflow-hidden`}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

            <div className="flex items-start justify-between relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="text-white/70 text-xs font-medium uppercase tracking-wider">
                    {isFirst ? "Quick Tour" : `Step ${step} of ${TOUR_STEPS.length - 1}`} 
                  </div>
                  <h2 className="text-white font-display font-bold text-lg leading-tight mt-0.5">
                    {currentStep.title}
                  </h2>
                </div>
              </div>
              <button
                onClick={handleSkip}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
                data-testid="btn-tour-close"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>

          <div className="p-6">
            <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-tour-description">
              {currentStep.description}
            </p>
          </div>

          <div className="px-6 pb-2">
            <div className="h-1 bg-border rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${currentStep.color} transition-all duration-300`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between p-6 pt-4">
            <button
              onClick={handleSkip}
              className="text-xs text-muted-foreground hover:text-foreground transition-colors font-medium"
              data-testid="btn-tour-skip"
            >
              Skip tour
            </button>

            <div className="flex items-center gap-2">
              {!isFirst && (
                <button
                  onClick={handlePrev}
                  className="flex items-center gap-1 px-4 py-2 rounded-lg border text-sm font-medium hover:bg-secondary transition-colors"
                  data-testid="btn-tour-prev"
                >
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
              )}
              <button
                onClick={handleNext}
                className={`flex items-center gap-1 px-5 py-2 rounded-lg text-sm font-bold text-white bg-gradient-to-r ${currentStep.color} hover:opacity-90 transition-opacity shadow-md`}
                data-testid="btn-tour-next"
              >
                {isLast ? (
                  <>Get Started <Sparkles className="w-4 h-4" /></>
                ) : (
                  <>Next <ChevronRight className="w-4 h-4" /></>
                )}
              </button>
            </div>
          </div>

          <div className="flex justify-center gap-1.5 pb-5">
            {TOUR_STEPS.map((_, i) => (
              <button
                key={i}
                onClick={() => goToStep(i)}
                className={`w-2 h-2 rounded-full transition-all ${
                  i === step ? "bg-primary w-6" : i < step ? "bg-primary/40" : "bg-border"
                }`}
                data-testid={`btn-tour-dot-${i}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function useTour() {
  const [showTour, setShowTour] = useState(false);

  useEffect(() => {
    const seen = localStorage.getItem(TOUR_SEEN_KEY);
    if (!seen) {
      const timer = setTimeout(() => setShowTour(true), 800);
      return () => clearTimeout(timer);
    }
  }, []);

  const startTour = useCallback(() => setShowTour(true), []);
  const closeTour = useCallback(() => setShowTour(false), []);

  return { showTour, startTour, closeTour };
}
