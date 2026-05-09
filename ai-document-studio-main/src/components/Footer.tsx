import { Link } from "react-router-dom";

const Footer = () => (
  <footer className="border-t border-border bg-secondary/30 py-12 mt-20">
    <div className="container mx-auto px-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-7 h-7 rounded-full cobalt-gradient flex items-center justify-center">
              <span className="text-primary-foreground font-serif text-xs font-semibold">K</span>
            </div>
            <span className="font-serif text-lg font-semibold text-foreground">Koda</span>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Your intent, formalized. AI-powered document drafting for professionals.
          </p>
        </div>
        <div>
          <h4 className="font-serif font-semibold text-foreground mb-3">Product</h4>
          <div className="flex flex-col gap-2">
            <Link to="/generator" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Generator</Link>
            <Link to="/documents" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Documents</Link>
            <Link to="/dashboard" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Dashboard</Link>
          </div>
        </div>
        <div>
          <h4 className="font-serif font-semibold text-foreground mb-3">Templates</h4>
          <div className="flex flex-col gap-2">
            <span className="text-sm text-muted-foreground">Service Agreement</span>
            <span className="text-sm text-muted-foreground">Freelance Contract</span>
            <span className="text-sm text-muted-foreground">Invoice</span>
            <span className="text-sm text-muted-foreground">Project Proposal</span>
          </div>
        </div>
        <div>
          <h4 className="font-serif font-semibold text-foreground mb-3">Company</h4>
          <div className="flex flex-col gap-2">
            <span className="text-sm text-muted-foreground">About</span>
            <span className="text-sm text-muted-foreground">Privacy</span>
            <span className="text-sm text-muted-foreground">Terms</span>
          </div>
        </div>
      </div>
      <div className="mt-10 pt-6 border-t border-border text-center text-xs text-muted-foreground">
        © 2026 Koda. All rights reserved.
      </div>
    </div>
  </footer>
);

export default Footer;
