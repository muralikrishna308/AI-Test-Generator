import { Link } from 'react-router-dom';
import { Brain, Zap, Target, FileText, Key, Download, ArrowRight, CheckCircle, Sparkles, BookOpen, BarChart3 } from 'lucide-react';

const features = [
  { icon: Brain, title: 'AI Question Generation', desc: 'GPT-4o powered questions tailored to your exact syllabus topics and content.', color: 'text-purple-500', bg: 'bg-purple-100 dark:bg-purple-900/30' },
  { icon: Target, title: 'Difficulty Level Control', desc: 'Choose Easy, Medium, or Hard to match your teaching goals and student level.', color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30' },
  { icon: BookOpen, title: 'Syllabus-Based Tests', desc: 'Questions are fully aligned with your curriculum topics, not generic content.', color: 'text-green-500', bg: 'bg-green-100 dark:bg-green-900/30' },
  { icon: Key, title: 'Instant Answer Keys', desc: 'Every test comes with a complete answer key and explanations for each question.', color: 'text-yellow-500', bg: 'bg-yellow-100 dark:bg-yellow-900/30' },
  { icon: Download, title: 'PDF Download', desc: 'Download your test as a clean, print-ready PDF in one click.', color: 'text-red-500', bg: 'bg-red-100 dark:bg-red-900/30' },
  { icon: BarChart3, title: 'Test History', desc: 'All your generated tests are saved. Access, review, or regenerate anytime.', color: 'text-brand-500', bg: 'bg-brand-100 dark:bg-brand-900/30' },
];

const steps = [
  { step: '01', title: 'Enter Your Syllabus', desc: 'Type your subject and key topics. Add as many topics as your test should cover.', icon: BookOpen },
  { step: '02', title: 'Select Difficulty', desc: 'Choose Easy, Medium, or Hard. Set the number of questions you need.', icon: Target },
  { step: '03', title: 'Generate & Download', desc: 'AI generates your test in seconds. Review, edit, and download as PDF instantly.', icon: Sparkles },
];

export default function Landing() {
  return (
    <div className="min-h-screen">
      {/* ── Hero ─────────────────────────── */}
      <section className="relative pt-28 pb-24 overflow-hidden">
        {/* Background blobs */}
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-brand-500/10 rounded-full blur-3xl -translate-y-1/2 pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-5xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-50 dark:bg-brand-900/30 border border-brand-200 dark:border-brand-800 text-brand-700 dark:text-brand-400 text-sm font-medium mb-6 animate-fade-in">
            <Sparkles size={14} />
            Powered by GPT-4o via OpenRouter
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-gray-900 dark:text-white leading-tight mb-6 animate-slide-up">
            Generate Smart Tests
            <br />
            <span className="gradient-text">Instantly with AI</span>
          </h1>

          <p className="text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            Input your syllabus topics, pick a difficulty level, and get a complete MCQ test with answer key in seconds — no manual effort required.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <Link to="/register" className="btn-primary text-base px-7 py-3.5 shadow-glow">
              Generate Test Free <ArrowRight size={18} />
            </Link>
            <a href="#how-it-works" className="btn-secondary text-base px-7 py-3.5">
              View Demo
            </a>
          </div>

          <div className="flex items-center justify-center gap-6 mt-10 text-sm text-gray-400 dark:text-gray-500 animate-fade-in" style={{ animationDelay: '0.3s' }}>
            {['No credit card required', 'Generate in seconds', 'Download as PDF'].map((item) => (
              <div key={item} className="flex items-center gap-1.5">
                <CheckCircle size={14} className="text-green-500" />
                {item}
              </div>
            ))}
          </div>

          {/* Mock UI Preview */}
          <div className="mt-16 relative max-w-3xl mx-auto">
            <div className="card p-6 text-left animate-float shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-red-400" />
                  <div className="w-2 h-2 rounded-full bg-yellow-400" />
                  <div className="w-2 h-2 rounded-full bg-green-400" />
                </div>
                <span className="text-xs text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-md">Test Preview</span>
              </div>
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/60">
                  <span className="w-6 h-6 rounded-full bg-brand-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">1</span>
                  <div>
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-200">What is the primary function of mitochondria in a cell?</p>
                    <div className="grid grid-cols-2 gap-1.5 mt-2">
                      {['A. Protein synthesis', 'B. Energy production ✓', 'C. DNA replication', 'D. Cell division'].map((opt, i) => (
                        <span key={i} className={`text-xs px-2 py-1 rounded-md ${i === 1 ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 font-medium' : 'bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-600'}`}>
                          {opt}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="skeleton h-16 rounded-xl" />
                <div className="skeleton h-16 rounded-xl" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ─────────────────────── */}
      <section id="features" className="py-24 bg-white dark:bg-gray-900/50">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Everything you need to create <span className="gradient-text">perfect tests</span>
            </h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
              A complete toolkit for educators, trainers, and content creators to build assessments in minutes.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc, color, bg }) => (
              <div key={title} className="card p-6 hover:-translate-y-1 cursor-default">
                <div className={`w-11 h-11 rounded-xl ${bg} flex items-center justify-center mb-4`}>
                  <Icon size={22} className={color} />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ─────────────────── */}
      <section id="how-it-works" className="py-24">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Generate a test in <span className="gradient-text">3 simple steps</span>
            </h2>
            <p className="text-gray-500 dark:text-gray-400">No setup, no configuration — just enter topics and generate.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map(({ step, title, desc, icon: Icon }, i) => (
              <div key={step} className="relative text-center">
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-[calc(50%+2.5rem)] w-[calc(100%-5rem)] h-px bg-gradient-to-r from-gray-200 to-gray-200 dark:from-gray-700 dark:to-gray-700" />
                )}
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-600 to-purple-600 text-white shadow-lg shadow-brand-500/30 mb-4">
                  <Icon size={28} />
                </div>
                <div className="text-xs font-bold text-brand-500 mb-2 tracking-widest">STEP {step}</div>
                <h3 className="font-bold text-gray-900 dark:text-white mb-2">{title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 text-center">
            <Link to="/register" className="btn-primary text-base px-8 py-4 shadow-glow">
              Start Generating Tests <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ───────────────────────── */}
      <footer className="border-t border-gray-200 dark:border-gray-800 py-12 bg-white dark:bg-gray-900">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-600 to-purple-600 flex items-center justify-center">
                  <Brain size={18} className="text-white" />
                </div>
                <span className="font-bold text-lg text-gray-900 dark:text-white">Test<span className="gradient-text">AI</span></span>
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed max-w-xs">
                AI-powered MCQ test generator for educators, trainers, and institutions. Create perfect tests instantly.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm">Product</h4>
              <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
                <li><a href="#features" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">Features</a></li>
                <li><a href="#how-it-works" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">How it works</a></li>
                <li><Link to="/register" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">Get started</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm">Account</h4>
              <ul className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
                <li><Link to="/login" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">Log in</Link></li>
                <li><Link to="/register" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">Sign up</Link></li>
                <li><Link to="/dashboard" className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">Dashboard</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-200 dark:border-gray-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-gray-400 dark:text-gray-500">© 2026 TestAI. All rights reserved.</p>
            <p className="text-xs text-gray-400 dark:text-gray-500">Built with ❤️ using React + OpenRouter GPT-4o</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
