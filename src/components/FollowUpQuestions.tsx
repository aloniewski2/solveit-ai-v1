import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HelpCircle, ArrowRight, Lightbulb, ChevronLeft, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export interface Question {
  id: string;
  question: string;
  explanation: string;
  type: "select" | "text";
  options?: string[];
}

export interface FollowUpData {
  questions: Question[] | string[];
  category: string;
  partialAssessment: string;
  responseHint?: string;
}

interface FollowUpQuestionsProps {
  data: FollowUpData;
  originalDescription: string;
  originalImage: string | null;
  onSubmit: (updatedDescription: string) => void;
  isLoading: boolean;
}

export function FollowUpQuestions({
  data,
  originalDescription,
  originalImage,
  onSubmit,
  isLoading,
}: FollowUpQuestionsProps) {
  // Normalize questions to new format
  const normalizedQuestions: Question[] = data.questions.map((q, i) => {
    if (typeof q === "string") {
      return {
        id: `q${i + 1}`,
        question: q,
        explanation: "This helps narrow down the issue.",
        type: "text" as const,
      };
    }
    return q;
  });

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [textInput, setTextInput] = useState("");

  const currentQuestion = normalizedQuestions[currentQuestionIndex];
  const totalQuestions = normalizedQuestions.length;
  const isLastQuestion = currentQuestionIndex === totalQuestions - 1;
  const progress = ((currentQuestionIndex + 1) / totalQuestions) * 100;

  const handleSelectOption = (option: string) => {
    const newAnswers = { ...answers, [currentQuestion.id]: option };
    setAnswers(newAnswers);

    if (option === "Other") {
      // Show text input for "Other"
      return;
    }

    if (isLastQuestion) {
      submitAllAnswers(newAnswers);
    } else {
      setCurrentQuestionIndex((prev) => prev + 1);
      setTextInput("");
    }
  };

  const handleTextSubmit = () => {
    if (!textInput.trim()) return;

    const newAnswers = { ...answers, [currentQuestion.id]: textInput };
    setAnswers(newAnswers);

    if (isLastQuestion) {
      submitAllAnswers(newAnswers);
    } else {
      setCurrentQuestionIndex((prev) => prev + 1);
      setTextInput("");
    }
  };

  const handleOtherSubmit = () => {
    if (!textInput.trim()) return;

    const newAnswers = { ...answers, [currentQuestion.id]: `Other: ${textInput}` };
    setAnswers(newAnswers);

    if (isLastQuestion) {
      submitAllAnswers(newAnswers);
    } else {
      setCurrentQuestionIndex((prev) => prev + 1);
      setTextInput("");
    }
  };

  const submitAllAnswers = (finalAnswers: Record<string, string>) => {
    const answerText = normalizedQuestions
      .map((q) => `${q.question}\n→ ${finalAnswers[q.id] || "Not answered"}`)
      .join("\n\n");

    const updatedDescription = `${originalDescription}\n\nAdditional details:\n${answerText}`;
    onSubmit(updatedDescription);
  };

  const handleBack = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
      setTextInput("");
    }
  };

  const showOtherInput = answers[currentQuestion?.id] === "Other";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Initial Assessment Card */}
      <Card className="border-accent/50 bg-accent/10">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">Initial Assessment</CardTitle>
            <Badge variant="secondary" className="ml-auto">
              {data.category}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">{data.partialAssessment}</p>
        </CardContent>
      </Card>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">
            Question {currentQuestionIndex + 1} of {totalQuestions}
          </span>
          <span className="font-medium text-primary">{Math.round(progress)}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <motion.div
            className="h-full bg-primary"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion?.id}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
        >
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  {currentQuestionIndex + 1}
                </div>
                <CardTitle className="text-lg leading-tight">
                  {currentQuestion?.question}
                </CardTitle>
              </div>
              {currentQuestion?.explanation && (
                <p className="mt-2 flex items-start gap-2 rounded-lg bg-muted/50 p-3 text-sm text-muted-foreground">
                  <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {currentQuestion.explanation}
                </p>
              )}
            </CardHeader>
            <CardContent className="space-y-3">
              {currentQuestion?.type === "select" && currentQuestion.options && !showOtherInput ? (
                <div className="grid gap-2">
                  {currentQuestion.options.map((option) => (
                    <Button
                      key={option}
                      variant="outline"
                      className={cn(
                        "h-auto justify-start whitespace-normal py-3 px-4 text-left",
                        answers[currentQuestion.id] === option &&
                          "border-primary bg-primary/5 text-primary"
                      )}
                      onClick={() => handleSelectOption(option)}
                      disabled={isLoading}
                    >
                      <div className="flex items-center gap-3 w-full">
                        <div
                          className={cn(
                            "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2",
                            answers[currentQuestion.id] === option
                              ? "border-primary bg-primary"
                              : "border-muted-foreground/30"
                          )}
                        >
                          {answers[currentQuestion.id] === option && (
                            <Check className="h-3 w-3 text-primary-foreground" />
                          )}
                        </div>
                        <span>{option}</span>
                      </div>
                    </Button>
                  ))}
                </div>
              ) : showOtherInput ? (
                <div className="space-y-3">
                  <Input
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder="Please specify..."
                    disabled={isLoading}
                    autoFocus
                    onKeyDown={(e) => e.key === "Enter" && handleOtherSubmit()}
                  />
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setAnswers((prev) => ({ ...prev, [currentQuestion.id]: "" }));
                        setTextInput("");
                      }}
                      disabled={isLoading}
                    >
                      Back to options
                    </Button>
                    <Button
                      onClick={handleOtherSubmit}
                      disabled={!textInput.trim() || isLoading}
                      className="flex-1"
                    >
                      {isLastQuestion ? "Get Diagnosis" : "Next"}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {currentQuestion?.question.toLowerCase().includes("brand") ||
                  currentQuestion?.question.toLowerCase().includes("model") ? (
                    <Input
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                      placeholder="e.g., Samsung WF45R6100AW"
                      disabled={isLoading}
                      autoFocus
                      onKeyDown={(e) => e.key === "Enter" && handleTextSubmit()}
                    />
                  ) : (
                    <Textarea
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                      placeholder="Type your answer..."
                      className="min-h-[80px] resize-none"
                      disabled={isLoading}
                    />
                  )}
                  <Button
                    onClick={handleTextSubmit}
                    disabled={!textInput.trim() || isLoading}
                    className="w-full"
                  >
                    {isLoading ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                        Analyzing...
                      </>
                    ) : isLastQuestion ? (
                      <>
                        Get My Diagnosis
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    ) : (
                      <>
                        Next Question
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      {currentQuestionIndex > 0 && (
        <Button
          variant="ghost"
          onClick={handleBack}
          disabled={isLoading}
          className="gap-2"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous Question
        </Button>
      )}

      {/* Answered Questions Summary */}
      {Object.keys(answers).length > 0 && currentQuestionIndex > 0 && (
        <div className="rounded-lg border border-border/50 bg-muted/30 p-4">
          <p className="mb-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Your answers so far
          </p>
          <div className="space-y-2">
            {normalizedQuestions.slice(0, currentQuestionIndex).map((q, i) => (
              <div key={q.id} className="flex items-start gap-2 text-sm">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">
                  {i + 1}
                </span>
                <div className="flex-1">
                  <p className="text-muted-foreground line-clamp-1">{q.question}</p>
                  <p className="font-medium text-foreground">{answers[q.id]}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Original context preview */}
      {(originalDescription || originalImage) && (
        <div className="rounded-lg border border-border/50 bg-muted/30 p-4">
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Your original request
          </p>
          {originalImage && (
            <img
              src={originalImage}
              alt="Problem"
              className="mb-2 h-20 w-20 rounded-lg object-cover"
            />
          )}
          {originalDescription && (
            <p className="text-sm text-muted-foreground">{originalDescription}</p>
          )}
        </div>
      )}
    </motion.div>
  );
}
