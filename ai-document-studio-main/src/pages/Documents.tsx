import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, Download, Trash2, Plus, FileText } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getAllDocuments, deleteDocument, type DocumentData } from "@/lib/documentStore";
import { toast } from "sonner";

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

const Documents = () => {
  const [docs, setDocs] = useState<DocumentData[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDocs = async () => {
    const data = await getAllDocuments();
    setDocs(data);
    setLoading(false);
  };

  useEffect(() => { loadDocs(); }, []);

  const handleDelete = async (id: string) => {
    await deleteDocument(id);
    await loadDocs();
    toast.success("Document deleted.");
  };

  const handleDownload = (doc: DocumentData) => {
    const blob = new Blob([doc.content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${doc.title.replace(/\s/g, "_")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-12">
        <div className="container mx-auto px-6">
          <motion.div {...fadeUp} className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-serif font-semibold text-foreground mb-2">The Archive</h1>
              <p className="text-muted-foreground">Your drafted documents, organized and ready.</p>
            </div>
            <Link
              to="/generator"
              className="cobalt-gradient text-primary-foreground px-5 py-2.5 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> New Draft
            </Link>
          </motion.div>

          {loading ? (
            <div className="paper-surface p-16 text-center">
              <p className="text-muted-foreground">Loading documents...</p>
            </div>
          ) : docs.length === 0 ? (
            <motion.div {...fadeUp} className="paper-surface p-16 text-center">
              <FileText className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="font-serif text-xl font-semibold text-foreground mb-2">The desk is clear</h3>
              <p className="text-sm text-muted-foreground mb-6">No documents yet. Start drafting your first one.</p>
              <Link
                to="/generator"
                className="cobalt-gradient text-primary-foreground px-6 py-2.5 rounded-lg text-sm font-medium hover:opacity-90 transition-opacity inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Create Document
              </Link>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {docs.map((doc, i) => (
                <motion.div
                  key={doc.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  whileHover={{ y: -8, rotate: -1 }}
                  className="paper-surface p-6 cursor-pointer group relative"
                >
                  <div className="bg-secondary/40 rounded-md p-3 mb-4 h-24 overflow-hidden">
                    <pre className="text-[7px] text-muted-foreground/60 leading-tight font-document whitespace-pre-wrap">
                      {doc.content.slice(0, 300)}
                    </pre>
                  </div>

                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <span className="mint-badge text-[10px]">{doc.type}</span>
                      <h3 className="font-serif font-semibold text-foreground mt-1.5 text-sm">{doc.title}</h3>
                    </div>
                    {doc.status === "completed" && (
                      <div className="w-5 h-5 rounded-full bg-accent flex items-center justify-center" title="Completed">
                        <span className="text-[8px]">✓</span>
                      </div>
                    )}
                  </div>

                  <p className="text-xs text-muted-foreground mb-1">Client: {doc.clientName}</p>
                  <p className="text-xs text-muted-foreground mb-4">
                    {new Date(doc.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </p>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/document/${doc.id}`}
                      className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border border-border hover:bg-secondary transition-colors text-muted-foreground"
                    >
                      <Eye className="w-3 h-3" /> View
                    </Link>
                    <button
                      onClick={() => handleDownload(doc)}
                      className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border border-border hover:bg-secondary transition-colors text-muted-foreground"
                    >
                      <Download className="w-3 h-3" /> Download
                    </button>
                    <button
                      onClick={() => handleDelete(doc.id)}
                      className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border border-destructive/20 hover:bg-destructive/5 transition-colors text-destructive ml-auto"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Documents;
