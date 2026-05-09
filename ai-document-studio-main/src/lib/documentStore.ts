// =============================================================
// Koda – Document Store (Hybrid: Supabase DB + localStorage fallback)
// Provides CRUD operations for documents with DB persistence.
// =============================================================

import { supabase } from "@/integrations/supabase/client";

export interface DocumentSection {
  index: number;
  title: string;
  content: string;
}

export interface DocumentData {
  id: string;
  title: string;
  type: string;
  clientName: string;
  projectName: string;
  price: string;
  deadline: string;
  notes: string;
  tone?: string;
  length?: string;
  content: string;
  sections?: DocumentSection[];
  createdAt: string;
  status: "draft" | "completed";
}

// ── Supabase-backed operations ────────────────────────────────

/** Fetch all documents from Supabase */
export const getAllDocuments = async (): Promise<DocumentData[]> => {
  const { data, error } = await supabase
    .from("documents")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching documents:", error);
    return [];
  }

  return (data || []).map(mapDbToDoc);
};

/** Fetch a single document by ID */
export const getDocument = async (id: string): Promise<DocumentData | undefined> => {
  const { data, error } = await supabase
    .from("documents")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) return undefined;
  return mapDbToDoc(data);
};

/** Save/update a document in Supabase */
export const saveDocument = async (doc: Partial<DocumentData> & { id: string }): Promise<void> => {
  const { error } = await supabase
    .from("documents")
    .update({
      title: doc.title,
      content: doc.content,
      sections: doc.sections as any,
      status: doc.status,
    })
    .eq("id", doc.id);

  if (error) console.error("Error saving document:", error);
};

/** Delete a document from Supabase */
export const deleteDocument = async (id: string): Promise<void> => {
  const { error } = await supabase.from("documents").delete().eq("id", id);
  if (error) console.error("Error deleting document:", error);
};

// ── AI API calls ──────────────────────────────────────────────

/** Generate a document via the AI edge function */
export const generateDocument = async (formData: {
  documentType: string;
  clientName: string;
  projectService: string;
  projectPrice: string;
  deadline?: string;
  notes?: string;
  tone: string;
  length: string;
}): Promise<{ document: string; sections: DocumentSection[]; id: string | null }> => {
  const { data, error } = await supabase.functions.invoke("generate-document", {
    body: formData,
  });

  if (error) throw new Error(error.message || "Failed to generate document");
  if (data?.error) throw new Error(data.error);
  return data;
};

/** Edit a single section via the AI edge function */
export const editSection = async (params: {
  documentId?: string;
  sectionIndex: number;
  sectionTitle: string;
  currentContent: string;
  instruction: string;
  fullDocumentContext?: string;
  tone?: string;
}): Promise<string> => {
  const { data, error } = await supabase.functions.invoke("edit-section", {
    body: params,
  });

  if (error) throw new Error(error.message || "Failed to edit section");
  if (data?.error) throw new Error(data.error);
  return data.section;
};

// ── Helpers ───────────────────────────────────────────────────

/** Map Supabase row to DocumentData interface */
function mapDbToDoc(row: any): DocumentData {
  return {
    id: row.id,
    title: row.title,
    type: row.document_type,
    clientName: row.client_name,
    projectName: row.project_name,
    price: row.price || "",
    deadline: row.deadline || "",
    notes: row.notes || "",
    tone: row.tone,
    length: row.length,
    content: row.content,
    sections: row.sections || [],
    createdAt: row.created_at,
    status: row.status as "draft" | "completed",
  };
}
