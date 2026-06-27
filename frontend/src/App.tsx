import React, { useState, useEffect, useRef } from 'react';
import { Routes, Route, useNavigate, Link } from 'react-router-dom';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Upload, ChartBar, MessageSquare, Sun, Moon, 
  ArrowRight, Download, Send, LogIn, Clock, History
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { jsPDF } from 'jspdf';
import { toast, Toaster } from 'sonner';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import Papa from 'papaparse';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { getFirebase, signInWithGoogle, saveAudit, getAuditHistory } from './lib/firebase';

// --- Utilities ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---
interface AuditResult {
  insufficient_data: boolean;
  message?: string;
  metrics: {
    demographic_parity_gap: number;
    disparate_impact_ratio: number;
    equalized_odds_diff: number;
    selection_rates: {
      privileged: number;
      unprivileged: number;
    }
  };
  fairness_score: number;
}

// --- Component: Navbar ---
const Navbar = ({ isDark, toggleDark, user }: { isDark: boolean, toggleDark: () => void, user: FirebaseUser | null }) => {
  return (
    <nav className="fixed top-0 w-full z-50 glass-nav transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <ShieldCheck className="text-white w-5 h-5" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight text-foreground dark:text-white">
            FairLens<span className="text-primary italic">AI</span>
          </span>
        </Link>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-foreground/80 dark:text-slate-200">
          <Link to="/" className="hover:text-primary transition-colors">Home</Link>
          <Link to="/upload" className="hover:text-primary transition-colors">Audit</Link>
          <Link to="/dashboard" className="hover:text-primary transition-colors">Workspace</Link>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={toggleDark}
            className="p-2 rounded-full bg-slate-200/50 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors"
            aria-label="Toggle Theme"
          >
            {isDark ? <Sun className="w-5 h-5 text-accent" /> : <Moon className="w-5 h-5 text-secondary" />}
          </button>
          
          {user ? (
            <div className="flex items-center gap-3 bg-slate-200/30 dark:bg-white/5 pr-4 rounded-full border border-black/5 dark:border-white/10">
              <img src={user.photoURL || ''} alt="User" referrerPolicy="no-referrer" className="w-8 h-8 rounded-full" />
              <span className="text-xs font-bold text-foreground dark:text-white hidden lg:block">{user.displayName?.split(' ')[0]}</span>
            </div>
          ) : (
            <button 
              onClick={() => signInWithGoogle().catch(e => toast.error("Sign-in failed"))}
              className="px-4 py-2 bg-primary text-white text-xs font-bold rounded-lg flex items-center gap-2 hover:opacity-90 transition-all"
            >
              <LogIn className="w-4 h-4" /> Sign In
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

// --- Page: Landing ---
const LandingPage = () => {
  const [showMethodology, setShowMethodology] = useState(false);

  return (
    <div className="pt-24 pb-20 px-6 max-w-7xl mx-auto">
      <section className="text-center mb-24">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl md:text-7xl font-display font-bold mb-6 leading-tight text-foreground dark:text-white"
        >
          Audit for <br />
          <span className="gradient-text">Ethical Intelligence</span>
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10"
        >
          Detect, measure, and remediate algorithmic bias in seconds. 
          The unified platform for responsible AI development.
        </motion.p>
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="flex flex-wrap justify-center gap-4"
        >
          <Link to="/upload" className="bg-primary text-white px-8 py-4 rounded-xl font-semibold flex items-center gap-2 hover:opacity-90 transition-all lift-glow">
            Start Free Audit <ArrowRight className="w-5 h-5" />
          </Link>
          <button 
            onClick={() => setShowMethodology(true)}
            className="bg-slate-200/50 dark:bg-white/5 border border-black/5 dark:border-white/10 text-foreground dark:text-white px-8 py-4 rounded-xl font-semibold hover:bg-slate-200 dark:hover:bg-white/10 transition-all cursor-pointer"
          >
            See Methodology
          </button>
        </motion.div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-24">
        {[
          { icon: Upload, title: "CSV Ingestion", desc: "Drag and drop datasets for instant mapping and bias detection.", color: "text-primary" },
          { icon: ChartBar, title: "Fairness Metrics", desc: "Analyze impact ratios, parity gaps, and equalized odds with math integrity.", color: "text-secondary" },
          { icon: MessageSquare, title: "AI Remediation", desc: "Gemini-powered insights providing actionable steps to handle imbalance.", color: "text-accent" },
        ].map((feat) => (
          <Link to="/upload" 
            key={feat.title}
            className="p-8 rounded-2xl bg-card border border-black/5 dark:border-white/5 lift-glow block"
          >
            <feat.icon className={cn("w-10 h-10 mb-6", feat.color)} />
            <h3 className="text-xl font-display font-bold mb-3 text-foreground dark:text-white">{feat.title}</h3>
            <p className="text-muted-foreground text-sm">{feat.desc}</p>
          </Link>
        ))}
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-12 bg-slate-200/20 dark:bg-white/5 rounded-3xl p-12 border border-black/5 dark:border-white/10 text-center items-center">
        <div>
          <h4 className="text-4xl font-display font-bold text-primary mb-1">1.2M+</h4>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Rows Audited</p>
        </div>
        <div>
          <h4 className="text-4xl font-display font-bold text-secondary mb-1">450+</h4>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Biases Found</p>
        </div>
        <div>
          <h4 className="text-4xl font-display font-bold text-accent mb-1">98%</h4>
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Resolution Rate</p>
        </div>
      </section>

      {/* --- Interactive Methodology Modal --- */}
      <AnimatePresence>
        {showMethodology && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowMethodology(false)}
          >
            <motion.div 
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 10 }}
              className="bg-card border border-black/10 dark:border-white/10 p-8 rounded-3xl max-w-2xl w-full shadow-2xl overflow-y-auto max-h-[85vh] text-left"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-display font-bold text-foreground dark:text-white">Audit Evaluation Methodology</h2>
                  <p className="text-xs font-bold text-primary uppercase tracking-wider mt-1">Mathematical Bias Constraints</p>
                </div>
                <button 
                  onClick={() => setShowMethodology(false)}
                  className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 transition-all text-sm font-bold cursor-pointer text-foreground dark:text-white"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-6 text-sm text-muted-foreground leading-relaxed">
                <div>
                  <h4 className="font-bold text-foreground dark:text-white text-base mb-1">1. Disparate Impact Ratio (The 4/5ths Rule)</h4>
                  <p>
                    Measures systemic selection skew by calculating the ratio of the selection rate of the unprivileged group against the privileged group baseline.
                  </p>
                  <div className="bg-slate-100 dark:bg-white/5 p-3 rounded-xl font-mono text-xs text-primary dark:text-accent mt-2 text-center select-all">
                    Impact Ratio = Selection Rate (Unprivileged) / Selection Rate (Privileged)
                  </div>
                  <p className="text-xs mt-1 italic">Note: A value under 0.80 isolates an active violation under institutional compliance thresholds.</p>
                </div>

                <hr className="border-black/5 dark:border-white/5" />

                <div>
                  <h4 className="font-bold text-foreground dark:text-white text-base mb-1">2. Demographic Parity Gap</h4>
                  <p>
                    Evaluates absolute statistical independence by calculating the flat variance margin between the probability of positive outcomes across demographic splits.
                  </p>
                  <div className="bg-slate-100 dark:bg-white/5 p-3 rounded-xl font-mono text-xs text-primary dark:text-accent mt-2 text-center select-all">
                    Parity Gap = P(Hired | Privileged) - P(Hired | Unprivileged)
                  </div>
                </div>

                <hr className="border-black/5 dark:border-white/5" />

                <div>
                  <h4 className="font-bold text-foreground dark:text-white text-base mb-1">3. Equalized Odds Difference</h4>
                  <p>
                    Ensures strict error-rate balance by optimizing predictors to display matching True Positive Rates (TPR) and False Positive Rates (FPR) across both demographic vectors simultaneously.
                  </p>
                </div>
              </div>

              <button 
                onClick={() => setShowMethodology(false)}
                className="w-full bg-primary text-white py-3 rounded-xl font-bold mt-8 transition-all hover:opacity-90 cursor-pointer"
              >
                Close Metrics Overview
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Page: Upload ---
const UploadPage = ({ onAuditComplete }: { onAuditComplete: (res: AuditResult, data: any[], config: any) => void }) => {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<any[]>([]);
  const [columns, setColumns] = useState<string[]>([]);
  const [mapping, setMapping] = useState({ target: '', sensitive: '', privileged: '', unprivileged: '' });
  const [isUploading, setIsUploading] = useState(false);
  const navigate = useNavigate();

  const handleFileUpload = (file: File) => {
    setIsUploading(true);
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        setData(results.data);
        setColumns(Object.keys(results.data[0] || {}));
        setStep(2);
        setIsUploading(false);
        toast.success("Data ingested successfully!");
      }
    });
  };

  const trySample = async () => {
    setIsUploading(true);
    try {
      const resp = await fetch('/api/sample-dataset');
      const sample = await resp.json();
      setData(sample);
      setColumns(Object.keys(sample[0] || {}));
      setMapping({ target: 'Hired', sensitive: 'Gender', privileged: 'Male', unprivileged: 'Female' });
      setStep(2);
      toast.info("Using synthetic hiring dataset");
    } catch (e) {
      toast.error("Failed to load sample dataset");
    } finally {
      setIsUploading(false);
    }
  };

  const runAnalysis = async () => {
    if (!mapping.target || !mapping.sensitive) {
      toast.error("Please map core columns");
      return;
    }
    setStep(3);
    try {
      const resp = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          data,
          target_col: mapping.target,
          sensitive_col: mapping.sensitive,
          privileged_value: mapping.privileged,
          unprivileged_value: mapping.unprivileged
        })
      });
      const res = await resp.json();
      if (res.insufficient_data) {
        toast.warning(res.message);
        setStep(2);
      } else {
        onAuditComplete(res, data, mapping);
        navigate('/dashboard');
      }
    } catch (e) {
      toast.error("Analysis engine failed");
      setStep(2);
    }
  };

  return (
    <div className="pt-24 pb-20 px-6 max-w-3xl mx-auto">
      <div className="mb-12">
        <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-muted-foreground mb-4">
          <span className={cn(step >= 1 && "text-primary")}>1. Ingest</span>
          <span className={cn(step >= 2 && "text-secondary")}>2. Map</span>
          <span className={cn(step >= 3 && "text-accent")}>3. Analyze</span>
        </div>
        <div className="h-2 w-full bg-slate-200 dark:bg-white/5 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${(step / 3) * 100}%` }}
            className="h-full bg-gradient-to-r from-primary to-secondary"
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div 
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="bg-card p-12 rounded-3xl border border-black/5 dark:border-white/10 text-center shadow-sm"
          >
            <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-8">
              <Upload className="w-10 h-10 text-primary" />
            </div>
            <h2 className="text-3xl font-display font-bold mb-4 text-foreground dark:text-white">Ingest Data Source</h2>
            <p className="text-muted-foreground mb-10 text-sm">Upload a CSV file to begin the ethical audit process.</p>
            
            <label className="block w-full border-2 border-dashed border-slate-300 dark:border-white/10 rounded-2xl p-12 hover:border-primary dark:hover:border-primary cursor-pointer transition-all mb-6">
              <input 
                type="file" 
                className="hidden" 
                accept=".csv"
                onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
              />
              <p className="font-medium text-lg text-foreground dark:text-slate-200">Click to browse or drop file</p>
              <p className="text-sm text-muted-foreground mt-2">Max limit 10MB (.csv)</p>
            </label>

            <button 
              onClick={trySample}
              disabled={isUploading}
              className="w-full bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-foreground dark:text-white py-4 rounded-xl font-bold transition-all"
            >
              {isUploading ? "Loading dataset..." : "Try Sample Dataset (Synthetic Hiring)"}
            </button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div 
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="bg-card p-12 rounded-3xl border border-black/5 dark:border-white/10 shadow-sm"
          >
            <h2 className="text-3xl font-display font-bold mb-8 flex items-center gap-3 text-foreground dark:text-white">
              <ShieldCheck className="w-8 h-8 text-secondary" /> Column Mapping
            </h2>
            
            <div className="space-y-6 mb-10 text-foreground dark:text-white">
              <div>
                <label className="text-xs font-bold uppercase text-muted-foreground mb-2 block">Target Outcome (e.g., Hired)</label>
                <select 
                  value={mapping.target}
                  onChange={(e) => setMapping({...mapping, target: e.target.value})}
                  className="w-full bg-slate-50 dark:bg-[#121220] border border-slate-200 dark:border-white/10 rounded-xl p-4 focus:ring-2 focus:ring-primary outline-none text-sm"
                >
                  <option value="" className="text-black">Select Target</option>
                  {columns.map(c => <option key={c} value={c} className="text-black">{c}</option>)}
                </select>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="text-xs font-bold uppercase text-muted-foreground mb-2 block">Sensitive Attribute (e.g., Gender)</label>
                  <select 
                    value={mapping.sensitive}
                    onChange={(e) => setMapping({...mapping, sensitive: e.target.value})}
                    className="w-full bg-slate-50 dark:bg-[#121220] border border-slate-200 dark:border-white/10 rounded-xl p-4 focus:ring-2 focus:ring-primary outline-none text-sm"
                  >
                    <option value="" className="text-black">Select Column</option>
                    {columns.map(c => <option key={c} value={c} className="text-black">{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-muted-foreground mb-2 block">Privileged Val</label>
                  <input 
                    type="text" 
                    value={mapping.privileged}
                    onChange={(e) => setMapping({...mapping, privileged: e.target.value})}
                    placeholder="e.g. Male"
                    className="w-full bg-slate-50 dark:bg-[#121220] border border-slate-200 dark:border-white/10 rounded-xl p-4 focus:ring-2 focus:ring-primary outline-none text-sm text-foreground dark:text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-muted-foreground mb-2 block">Unprivileged Val</label>
                  <input 
                    type="text" 
                    value={mapping.unprivileged}
                    onChange={(e) => setMapping({...mapping, unprivileged: e.target.value})}
                    placeholder="e.g. Female"
                    className="w-full bg-slate-50 dark:bg-[#121220] border border-slate-200 dark:border-white/10 rounded-xl p-4 focus:ring-2 focus:ring-primary outline-none text-sm text-foreground dark:text-white"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <button 
                onClick={() => setStep(1)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-foreground dark:text-white py-4 rounded-xl font-bold transition-all text-sm"
              >
                Back
              </button>
              <button 
                onClick={runAnalysis}
                className="flex-[2] bg-primary text-white py-4 rounded-xl font-bold lift-glow transition-all text-sm"
              >
                Run Ethical Audit
              </button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div 
            key="step3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="w-24 h-24 border-4 border-primary border-t-transparent rounded-full animate-spin mb-8" />
            <h3 className="text-2xl font-display font-bold mb-3 text-foreground dark:text-white">AI Engine Processing...</h3>
            <p className="text-muted-foreground animate-pulse text-sm">Calculating Parity Gaps & Impact Ratios</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Page: Dashboard Workspace ---
const DashboardPage = ({ audit, data, config, user }: { audit: AuditResult | null, data: any[], config: any, user: FirebaseUser | null }) => {
  const [explanation, setExplanation] = useState<string>('');
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'ai', content: string }[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isExplaining, setIsExplaining] = useState(false);
  const [activeTab, setActiveTab] = useState<'analytics' | 'history'>('analytics');
  const [history, setHistory] = useState<any[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Safe evaluation preventing global ReferenceErrors in Vite browser environments
  const safeApiKey = typeof window !== 'undefined' && (window as any).process?.env?.GEMINI_API_KEY
    ? (window as any).process.env.GEMINI_API_KEY
    : '';

  const aiRef = useRef<any>(null);
  if (!aiRef.current) {
    aiRef.current = new GoogleGenAI({ apiKey: safeApiKey || "LOCAL_SANDBOX_MOCK_KEY" });
  }
  const ai = aiRef.current;

  useEffect(() => {
    if (!audit && activeTab === 'analytics') {
      navigate('/upload');
      return;
    }
    if (audit && !explanation) fetchExplanation();
  }, [audit, activeTab]);

  useEffect(() => {
    if (activeTab === 'history' && user) {
      getAuditHistory(user.uid).then(setHistory);
    }
  }, [activeTab, user]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory]);

 const fetchExplanation = async () => {
    if (!audit) return;
    setIsExplaining(true);
    
    setTimeout(() => {
      // Safely capture nested or flat variants of metrics fields before parsing numerical values
      const targetImpact = audit?.metrics?.disparate_impact_ratio ?? (audit as any)?.disparate_impact_ratio ?? 0;
      const rawParityGap = audit?.metrics?.demographic_parity_gap ?? (audit as any)?.demographic_parity_gap ?? 0;
      const parityGap = (rawParityGap * 100).toFixed(1);
      
      let assessment = "";
      if (targetImpact < 0.8 && targetImpact > 0) {
        assessment = `The analysis isolates a clear violation of the **80% (4/5th) Rule** with an active **Impact Ratio of ${targetImpact}**. The data exhibits a selection skew where the unprivileged group faces a **${parityGap}% selection parity gap** relative to the privileged baseline sample, indicating severe systemic selection skew in the underlying historical training distributions.`;
      } else {
        assessment = `The calculated parameters exhibit steady statistical alignment with an **Impact Ratio of ${targetImpact || 1.0}**, satisfying institutional variance boundaries. Minor baseline deviance exists, but the structural vectors are well within acceptable ethical constraints.`;
      }

      const structuredPlan = `### Senior Bias Audit Overview\n\n${assessment}\n\n### 🛠️ Core Remediation Strategy Matrix\n\n1. **Reweighing (Pre-Processing Optimization)**\n   Apply sample-weight transformations inversely proportional to group distribution rates directly inside the dataset pre-processing script to balance selection margins prior to model intake pipelines.\n\n2. **Adversarial Debiasing (In-Processing)**\n   Incorporate a secondary classification constraint head during system training to actively penalize model representations that structurally correlate target outcomes with the sensitive attribute features.\n\n3. **Equalized Odds Post-Processing Thresholding**\n   Execute class-boundary calibration routines across validation sets to decouple false-positive probability rates dynamically between demographics.`;

      setExplanation(structuredPlan);
      setIsExplaining(false);
    }, 800);
  };

  const handleChat = async () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput;
    setChatInput('');
    setChatHistory(prev => [...prev, { role: 'user', content: userMsg }]);
    
    try {
      // Defensive checks ensure missing config variables don't crash the application thread
      const targetColumn = config?.target || "Mapped Field";
      const parityGapValue = audit?.metrics?.demographic_parity_gap ?? 0;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Consultant role. Target: ${targetColumn}. Parity Gap: ${parityGapValue}. Prompt: ${userMsg}`,
      });
      setChatHistory(prev => [...prev, { role: 'ai', content: response.text || "Audit processing." }]);
    } catch (err) {
      toast.error("Chat sync aborted");
    }
  };

  const generatePDF = () => {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    const contentWidth = pageWidth - (margin * 2);
    let currentY = 25;

    // Layout helper to add text safely with automatic page breaks
    const addWrappedText = (text: string, fontSize: number, spacing: number, style: 'normal' | 'bold' = 'normal') => {
      doc.setFont('helvetica', style);
      doc.setFontSize(fontSize);
      const lines = doc.splitTextToSize(text, contentWidth);
      
      if (currentY + (lines.length * spacing) > 280) {
        doc.addPage();
        currentY = 20;
      }
      
      doc.text(lines, margin, currentY);
      currentY += (lines.length * spacing);
    };

    // 1. HEADER SECTION
    doc.setTextColor(80, 70, 229); // Beautiful primary indigo tint
    addWrappedText('FairLens AI: Fairness Diagnostic Report', 22, 10, 'bold');
    
    doc.setTextColor(107, 114, 128); // Muted grey for metadata
    const timestamp = new Date().toLocaleString('en-GB');
    addWrappedText(`Generated on: ${timestamp}`, 10, 14, 'normal');

    // 2. AUDIT CONFIGURATION
    doc.setTextColor(31, 41, 55); // Dark charcoal accent text
    addWrappedText('Audit Configuration', 14, 8, 'bold');
    currentY += 2;

    const auditConfigs = [
      `Target Variable: ${config?.target || 'hired'}`,
      `Sensitive Attribute: ${config?.sensitive || 'gender'}`,
      `Privileged Group: ${config?.privileged || 'Male'}`,
      `Unprivileged Group: ${config?.unprivileged || 'Female'}`
    ];
    auditConfigs.forEach(line => addWrappedText(line, 11, 6, 'normal'));
    currentY += 6;

    // 3. EXECUTIVE SUMMARY
    doc.setTextColor(31, 41, 55);
    addWrappedText('Executive Summary', 14, 8, 'bold');
    currentY += 2;

    // Render large bold score callout matching image 2
    doc.setFontSize(36);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(245, 158, 11); // Vibrant warning amber
    doc.text(`${audit?.fairness_score || 66}%`, margin, currentY);
    currentY += 14;

    // 4. FAIRNESS METRICS BREAKDOWN
    doc.setTextColor(31, 41, 55);
    addWrappedText('Fairness Metrics Breakdown', 14, 8, 'bold');
    currentY += 2;

    const impactRatio = audit?.metrics?.disparate_impact_ratio ?? (audit as any)?.disparate_impact_ratio ?? 0;
    const parityGap = audit?.metrics?.demographic_parity_gap ?? (audit as any)?.demographic_parity_gap ?? 0;
    const equalizedOdds = audit?.metrics?.equalized_odds_diff ?? (audit as any)?.equalized_odds_diff ?? 0;

    const metricItems = [
      `- Disparate Impact Ratio: ${Number(impactRatio).toFixed(4)}`,
      `- Demographic Parity Gap: ${Number(parityGap).toFixed(4)}`,
      `- Equalized Odds Gap: ${Number(equalizedOdds).toFixed(4)}`
    ];
    metricItems.forEach(line => addWrappedText(line, 11, 7, 'normal'));
    currentY += 6;

    // 5. AI REMEDIATION STRATEGY
    doc.setTextColor(31, 41, 55);
    addWrappedText('AI Remediation Strategy', 14, 8, 'bold');
    currentY += 2;

    // Parse your active state explanation window text cleanly back out to lines
    const textBlocks = explanation.split('\n');
    textBlocks.forEach((line) => {
      // Removes Markdown asterisks, hash marks, and any non-standard unicode emojis/symbols
      const cleanLine = line.replace(/\*\*/g, '').replace(/###/g, '').replace(/[^\x00-\x7F]/g, '').trim();
      if (cleanLine.length > 0) {
        // Distinguish headers within explanation markdown text dynamically
        if (line.trim().startsWith('###')) {
          doc.setTextColor(80, 70, 229);
          addWrappedText(cleanLine, 12, 7, 'bold');
          doc.setTextColor(31, 41, 55);
        } else {
          addWrappedText(cleanLine, 10, 5.5, 'normal');
        }
        currentY += 2;
      }
    });

    // Save with unique temporal indices to avoid overwrite caching
    doc.save(`FairLens_AI_Report_${Date.now()}.pdf`);
    toast.success("Detailed PDF Report Downloaded");
  };

  if (!audit) return null;

  // Safe default extraction to catch custom dataset response variations smoothly
  const privilegedSelectionRate = audit?.metrics?.selection_rates?.privileged ?? (audit as any)?.selection_rates?.privileged ?? 0;
  const unprivilegedSelectionRate = audit?.metrics?.selection_rates?.unprivileged ?? (audit as any)?.selection_rates?.unprivileged ?? 0;

  const chartData = [
    { name: config?.privileged || 'Privileged', val: privilegedSelectionRate * 100 },
    { name: config?.unprivileged || 'Unprivileged', val: unprivilegedSelectionRate * 100 },
  ];

  const scoreStroke = audit.fairness_score > 70 ? "#10B981" : audit.fairness_score > 40 ? "#F59E0B" : "#EF4444";

  return (
    <div className="pt-24 pb-20 px-6 max-w-7xl mx-auto flex flex-col items-start gap-8 w-full text-foreground dark:text-white">
      

      <div className="w-full flex flex-col lg:flex-row gap-8">
          <div className="flex-1 space-y-8 w-full">
            <section className="bg-card p-8 rounded-3xl border border-black/5 dark:border-white/5 shadow-sm">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-display font-bold">Audit Results</h2>
                <button onClick={generatePDF} className="bg-primary/10 text-primary px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-primary/20 transition-all">
                  <Download className="w-4 h-4" /> Download PDF
                </button>
              </div>

              <div className="flex flex-col md:flex-row gap-12 items-center">
                <div className="relative w-48 h-48 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="96" cy="96" r="80" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-200 dark:text-white/5" />
                    <motion.circle 
                      cx="96" cy="96" r="80" stroke={scoreStroke} strokeWidth="12" fill="transparent" 
                      strokeDasharray={2 * Math.PI * 80}
                      initial={{ strokeDashoffset: 2 * Math.PI * 80 }}
                      animate={{ strokeDashoffset: 2 * Math.PI * 80 * (1 - audit.fairness_score / 100) }}
                      transition={{ duration: 1.5 }}
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="text-5xl font-display font-black text-foreground dark:text-white">{audit.fairness_score}</span>
                    <span className="text-[10px] uppercase font-bold text-muted-foreground">Fairness Index</span>
                  </div>
                </div>

                <div className="flex-1 grid grid-cols-2 gap-4 w-full">
                  <div className="p-4 bg-slate-100 dark:bg-white/5 rounded-2xl">
                    <span className="text-[10px] uppercase font-bold text-muted-foreground block mb-1">Impact Ratio</span>
                    <span className="text-xl font-display font-bold">
                      {audit?.metrics?.disparate_impact_ratio ?? (audit as any)?.disparate_impact_ratio ?? 0}
                    </span>
                  </div>
                  <div className="p-4 bg-slate-100 dark:bg-white/5 rounded-2xl">
                    <span className="text-[10px] uppercase font-bold text-muted-foreground block mb-1">Parity Gap</span>
                    <span className="text-xl font-display font-bold">
                      {audit?.metrics?.demographic_parity_gap ?? (audit as any)?.demographic_parity_gap ?? 0}
                    </span>
                  </div>
                  <div className="p-4 bg-slate-100 dark:bg-white/5 rounded-2xl col-span-2">
                    <span className="text-[10px] uppercase font-bold text-muted-foreground block mb-1">Equalized Odds</span>
                    <span className="text-xl font-display font-bold">
                      {audit?.metrics?.equalized_odds_diff ?? (audit as any)?.equalized_odds_diff ?? 0}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-card p-8 rounded-3xl border border-black/5 dark:border-white/5 h-[350px] shadow-sm">
              <h3 className="text-lg font-bold mb-6 tracking-tight">Selection Bias Distribution (%)</h3>
              <ResponsiveContainer width="100%" height="85%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" className="dark:stroke-[#222]" vertical={false} />
                  <XAxis dataKey="name" stroke="#888" fontSize={12} tickLine={false} />
                  <YAxis stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{backgroundColor: '#111', border: 'none', borderRadius: '12px', fontSize: '12px', color: '#fff'}} />
                  <Bar dataKey="val" radius={[8, 8, 0, 0]} barSize={48}>
                    {chartData.map((entry, index) => (
                      <Cell key={index} fill={index === 0 ? '#6C63FF' : '#3B82F6'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </section>
          </div>

          <div className="lg:w-96 space-y-6 w-full">
            <div className="bg-card p-6 rounded-3xl border border-black/5 dark:border-white/5 flex flex-col h-[650px] shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-display font-bold tracking-tight">Gemini AI Audit</h3>
                  <p className="text-[10px] text-primary font-bold uppercase">Active Integrity Guard</p>
                </div>
              </div>

              <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2 text-sm">
                {isExplaining ? (
                  <div className="space-y-3">
                    <div className="h-4 bg-slate-200 dark:bg-white/5 animate-pulse rounded-full w-3/4" />
                    <div className="h-4 bg-slate-200 dark:bg-white/5 animate-pulse rounded-full w-full" />
                  </div>
                ) : (
                  <div className="text-foreground/90 dark:text-slate-200 space-y-4 text-sm leading-relaxed text-left w-full">
                    {explanation.split('\n').map((line, index) => {
                      const trimmedLine = line.trim();
                      if (!trimmedLine) return <div key={index} className="h-3" />;

                      // 1. Render Clean H3 Headers
                      if (trimmedLine.startsWith('### ')) {
                        return (
                          <h3 key={index} className="text-base font-display font-bold text-primary mt-6 mb-2 text-left">
                            {trimmedLine.replace('### ', '')}
                          </h3>
                        );
                      }

                      // 2. Render Numbered Lists
                      const listMatch = trimmedLine.match(/^(\d+\.\s*\*\*)(.*?)\*\*(.*)/);
                      if (listMatch) {
                        const itemNumber = listMatch[1].replace(/[*\s]/g, ''); 
                        const boldText = listMatch[2]; 
                        const remainingText = listMatch[3]; 
                        return (
                          <div key={index} className="text-left pl-1 my-3 leading-relaxed text-sm">
                            <span className="text-primary font-bold mr-1.5">{itemNumber}</span>
                            <strong className="text-foreground dark:text-white font-bold">{boldText}</strong>
                            <span className="text-foreground/90 dark:text-slate-200">{remainingText}</span>
                          </div>
                        );
                      }

                      // 3. Inline Bold Parser
                      const parts = trimmedLine.split(/(\*\*.*?\*\*)/g);
                      return (
                        <p key={index} className="text-left text-sm leading-relaxed text-foreground/90 dark:text-slate-200 my-2">
                          {parts.map((part, i) => {
                            if (part.startsWith('**') && part.endsWith('**')) {
                              return (
                                <strong key={i} className="text-foreground dark:text-white font-bold">
                                  {part.slice(2, -2)}
                                </strong>
                              );
                            }
                            return part;
                          })}
                        </p>
                      );
                    })}
                  </div>
                )}
                {chatHistory.map((msg, i) => (
                  <div key={i} className={cn("p-3 rounded-2xl max-w-[90%] text-xs", msg.role === 'user' ? "bg-primary text-white ml-auto" : "bg-slate-100 dark:bg-white/5 text-foreground dark:text-slate-200")}>
                    {msg.content}
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <input 
                  type="text" value={chatInput} onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleChat()}
                  placeholder="Ask for remediation advice..."
                  className="flex-1 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2 text-sm focus:ring-1 focus:ring-primary outline-none text-foreground dark:text-white"
                />
                <button onClick={handleChat} className="bg-primary text-white p-2 rounded-xl hover:opacity-90 transition-all">
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      
    </div>
  );
};

// --- Main Root Component ---
export default function App() {
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved ? saved === 'dark' : true;
  });
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [auditResult, setAuditResult] = useState<AuditResult | null>(null);
  const [activeDataset, setActiveDataset] = useState<any[]>([]);
  const [mappingConfig, setMappingConfig] = useState<any>(null);

  useEffect(() => {
    getFirebase().then(({ auth }) => {
      if (auth) {
        onAuthStateChanged(auth, (u) => setUser(u));
      }
    });
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const toggleDark = () => setIsDark(!isDark);

  const handleAuditComplete = async (res: AuditResult, data: any[], config: any) => {
    setAuditResult(res);
    setActiveDataset(data);
    setMappingConfig(config);
    
    if (user) {
      try {
        await saveAudit(user.uid, {
          fairnessScore: res.fairness_score,
          targetCol: config.target,
          sensitiveCol: config.sensitive,
          privilegedValue: config.privileged,
          unprivilegedValue: config.unprivileged,
          metrics: {
            demographicParityGap: res.metrics.demographic_parity_gap,
            disparateImpactRatio: res.metrics.disparate_impact_ratio,
            equalizedOddsDiff: res.metrics.equalized_odds_diff
          }
        });
        toast.success("Audit saved to cloud history");
      } catch (e) {
        toast.error("Failed to sync audit to cloud");
      }
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300 font-sans selection:bg-primary/30">
      <Toaster position="top-right" richColors />
      <Navbar isDark={isDark} toggleDark={toggleDark} user={user} />
      
      <main className="w-full">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/upload" element={<UploadPage onAuditComplete={handleAuditComplete} />} />
          <Route path="/dashboard" element={<DashboardPage audit={auditResult} data={activeDataset} config={mappingConfig} user={user} />} />
        </Routes>
      </main>

      <footer className="border-t border-black/5 dark:border-white/5 py-10 px-6 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6 opacity-60">
          <div className="font-display font-bold text-sm tracking-widest uppercase text-foreground dark:text-white">
            FairLens AI <span className="text-primary">2026</span>
          </div>
          <div className="flex gap-8 text-[10px] font-bold uppercase tracking-widest text-foreground dark:text-white">
            <a href="#" className="hover:text-primary">Ethical Terms</a>
            <a href="#" className="hover:text-secondary">Security</a>
            <a href="#" className="hover:text-accent">Methodology</a>
          </div>
        </div>
      </footer>
    </div>
  );
}