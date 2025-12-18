import { useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  DollarSign,
  Wrench,
  ChevronRight,
  Shield,
  Gauge,
  ArrowLeft,
  Clock,
  Target,
  ExternalLink,
  Youtube,
  MessageCircle,
  HelpCircle,
  Hammer,
  BookOpen,
  Tag,
  AlertCircle,
  FileWarning,
  MapPin,
  ListChecks,
  ChefHat,
  Flower2,
  Heart,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { LeadForm } from "@/components/LeadForm";
import { RepairChatbot } from "@/components/RepairChatbot";
import { ProgressTracker } from "@/components/ProgressTracker";
import { FindProNearMe } from "@/components/FindProNearMe";
import { ShoppingList } from "@/components/ShoppingList";
import { ImageLightbox, ClickableImage } from "@/components/ImageLightbox";
import { useCategoryContent } from "@/hooks/useCategoryContent";

export interface ExternalSource {
  title: string;
  url: string;
  platform: string;
  summary: string;
}

export interface VideoTutorial {
  videoId: string;
  title: string;
  channelName: string;
  duration: string;
  views: string;
}

export interface DetectedInfo {
  brand: string | null;
  model: string | null;
  serialNumber: string | null;
}

export interface UserManual {
  url: string;
  source: string;
  title: string;
  pages?: number | null;
}

export interface RecallItem {
  title: string;
  description: string;
  date?: string;
  url?: string;
  action?: string;
}

export interface WarrantyInfo {
  standardPeriod?: string;
  extendedAvailable?: boolean;
  checkUrl?: string | null;
}

export interface KnownIssue {
  issue: string;
  affectedModels?: string;
  url?: string;
}

export interface RecallInfo {
  hasRecalls: boolean;
  recalls?: RecallItem[];
  warrantyInfo?: WarrantyInfo;
  knownIssues?: KnownIssue[];
}

export interface DiagnosisData {
  id: string;
  title: string;
  confidence: number;
  category: string;
  cause: string;
  steps: string[];
  stepImages?: string[];
  costDIY: string;
  costPro: string;
  safetyWarnings: string[];
  difficulty: "Easy" | "Medium" | "Hard";
  timestamp: Date;
  image?: string;
  fixProbability?: number;
  timeEstimate?: string;
  toolsRequired?: string[];
  externalSources?: ExternalSource[];
  videoTutorials?: VideoTutorial[];
  detectedInfo?: DetectedInfo;
  userManual?: UserManual | null;
  recallInfo?: RecallInfo | null;
}

interface DiagnosisResultProps {
  diagnosis: DiagnosisData;
  onBack: () => void;
}

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export function DiagnosisResult({ diagnosis, onBack }: DiagnosisResultProps) {
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [showProgressTracker, setShowProgressTracker] = useState(false);
  const [showFindPro, setShowFindPro] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<{ src: string; alt: string } | null>(null);
  
  const categoryContent = useCategoryContent(diagnosis.category);

  const getStepsIcon = () => {
    switch (categoryContent.stepsIcon) {
      case "ChefHat": return <ChefHat className="h-5 w-5 text-accent-foreground" />;
      case "Flower2": return <Flower2 className="h-5 w-5 text-accent-foreground" />;
      case "Heart": return <Heart className="h-5 w-5 text-accent-foreground" />;
      case "GraduationCap": return <GraduationCap className="h-5 w-5 text-accent-foreground" />;
      case "Sparkles": return <Sparkles className="h-5 w-5 text-accent-foreground" />;
      case "Hammer": return <Hammer className="h-5 w-5 text-accent-foreground" />;
      default: return <Wrench className="h-5 w-5 text-accent-foreground" />;
    }
  };
  const confidenceColor =
    diagnosis.confidence >= 80
      ? "text-success"
      : diagnosis.confidence >= 60
      ? "text-warning"
      : "text-destructive";

  const difficultyColor = {
    Easy: "bg-success/10 text-success border-success/20",
    Medium: "bg-warning/10 text-warning border-warning/20",
    Hard: "bg-destructive/10 text-destructive border-destructive/20",
  };

  const fixProbabilityColor = 
    (diagnosis.fixProbability || 0) >= 70
      ? "text-success"
      : (diagnosis.fixProbability || 0) >= 40
      ? "text-warning"
      : "text-destructive";

  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case "youtube":
        return <Youtube className="h-4 w-4 text-red-500" />;
      case "reddit":
        return <MessageCircle className="h-4 w-4 text-orange-500" />;
      default:
        return <HelpCircle className="h-4 w-4 text-blue-500" />;
    }
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Header with back button */}
      <motion.div variants={item} className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <h1 className="font-display text-2xl font-bold text-foreground">
            {diagnosis.title}
          </h1>
          <div className="mt-1 flex items-center gap-3">
            <Badge variant="secondary" className="text-xs">
              {diagnosis.category}
            </Badge>
            <div className="flex items-center gap-1.5">
              <Gauge className="h-4 w-4 text-muted-foreground" />
              <span className={cn("text-sm font-medium", confidenceColor)}>
                {diagnosis.confidence}% confident
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Image preview if available */}
      {diagnosis.image && (
        <motion.div variants={item}>
          <Card className="overflow-hidden border-border p-0">
            <ClickableImage
              src={diagnosis.image}
              alt="Problem"
              className="h-48 w-full object-cover"
              onOpen={() => setLightboxImage({ src: diagnosis.image!, alt: "Problem" })}
            />
          </Card>
        </motion.div>
      )}

      {/* Detected Device Info & User Manual */}
      {(diagnosis.detectedInfo?.brand || diagnosis.detectedInfo?.model || diagnosis.userManual) && (
        <motion.div variants={item}>
          <Card className="border-primary/20 bg-primary/5 p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                <Tag className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-display font-semibold text-foreground">
                  Device Identified
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {diagnosis.detectedInfo?.brand && (
                    <Badge variant="secondary" className="text-xs">
                      {diagnosis.detectedInfo.brand}
                    </Badge>
                  )}
                  {diagnosis.detectedInfo?.model && (
                    <Badge variant="outline" className="text-xs font-mono">
                      {diagnosis.detectedInfo.model}
                    </Badge>
                  )}
                  {diagnosis.detectedInfo?.serialNumber && (
                    <Badge variant="outline" className="text-xs font-mono text-muted-foreground">
                      S/N: {diagnosis.detectedInfo.serialNumber}
                    </Badge>
                  )}
                </div>
                {diagnosis.userManual && (
                  <a
                    href={diagnosis.userManual.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 flex items-center gap-2 rounded-lg border border-primary/20 bg-background p-3 hover:bg-primary/5 transition-colors group"
                  >
                    <BookOpen className="h-5 w-5 text-primary" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                        View User Manual
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {diagnosis.userManual.source}
                        {diagnosis.userManual.pages && ` • ${diagnosis.userManual.pages} pages`}
                      </p>
                    </div>
                    <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </a>
                )}
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Recall & Warranty Information */}
      {diagnosis.recallInfo && (diagnosis.recallInfo.hasRecalls || diagnosis.recallInfo.warrantyInfo || (diagnosis.recallInfo.knownIssues && diagnosis.recallInfo.knownIssues.length > 0)) && (
        <motion.div variants={item}>
          <Card className={cn(
            "p-4 border",
            diagnosis.recallInfo.hasRecalls 
              ? "border-destructive/30 bg-destructive/5" 
              : "border-blue-500/20 bg-blue-500/5"
          )}>
            <div className="flex items-start gap-3">
              <div className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                diagnosis.recallInfo.hasRecalls ? "bg-destructive/10" : "bg-blue-500/10"
              )}>
                {diagnosis.recallInfo.hasRecalls 
                  ? <FileWarning className="h-5 w-5 text-destructive" />
                  : <AlertCircle className="h-5 w-5 text-blue-500" />
                }
              </div>
              <div className="flex-1">
                <h3 className="font-display font-semibold text-foreground">
                  {diagnosis.recallInfo.hasRecalls ? "⚠️ Active Recalls Found" : "Recall & Warranty Status"}
                </h3>

                {/* Active Recalls */}
                {diagnosis.recallInfo.recalls && diagnosis.recallInfo.recalls.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {diagnosis.recallInfo.recalls.map((recall, i) => (
                      <div key={i} className="rounded-lg bg-destructive/10 p-3">
                        <p className="text-sm font-medium text-destructive">{recall.title}</p>
                        <p className="text-xs text-muted-foreground mt-1">{recall.description}</p>
                        {recall.action && (
                          <p className="text-xs font-medium text-foreground mt-2">
                            Action: {recall.action}
                          </p>
                        )}
                        {recall.url && (
                          <a
                            href={recall.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-flex items-center gap-1 text-xs text-primary hover:underline"
                          >
                            View official notice <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Warranty Info */}
                {diagnosis.recallInfo.warrantyInfo && (
                  <div className="mt-3 rounded-lg bg-muted/50 p-3">
                    <p className="text-xs font-medium text-muted-foreground">Standard Warranty</p>
                    <p className="text-sm font-semibold text-foreground">
                      {diagnosis.recallInfo.warrantyInfo.standardPeriod || "Contact manufacturer"}
                    </p>
                    {diagnosis.recallInfo.warrantyInfo.checkUrl && (
                      <a
                        href={diagnosis.recallInfo.warrantyInfo.checkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-1 text-xs text-primary hover:underline"
                      >
                        Check your warranty status <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                )}

                {/* Known Issues */}
                {diagnosis.recallInfo.knownIssues && diagnosis.recallInfo.knownIssues.length > 0 && (
                  <div className="mt-3">
                    <p className="text-xs font-medium text-muted-foreground mb-2">Known Issues</p>
                    <div className="space-y-2">
                      {diagnosis.recallInfo.knownIssues.map((issue, i) => (
                        <div key={i} className="rounded-lg bg-warning/10 p-2">
                          <p className="text-sm text-foreground">{issue.issue}</p>
                          {issue.affectedModels && (
                            <p className="text-xs text-muted-foreground mt-1">
                              Affected: {issue.affectedModels}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Safety Warnings */}
      {diagnosis.safetyWarnings.length > 0 && (
        <motion.div variants={item}>
          <Card className="border-warning/30 bg-warning/5 p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 shrink-0 text-warning" />
              <div>
                <h3 className="font-display font-semibold text-warning-foreground">
                  Safety Warning
                </h3>
                <ul className="mt-2 space-y-1">
                  {diagnosis.safetyWarnings.map((warning, i) => (
                    <li key={i} className="text-sm text-warning-foreground/80">
                      • {warning}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Diagnosis */}
      <motion.div variants={item}>
        <Card className="border-border p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent">
              <Shield className="h-5 w-5 text-accent-foreground" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-foreground">
                {categoryContent.causeLabel}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {diagnosis.cause}
              </p>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* DIY Steps */}
      <motion.div variants={item}>
        <Card className="border-border p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent">
                {getStepsIcon()}
              </div>
              <h3 className="font-display font-semibold text-foreground">
                {categoryContent.stepsLabel}
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant={showProgressTracker ? "default" : "outline"}
                size="sm"
                onClick={() => setShowProgressTracker(!showProgressTracker)}
                className="text-xs"
              >
                <ListChecks className="h-4 w-4 mr-1" />
                {showProgressTracker ? "Tracking" : "Track"}
              </Button>
              <Badge
                variant="outline"
                className={cn("text-xs", difficultyColor[diagnosis.difficulty])}
              >
                {diagnosis.difficulty}
              </Badge>
            </div>
          </div>
          
          {showProgressTracker ? (
            <ProgressTracker steps={diagnosis.steps} diagnosisId={diagnosis.id} />
          ) : (
            <ol className="space-y-4">
              {diagnosis.steps.map((step, i) => (
                <li key={i} className="flex flex-col gap-3">
                  <div className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                      {i + 1}
                    </span>
                    <span className="text-sm leading-relaxed text-muted-foreground">
                      {step}
                    </span>
                  </div>
                  {diagnosis.stepImages?.[i] && (
                    <div className="ml-9 rounded-lg border border-border overflow-hidden bg-muted/30">
                      <ClickableImage
                        src={diagnosis.stepImages[i]}
                        alt={`Step ${i + 1} illustration`}
                        className="w-full max-h-64 object-contain cursor-pointer"
                        onOpen={() => setLightboxImage({ 
                          src: diagnosis.stepImages![i], 
                          alt: `Step ${i + 1} illustration` 
                        })}
                      />
                    </div>
                  )}
                </li>
              ))}
            </ol>
          )}
        </Card>
      </motion.div>

      {/* Cost Estimate */}
      <motion.div variants={item}>
        <Card className="border-border p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent">
              <DollarSign className="h-5 w-5 text-accent-foreground" />
            </div>
            <div className="flex-1">
              <h3 className="font-display font-semibold text-foreground">
                Estimated Cost
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-success/5 p-4 text-center">
                  <p className="text-xs font-medium text-muted-foreground">{categoryContent.costDIYLabel}</p>
                  <p className="mt-1 font-display text-xl font-bold text-success">
                    {diagnosis.costDIY}
                  </p>
                </div>
                <div className="rounded-xl bg-muted p-4 text-center">
                  <p className="text-xs font-medium text-muted-foreground">
                    {categoryContent.costProLabel}
                  </p>
                  <p className="mt-1 font-display text-xl font-bold text-foreground">
                    {diagnosis.costPro}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Success Metrics */}
      <motion.div variants={item}>
        <Card className="border-border p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
              <Target className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-display font-semibold text-foreground">
                {categoryContent.successLabel}
              </h3>
              <div className="mt-3 grid grid-cols-3 gap-3">
                <div className="rounded-xl bg-muted/50 p-3 text-center">
                  <Target className="h-4 w-4 mx-auto text-muted-foreground mb-1" />
                  <p className="text-xs text-muted-foreground">Fix Probability</p>
                  <p className={cn("mt-1 font-display text-lg font-bold", fixProbabilityColor)}>
                    {diagnosis.fixProbability || 50}%
                  </p>
                </div>
                <div className="rounded-xl bg-muted/50 p-3 text-center">
                  <Clock className="h-4 w-4 mx-auto text-muted-foreground mb-1" />
                  <p className="text-xs text-muted-foreground">Time Needed</p>
                  <p className="mt-1 font-display text-sm font-bold text-foreground">
                    {diagnosis.timeEstimate || "1-2 hours"}
                  </p>
                </div>
                <div className="rounded-xl bg-muted/50 p-3 text-center">
                  <Hammer className="h-4 w-4 mx-auto text-muted-foreground mb-1" />
                  <p className="text-xs text-muted-foreground">Tools</p>
                  <p className="mt-1 font-display text-sm font-bold text-foreground">
                    {diagnosis.toolsRequired?.length || 0}
                  </p>
                </div>
              </div>
              {diagnosis.toolsRequired && diagnosis.toolsRequired.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-medium text-muted-foreground mb-2">Tools Required:</p>
                  <div className="flex flex-wrap gap-2">
                    {diagnosis.toolsRequired.map((tool, i) => (
                      <Badge key={i} variant="outline" className="text-xs">
                        {tool}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Shopping List */}
      {diagnosis.toolsRequired && diagnosis.toolsRequired.length > 0 && (
        <motion.div variants={item}>
          <ShoppingList
            tools={diagnosis.toolsRequired}
            category={diagnosis.category}
            problemTitle={diagnosis.title}
          />
        </motion.div>
      )}

      {/* Video Tutorials */}
      {diagnosis.videoTutorials && diagnosis.videoTutorials.length > 0 && (
        <motion.div variants={item}>
          <Card className="border-border p-5">
            <div className="flex items-start gap-3 mb-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/10">
                <Youtube className="h-5 w-5 text-red-500" />
              </div>
              <div className="flex-1">
                <h3 className="font-display font-semibold text-foreground">
                  Video Tutorials
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Recommended repair guides
                </p>
              </div>
            </div>
            <div className="space-y-2">
              {diagnosis.videoTutorials.map((video, i) => (
                <a
                  key={i}
                  href={`https://www.youtube.com/watch?v=${video.videoId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl bg-muted/30 p-3 hover:bg-muted/50 transition-colors group"
                >
                  <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-red-500/10 relative overflow-hidden">
                    <img 
                      src={`https://img.youtube.com/vi/${video.videoId}/mqdefault.jpg`}
                      alt={video.title}
                      className="absolute inset-0 w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                    <Youtube className="h-5 w-5 text-red-500 relative z-10" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                      {video.title}
                    </p>
                    <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{video.channelName}</span>
                      {video.duration && (
                        <>
                          <span>•</span>
                          <span>{video.duration}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <ExternalLink className="h-4 w-4 text-muted-foreground shrink-0 group-hover:text-primary transition-colors" />
                </a>
              ))}
            </div>
            <a
              href={`https://www.youtube.com/results?search_query=${encodeURIComponent(diagnosis.title + " " + categoryContent.videoSearchSuffix)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 flex items-center justify-center gap-2 rounded-lg border border-red-500/20 bg-red-500/5 py-2.5 text-sm font-medium text-red-600 hover:bg-red-500/10 transition-colors"
            >
              <Youtube className="h-4 w-4" />
              Search more videos on YouTube
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </Card>
        </motion.div>
      )}

      {/* External Sources */}
      {diagnosis.externalSources && diagnosis.externalSources.length > 0 && (
        <motion.div variants={item}>
          <Card className="border-border p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent">
                <ExternalLink className="h-5 w-5 text-accent-foreground" />
              </div>
              <div className="flex-1">
                <h3 className="font-display font-semibold text-foreground">
                  Community Solutions
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Found on Reddit, YouTube, StackExchange & more
                </p>
                <div className="mt-3 space-y-2">
                  {diagnosis.externalSources.map((source, i) => (
                    <a
                      key={i}
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                    >
                      {getPlatformIcon(source.platform)}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {source.title}
                        </p>
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          {source.summary}
                        </p>
                      </div>
                      <ExternalLink className="h-4 w-4 text-muted-foreground shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Find a Pro CTA or Lead Form */}
      <motion.div variants={item} className="space-y-3">
        {showFindPro ? (
          <FindProNearMe
            diagnosis={diagnosis}
            onClose={() => setShowFindPro(false)}
          />
        ) : showLeadForm ? (
          <LeadForm
            diagnosis={diagnosis}
            onClose={() => setShowLeadForm(false)}
            onSuccess={() => {
              setShowLeadForm(false);
            }}
          />
        ) : (
          <>
            <Button variant="action" size="xl" className="w-full" onClick={() => setShowFindPro(true)}>
              <MapPin className="h-5 w-5" />
              {categoryContent.findProLabel}
              <ChevronRight className="h-5 w-5 ml-auto" />
            </Button>
            <Button variant="ghost" className="w-full" onClick={onBack}>
              {categoryContent.diagnoseAnotherLabel}
            </Button>
          </>
        )}
      </motion.div>

      {/* Image Lightbox */}
      <ImageLightbox
        src={lightboxImage?.src || ""}
        alt={lightboxImage?.alt || ""}
        isOpen={!!lightboxImage}
        onClose={() => setLightboxImage(null)}
      />

      {/* Repair Chatbot */}
      <RepairChatbot diagnosis={diagnosis} />
    </motion.div>
  );
}
