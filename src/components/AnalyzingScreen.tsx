import { motion } from "framer-motion";
import { Sparkles, Search, Lightbulb, CheckCircle2, Zap, Brain, Target } from "lucide-react";
import { useEffect, useState } from "react";

const steps = [
  { icon: Search, text: "Understanding your question...", duration: 2000 },
  { icon: Brain, text: "Analyzing the problem...", duration: 2500 },
  { icon: Lightbulb, text: "Finding the best approach...", duration: 2500 },
  { icon: Target, text: "Gathering tips & resources...", duration: 2000 },
  { icon: CheckCircle2, text: "Preparing your answer...", duration: 1500 },
];

const funFacts = [
  "💡 Learning new skills is easier with step-by-step guidance!",
  "🔧 The average DIY repair saves $100-500 compared to hiring a pro.",
  "📚 We're searching thousands of tutorials to find the best ones for you.",
  "⚡ Our AI analyzes your problem from multiple angles for accuracy.",
  "🌟 Over 80% of household problems can be solved with basic tools.",
];

export function AnalyzingScreen() {
  const [currentStep, setCurrentStep] = useState(0);
  const [currentFact, setCurrentFact] = useState(0);

  useEffect(() => {
    const timers: NodeJS.Timeout[] = [];
    let accumulatedTime = 0;

    steps.forEach((step, index) => {
      if (index > 0) {
        accumulatedTime += steps[index - 1].duration;
        timers.push(
          setTimeout(() => {
            setCurrentStep(index);
          }, accumulatedTime)
        );
      }
    });

    // Rotate fun facts
    const factInterval = setInterval(() => {
      setCurrentFact((prev) => (prev + 1) % funFacts.length);
    }, 4000);

    return () => {
      timers.forEach((t) => clearTimeout(t));
      clearInterval(factInterval);
    };
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col items-center justify-center py-12 px-4"
    >
      {/* Animated Central Element */}
      <div className="relative mb-10">
        {/* Outer glow ring */}
        <motion.div
          className="absolute inset-0 rounded-full bg-gradient-to-r from-primary/20 to-accent/20 blur-xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.5, 0.8, 0.5],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ width: 140, height: 140, top: -10, left: -10 }}
        />
        
        {/* Main animated container */}
        <motion.div
          className="relative flex h-28 w-28 items-center justify-center rounded-3xl bg-gradient-to-br from-primary to-primary/80 shadow-2xl"
          animate={{
            scale: [1, 1.05, 1],
            rotate: [0, 2, -2, 0],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <motion.div
            animate={{
              scale: [1, 1.1, 1],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <Zap className="h-14 w-14 text-primary-foreground" />
          </motion.div>
        </motion.div>
        
        {/* Orbiting particles */}
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="absolute inset-0"
            animate={{ rotate: 360 }}
            transition={{ 
              duration: 3 + i, 
              repeat: Infinity, 
              ease: "linear",
              delay: i * 0.3
            }}
          >
            <motion.div 
              className="absolute rounded-full bg-primary shadow-lg"
              style={{
                width: 12 - i * 2,
                height: 12 - i * 2,
                top: -6 + i * 2,
                left: '50%',
                transform: 'translateX(-50%)',
              }}
              animate={{
                opacity: [0.6, 1, 0.6],
              }}
              transition={{
                duration: 1,
                repeat: Infinity,
                delay: i * 0.2,
              }}
            />
          </motion.div>
        ))}
      </div>

      {/* Title */}
      <motion.h2
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mb-2 font-display text-2xl font-bold text-foreground text-center"
      >
        Finding Your Answer
      </motion.h2>
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mb-8 text-muted-foreground text-center"
      >
        This usually takes 10-20 seconds
      </motion.p>

      {/* Progress Steps */}
      <div className="w-full max-w-sm space-y-2">
        {steps.map((step, index) => {
          const isActive = index === currentStep;
          const isComplete = index < currentStep;
          const Icon = step.icon;

          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + index * 0.1 }}
              className={`flex items-center gap-3 rounded-xl p-3 transition-all duration-300 ${
                isActive
                  ? "bg-primary/10 border border-primary/30 shadow-sm"
                  : isComplete
                  ? "bg-success/10 border border-success/20"
                  : "bg-muted/30 border border-transparent"
              }`}
            >
              <motion.div
                className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-md"
                    : isComplete
                    ? "bg-success text-success-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
                animate={isActive ? { scale: [1, 1.1, 1] } : {}}
                transition={{ duration: 0.5, repeat: isActive ? Infinity : 0 }}
              >
                {isComplete ? (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  >
                    <CheckCircle2 className="h-5 w-5" />
                  </motion.div>
                ) : isActive ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  >
                    <Icon className="h-5 w-5" />
                  </motion.div>
                ) : (
                  <Icon className="h-4 w-4" />
                )}
              </motion.div>
              <span
                className={`text-sm font-medium flex-1 ${
                  isActive
                    ? "text-foreground"
                    : isComplete
                    ? "text-success"
                    : "text-muted-foreground"
                }`}
              >
                {step.text}
              </span>
              {isActive && (
                <motion.div
                  className="flex gap-1"
                  animate={{ opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                >
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      className="h-1.5 w-1.5 rounded-full bg-primary"
                      animate={{ scale: [1, 1.3, 1] }}
                      transition={{
                        duration: 0.6,
                        repeat: Infinity,
                        delay: i * 0.2,
                      }}
                    />
                  ))}
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Animated Progress Bar */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="mt-8 w-full max-w-sm"
      >
        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-primary to-primary/60 rounded-full"
            initial={{ width: "0%" }}
            animate={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
      </motion.div>

      {/* Rotating Fun Facts */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="mt-8 rounded-2xl bg-muted/50 p-4 text-center max-w-sm border border-border/50"
      >
        <motion.p
          key={currentFact}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="text-sm text-muted-foreground"
        >
          {funFacts[currentFact]}
        </motion.p>
      </motion.div>
    </motion.div>
  );
}
