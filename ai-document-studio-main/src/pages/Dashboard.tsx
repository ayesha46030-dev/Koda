import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FileText, FolderOpen, Clock, Plus, Eye } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import KodaOrb from "@/components/KodaOrb";
import { getAllDocuments, type DocumentData } from "@/lib/documentStore";

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

const Dashboard = () => {
  const [docs, setDocs] = useState<DocumentData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllDocuments().then((data) => {
      setDocs(data);
      setLoading(false);
    });
  }, []);

  const totalDocs = docs.length;
  const savedDocs = docs.filter((d) => d.status === "completed").length;
  const lastActive = docs.length > 0
    ? (() => {
        const diff = Date.now() - new Date(docs[0].createdAt).getTime();
        const mins = Math.floor(diff / 60000);
        if (mins < 1) return "Just now";
        if (mins < 60) return `${mins}m ago`;
        const hours = Math.floor(mins / 60);
        if (hours < 24) return `${hours}h ago`;
        return `${Math.floor(hours / 24)}d ago`;
      })()
    : "No activity";

  const stats = [
    { label: "Documents Generated", value: totalDocs, icon: FileText, color: "text-primary" },
    { label: "Saved Documents", value: savedDocs, icon: FolderOpen, color: "text-accent" },
    { label: "Last Active", value: lastActive, icon: Clock, color: "text-muted-foreground" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-12">
        <div className="container mx-auto px-6">
          <motion.div {...fadeUp} className="flex items-center gap-4 mb-10">
            <KodaOrb size="sm" className="!w-12 !h-12" />
            <div>
              <h1 className="text-3xl font-serif font-semibold text-foreground">The Pulse</h1>
              <p className="text-muted-foreground text-sm">Your document activity at a glance.</p>
            </div>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {stats.map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="paper-surface p-8"
              >
                <stat.icon className={`w-5 h-5 mb-3 ${stat.color}`} />
                <p className="text-3xl font-serif font-semibold text-foreground mb-1">{loading ? "..." : stat.value}</p>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">{stat.label}</p>
              </motion.div>
            ))}
          </div>

          {/* Recent Activity */}
          <motion.div {...fadeUp} className="mb-8">
            <h2 className="font-serif text-xl font-semibold text-foreground mb-4">Recent Documents</h2>
          </motion.div>

          {loading ? (
            <div className="paper-surface p-12 text-center">
              <p className="text-muted-foreground">Loading...</p>
            </div>
          ) : docs.length === 0 ? (
            <Link
              to="/generator"
              className="paper-surface border-2 border-dashed border-border p-12 text-center block hover:border-primary/30 transition-colors group"
            >
              <Plus className="w-8 h-8 text-muted-foreground/30 mx-auto mb-3 group-hover:text-primary transition-colors" />
              <p className="font-serif text-lg font-semibold text-foreground mb-1">Start a new draft</p>
              <p className="text-sm text-muted-foreground">Create your first document to see activity here.</p>
            </Link>
          ) : (
            <div className="space-y-3">
              {docs.slice(0, 8).map((doc, i) => (
                <motion.div
                  key={doc.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="paper-surface px-6 py-4 flex items-center gap-4"
                >
                  <div className="w-8 h-8 rounded-md bg-secondary flex items-center justify-center flex-shrink-0">
                    <FileText className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{doc.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {doc.type} · {new Date(doc.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </p>
                  </div>
                  <span className="mint-badge text-[10px] hidden sm:inline-flex">{doc.status}</span>
                  <Link
                    to={`/document/${doc.id}`}
                    className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-md border border-border hover:bg-secondary transition-colors text-muted-foreground"
                  >
                    <Eye className="w-3 h-3" /> View
                  </Link>
                </motion.div>
              ))}
            </div>
          )}

          {docs.length > 0 && (
            <motion.div {...fadeUp} className="mt-8">
              <Link
                to="/generator"
                className="paper-surface border-2 border-dashed border-border p-8 text-center block hover:border-primary/30 transition-colors group"
              >
                <Plus className="w-6 h-6 text-muted-foreground/30 mx-auto mb-2 group-hover:text-primary transition-colors" />
                <p className="text-sm font-medium text-foreground">Start a new draft</p>
              </Link>
            </motion.div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Dashboard;
