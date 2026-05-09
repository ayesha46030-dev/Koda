// =============================================================
// Koda – AI Document Generation Edge Function
// POST /generate-document
// Receives form data, builds a structured prompt, calls Lovable AI,
// and returns the generated document text with parsed sections.
// =============================================================

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// ── Prompt Builder Utilities ──────────────────────────────────

/** Map document type → specific structural instructions */
const templateInstructions: Record<string, string> = {
  "Service Agreement": `Structure the document as a formal Service Agreement with these sections:
1. PARTIES – Identify the service provider and client
2. SCOPE OF SERVICES – Describe what will be delivered
3. COMPENSATION – Payment amount and terms
4. TIMELINE – Deadlines and milestones
5. CONFIDENTIALITY – NDA-style clause
6. TERMINATION – How either party can exit
7. SIGNATURES – Signature lines for both parties`,

  "Freelance Contract": `Structure the document as a Freelance Contract with these sections:
1. PARTIES – Freelancer and client details
2. PROJECT DESCRIPTION – What the freelancer will deliver
3. DELIVERABLES – Specific outputs and formats
4. PAYMENT TERMS – Total fee, deposit, milestone payments
5. TIMELINE – Start date and completion deadline
6. REVISIONS – Number of included revision rounds
7. INTELLECTUAL PROPERTY – Ownership of work product
8. SIGNATURES – Signature lines`,

  "Invoice": `Structure the document as a professional Invoice with these sections:
1. INVOICE HEADER – Invoice number, date, due date
2. FROM – Service provider business details
3. TO – Client billing details
4. LINE ITEMS – Description and amounts in a table format
5. TOTAL – Sum of all line items
6. PAYMENT METHODS – Accepted payment methods
7. NOTES – Any additional terms or thank-you message`,

  "Project Proposal": `Structure the document as a Project Proposal with these sections:
1. EXECUTIVE SUMMARY – Brief overview of the proposal
2. PROJECT OVERVIEW – What will be done
3. OBJECTIVES – Key goals and success metrics
4. METHODOLOGY – Approach and process
5. TIMELINE – Phased milestones
6. INVESTMENT – Pricing and payment schedule
7. WHY US – Differentiators and qualifications
8. ACCEPTANCE – Signature and next steps`,
};

/** Map tone → style instruction */
const toneInstructions: Record<string, string> = {
  Professional:
    "Use a professional, business-appropriate tone. Be clear and authoritative.",
  Friendly:
    "Use a warm, approachable tone while remaining professional. Be personable.",
  Formal:
    "Use highly formal language with precise legal-style phrasing. Be meticulous.",
  Persuasive:
    "Use persuasive, confident language that emphasizes value and benefits.",
};

/** Map length → detail instruction */
const lengthInstructions: Record<string, string> = {
  Short:
    "Keep the document concise — around 300-500 words. Only essential clauses.",
  Medium:
    "Write a moderately detailed document — around 600-1000 words. Include standard clauses with reasonable detail.",
  Detailed:
    "Write a comprehensive document — around 1000-1500 words. Include thorough clauses, examples, and specific terms.",
};

/** Build the final prompt from form data */
function buildPrompt(data: {
  documentType: string;
  clientName: string;
  projectService: string;
  projectPrice: string;
  deadline?: string;
  notes?: string;
  tone: string;
  length: string;
}): string {
  const today = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const template =
    templateInstructions[data.documentType] ||
    templateInstructions["Service Agreement"];
  const tone = toneInstructions[data.tone] || toneInstructions["Professional"];
  const length =
    lengthInstructions[data.length] || lengthInstructions["Medium"];

  return `You are a professional document drafting assistant. Generate a complete ${data.documentType} document.

CLIENT DETAILS:
- Client Name: ${data.clientName}
- Project/Service: ${data.projectService}
- Project Price: $${data.projectPrice}
- Deadline: ${data.deadline || "To be determined"}
- Today's Date: ${today}
${data.notes ? `- Additional Notes: ${data.notes}` : ""}

DOCUMENT STRUCTURE:
${template}

STYLE REQUIREMENTS:
${tone}
${length}

FORMATTING RULES:
- Use clear section headers in ALL CAPS
- Number each section
- Use proper spacing between sections
- Include placeholder signature lines where appropriate
- Make the document ready to use — fill in all details from the provided information
- Do NOT use markdown formatting (no **, ##, etc.) — use plain text only

Generate the complete document now.`;
}

// ── Main Handler ──────────────────────────────────────────────

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Parse incoming form data
    const body = await req.json();
    const {
      documentType = "Service Agreement",
      clientName,
      projectService,
      projectPrice,
      deadline,
      notes,
      tone = "Professional",
      length = "Medium",
    } = body;

    // Validate required fields
    if (!clientName || !projectService || !projectPrice) {
      return new Response(
        JSON.stringify({
          error: "Missing required fields: clientName, projectService, projectPrice",
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Build the AI prompt
    const prompt = buildPrompt({
      documentType,
      clientName,
      projectService,
      projectPrice,
      deadline,
      notes,
      tone,
      length,
    });

    // Call Lovable AI Gateway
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
                "You are Koda, a professional document drafting AI. You create clean, well-structured business documents. Output plain text only — no markdown.",
            },
            { role: "user", content: prompt },
          ],
        }),
      }
    );

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (aiResponse.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI usage credits exhausted. Please add credits." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errText = await aiResponse.text();
      console.error("AI gateway error:", aiResponse.status, errText);
      throw new Error(`AI gateway returned ${aiResponse.status}`);
    }

    const aiData = await aiResponse.json();
    const generatedText =
      aiData.choices?.[0]?.message?.content || "Document generation failed.";

    // Parse sections from generated text (split by numbered headers)
    const sections = parseSections(generatedText);

    // Save to database (optional — user_id is null for MVP)
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: savedDoc, error: dbError } = await supabase
      .from("documents")
      .insert({
        title: `${documentType} - ${clientName}`,
        document_type: documentType,
        client_name: clientName,
        project_name: projectService,
        price: projectPrice,
        deadline: deadline || null,
        notes: notes || null,
        tone,
        length,
        content: generatedText,
        sections,
        status: "draft",
      })
      .select()
      .single();

    if (dbError) {
      console.error("Database save error:", dbError);
      // Still return the document even if DB save fails
    }

    return new Response(
      JSON.stringify({
        document: generatedText,
        sections,
        id: savedDoc?.id || null,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("generate-document error:", error);
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

// ── Section Parser ────────────────────────────────────────────
// Splits generated document text into editable sections

interface Section {
  index: number;
  title: string;
  content: string;
}

function parseSections(text: string): Section[] {
  // Match patterns like "1. TITLE", "2. TITLE", etc.
  const sectionRegex = /^(\d+)\.\s+([A-Z][A-Z\s\/&-]+?)(?:\n|$)/gm;
  const matches: { index: number; title: string; position: number }[] = [];

  let match;
  while ((match = sectionRegex.exec(text)) !== null) {
    matches.push({
      index: parseInt(match[1]),
      title: match[2].trim(),
      position: match.index,
    });
  }

  if (matches.length === 0) {
    return [{ index: 1, title: "Full Document", content: text }];
  }

  return matches.map((m, i) => {
    const start = m.position;
    const end = i < matches.length - 1 ? matches[i + 1].position : text.length;
    return {
      index: m.index,
      title: m.title,
      content: text.slice(start, end).trim(),
    };
  });
}
