import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Circle, PartyPopper } from "lucide-react";
import { cn } from "@/lib/utils";
import confetti from "canvas-confetti";

interface ProgressTrackerProps {
  steps: string[];
  diagnosisId: string;
}

export function ProgressTracker({ steps, diagnosisId }: ProgressTrackerProps) {
  const storageKey = `progress-${diagnosisId}`;
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(() => {
    const saved = localStorage.getItem(storageKey);
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });
  const [showCelebration, setShowCelebration] = useState(false);

  const progress = (completedSteps.size / steps.length) * 100;
  const isComplete = completedSteps.size === steps.length;

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify([...completedSteps]));
  }, [completedSteps, storageKey]);

  useEffect(() => {
    if (isComplete && !showCelebration) {
      setShowCelebration(true);
      // Fire confetti
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#22c55e", "#3b82f6", "#f59e0b", "#ec4899"],
      });
    }
  }, [isComplete, showCelebration]);

  const toggleStep = (index: number) => {
    setCompletedSteps((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
        setShowCelebration(false);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  const resetProgress = () => {
    setCompletedSteps(new Set());
    setShowCelebration(false);
  };

  return (
    <div className="space-y-4">
      {/* Progress Bar */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-primary to-success"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          />
        </div>
        <span className="text-sm font-medium text-muted-foreground whitespace-nowrap">
          {completedSteps.size}/{steps.length}
        </span>
      </div>

      {/* Celebration Banner */}
      <AnimatePresence>
        {showCelebration && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex items-center gap-3 p-4 rounded-xl bg-success/10 border border-success/20"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-success/20">
              <PartyPopper className="h-5 w-5 text-success" />
            </div>
            <div className="flex-1">
              <p className="font-display font-semibold text-success">
                Congratulations! 🎉
              </p>
              <p className="text-sm text-success/80">
                You completed all the steps!
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Step List */}
      <div className="space-y-2">
        {steps.map((step, index) => {
          const isCompleted = completedSteps.has(index);
          return (
            <motion.button
              key={index}
              onClick={() => toggleStep(index)}
              className={cn(
                "w-full flex items-start gap-3 p-3 rounded-xl text-left transition-all",
                isCompleted
                  ? "bg-success/10 border border-success/20"
                  : "bg-muted/30 border border-transparent hover:bg-muted/50"
              )}
              whileTap={{ scale: 0.98 }}
            >
              <div
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-all",
                  isCompleted
                    ? "bg-success text-success-foreground"
                    : "bg-muted border-2 border-muted-foreground/30"
                )}
              >
                {isCompleted ? (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </motion.div>
                ) : (
                  <span className="text-xs font-semibold text-muted-foreground">
                    {index + 1}
                  </span>
                )}
              </div>
              <span
                className={cn(
                  "text-sm leading-relaxed transition-all",
                  isCompleted
                    ? "text-success/80 line-through"
                    : "text-muted-foreground"
                )}
              >
                {step}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Reset Button */}
      {completedSteps.size > 0 && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={resetProgress}
          className="text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          Reset progress
        </motion.button>
      )}
    </div>
  );
}
