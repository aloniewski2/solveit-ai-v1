import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { History as HistoryIcon, Trash2, RefreshCw, Loader2 } from "lucide-react";
import { Header } from "@/components/Header";
import { HistoryCard } from "@/components/HistoryCard";
import { DiagnosisResult, type DiagnosisData } from "@/components/DiagnosisResult";
import { Button } from "@/components/ui/button";
import { fetchDiagnosisHistory } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export default function History() {
  const [history, setHistory] = useState<DiagnosisData[]>([]);
  const [selected, setSelected] = useState<DiagnosisData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const loadHistory = async () => {
    setIsLoading(true);
    try {
      const data = await fetchDiagnosisHistory();
      setHistory(data);
    } catch (error) {
      console.error("Error loading history:", error);
      toast({
        title: "Failed to load history",
        description: "Please try again",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container py-8">
        <AnimatePresence mode="wait">
          {selected ? (
            <motion.div
              key="detail"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="mx-auto max-w-2xl"
            >
              <DiagnosisResult
                diagnosis={selected}
                onBack={() => setSelected(null)}
              />
            </motion.div>
          ) : (
            <motion.div
              key="list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mx-auto max-w-2xl"
            >
              {/* Header */}
              <div className="mb-8 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent">
                    <HistoryIcon className="h-6 w-6 text-accent-foreground" />
                  </div>
                  <div>
                    <h1 className="font-display text-2xl font-bold text-foreground">
                      Diagnosis History
                    </h1>
                    <p className="text-sm text-muted-foreground">
                      {history.length} past {history.length === 1 ? "diagnosis" : "diagnoses"}
                    </p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={loadHistory} disabled={isLoading}>
                  <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
                  Refresh
                </Button>
              </div>

              {/* History List */}
              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  <p className="mt-4 text-sm text-muted-foreground">Loading history...</p>
                </div>
              ) : history.length > 0 ? (
                <div className="space-y-3">
                  {history.map((item, index) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <HistoryCard
                        diagnosis={item}
                        onClick={() => setSelected(item)}
                      />
                    </motion.div>
                  ))}
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 py-16"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
                    <HistoryIcon className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-foreground">
                    No diagnoses yet
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Your past diagnoses will appear here
                  </p>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
