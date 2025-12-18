import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const CATEGORIES = [
  "Cooking & Recipes",
  "Home Repair",
  "Automotive",
  "Electronics",
  "DIY & Crafts",
  "Gardening",
  "Health & Wellness",
  "Organization",
  "Learning & Skills",
  "General"
];

// Generate step-by-step visual guides using Google Gemini image generation
async function generateStepImages(steps: string[], title: string, category: string, GEMINI_API_KEY: string): Promise<string[]> {
  const stepImages: string[] = [];
  
  // Only generate images for first 5 steps to save time/resources
  const stepsToProcess = steps.slice(0, 5);
  
  console.log(`Generating ${stepsToProcess.length} step images...`);
  
  for (let i = 0; i < stepsToProcess.length; i++) {
    const step = stepsToProcess[i];
    
    try {
      const prompt = `Create a clear, simple instructional diagram showing: "${step}". 
Context: This is step ${i + 1} of a ${category} repair guide for "${title}".
Style: Clean technical illustration, similar to a repair manual. White background, minimal colors, clear arrows and labels pointing to relevant parts. Focus on hands doing the action if applicable. Professional repair manual style.`;
      
      console.log(`Generating image for step ${i + 1}...`);
      
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp-image-generation:generateContent?key=${GEMINI_API_KEY}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }]
            }
          ],
          generationConfig: {
            responseModalities: ["TEXT", "IMAGE"]
          }
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`Image generation failed for step ${i + 1}:`, response.status, errorText);
        stepImages.push("");
        continue;
      }

      const data = await response.json();
      const parts = data.candidates?.[0]?.content?.parts || [];
      
      // Find image part in response
      let imageUrl = "";
      for (const part of parts) {
        if (part.inlineData?.mimeType?.startsWith("image/")) {
          imageUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
          break;
        }
      }
      
      if (imageUrl) {
        console.log(`Successfully generated image for step ${i + 1}`);
        stepImages.push(imageUrl);
      } else {
        console.log(`No image returned for step ${i + 1}`);
        stepImages.push("");
      }
    } catch (e) {
      console.error(`Error generating image for step ${i + 1}:`, e);
      stepImages.push("");
    }
  }
  
  // Fill remaining steps with empty strings
  while (stepImages.length < steps.length) {
    stepImages.push("");
  }
  
  return stepImages;
}

const systemPrompt = `You are Solve Anything, an expert AI assistant that helps with ANY question or problem. You can help with repairs, cooking, DIY projects, learning new skills, organization, and much more.

IMPORTANT - IMAGE ANALYSIS:
When analyzing images, extract relevant information based on context:
- For devices/appliances: Brand, model, serial number, error codes
- For cooking: Ingredients visible, dish type, cooking stage
- For DIY/crafts: Materials, tools, current state of project
- For plants/gardening: Plant type, health indicators, environment

FIRST: Assess if you have enough information to give a confident answer (confidence >= 60%).

If the request is TOO VAGUE and you cannot confidently answer with confidence >= 60%, respond with DYNAMIC QUESTIONS tailored to the topic:

{
  "needsMoreInfo": true,
  "category": "Best guess category from: ${CATEGORIES.join(", ")}",
  "partialAssessment": "Brief initial thoughts (1-2 sentences)",
  "detectedInfo": {
    "brand": "Detected brand or null (if applicable)",
    "model": "Detected model or null (if applicable)",
    "serialNumber": "Detected serial or null (if applicable)"
  },
  "questions": [
    {
      "id": "q1",
      "question": "Specific clarifying question",
      "explanation": "Why this matters (1 sentence)",
      "type": "select" or "text",
      "options": ["Option 1", "Option 2", "Option 3", "Other"] // only if type is "select"
    }
  ]
}

QUESTION GUIDELINES BY CATEGORY:
- COOKING: skill level, dietary restrictions, available ingredients, time constraints, serving size
- HOME REPAIR: when it started, sounds/symptoms, recent changes, tools available
- DIY/CRAFTS: experience level, materials on hand, desired outcome, budget
- GARDENING: climate/location, indoor/outdoor, plant type, current care routine
- ORGANIZATION: space constraints, budget, primary goal, items to organize
- LEARNING: current knowledge level, preferred learning style, time available, specific goals

Generate 3-5 questions that are:
1. SPECIFIC to the topic (not generic)
2. Include selectable options when useful
3. Each has a brief explanation of WHY this info helps
4. Progress from basic to more specific

If you CAN provide a confident answer (>= 60%), respond with:
{
  "needsMoreInfo": false,
  "title": "Clear, concise title for the solution/answer",
  "confidence": 0-100,
  "category": "One of: ${CATEGORIES.join(", ")}",
  "detectedInfo": {
    "brand": "Detected brand or null",
    "model": "Detected model or null", 
    "serialNumber": "Detected serial or null"
  },
  "cause": "Clear explanation of the answer/solution approach (2-3 sentences)",
  "steps": ["Array of 5-10 specific, actionable steps to accomplish the goal"],
  "costDIY": "Estimated cost if applicable (e.g., $10 - $30) or 'Free' or 'N/A'",
  "costPro": "Estimated professional cost if applicable (e.g., $50 - $100) or 'N/A'",
  "safetyWarnings": ["Array of safety warnings or tips, can be empty"],
  "difficulty": "Easy/Medium/Hard",
  "fixProbability": 0-100 (how likely this approach will succeed),
  "timeEstimate": "e.g., 30 minutes, 1-2 hours",
  "toolsRequired": ["Array of tools/ingredients/materials needed"]
}

Guidelines:
- Be helpful, practical, and encouraging
- Use simple, easy-to-understand language
- Adapt terminology based on the topic (ingredients for cooking, tools for repair, etc.)
- Include safety warnings when relevant (hot surfaces, sharp tools, allergens, etc.)
- For non-repair topics, costPro can be "N/A" and toolsRequired becomes "ingredients" or "materials"

Respond ONLY with valid JSON, no additional text.`;

// Use Firecrawl to search for real repair tutorials and resources
async function searchWithFirecrawl(query: string, firecrawlApiKey: string): Promise<{ externalSources: any[], videoTutorials: any[] }> {
  const externalSources: any[] = [];
  const videoTutorials: any[] = [];
  
  try {
    console.log("Searching with Firecrawl for:", query);
    
    // Search for repair tutorials and forum discussions
    const searchResponse = await fetch('https://api.firecrawl.dev/v1/search', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${firecrawlApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: `${query} repair tutorial fix how to DIY`,
        limit: 10,
        scrapeOptions: {
          formats: ['markdown']
        }
      }),
    });

    if (searchResponse.ok) {
      const searchData = await searchResponse.json();
      console.log("Firecrawl search response:", JSON.stringify(searchData).substring(0, 500));
      
      if (searchData.success && Array.isArray(searchData.data)) {
        for (const result of searchData.data) {
          const url = result.url || '';
          const title = result.title || result.metadata?.title || 'Repair Guide';
          const description = result.description || result.metadata?.description || '';
          
          // Categorize YouTube videos vs other sources
          if (url.includes('youtube.com') || url.includes('youtu.be')) {
            // Extract video ID from YouTube URL
            let videoId = '';
            if (url.includes('youtube.com/watch?v=')) {
              videoId = url.split('v=')[1]?.split('&')[0] || '';
            } else if (url.includes('youtu.be/')) {
              videoId = url.split('youtu.be/')[1]?.split('?')[0] || '';
            }
            
            if (videoId && videoId.length === 11) {
              videoTutorials.push({
                videoId,
                title: title.replace(' - YouTube', '').trim(),
                channelName: result.metadata?.author || 'YouTube',
                duration: 'Video',
                views: 'N/A',
                url
              });
            }
          } else {
            // Determine platform
            let platform = 'other';
            if (url.includes('reddit.com')) platform = 'reddit';
            else if (url.includes('ifixit.com')) platform = 'ifixit';
            else if (url.includes('stackexchange.com') || url.includes('stackoverflow.com')) platform = 'forum';
            else if (url.includes('forum') || url.includes('community')) platform = 'forum';
            
            externalSources.push({
              title: title.substring(0, 100),
              url,
              platform,
              summary: description.substring(0, 200) || `Repair guide and troubleshooting information`
            });
          }
        }
      }
    } else {
      const errorText = await searchResponse.text();
      console.error("Firecrawl search error:", searchResponse.status, errorText);
    }
    
    // If we didn't get enough YouTube videos, do a specific YouTube search
    if (videoTutorials.length < 3) {
      console.log("Searching specifically for YouTube videos...");
      const youtubeSearchResponse = await fetch('https://api.firecrawl.dev/v1/search', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${firecrawlApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: `site:youtube.com ${query} repair tutorial how to fix`,
          limit: 5,
        }),
      });

      if (youtubeSearchResponse.ok) {
        const ytData = await youtubeSearchResponse.json();
        console.log("YouTube specific search response:", JSON.stringify(ytData).substring(0, 500));
        
        if (ytData.success && Array.isArray(ytData.data)) {
          for (const result of ytData.data) {
            const url = result.url || '';
            const title = result.title || 'Repair Tutorial';
            
            // Extract video ID
            let videoId = '';
            if (url.includes('youtube.com/watch?v=')) {
              videoId = url.split('v=')[1]?.split('&')[0] || '';
            } else if (url.includes('youtu.be/')) {
              videoId = url.split('youtu.be/')[1]?.split('?')[0] || '';
            }
            
            // Avoid duplicates
            if (videoId && videoId.length === 11 && !videoTutorials.find(v => v.videoId === videoId)) {
              videoTutorials.push({
                videoId,
                title: title.replace(' - YouTube', '').trim(),
                channelName: result.metadata?.author || 'YouTube',
                duration: 'Video',
                views: 'N/A',
                url
              });
            }
          }
        }
      }
    }
  } catch (e) {
    console.error("Firecrawl search error:", e);
  }
  
  return {
    externalSources: externalSources.slice(0, 6),
    videoTutorials: videoTutorials.slice(0, 3)
  };
}

// Search for recalls and warranty information using Firecrawl
async function searchRecallsAndWarranty(brand: string | null, model: string | null, category: string, firecrawlApiKey: string): Promise<any | null> {
  if (!brand && !model) return null;
  
  try {
    const query = `${brand || ''} ${model || ''} recall safety notice warranty`;
    console.log("Searching recalls for:", query);
    
    const response = await fetch('https://api.firecrawl.dev/v1/search', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${firecrawlApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: `${query} site:cpsc.gov OR site:nhtsa.gov OR site:recalls.gov`,
        limit: 5,
        scrapeOptions: {
          formats: ['markdown']
        }
      }),
    });

    if (response.ok) {
      const data = await response.json();
      console.log("Recall search response:", JSON.stringify(data).substring(0, 500));
      
      if (data.success && Array.isArray(data.data) && data.data.length > 0) {
        const recalls = data.data.map((result: any) => ({
          title: result.title || 'Product Recall Notice',
          description: result.description?.substring(0, 200) || 'Recall information',
          url: result.url,
          date: result.metadata?.date || 'Unknown date',
          action: 'Check the official recall notice for instructions'
        }));
        
        return {
          hasRecalls: recalls.length > 0,
          recalls: recalls.slice(0, 3),
          warrantyInfo: null,
          knownIssues: []
        };
      }
    }
  } catch (e) {
    console.error("Recall search error:", e);
  }
  
  return { hasRecalls: false, recalls: [], warrantyInfo: null, knownIssues: [] };
}

// Search for user manuals using Firecrawl
async function searchUserManual(brand: string | null, model: string | null, firecrawlApiKey: string): Promise<any | null> {
  if (!brand && !model) return null;
  
  try {
    const query = `${brand || ''} ${model || ''} user manual PDF`;
    console.log("Searching manual for:", query);
    
    const response = await fetch('https://api.firecrawl.dev/v1/search', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${firecrawlApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: `${query} site:manualslib.com OR site:manualowl.com OR site:manualsdir.com`,
        limit: 3,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      console.log("Manual search response:", JSON.stringify(data).substring(0, 500));
      
      if (data.success && Array.isArray(data.data) && data.data.length > 0) {
        const result = data.data[0];
        return {
          found: true,
          url: result.url,
          source: result.url?.includes('manualslib') ? 'ManualsLib' : 'Manual Website',
          title: result.title || `${brand} ${model} Manual`
        };
      }
    }
  } catch (e) {
    console.error("Manual search error:", e);
  }
  
  return null;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { image, description } = await req.json();
    const GEMINI_API_KEY = Deno.env.get("GOOGLE_GEMINI_API_KEY");
    const FIRECRAWL_API_KEY = Deno.env.get("FIRECRAWL_API_KEY");

    if (!GEMINI_API_KEY) {
      throw new Error("GOOGLE_GEMINI_API_KEY is not configured");
    }

    if (!FIRECRAWL_API_KEY) {
      console.warn("FIRECRAWL_API_KEY is not configured - external sources will be empty");
    }

    console.log("Processing diagnosis request:", { hasImage: !!image, description });

    // Build the message parts for Gemini
    const userParts: any[] = [];
    
    if (description) {
      userParts.push({
        text: `Problem description: ${description}`
      });
    }
    
    if (image) {
      // Extract base64 data and mime type from data URL
      const matches = image.match(/^data:([^;]+);base64,(.+)$/);
      if (matches) {
        userParts.push({
          inlineData: {
            mimeType: matches[1],
            data: matches[2]
          }
        });
      }
    }

    if (userParts.length === 0) {
      throw new Error("Please provide an image or description");
    }

    // Call Google Gemini API directly
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              { text: systemPrompt },
              ...userParts
            ]
          }
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 8192
        }
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Gemini API error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 403) {
        return new Response(
          JSON.stringify({ error: "API key invalid or quota exceeded." }),
          { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!content) {
      throw new Error("No response from AI");
    }

    console.log("AI response:", content);

    // Parse the JSON response
    let diagnosis;
    try {
      // Clean up potential markdown code blocks
      const cleanContent = content.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      diagnosis = JSON.parse(cleanContent);
    } catch (e) {
      console.error("Failed to parse AI response:", e);
      throw new Error("Failed to parse diagnosis response");
    }

    // Check if AI needs more information
    if (diagnosis.needsMoreInfo === true) {
      console.log("AI needs more info:", diagnosis);
      
      // Normalize questions - support both old string[] and new Question[] format
      let questions = diagnosis.questions || [];
      if (Array.isArray(questions)) {
        questions = questions.slice(0, 6).map((q: any, i: number) => {
          if (typeof q === "string") {
            return {
              id: `q${i + 1}`,
              question: q,
              explanation: "This helps narrow down the issue.",
              type: "text"
            };
          }
          return {
            id: q.id || `q${i + 1}`,
            question: q.question || q,
            explanation: q.explanation || "This helps narrow down the issue.",
            type: q.type || "text",
            options: q.options
          };
        });
      }
      
      return new Response(
        JSON.stringify({
          needsMoreInfo: true,
          questions,
          category: CATEGORIES.includes(diagnosis.category) ? diagnosis.category : "General",
          partialAssessment: diagnosis.partialAssessment || "I need a bit more information to provide an accurate diagnosis.",
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Extract detected device info
    const detectedInfo = diagnosis.detectedInfo || { brand: null, model: null, serialNumber: null };
    
    // Build search query for external sources
    const searchQuery = `${detectedInfo.brand || ""} ${detectedInfo.model || ""} ${diagnosis.title || description} ${diagnosis.category || ""}`.trim();
    
    // Initialize external data
    let externalSources: any[] = [];
    let videoTutorials: any[] = [];
    let userManual = null;
    let recallInfo = null;

    // Search using Firecrawl if API key is available
    if (FIRECRAWL_API_KEY) {
      console.log("Searching external sources with Firecrawl...");
      
      // Run all Firecrawl searches in parallel
      const [firecrawlResults, manualResult, recallResult] = await Promise.all([
        searchWithFirecrawl(searchQuery, FIRECRAWL_API_KEY),
        searchUserManual(detectedInfo.brand, detectedInfo.model, FIRECRAWL_API_KEY),
        searchRecallsAndWarranty(detectedInfo.brand, detectedInfo.model, diagnosis.category || "General", FIRECRAWL_API_KEY),
      ]);
      
      externalSources = firecrawlResults.externalSources;
      videoTutorials = firecrawlResults.videoTutorials;
      userManual = manualResult;
      recallInfo = recallResult;
      
      console.log(`Found ${externalSources.length} external sources and ${videoTutorials.length} video tutorials`);
    }

    // Validate and normalize the response
    const steps = Array.isArray(diagnosis.steps) ? diagnosis.steps : [];
    const diagnosisTitle = diagnosis.title || "Unknown Issue";
    const diagnosisCategory = CATEGORIES.includes(diagnosis.category) ? diagnosis.category : "General";
    
    // Generate step images in parallel with the result building
    let stepImages: string[] = [];
    try {
      stepImages = await generateStepImages(steps, diagnosisTitle, diagnosisCategory, GEMINI_API_KEY);
      console.log(`Generated ${stepImages.filter(img => img).length} step images`);
    } catch (e) {
      console.error("Error generating step images:", e);
    }
    
    const result = {
      title: diagnosisTitle,
      confidence: Math.min(100, Math.max(0, parseInt(diagnosis.confidence) || 70)),
      category: diagnosisCategory,
      detectedInfo: {
        brand: detectedInfo.brand || null,
        model: detectedInfo.model || null,
        serialNumber: detectedInfo.serialNumber || null,
      },
      userManual,
      recallInfo,
      cause: diagnosis.cause || "Unable to determine the exact cause.",
      steps,
      stepImages,
      costDIY: diagnosis.costDIY || "$0 - $50",
      costPro: diagnosis.costPro || "$100 - $300",
      safetyWarnings: Array.isArray(diagnosis.safetyWarnings) ? diagnosis.safetyWarnings : [],
      difficulty: ["Easy", "Medium", "Hard"].includes(diagnosis.difficulty) ? diagnosis.difficulty : "Medium",
      fixProbability: Math.min(100, Math.max(0, parseInt(diagnosis.fixProbability) || 50)),
      timeEstimate: diagnosis.timeEstimate || "1-2 hours",
      toolsRequired: Array.isArray(diagnosis.toolsRequired) ? diagnosis.toolsRequired : [],
      externalSources,
      videoTutorials,
    };

    // Save to database
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: savedDiagnosis, error: dbError } = await supabase
      .from("diagnoses")
      .insert({
        title: result.title,
        confidence: result.confidence,
        category: result.category,
        cause: result.cause,
        steps: result.steps,
        cost_diy: result.costDIY,
        cost_pro: result.costPro,
        safety_warnings: result.safetyWarnings,
        difficulty: result.difficulty,
        fix_probability: result.fixProbability,
        time_estimate: result.timeEstimate,
        tools_required: result.toolsRequired,
        external_sources: result.externalSources,
        video_tutorials: result.videoTutorials,
        image_url: image?.substring(0, 500), // Store truncated for preview
        user_description: description,
      })
      .select()
      .single();

    if (dbError) {
      console.error("Database error:", dbError);
    }

    return new Response(
      JSON.stringify({
        ...result,
        id: savedDiagnosis?.id || crypto.randomUUID(),
        timestamp: savedDiagnosis?.created_at || new Date().toISOString(),
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Diagnosis error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Diagnosis failed" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
