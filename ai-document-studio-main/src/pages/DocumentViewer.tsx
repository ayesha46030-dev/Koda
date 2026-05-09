import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Copy, Download, Edit, Loader2, Save, Share2, Sparkles, X } from "lucide-react";
import Navbar from "@/components/Navbar";
import KodaOrb from "@/components/KodaOrb";
import { getDocument, saveDocument, editSection, type DocumentData, type DocumentSection } from "@/lib/documentStore";
import { toast } from "sonner";
import inkDetail from "@/assets/ink-detail.jpg";

const DocumentViewer = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [doc, setDoc] = useState<DocumentData | null>(null);
  const [loading, setLoading] = useState(true);

  // Clause editor state
  const [editingSectionIdx, setEditingSectionIdx] = useState<number | null>(null);
  const [editInstruction, setEditInstruction] = useState("");
  const [isRewriting, setIsRewriting] = useState(false);

  // Manual text edit state
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState("");

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      const d = await getDocument(id);
      if (d) {
        setDoc(d);
        setEditContent(d.content);
      } else {
        navigate("/documents");
      }
      setLoading(false);
    };
    load();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-secondary/20 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }
  if (!doc) return null;

  const sections: DocumentSection[] = doc.sections && doc.sections.length > 1 ? doc.sections : [];

  // ── Manual Edit ──
  const handleSave = async () => {
    const updated = { ...doc, content: editContent };
    await saveDocument(updated);
    setDoc(updated);
    setIsEditing(false);
    toast.success("Document saved.");
  };

  // ── AI Section Rewrite ──
  const handleRewriteSection = async (sectionIdx: number) => {
    if (!editInstruction.trim()) {
      toast.error("Please describe how to rewrite this section.");
      return;
    }
    const section = sections[sectionIdx];
    if (!section) return;

    setIsRewriting(true);
    try {
      const rewritten = await editSection({
        documentId: doc.id,
        sectionIndex: sectionIdx,
        sectionTitle: section.title,
        currentContent: section.content,
        instruction: editInstruction,
        fullDocumentContext: doc.content,
        tone: doc.tone || "Professional",
      });

      // Update local state
      const updatedSections = [...sections];
      const oldContent = updatedSections[sectionIdx].content;
      updatedSections[sectionIdx] = { ...updatedSections[sectionIdx], content: rewritten };
      const updatedContent = doc.content.replace(oldContent, rewritten);

      const updatedDoc = { ...doc, content: updatedContent, sections: updatedSections };
      setDoc(updatedDoc);
      setEditContent(updatedContent);
      setEditingSectionIdx(null);
      setEditInstruction("");
      toast.success("Section rewritten by Koda AI!");
    } catch (err: any) {
      toast.error(err.message || "Failed to rewrite section.");
    } finally {
      setIsRewriting(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(doc.content);
    toast.success("Copied to clipboard!");
  };

  const handleDownload = () => {
    const blob = new Blob([doc.content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${doc.title.replace(/\s/g, "_")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied!");
  };

  return (
    <div className="min-h-screen bg-secondary/20">
      <Navbar />
      <div className="pt-24 pb-16">
        <div className="container mx-auto px-6">
          {/* Back */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6">
            <Link
              to="/documents"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Archive
            </Link>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">
            {/* Document Sheet */}
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="paper-surface"
            >
              <div className="h-3 cobalt-gradient rounded-t-lg" />

              <div className="px-8 md:px-16 py-10 md:py-14">
                {/* Meta */}
                <div className="flex items-center gap-3 mb-8 pb-4 border-b border-border">
                  <span className="mint-badge">{doc.type}</span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(doc.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                  </span>
                  {doc.tone && <span className="text-xs text-muted-foreground">· {doc.tone}</span>}
                </div>

                {/* Content: Manual edit mode OR section view */}
                {isEditing ? (
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="w-full min-h-[500px] font-document text-sm text-foreground bg-transparent border border-border rounded-lg p-4 focus:ring-1 focus:ring-primary outline-none resize-y leading-relaxed"
                  />
                ) : sections.length > 1 ? (
                  <div className="space-y-1">
                    {sections.map((section, idx) => (
                      <div key={idx} className="group relative">
                        <pre className="font-document text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                          {section.content}
                        </pre>

                        {/* Hover edit button */}
                        <button
                          onClick={() => {
                            setEditingSectionIdx(editingSectionIdx === idx ? null : idx);
                            setEditInstruction("");
                          }}
                          className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 text-[10px] px-2 py-1 rounded-md bg-primary/10 text-primary"
                        >
                          <Sparkles className="w-3 h-3" /> AI Edit
                        </button>

                        {/* Clause editor inline panel */}
                        <AnimatePresence>
                          {editingSectionIdx === idx && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="mt-3 mb-2 border border-primary/20 rounded-lg p-4 bg-primary/5"
                            >
                              <div className="flex items-center gap-2 mb-3">
                                <KodaOrb size="sm" className="!w-6 !h-6" />
                                <p className="text-xs font-medium text-foreground">
                                  Edit: {section.title}
                                </p>
                              </div>
                              <textarea
                                value={editInstruction}
                                onChange={(e) => setEditInstruction(e.target.value)}
                                placeholder="e.g. Rewrite to include milestone-based payments..."
                                rows={2}
                                className="w-full text-sm bg-background border border-border rounded-md p-3 focus:ring-1 focus:ring-primary outline-none resize-none placeholder:text-muted-foreground/50 mb-3"
                              />
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleRewriteSection(idx)}
                                  disabled={isRewriting}
                                  className="flex items-center gap-1.5 text-xs px-4 py-2 rounded-lg cobalt-gradient text-primary-foreground disabled:opacity-50"
                                >
                                  {isRewriting ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  ) : (
                                    <Sparkles className="w-3.5 h-3.5" />
                                  )}
                                  Rewrite
                                </button>
                                <button
                                  onClick={() => setEditingSectionIdx(null)}
                                  className="text-xs px-3 py-2 rounded-lg border border-border text-muted-foreground hover:bg-secondary"
                                >
                                  Cancel
                                </button>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <div className="h-px bg-border/30 my-4" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <pre className="font-document text-sm text-foreground whitespace-pre-wrap leading-relaxed min-h-[400px]">
                    {doc.content}
                  </pre>
                )}

                {/* Footer decoration */}
                <div className="mt-12 pt-6 border-t border-border">
                  <img src={inkDetail} alt="Ink detail" className="w-full h-16 object-cover rounded-lg opacity-30" />
                </div>
              </div>
            </motion.div>

            {/* Right sidebar: Section navigator */}
            {sections.length > 1 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="hidden lg:block"
              >
                <div className="paper-surface p-6 sticky top-28">
                  <h3 className="font-serif text-sm font-semibold text-foreground mb-4">Document Sections</h3>
                  <div className="space-y-2">
                    {sections.map((s, idx) => (
                      <button
                        key={idx}
                        onClick={() => setEditingSectionIdx(editingSectionIdx === idx ? null : idx)}
                        className={`w-full text-left text-xs px-3 py-2 rounded-md transition-colors flex items-center gap-2 ${
                          editingSectionIdx === idx
                            ? "bg-primary/10 text-primary"
                            : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                        }`}
                      >
                        <span className="w-5 h-5 rounded-full bg-secondary flex items-center justify-center text-[10px] font-medium flex-shrink-0">
                          {s.index}
                        </span>
                        {s.title}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Floating Action Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 paper-surface px-6 py-3 flex items-center gap-3 z-40"
          >
            {isEditing ? (
              <>
                <button onClick={handleSave} className="flex items-center gap-1.5 text-xs px-4 py-2 rounded-lg cobalt-gradient text-primary-foreground">
                  <Save className="w-3.5 h-3.5" /> Save
                </button>
                <button onClick={() => { setIsEditing(false); setEditContent(doc.content); }} className="flex items-center gap-1.5 text-xs px-4 py-2 rounded-lg border border-border text-muted-foreground hover:bg-secondary">
                  <X className="w-3.5 h-3.5" /> Cancel
                </button>
              </>
            ) : (
              <>
                <button onClick={() => setIsEditing(true)} className="flex items-center gap-1.5 text-xs px-4 py-2 rounded-lg border border-border text-muted-foreground hover:bg-secondary transition-colors">
                  <Edit className="w-3.5 h-3.5" /> Edit
                </button>
                <button onClick={handleCopy} className="flex items-center gap-1.5 text-xs px-4 py-2 rounded-lg border border-border text-muted-foreground hover:bg-secondary transition-colors">
                  <Copy className="w-3.5 h-3.5" /> Copy
                </button>
                <button onClick={handleDownload} className="flex items-center gap-1.5 text-xs px-4 py-2 rounded-lg cobalt-gradient text-primary-foreground">
                  <Download className="w-3.5 h-3.5" /> Download
                </button>
                <button onClick={handleShare} className="flex items-center gap-1.5 text-xs px-4 py-2 rounded-lg border border-border text-muted-foreground hover:bg-secondary transition-colors">
                  <Share2 className="w-3.5 h-3.5" /> Share
                </button>
              </>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default DocumentViewer;
