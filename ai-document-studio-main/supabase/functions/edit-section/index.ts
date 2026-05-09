// =============================================================
// Koda – Clause Editor Edge Function
// POST /edit-section
// Rewrites a single section of a document based on user instructions.
// =============================================================

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const body = await req.json();
    const {
      documentId,
      sectionIndex,
      sectionTitle,
      currentContent,
      instruction,
      fullDocumentContext,
      tone = "Professional",
    } = body;

    if (!currentContent || !instruction) {
      return new Response(
        JSON.stringify({ error: "Missing required fields: currentContent, instruction" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Build the section-editing prompt
    const prompt = `You are editing a specific section of a business document.

FULL DOCUMENT CONTEXT (for reference only — do NOT rewrite the entire document):
${fullDocumentContext || "Not provided"}

SECTION TO REWRITE:
Title: ${sectionTitle || "Unknown"}
Current Content:
${currentContent}

USER INSTRUCTION:
${instruction}

RULES:
- Only rewrite this specific section
- Maintain the same section number and header format
- Use a ${tone.toLowerCase()} tone
- Output plain text only — no markdown
- Keep the rewritten section roughly the same length unless the instruction says otherwise

Rewrite the section now.`;

    const aiResponse = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            {
              role: "system",
              content:
                "You are Koda, a document editing assistant. You rewrite individual sections of business documents based on user instructions. Output plain text only.",
            },
            { role: "user", content: prompt },
          ],
        }),
      }
    );

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again shortly." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (aiResponse.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add credits." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errText = await aiResponse.text();
      console.error("AI gateway error:", aiResponse.status, errText);
      throw new Error(`AI gateway returned ${aiResponse.status}`);
    }

    const aiData = await aiResponse.json();
    const rewrittenSection =
      aiData.choices?.[0]?.message?.content || currentContent;

    // If documentId provided, update the document in DB
    if (documentId) {
      const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
      const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
      const supabase = createClient(supabaseUrl, supabaseKey);

      // Fetch current document
      const { data: doc } = await supabase
        .from("documents")
        .select("content, sections")
        .eq("id", documentId)
        .single();

      if (doc && sectionIndex !== undefined) {
        // Replace section in full content
        const sections = (doc.sections as any[]) || [];
        const oldSection = sections[sectionIndex];
        if (oldSection) {
          const updatedContent = doc.content.replace(
            oldSection.content,
            rewrittenSection
          );
          const updatedSections = [...sections];
          updatedSections[sectionIndex] = {
            ...oldSection,
            content: rewrittenSection,
          };

          await supabase
            .from("documents")
            .update({
              content: updatedContent,
              sections: updatedSections,
            })
            .eq("id", documentId);
        }
      }
    }

    return new Response(
      JSON.stringify({ section: rewrittenSection }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("edit-section error:", error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
