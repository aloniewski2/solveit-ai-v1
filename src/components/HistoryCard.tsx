import { motion } from "framer-motion";
import { ChevronRight, Calendar, Gauge } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { DiagnosisData } from "./DiagnosisResult";

interface HistoryCardProps {
  diagnosis: DiagnosisData;
  onClick: () => void;
}

export function HistoryCard({ diagnosis, onClick }: HistoryCardProps) {
  const confidenceColor =
    diagnosis.confidence >= 80
      ? "text-success"
      : diagnosis.confidence >= 60
      ? "text-warning"
      : "text-destructive";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
    >
      <Card
        className="flex cursor-pointer items-center gap-4 border-border p-4 transition-shadow hover:shadow-card-hover"
        onClick={onClick}
      >
        {diagnosis.image ? (
          <img
            src={diagnosis.image}
            alt={diagnosis.title}
            className="h-16 w-16 shrink-0 rounded-xl object-cover"
          />
        ) : (
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-accent">
            <span className="font-display text-2xl font-bold text-accent-foreground">
              {diagnosis.category.charAt(0)}
            </span>
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display font-semibold text-foreground">
            {diagnosis.title}
          </h3>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="text-xs">
              {diagnosis.category}
            </Badge>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Gauge className="h-3 w-3" />
              <span className={cn("font-medium", confidenceColor)}>
                {diagnosis.confidence}%
              </span>
            </div>
          </div>
          <div className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            {new Date(diagnosis.timestamp).toLocaleDateString()}
          </div>
        </div>
        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
      </Card>
    </motion.div>
  );
}
