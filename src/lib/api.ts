import { supabase } from "@/integrations/supabase/client";
import type { DiagnosisData } from "@/components/DiagnosisResult";
import type { FollowUpData } from "@/components/FollowUpQuestions";

export interface DiagnoseRequest {
  image: string | null;
  description: string;
}

export type DiagnoseResponse = 
  | { type: "diagnosis"; data: DiagnosisData }
  | { type: "followUp"; data: FollowUpData };

export async function diagnose(request: DiagnoseRequest): Promise<DiagnoseResponse> {
  const { data, error } = await supabase.functions.invoke("diagnose", {
    body: request,
  });

  if (error) {
    console.error("Diagnosis error:", error);
    throw new Error(error.message || "Failed to diagnose the problem");
  }

  if (data.error) {
    throw new Error(data.error);
  }

  // Check if AI needs more info
  if (data.needsMoreInfo === true) {
    return {
      type: "followUp",
      data: {
        questions: data.questions || [],
        category: data.category || "General",
        partialAssessment: data.partialAssessment || "I need more details to help you.",
      },
    };
  }

  // Full diagnosis response
  return {
    type: "diagnosis",
    data: {
      id: data.id,
      title: data.title,
      confidence: data.confidence,
      category: data.category,
      cause: data.cause,
      steps: data.steps,
      stepImages: data.stepImages || [],
      costDIY: data.costDIY,
      costPro: data.costPro,
      safetyWarnings: data.safetyWarnings,
      difficulty: data.difficulty,
      timestamp: new Date(data.timestamp),
      image: request.image || undefined,
      fixProbability: data.fixProbability,
      timeEstimate: data.timeEstimate,
      toolsRequired: data.toolsRequired,
      externalSources: data.externalSources,
      videoTutorials: data.videoTutorials,
    },
  };
}

export async function fetchDiagnosisHistory(): Promise<DiagnosisData[]> {
  const { data, error } = await supabase
    .from("diagnoses")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    console.error("Error fetching history:", error);
    throw new Error("Failed to load history");
  }

  return (data || []).map((item: any) => ({
    id: item.id,
    title: item.title,
    confidence: item.confidence,
    category: item.category,
    cause: item.cause,
    steps: item.steps || [],
    costDIY: item.cost_diy,
    costPro: item.cost_pro,
    safetyWarnings: item.safety_warnings || [],
    difficulty: item.difficulty as "Easy" | "Medium" | "Hard",
    timestamp: new Date(item.created_at),
    image: item.image_url || undefined,
    fixProbability: item.fix_probability,
    timeEstimate: item.time_estimate,
    toolsRequired: item.tools_required || [],
    externalSources: item.external_sources || [],
    videoTutorials: item.video_tutorials || [],
  }));
}
