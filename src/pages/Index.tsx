import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Zap, Shield, ChefHat, Wrench, Hammer, Leaf, Heart, Lightbulb } from "lucide-react";
import { Header } from "@/components/Header";
import { DiagnosisForm } from "@/components/DiagnosisForm";
import { DiagnosisResult, type DiagnosisData } from "@/components/DiagnosisResult";
import { FollowUpQuestions, type FollowUpData } from "@/components/FollowUpQuestions";
import { AnalyzingScreen } from "@/components/AnalyzingScreen";
import { diagnose } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

const quickCategories = [
  { icon: ChefHat, label: "Cooking", prompt: "How do I " },
  { icon: Wrench, label: "Home Repair", prompt: "How do I fix " },
  { icon: Hammer, label: "DIY Projects", prompt: "How do I build " },
  { icon: Leaf, label: "Gardening", prompt: "How do I grow " },
  { icon: Heart, label: "Health & Wellness", prompt: "What's the best way to " },
  { icon: Lightbulb, label: "How-To", prompt: "How do I " },
];
const features = [
  {
    icon: Sparkles,
    title: "AI-Powered",
    description: "Smart answers from photos & text",
  },
  {
    icon: Zap,
    title: "Instant Help",
    description: "Get solutions in seconds",
  },
  {
    icon: Shield,
    title: "Trusted Guidance",
    description: "Step-by-step instructions",
  },
];

type ViewState = 
  | { type: "form" }
  | { type: "followUp"; data: FollowUpData; originalDescription: string; originalImage: string | null }
  | { type: "analyzing"; originalImage: string | null }
  | { type: "result"; data: DiagnosisData };

export default function Index() {
  const [view, setView] = useState<ViewState>({ type: "form" });
  const [isLoading, setIsLoading] = useState(false);
  const [initialPrompt, setInitialPrompt] = useState("");
  const { toast } = useToast();
  const { refreshProfile } = useAuth();

  const handleCategoryClick = (prompt: string) => {
    setInitialPrompt(prompt);
  };

  const handleSubmit = async (data: { image: string | null; description: string }) => {
    setIsLoading(true);
    
    try {
      const result = await diagnose(data);
      
      if (result.type === "followUp") {
        setView({
          type: "followUp",
          data: result.data,
          originalDescription: data.description,
          originalImage: data.image,
        });
        toast({
          title: "Need More Details",
          description: "Please answer a few questions for a better diagnosis.",
        });
      } else {
        setView({ type: "result", data: result.data });
        toast({
          title: "Diagnosis Complete",
          description: `Identified: ${result.data.title}`,
        });
        refreshProfile();
      }
    } catch (error) {
      console.error("Diagnosis error:", error);
      toast({
        title: "Diagnosis Failed",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFollowUpSubmit = async (updatedDescription: string) => {
    if (view.type !== "followUp") return;
    
    const originalImage = view.originalImage;
    
    setView({ type: "analyzing", originalImage });
    setIsLoading(true);
    
    try {
      const result = await diagnose({
        image: originalImage,
        description: updatedDescription,
      });
      
      if (result.type === "followUp") {
        setView({
          type: "followUp",
          data: result.data,
          originalDescription: updatedDescription,
          originalImage: originalImage,
        });
        toast({
          title: "Almost There",
          description: "A couple more details would help.",
        });
      } else {
        setView({ type: "result", data: result.data });
        toast({
          title: "Diagnosis Complete",
          description: `Identified: ${result.data.title}`,
        });
        refreshProfile();
      }
    } catch (error) {
      console.error("Diagnosis error:", error);
      setView({ type: "form" });
      toast({
        title: "Diagnosis Failed",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    setView({ type: "form" });
  };

  return (
    <div className="min-h-screen gradient-hero">
      <Header onLogoClick={handleBack} />

      <main className="container py-8">
        <AnimatePresence mode="wait">
          {view.type === "result" ? (
            <motion.div
              key="result"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="mx-auto max-w-2xl"
            >
              <DiagnosisResult
                diagnosis={view.data}
                onBack={handleBack}
              />
            </motion.div>
          ) : view.type === "analyzing" ? (
            <motion.div
              key="analyzing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mx-auto max-w-2xl"
            >
              <AnalyzingScreen />
            </motion.div>
          ) : view.type === "followUp" ? (
            <motion.div
              key="followUp"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="mx-auto max-w-2xl"
            >
              <FollowUpQuestions
                data={view.data}
                originalDescription={view.originalDescription}
                originalImage={view.originalImage}
                onSubmit={handleFollowUpSubmit}
                isLoading={isLoading}
              />
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mx-auto max-w-2xl"
            >
              {/* Hero Section */}
              <div className="mb-10 text-center">
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  <span className="inline-block rounded-full bg-accent px-4 py-1.5 text-sm font-medium text-accent-foreground">
                    Your AI-powered helper
                  </span>
                </motion.div>
                <motion.h1
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="mt-4 font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl"
                >
                  Solve anything with
                  <span className="block text-primary">AI-powered help</span>
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="mx-auto mt-4 max-w-lg text-lg text-muted-foreground"
                >
                  Upload a photo or describe what you need help with. Get instant answers, step-by-step guides, and expert tips.
                </motion.p>
              </div>

              {/* Features */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mb-10 grid grid-cols-3 gap-4"
              >
                {features.map((feature) => (
                  <div
                    key={feature.title}
                    className="flex flex-col items-center rounded-2xl bg-card p-4 text-center shadow-soft"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent">
                      <feature.icon className="h-5 w-5 text-accent-foreground" />
                    </div>
                    <h3 className="mt-3 font-display text-sm font-semibold text-foreground">
                      {feature.title}
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                ))}
              </motion.div>

              {/* Quick Categories */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="mb-8"
              >
                <p className="mb-3 text-center text-sm text-muted-foreground">
                  Quick start with a category
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {quickCategories.map((category) => (
                    <button
                      key={category.label}
                      onClick={() => handleCategoryClick(category.prompt)}
                      className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground shadow-sm transition-all hover:border-primary hover:bg-accent hover:shadow-md"
                    >
                      <category.icon className="h-4 w-4 text-primary" />
                      {category.label}
                    </button>
                  ))}
                </div>
              </motion.div>

              {/* Form */}
              <DiagnosisForm onSubmit={handleSubmit} isLoading={isLoading} initialPrompt={initialPrompt} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
