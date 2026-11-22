import React, { useEffect, useRef, useState } from 'react';
import { Bot, Send } from 'lucide-react';
import { askAiAgent, localAgentReply, AGENT_SUGGESTIONS } from '../lib/aiAgent';

/* ============================================================
   AGENTCHAT — interface de discussion réutilisable
   Utilisée par Chester (widget flottant) et par « Visite Guidée ».
   ============================================================ */
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export default function AgentChat({
  dark = false,
  compact = false,
  context = {},
  greeting = 'Bonjour ! Je suis Chester, votre assistant EduLink Pro. Posez-moi une question sur une rubrique, une saisie ou un tutoriel.',
  suggestions = AGENT_SUGGESTIONS,
  className = '',
}) {
  const [messages, setMessages] = useState([{ id: 'welcome', role: 'assistant', content: greeting }]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState('ia');
  const listRef = useRef(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, busy]);

  const p = dark
    ? {
        panel: '#16233d', soft: '#0f172a', line: '#334155', text: '#e2e8f0',
        muted: '#94a3b8', gold: '#ffd100', user: '#1b2a4a', userText: '#ffffff',
      }
    : {
        panel: '#ffffff', soft: '#f8fafc', line: '#e6e8f0', text: '#16233d',
        muted: '#8a92a8', gold: '#c89b3c', user: '#1b2a4a', userText: '#ffffff',
      };

  async function send(question) {
    const text = String(question || '').trim();
    if (!text || busy) return;
    const userMsg = { id: uid(), role: 'user', content: text };
    const history = [...messages, userMsg];
    setMessages(history);
    setInput('');
    setBusy(true);
    try {
      let reply;
      let nextMode = 'ia';
      try {
        reply = await askAiAgent(history, context);
      } catch (_) {
        reply = localAgentReply(text, context);
        nextMode = 'local';
      }
      setMode(nextMode);
      setMessages((prev) => [...prev, { id: uid(), role: 'assistant', content: reply }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={className} style={{ fontFamily: "'IBM Plex Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" }}>
      <div className="flex items-center justify-between gap-2 pb-2 mb-2" style={{ borderBottom: `1px solid ${p.line}` }}>
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: p.gold, color: '#0a1e3d' }}>
            <Bot size={compact ? 15 : 17} />
          </span>
          <div className="min-w-0">
            <div className="font-bold text-xs truncate" style={{ color: p.text }}>Chester — Assistant IA</div>
            <div className="text-[10px]" style={{ color: p.muted }}>Tutoriels & réponses contextuelles</div>
          </div>
        </div>
        <a
          href="https://wa.me/221774170128"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[10px] font-bold whitespace-nowrap"
          style={{ color: p.gold, textDecoration: 'none' }}
          title="Assistance humaine InTechSoft"
        >
          +221 77 417 01 28
        </a>
      </div>

      <div
        ref={listRef}
        aria-live="polite"
        className="overflow-y-auto pr-1 space-y-2"
        style={{ maxHeight: compact ? 220 : 330, minHeight: compact ? 130 : 260, background: p.soft, borderRadius: 10, padding: 10 }}
      >
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className="text-[12px] leading-relaxed rounded-xl px-3 py-2"
              style={{
                maxWidth: '88%',
                background: m.role === 'user' ? p.user : p.panel,
                color: m.role === 'user' ? p.userText : p.text,
                border: m.role === 'user' ? 'none' : `1px solid ${p.line}`,
              }}
            >
              {m.content}
            </div>
          </div>
        ))}
        {busy && (
          <div className="flex justify-start">
            <div className="text-[12px] rounded-xl px-3 py-2" style={{ background: p.panel, border: `1px solid ${p.line}`, color: p.muted }}>
              Chester réfléchit…
            </div>
          </div>
        )}
      </div>

      {suggestions?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {suggestions.slice(0, compact ? 3 : 5).map((s) => (
            <button
              key={s}
              type="button"
              disabled={busy}
              onClick={() => send(s)}
              className="text-[10px] font-semibold px-2 py-1 rounded-full transition-opacity hover:opacity-80 disabled:opacity-40"
              style={{ background: p.soft, color: p.text, border: `1px solid ${p.line}` }}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <form
        className="flex items-center gap-2 mt-2"
        onSubmit={(e) => { e.preventDefault(); send(input); }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Posez votre question…"
          aria-label="Question pour Chester"
          className="flex-1 min-w-0 px-3 py-2 rounded-lg text-xs outline-none"
          style={{ background: p.panel, color: p.text, border: `1px solid ${p.line}` }}
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          title="Envoyer"
          className="w-9 h-9 rounded-lg flex items-center justify-center text-white flex-shrink-0 disabled:opacity-40"
          style={{ background: 'linear-gradient(135deg,#ffd100,#0a1e3d)' }}
        >
          <Send size={15} />
        </button>
      </form>

      {mode === 'local' && (
        <div className="text-[9.5px] mt-1.5" style={{ color: p.muted }}>
          Mode local actif — déployez la fonction <b>ai-agent</b> pour des réponses enrichies.
        </div>
      )}
    </div>
  );
}
