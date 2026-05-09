import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, FileText, Shield, Zap } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import KodaOrb from "@/components/KodaOrb";
import docContract from "@/assets/doc-contract.png";
import docInvoice from "@/assets/doc-invoice.png";
import docProposal from "@/assets/doc-proposal.png";
import iconForm from "@/assets/icon-form.png";
import iconStamp from "@/assets/icon-stamp.png";
import iconDownload from "@/assets/icon-download.png";
import workspaceHero from "@/assets/workspace-hero.jpg";
import inkDetail from "@/assets/ink-detail.jpg";

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
};

const stagger = {
  animate: { transition: { staggerChildren: 0.1 } },
};

const docTemplates = [
  { title: "Service Agreement", desc: "Professional service terms for client engagements", img: docContract, tag: "Most Popular" },
  { title: "Freelance Contract", desc: "Complete freelance work agreements with payment terms", img: docContract, tag: "Essential" },
  { title: "Invoice", desc: "Clean, professional invoices ready to send", img: docInvoice, tag: "Quick" },
  { title: "Project Proposal", desc: "Compelling proposals that win clients", img: docProposal, tag: "Strategic" },
];

const steps = [
  { icon: iconForm, title: "Fill a simple form", desc: "Enter your client details, project scope, and pricing in seconds." },
  { icon: iconStamp, title: "AI generates your document", desc: "Koda drafts a professional document tailored to your needs instantly." },
  { icon: iconDownload, title: "Download or edit it", desc: "Fine-tune the result or download immediately as a ready-to-send document." },
];

const Index = () => {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-28 pb-20 overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: `url(${workspaceHero})`, backgroundSize: "cover", backgroundPosition: "center" }} />
        <div className="container mx-auto px-6 relative">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center min-h-[70vh]">
            <motion.div {...fadeUp} className="max-w-xl">
              <div className="mint-badge mb-6">✦ AI Document Studio</div>
              <h1 className="text-4xl md:text-6xl font-serif font-semibold tracking-tight text-foreground leading-[1.1] mb-6">
                {greeting}. <br />
                <span className="text-primary">What are we drafting</span> today?
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed mb-8 max-w-md">
                Generate contracts, proposals, and invoices instantly. Professional documents crafted by AI, perfected by you.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  to="/generator"
                  className="cobalt-gradient text-primary-foreground px-8 py-3.5 rounded-lg font-medium hover:opacity-90 transition-opacity flex items-center gap-2 text-sm"
                >
                  Generate Document <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/documents"
                  className="border border-border bg-card text-foreground px-8 py-3.5 rounded-lg font-medium hover:bg-secondary transition-colors text-sm"
                >
                  View Documents
                </Link>
              </div>

              {/* Trust indicators */}
              <div className="flex items-center gap-6 mt-10 pt-6 border-t border-border">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Shield className="w-4 h-4 text-accent" /> Secure & Private
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Zap className="w-4 h-4 text-accent" /> Instant Generation
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <FileText className="w-4 h-4 text-accent" /> Professional Format
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex justify-center"
            >
              <KodaOrb size="lg" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Ink divider image */}
      <div className="w-full h-48 overflow-hidden">
        <img src={inkDetail} alt="Ink flowing on paper" className="w-full h-full object-cover opacity-60" />
      </div>

      {/* How It Works */}
      <section className="py-24 bg-secondary/30">
        <div className="container mx-auto px-6">
          <motion.div {...fadeUp} className="text-center mb-16">
            <div className="mint-badge mb-4">How It Works</div>
            <h2 className="text-3xl md:text-4xl font-serif font-semibold text-foreground mb-4">
              Three steps to perfection
            </h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              From brief to boardroom-ready document in under a minute.
            </p>
          </motion.div>

          <motion.div variants={stagger} initial="initial" whileInView="animate" viewport={{ once: true }} className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {steps.map((step, i) => (
              <motion.div key={i} variants={fadeUp} className="paper-surface p-8 text-center relative">
                <div className="absolute -top-3 -left-3 w-8 h-8 rounded-full cobalt-gradient flex items-center justify-center text-primary-foreground text-sm font-semibold">
                  {i + 1}
                </div>
                <img src={step.icon} alt={step.title} className="w-20 h-20 mx-auto mb-5 object-contain" />
                <h3 className="font-serif font-semibold text-foreground text-lg mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Example Documents */}
      <section className="py-24">
        <div className="container mx-auto px-6">
          <motion.div {...fadeUp} className="text-center mb-16">
            <div className="mint-badge mb-4">Templates</div>
            <h2 className="text-3xl md:text-4xl font-serif font-semibold text-foreground mb-4">
              Documents that mean business
            </h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              Choose a template. Fill in the details. Let Koda handle the rest.
            </p>
          </motion.div>

          <motion.div variants={stagger} initial="initial" whileInView="animate" viewport={{ once: true }} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {docTemplates.map((doc, i) => (
              <motion.div key={i} variants={fadeUp}>
                <Link to="/generator" className="block paper-surface-hover p-6 group cursor-pointer h-full">
                  <div className="bg-secondary/50 rounded-lg p-4 mb-4 flex items-center justify-center h-40">
                    <img src={doc.img} alt={doc.title} className="h-28 object-contain group-hover:scale-105 transition-transform" />
                  </div>
                  <span className="mint-badge mb-2">{doc.tag}</span>
                  <h3 className="font-serif font-semibold text-foreground mt-2 mb-1">{doc.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{doc.desc}</p>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 cobalt-gradient opacity-95" />
        <div className="container mx-auto px-6 relative text-center">
          <motion.div {...fadeUp}>
            <KodaOrb size="sm" className="mx-auto mb-6" />
            <h2 className="text-3xl md:text-4xl font-serif font-semibold text-primary-foreground mb-4">
              The desk is clear. Where shall we begin?
            </h2>
            <p className="text-primary-foreground/70 max-w-md mx-auto mb-8">
              Create your first professional document in seconds. No signup required.
            </p>
            <Link
              to="/generator"
              className="inline-flex items-center gap-2 bg-card text-foreground px-8 py-3.5 rounded-lg font-medium hover:bg-card/90 transition-colors text-sm"
            >
              Create Your First Document <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
