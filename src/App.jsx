import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import {
  Scale,
  MessageSquare,
  Database,
  Wrench,
  Settings,
  RotateCcw,
  Sun,
  Moon,
  Globe,
  Menu,
  X,
  Layers,
  LogOut,
  Pencil,
  Trash2,
  Check,
} from 'lucide-react';
import { ChatWorkspace } from './components/ChatWorkspace.jsx';
import { RetrievalInspector } from './components/RetrievalInspector.jsx';
import { KnowledgeBaseView } from './components/KnowledgeBaseView.jsx';
import { IpToolsView } from './components/IpToolsView.jsx';
import { SettingsModal } from './components/SettingsModal.jsx';
import { Select } from './components/ui/Select.jsx';
import { Button } from './components/ui/Button.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { getUiText } from './i18n/uiTranslations.js';

const JURISDICTIONS = ['All', 'US', 'EU', 'India', 'Global'];
const TOPICS = [
  'All',
  'Patents',
  'Open Source',
  'Copyright & AI',
  'Trade Secrets',
  'Trademarks',
  'Tech Contracts',
  'Data & AI Governance',
  'Custom Policy',
];

const DEFAULT_LANGUAGES = [
  { code: 'auto', name: 'Auto-Detect', nativeName: 'Auto-Detect' },
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
  { code: 'zh', name: 'Chinese', nativeName: '中文' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português' },
];

function getInitials(name) {
  if (!name) return 'LT';
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('') || 'LT'
  );
}

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const activeTab = location.pathname.startsWith('/app/knowledge-base')
    ? 'knowledge'
    : location.pathname.startsWith('/app/tools')
    ? 'tools'
    : 'assistant';

  const [theme, setTheme] = useState(() => localStorage.getItem('lextech_theme') || 'light');
  const [languages, setLanguages] = useState(DEFAULT_LANGUAGES);

  const [language, setLanguage] = useState('auto');
  const [jurisdiction, setJurisdiction] = useState('All');
  const [category, setCategory] = useState('All');
  const prefsHydratedRef = useRef(false);

  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [renamingSessionId, setRenamingSessionId] = useState(null);
  const [renameDraft, setRenameDraft] = useState('');

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const [latestCitations, setLatestCitations] = useState([]);
  const [latestConcepts, setLatestConcepts] = useState([]);
  const [highlightedCitation, setHighlightedCitation] = useState(null);

  const [documents, setDocuments] = useState([]);
  const [totalChunks, setTotalChunks] = useState(0);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [mobileEvidenceOpen, setMobileEvidenceOpen] = useState(false);

  const [answerProvider, setAnswerProvider] = useState(
    () => localStorage.getItem('lextech_answer_provider') || 'local'
  );
  // Which AI providers have a key on the server; the browser never handles keys.
  const [providers, setProviders] = useState({ local: true });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('lextech_theme', theme);
  }, [theme]);

  const refreshKnowledgeBase = useCallback(async () => {
    try {
      const resp = await fetch('/api/kb', { credentials: 'include' });
      if (!resp.ok) return;
      const data = await resp.json();
      setDocuments(data.documents || []);
      setTotalChunks(data.totalChunks || 0);
    } catch {
      // ignore offline error
    }
  }, []);

  const refreshSessions = useCallback(async () => {
    try {
      const resp = await fetch('/api/sessions', { credentials: 'include' });
      if (!resp.ok) return;
      const data = await resp.json();
      setSessions(data.sessions || []);
    } catch {
      // ignore offline error
    }
  }, []);

  useEffect(() => {
    // Earlier versions kept an API key in the browser. It is no longer used, so it is removed.
    localStorage.removeItem('lextech_llm_config');

    fetch('/api/llm/providers', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.providers) setProviders(d.providers);
      })
      .catch(() => {
        // The default list is kept when the server cannot be reached.
      });

    fetch('/api/languages')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.languages)) setLanguages(d.languages);
      })
      .catch(() => {});

    fetch('/api/preferences', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.preferences) {
          if (d.preferences.language) setLanguage(d.preferences.language);
          if (d.preferences.jurisdiction) setJurisdiction(d.preferences.jurisdiction);
          if (d.preferences.topic) setCategory(d.preferences.topic);
          if (d.preferences.theme) setTheme(d.preferences.theme);
        }
      })
      .catch(() => {})
      .finally(() => {
        prefsHydratedRef.current = true;
      });

    refreshKnowledgeBase();
    refreshSessions();
  }, [refreshKnowledgeBase, refreshSessions]);

  const savePreferences = useCallback((patch) => {
    if (!prefsHydratedRef.current) return;
    fetch('/api/preferences', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(patch),
    }).catch(() => {});
  }, []);

  const handleLanguageChange = (val) => {
    setLanguage(val);
    savePreferences({ language: val });
  };

  const handleJurisdictionChange = (val) => {
    setJurisdiction(val);
    savePreferences({ jurisdiction: val });
  };

  const handleTopicChange = (val) => {
    setCategory(val);
    savePreferences({ topic: val });
  };

  const handleThemeToggle = () => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      savePreferences({ theme: next });
      return next;
    });
  };

  const handleSaveAnswerProvider = (provider) => {
    setAnswerProvider(provider);
    localStorage.setItem('lextech_answer_provider', provider);
  };

  const handleOpenSession = async (sessionId) => {
    try {
      const resp = await fetch(`/api/sessions/${encodeURIComponent(sessionId)}`, {
        credentials: 'include',
      });
      if (!resp.ok) return;
      const data = await resp.json();
      setActiveSessionId(sessionId);
      const loadedMessages = data.messages || [];
      setMessages(loadedMessages);

      const lastAssistant = [...loadedMessages].reverse().find((m) => m.role === 'assistant');
      setLatestCitations(lastAssistant?.citations || []);
      setLatestConcepts(lastAssistant?.matchedConcepts || []);
      setHighlightedCitation(null);
      navigate('/app');
      setMobileSidebarOpen(false);
    } catch {
      // ignore
    }
  };

  const handleStartRename = (ses) => {
    setRenamingSessionId(ses.id);
    setRenameDraft(ses.title);
  };

  const handleCommitRename = async (sessionId) => {
    const clean = renameDraft.trim();
    setRenamingSessionId(null);
    if (!clean) return;
    try {
      const resp = await fetch(`/api/sessions/${encodeURIComponent(sessionId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ title: clean }),
      });
      if (resp.ok) {
        refreshSessions();
      }
    } catch {
      // ignore
    }
  };

  const handleDeleteSession = async (sessionId) => {
    try {
      const resp = await fetch(`/api/sessions/${encodeURIComponent(sessionId)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (resp.ok) {
        if (activeSessionId === sessionId) {
          setActiveSessionId(null);
          setMessages([]);
          setLatestCitations([]);
          setLatestConcepts([]);
        }
        refreshSessions();
      }
    } catch {
      // ignore
    }
  };

  const handleSend = async (promptText) => {
    const query = (promptText || '').trim();
    if (!query || loading) return;

    navigate('/app');
    setMobileSidebarOpen(false);
    setInput('');
    setHighlightedCitation(null);

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: query,
    };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          query,
          language,
          jurisdiction,
          category,
          sessionId: activeSessionId,
          provider: answerProvider,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Request failed');

      if (data.session?.id) {
        setActiveSessionId(data.session.id);
        refreshSessions();
      }

      const assistantMsg = {
        // The server's id is needed to rate the answer later.
        id: data.assistantMessageId || `a-${Date.now()}`,
        role: 'assistant',
        content: data.answer,
        checklist: data.checklist || [],
        citations: data.citations || [],
        feedbackRating: null,
        detectedLanguage: data.detectedLanguage,
        targetLanguage: data.targetLanguage,
        languageName: data.languageName,
        mode: data.mode,
        disclaimer: data.disclaimer,
      };

      setMessages((prev) => [...prev, assistantMsg]);
      setLatestCitations(data.citations || []);
      setLatestConcepts(data.matchedConcepts || []);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: `Error retrieving RAG guidance: ${err.message}`,
          citations: [],
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleFeedback = async (messageId, rating) => {
    try {
      const resp = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ messageId, rating }),
      });
      if (!resp.ok) return;
      setMessages((prev) => prev.map((m) => (m.id === messageId ? { ...m, feedbackRating: rating } : m)));
    } catch {
      // The rating is not shown as sent, so the user can simply try again.
    }
  };

  const handleIngest = async (payload) => {
    const resp = await fetch('/api/kb/ingest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(payload),
    });
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.error || 'Failed to ingest');
    await refreshKnowledgeBase();
  };

  const handleDeleteDoc = async (docId) => {
    const resp = await fetch(`/api/kb/${encodeURIComponent(docId)}`, {
      method: 'DELETE',
      credentials: 'include',
    });
    if (resp.ok) {
      await refreshKnowledgeBase();
    }
  };

  const handleAskAboutDoc = (doc) => {
    handleSend(`Summarize key software IP guidance and action items from "${doc.title}".`);
  };

  // A conversation is saved on the server only once it has a question, so nothing is created here.
  const handleNewChat = () => {
    setMessages([]);
    setLatestCitations([]);
    setLatestConcepts([]);
    setHighlightedCitation(null);
    setActiveSessionId(null);
    setMobileSidebarOpen(false);
    navigate('/app');
  };

  const handleSelectNav = (tab) => {
    if (tab === 'knowledge') navigate('/app/knowledge-base');
    else if (tab === 'tools') navigate('/app/tools');
    else navigate('/app');
    setMobileSidebarOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  const handleSelectCitation = (num) => {
    setHighlightedCitation(num);
    if (window.innerWidth <= 1120) {
      setMobileEvidenceOpen(true);
    }
  };

  const ui = getUiText(language);
  const currentLangObj = languages.find((l) => l.code === language) || languages[0];
  const languageOptions = languages.map((lang) => ({
    value: lang.code,
    label: lang.nativeName,
    tag: lang.code.toUpperCase(),
  }));

  const anyDrawerOpen = mobileSidebarOpen || mobileEvidenceOpen;

  return (
    <div className="app-shell">
      <div
        className={`drawer-backdrop ${anyDrawerOpen ? 'open' : ''}`}
        onClick={() => {
          setMobileSidebarOpen(false);
          setMobileEvidenceOpen(false);
        }}
      />

      <aside className={`sidebar ${mobileSidebarOpen ? 'mobile-open' : ''}`} aria-label="Workspace navigation">
        <div className="brand">
          <Link to="/" className="brand-left" style={{ textDecoration: 'none' }}>
            <div className="brand-mark">
              <Scale size={18} strokeWidth={2} />
            </div>
            <div>
              <h1>LexTech AI</h1>
              <p>{ui.brandSubtitle}</p>
            </div>
          </Link>
          <button
            type="button"
            className="sidebar-mobile-close"
            onClick={() => setMobileSidebarOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={16} strokeWidth={1.8} />
          </button>
        </div>

        <nav className="nav-group">
          <button
            type="button"
            className={`nav-btn ${activeTab === 'assistant' ? 'active' : ''}`}
            onClick={() => handleSelectNav('assistant')}
          >
            <MessageSquare size={16} strokeWidth={1.8} />
            <span>{ui.navAssistant}</span>
          </button>
          <button
            type="button"
            className={`nav-btn ${activeTab === 'knowledge' ? 'active' : ''}`}
            onClick={() => handleSelectNav('knowledge')}
          >
            <Database size={16} strokeWidth={1.8} />
            <span>{ui.navKnowledge}</span>
          </button>
          <button
            type="button"
            className={`nav-btn ${activeTab === 'tools' ? 'active' : ''}`}
            onClick={() => handleSelectNav('tools')}
          >
            <Wrench size={16} strokeWidth={1.8} />
            <span>{ui.navTools}</span>
          </button>
        </nav>

        {sessions.length > 0 && (
          <div className="sidebar-sessions" aria-label="Recent sessions">
            <div className="sidebar-section-label">Recent sessions</div>
            {sessions.map((ses) => {
              const isActive = ses.id === activeSessionId;
              const isRenaming = ses.id === renamingSessionId;
              return (
                <div key={ses.id} className={`session-item ${isActive ? 'active' : ''}`}>
                  {isRenaming ? (
                    <>
                      <input
                        className="session-rename-input"
                        value={renameDraft}
                        onChange={(e) => setRenameDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleCommitRename(ses.id);
                          if (e.key === 'Escape') setRenamingSessionId(null);
                        }}
                        autoFocus
                      />
                      <button
                        type="button"
                        className="session-icon-btn"
                        onClick={() => handleCommitRename(ses.id)}
                        aria-label="Save session title"
                      >
                        <Check size={13} />
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="session-open-btn"
                        onClick={() => handleOpenSession(ses.id)}
                        title={ses.title}
                      >
                        {ses.title}
                      </button>
                      <div className="session-actions">
                        <button
                          type="button"
                          className="session-icon-btn"
                          onClick={() => handleStartRename(ses)}
                          aria-label={`Rename ${ses.title}`}
                        >
                          <Pencil size={12} />
                        </button>
                        <button
                          type="button"
                          className="session-icon-btn"
                          onClick={() => handleDeleteSession(ses.id)}
                          aria-label={`Delete ${ses.title}`}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="sidebar-controls">
          <div className="control-block">
            <label htmlFor="sb-language">{ui.languageLabel}</label>
            <Select
              id="sb-language"
              variant="sidebar"
              value={language}
              onValueChange={handleLanguageChange}
              options={languageOptions}
              ariaLabel={ui.languageLabel}
            />
          </div>

          <div className="control-block">
            <label htmlFor="sb-jurisdiction">{ui.jurisdictionLabel}</label>
            <Select
              id="sb-jurisdiction"
              variant="sidebar"
              value={jurisdiction}
              onValueChange={handleJurisdictionChange}
              options={JURISDICTIONS}
              ariaLabel={ui.jurisdictionLabel}
            />
          </div>

          <div className="control-block">
            <label htmlFor="sb-topic">{ui.topicLabel}</label>
            <Select
              id="sb-topic"
              variant="sidebar"
              value={category}
              onValueChange={handleTopicChange}
              options={TOPICS}
              ariaLabel={ui.topicLabel}
            />
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="kb-stats-pill">
            <span>RAG Corpus</span>
            <strong>
              {documents.length} docs · {totalChunks} chunks
            </strong>
          </div>
          <div className="sidebar-footer-row">
            <button type="button" className="sidebar-action-btn" onClick={handleNewChat}>
              <RotateCcw size={13} strokeWidth={1.8} />
              <span>{ui.newChat}</span>
            </button>
            <button
              type="button"
              className="sidebar-action-btn"
              onClick={handleThemeToggle}
              title="Toggle Dark/Light Theme"
            >
              {theme === 'light' ? <Moon size={13} strokeWidth={1.8} /> : <Sun size={13} strokeWidth={1.8} />}
              <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
            </button>
          </div>
          <button
            type="button"
            className="sidebar-action-btn"
            onClick={() => setSettingsOpen(true)}
          >
            <Settings size={13} strokeWidth={1.8} />
            <span>
              {ui.settings}: {answerProvider === 'local' ? 'Built-in' : answerProvider.toUpperCase()}
            </span>
          </button>

          {user && (
            <div className="sidebar-user-card">
              <div className="sidebar-user-info">
                <div className="sidebar-avatar" aria-hidden="true">
                  {getInitials(user.fullName)}
                </div>
                <div className="sidebar-user-name" title={user.email}>
                  {user.fullName}
                </div>
              </div>
              <button
                type="button"
                className="sidebar-logout-btn"
                onClick={handleLogout}
                aria-label="Log out"
              >
                <LogOut size={12} strokeWidth={1.8} />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <Button
              variant="secondary"
              size="sm"
              className="mobile-menu-btn"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={16} strokeWidth={1.8} />
            </Button>

            <div className="topbar-meta">
              <span className="badge accent">
                <Globe size={12} strokeWidth={1.8} /> {currentLangObj.nativeName}
              </span>
              <span className="badge mono">Jurisdiction: {jurisdiction}</span>
              <span className="badge mono">Topic: {category}</span>
            </div>
          </div>

          <div className="topbar-actions">
            {activeTab === 'assistant' && (
              <Button
                variant="secondary"
                size="sm"
                className="mobile-evidence-btn"
                onClick={() => setMobileEvidenceOpen(true)}
              >
                <Layers size={14} strokeWidth={1.8} />
                <span className="mono">{latestCitations.length}</span>
              </Button>
            )}

            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate(activeTab === 'assistant' ? '/app/knowledge-base' : '/app')}
            >
              {activeTab === 'assistant' ? ui.navKnowledge : ui.navAssistant}
            </Button>
          </div>
        </header>

        {activeTab === 'assistant' && (
          <div className="workspace-split">
            <ChatWorkspace
              messages={messages}
              input={input}
              setInput={setInput}
              loading={loading}
              language={language}
              jurisdiction={jurisdiction}
              category={category}
              onSend={handleSend}
              onSelectCitation={handleSelectCitation}
              onFeedback={handleFeedback}
            />
            <RetrievalInspector
              citations={latestCitations}
              highlightedCitation={highlightedCitation}
              matchedConcepts={latestConcepts}
              language={language}
              mobileOpen={mobileEvidenceOpen}
              onCloseMobile={() => setMobileEvidenceOpen(false)}
            />
          </div>
        )}

        {activeTab === 'knowledge' && (
          <KnowledgeBaseView
            documents={documents}
            totalChunks={totalChunks}
            language={language}
            onIngest={handleIngest}
            onDelete={handleDeleteDoc}
            onAskAboutDoc={handleAskAboutDoc}
          />
        )}

        {activeTab === 'tools' && <IpToolsView language={language} onSendToChat={handleSend} />}
      </main>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        provider={answerProvider}
        providers={providers}
        onSave={handleSaveAnswerProvider}
      />
    </div>
  );
}
