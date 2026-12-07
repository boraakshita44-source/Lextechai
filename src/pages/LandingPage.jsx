import React, { Suspense, lazy, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Scale,
  ArrowRight,
  Cpu,
  Globe,
  BookOpen,
  Lock,
  ShieldCheck,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { HeroSceneFallback } from '../components/HeroSceneFallback.jsx';

const HeroScene3D = lazy(() => import('../components/HeroScene3D.jsx'));

const FEATURES = [
  {
    icon: ShieldCheck,
    title: 'IP guidance',
    desc: 'Patents, trademarks, copyrights, and trade secrets across US, EU, India, and global frameworks.',
  },
  {
    icon: Cpu,
    title: 'Software & tech guidance',
    desc: 'Software patentability, AGPLv3/OSS compliance, AI-generated code authorship, and SaaS contracts.',
  },
  {
    icon: Globe,
    title: 'Multilingual support',
    desc: 'Ask in your own language with cross-lingual concept matching across 8+ scripts and tongues.',
  },
  {
    icon: BookOpen,
    title: 'RAG with source citations',
    desc: 'Every response links directly to ranked knowledge chunks with transparent relevance scores.',
  },
  {
    icon: Lock,
    title: 'Private workspace',
    desc: 'Index internal policies and save sessions inside an isolated workspace built for your team.',
  },
];

const STEPS = [
  {
    num: '01',
    title: 'Ask',
    desc: 'Pose any software IP, licensing, or patent question in English, Hindi, Japanese, Spanish, and more.',
  },
  {
    num: '02',
    title: 'Retrieve',
    desc: 'Hybrid BM25 and cross-lingual semantic expansion surface the exact legal-technical clauses.',
  },
  {
    num: '03',
    title: 'Cited answer',
    desc: 'Receive a structured response with inline [n] citations and an engineering action checklist.',
  },
];

const LANGUAGES = [
  { name: 'English', code: 'EN' },
  { name: 'हिन्दी', code: 'HI' },
  { name: 'Español', code: 'ES' },
  { name: 'Français', code: 'FR' },
  { name: 'Deutsch', code: 'DE' },
  { name: '日本語', code: 'JA' },
  { name: '中文', code: 'ZH' },
  { name: 'Português', code: 'PT' },
];

export default function LandingPage() {
  const { user } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="pub-shell">
      {/* Sticky Navbar */}
      <header className="pub-nav">
        <div className="pub-nav-inner">
          <Link to="/" className="pub-brand">
            <span className="pub-brand-mark">
              <Scale size={16} strokeWidth={2.2} />
            </span>
            <span className="pub-brand-name">LexTech AI</span>
          </Link>

          <nav className="pub-nav-links" aria-label="Primary">
            <a href="#features">Features</a>
            <a href="#how-it-works">How it works</a>
            <a href="#languages">Languages</a>
          </nav>

          <div className="pub-nav-actions">
            {user ? (
              <Link to="/app" className="pub-btn-lime">
                <span>Open Workspace</span>
                <ArrowRight size={15} strokeWidth={2} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="pub-btn-ghost">
                  Log in
                </Link>
                <Link to="/signup" className="pub-btn-lime">
                  <span>Get Started</span>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="pub-mobile-toggle"
            onClick={() => setMobileNavOpen((v) => !v)}
            aria-label="Toggle navigation"
          >
            {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {mobileNavOpen && (
          <div className="pub-mobile-menu">
            <a href="#features" onClick={() => setMobileNavOpen(false)}>Features</a>
            <a href="#how-it-works" onClick={() => setMobileNavOpen(false)}>How it works</a>
            <a href="#languages" onClick={() => setMobileNavOpen(false)}>Languages</a>
            <div className="pub-mobile-cta-row">
              {user ? (
                <Link to="/app" className="pub-btn-lime" onClick={() => setMobileNavOpen(false)}>
                  Open Workspace
                </Link>
              ) : (
                <>
                  <Link to="/login" className="pub-btn-outline" onClick={() => setMobileNavOpen(false)}>
                    Log in
                  </Link>
                  <Link to="/signup" className="pub-btn-lime" onClick={() => setMobileNavOpen(false)}>
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Hero Section with 3D Scene */}
      <section className="pub-hero">
        <div className="pub-hero-aura" aria-hidden="true" />
        <div className="pub-hero-grid">
          <motion.div
            className="pub-hero-copy"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="pub-eyebrow">
              <span className="pub-dot" />
              <span>MULTILINGUAL IP &amp; SOFTWARE RAG</span>
            </div>

            <h1 className="pub-hero-title">
              LexTech AI — <em>clarity</em> for IP &amp; software law.
            </h1>

            <p className="pub-hero-sub">
              LexTech AI — Your multilingual assistant for IP &amp; tech law. Ask about patents, trademarks, copyrights and software licensing in your own language and get answers grounded in real sources.
            </p>

            <div className="pub-hero-ctas">
              {user ? (
                <Link to="/app" className="pub-btn-lime pub-btn-lg">
                  <span>Open Workspace</span>
                  <ArrowRight size={16} strokeWidth={2.2} />
                </Link>
              ) : (
                <>
                  <Link to="/signup" className="pub-btn-lime pub-btn-lg">
                    <span>Get Started</span>
                    <ArrowRight size={16} strokeWidth={2.2} />
                  </Link>
                  <Link to="/login" className="pub-btn-outline pub-btn-lg">
                    <span>Log in</span>
                  </Link>
                </>
              )}
            </div>

            <div className="pub-hero-metrics">
              <div>
                <strong>8+</strong>
                <span>Languages</span>
              </div>
              <div>
                <strong>100%</strong>
                <span>Source-cited</span>
              </div>
              <div>
                <strong>4</strong>
                <span>Major jurisdictions</span>
              </div>
            </div>
          </motion.div>

          <div className="pub-hero-stage">
            <Suspense fallback={<HeroSceneFallback />}>
              <HeroScene3D />
            </Suspense>
          </div>
        </div>
      </section>

      {/* What is LexTech AI */}
      <section className="pub-section">
        <motion.div
          className="pub-container pub-intro-box"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.35 }}
        >
          <span className="pub-section-tag">WHAT IS LEXTECH AI</span>
          <h2>Built for engineers, founders, and IP teams shipping globally.</h2>
          <p>
            Instead of generic chatbot guesses, LexTech AI retrieves directly from curated patent, open-source, copyright, and trade-secret references—returning cited guidance in your language.
          </p>
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="pub-section">
        <div className="pub-container">
          <div className="pub-section-head">
            <span className="pub-section-tag">FEATURES</span>
            <h2>Everything required to reason about software IP.</h2>
          </div>

          <div className="pub-features-grid">
            {FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.title}
                  className="pub-feature-card"
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                >
                  <div className="pub-feature-icon">
                    <Icon size={18} strokeWidth={1.8} />
                  </div>
                  <h3>{feat.title}</h3>
                  <p>{feat.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="pub-section">
        <div className="pub-container">
          <div className="pub-section-head">
            <span className="pub-section-tag">HOW IT WORKS</span>
            <h2>From question to verified citation in three steps.</h2>
          </div>

          <div className="pub-steps-grid">
            {STEPS.map((step, idx) => (
              <motion.div
                key={step.num}
                className="pub-step-card"
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.3, delay: idx * 0.07 }}
              >
                <span className="pub-step-num">{step.num}</span>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Supported Languages */}
      <section id="languages" className="pub-section">
        <div className="pub-container pub-lang-panel">
          <div>
            <span className="pub-section-tag">SUPPORTED LANGUAGES</span>
            <h2>Ask naturally across scripts and jurisdictions.</h2>
          </div>
          <div className="pub-lang-strip">
            {LANGUAGES.map((lang) => (
              <span key={lang.code} className="pub-lang-pill">
                <span className="pub-lang-code">{lang.code}</span>
                <span>{lang.name}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="pub-section">
        <motion.div
          className="pub-container pub-final-cta"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.35 }}
        >
          <h2>Start querying software &amp; IP guidance with real sources.</h2>
          <div className="pub-hero-ctas" style={{ justifyContent: 'center' }}>
            {user ? (
              <Link to="/app" className="pub-btn-lime pub-btn-lg">
                <span>Open Workspace</span>
                <ArrowRight size={16} strokeWidth={2.2} />
              </Link>
            ) : (
              <>
                <Link to="/signup" className="pub-btn-lime pub-btn-lg">
                  <span>Get Started</span>
                  <ArrowRight size={16} strokeWidth={2.2} />
                </Link>
                <Link to="/login" className="pub-btn-outline pub-btn-lg">
                  <span>Log in</span>
                </Link>
              </>
            )}
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="pub-footer">
        <div className="pub-container pub-footer-inner">
          <div className="pub-brand">
            <span className="pub-brand-mark">
              <Scale size={14} strokeWidth={2.2} />
            </span>
            <span className="pub-brand-name">LexTech AI</span>
          </div>
          <p>LexTech AI provides general information, not legal advice.</p>
        </div>
      </footer>
    </div>
  );
}
