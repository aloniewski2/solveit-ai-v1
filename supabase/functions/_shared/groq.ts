/* Groq client with model fallback.
 *
 * Groq retires model ids without notice — two "production" Llama ids vanished
 * within weeks of this app moving to Groq, and each retirement turned into a
 * demo that answered every question with a 404. So no single id is trusted.
 * A request walks a preference list and moves on whenever Groq says the model
 * is gone; the first id that answers is remembered for the life of the warm
 * instance so the common case stays one request.
 *
 * Discovery is the last resort, not the first: /models is only consulted once
 * every hand-picked id has failed, and only ids that look like they can read
 * images are considered, because the diagnosis path sends photos. */

export const GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODELS_URL = "https://api.groq.com/openai/v1/models";

/* Vision-capable ids Groq serves today, best first. */
const PREFERRED = ["qwen/qwen3.8-27b", "qwen/qwen3.6-27b"];

/* Ids that plausibly accept image input, by naming convention. */
const LOOKS_VISION = /qwen|llama-4|scout|maverick|vision|-vl\b/i;
/* Ids that are not chat models at all. */
const NOT_CHAT = /whisper|tts|orpheus|guard|embed|compound|allam|playai/i;

/* Groq's error codes when an id is no longer served. 404 carries
 * model_not_found; a freshly decommissioned id can come back as 400. */
const GONE = new Set(["model_not_found", "model_decommissioned"]);

let knownGood: string | null = null;

/* Parameters that keep a model from narrating its reasoning into the answer.
 * They differ per family, and a family rejects the other family's knobs. */
export function reasoningParams(model: string): Record<string, unknown> {
  if (/qwen/i.test(model)) return { reasoning_effort: "none", reasoning_format: "hidden" };
  if (/gpt-oss/i.test(model)) return { include_reasoning: false };
  return {};
}

async function discoverModels(apiKey: string, requireVision: boolean): Promise<string[]> {
  try {
    const res = await fetch(GROQ_MODELS_URL, { headers: { Authorization: `Bearer ${apiKey}` } });
    if (!res.ok) return [];
    const { data } = await res.json();
    const ids: string[] = (data ?? []).map((m: { id: string }) => m.id).filter((id: string) => !NOT_CHAT.test(id));
    const vision = ids.filter((id) => LOOKS_VISION.test(id));
    return requireVision ? vision : [...vision, ...ids.filter((id) => !LOOKS_VISION.test(id))];
  } catch (e) {
    console.error("Groq model discovery failed:", e);
    return [];
  }
}

async function modelIsGone(res: Response): Promise<boolean> {
  if (res.status !== 404 && res.status !== 400) return false;
  try {
    const { error } = await res.clone().json();
    return GONE.has(error?.code) || /does not exist|decommissioned/i.test(error?.message ?? "");
  } catch {
    return res.status === 404;
  }
}

export interface GroqChatOptions {
  apiKey: string;
  /** Explicit override (the GROQ_MODEL secret). Tried first, then the list. */
  preferred?: string;
  /** The diagnosis path sends photos; the chat path does not. */
  requireVision: boolean;
  /** Everything except `model` and the reasoning knobs. */
  body: Record<string, unknown>;
}

/* Sends one chat completion, falling through models until one is served.
 * Returns the raw Response (streamed or not) plus the model that answered.
 *
 * Two failures move on to the next model: the id being gone, and a 429 —
 * Groq's free-tier limits are per model, so another model is a fresh bucket.
 * If every model is rate-limited the last 429 is returned so the caller can
 * say so. Any other failure is returned as-is for the caller to handle. */
export async function groqChat({ apiKey, preferred, requireVision, body }: GroqChatOptions): Promise<{ response: Response; model: string }> {
  const tried = new Set<string>();
  let rateLimited: { response: Response; model: string } | null = null;
  const attempt = async (model: string) => {
    tried.add(model);
    const response = await fetch(GROQ_CHAT_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, model, ...reasoningParams(model) }),
    });
    if (await modelIsGone(response)) {
      console.warn(`Groq no longer serves ${model}; trying the next model`);
      if (knownGood === model) knownGood = null;
      return null;
    }
    if (response.status === 429) {
      console.warn(`Groq rate-limited ${model}; trying the next model`);
      rateLimited = { response, model };
      return null;
    }
    if (response.ok) knownGood = model;
    return { response, model };
  };

  const handPicked = [preferred, knownGood, ...PREFERRED].filter((m): m is string => !!m);
  for (const model of handPicked) {
    if (tried.has(model)) continue;
    const hit = await attempt(model);
    if (hit) return hit;
  }

  for (const model of await discoverModels(apiKey, requireVision)) {
    if (tried.has(model)) continue;
    const hit = await attempt(model);
    if (hit) return hit;
  }

  if (rateLimited) return rateLimited;
  throw new Error(`No Groq model is available (tried ${[...tried].join(", ")})`);
}
