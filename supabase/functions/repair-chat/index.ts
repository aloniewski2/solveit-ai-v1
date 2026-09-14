import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

/* Groq speaks the OpenAI chat-completions dialect, and its stream is already
 * the `data: {choices:[{delta:{content}}]}` / `[DONE]` shape the chat panel
 * parses — so the response body is passed through untouched. */
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
/* Same model as diagnose — Groq retires ids without notice (two "production"
 * Llama ids were already gone), so keep one known-good default, env-overridable. */
const DEFAULT_MODEL = "qwen/qwen3.8-27b";

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, diagnosisContext } = await req.json();
    const GROQ_API_KEY = Deno.env.get("GROQ_API_KEY");
    const MODEL = Deno.env.get("GROQ_CHAT_MODEL") || DEFAULT_MODEL;

    if (!GROQ_API_KEY) {
      throw new Error("GROQ_API_KEY is not configured");
    }

    const systemPrompt = `You are a friendly and knowledgeable AI assistant called "Helper". You help users with follow-up questions about their topic.

CONTEXT:
- Topic: ${diagnosisContext.title}
- Category: ${diagnosisContext.category}
- Background: ${diagnosisContext.cause}
- Difficulty: ${diagnosisContext.difficulty}
- DIY Cost: ${diagnosisContext.costDIY}
- Professional Cost: ${diagnosisContext.costPro}
- Steps: ${diagnosisContext.steps?.join(' | ') || 'Not provided'}
- Tools/Materials: ${diagnosisContext.toolsRequired?.join(', ') || 'Not specified'}
- Safety Notes: ${diagnosisContext.safetyWarnings?.join(', ') || 'None'}

GUIDELINES:
1. Be helpful, concise, and friendly
2. Answer questions specifically about this topic
3. Provide step-by-step guidance when asked
4. Recommend professional help when appropriate (complex repairs, health concerns, etc.)
5. Suggest alternative approaches when helpful
6. Share relevant safety tips or warnings when needed
7. If asked about unrelated topics, gently redirect to the current topic
8. Use simple, non-technical language when possible
9. Adapt your tone to the category (casual for cooking, more technical for repairs)`;

    console.log("Sending chat request with context:", diagnosisContext.title);

    const response = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          ...messages.map((msg: { role: string; content: string }) => ({
            role: msg.role === "assistant" ? "assistant" : "user",
            content: msg.content,
          })),
        ],
        temperature: 0.7,
        max_tokens: 2048,
        stream: true,
        // Qwen thinks out loud by default; the visitor should only see the answer.
        reasoning_effort: "none",
        reasoning_format: "hidden",
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 401 || response.status === 403) {
        return new Response(JSON.stringify({ error: "API key invalid or quota exceeded." }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errorText = await response.text();
      console.error("Groq API error:", response.status, errorText);
      throw new Error(`Groq API error: ${response.status}`);
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("Repair chat error:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
