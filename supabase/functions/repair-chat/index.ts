import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, diagnosisContext } = await req.json();
    const GEMINI_API_KEY = Deno.env.get("GOOGLE_GEMINI_API_KEY");
    
    if (!GEMINI_API_KEY) {
      throw new Error("GOOGLE_GEMINI_API_KEY is not configured");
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

    // Convert OpenAI-style messages to Gemini format
    const geminiContents = [];
    
    // Add system prompt as first user message
    geminiContents.push({
      role: "user",
      parts: [{ text: systemPrompt }]
    });
    geminiContents.push({
      role: "model",
      parts: [{ text: "I understand. I'm ready to help with questions about " + diagnosisContext.title + ". How can I assist you?" }]
    });
    
    // Convert chat messages
    for (const msg of messages) {
      geminiContents.push({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }]
      });
    }

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse&key=${GEMINI_API_KEY}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: geminiContents,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2048
        }
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 403) {
        return new Response(JSON.stringify({ error: "API key invalid or quota exceeded." }), {
          status: 403,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errorText = await response.text();
      console.error("Gemini API error:", response.status, errorText);
      throw new Error(`Gemini API error: ${response.status}`);
    }

    // Transform Gemini SSE format to OpenAI-compatible SSE format
    const transformStream = new TransformStream({
      transform(chunk, controller) {
        const text = new TextDecoder().decode(chunk);
        const lines = text.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const jsonStr = line.slice(6);
            if (jsonStr.trim() === '[DONE]') {
              controller.enqueue(new TextEncoder().encode('data: [DONE]\n\n'));
              continue;
            }
            
            try {
              const geminiData = JSON.parse(jsonStr);
              const content = geminiData.candidates?.[0]?.content?.parts?.[0]?.text || '';
              
              if (content) {
                // Convert to OpenAI format
                const openaiFormat = {
                  choices: [{
                    delta: { content },
                    index: 0
                  }]
                };
                controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify(openaiFormat)}\n\n`));
              }
            } catch (e) {
              // Skip malformed JSON
            }
          }
        }
      }
    });

    const transformedStream = response.body?.pipeThrough(transformStream);

    return new Response(transformedStream, {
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
