import { Bot, Send, ShieldAlert, Sparkles, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { guideApi } from '../api'
import { useAuth } from './AuthProvider'

export default function AIChatPanel({ anime, progress = 0, open, onClose, onRequireAuth }) {
  const { user } = useAuth()
  const [mode, setMode] = useState(progress > 0 ? 'progress' : 'none')
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [threadId, setThreadId] = useState(null)
  const [busy, setBusy] = useState(false)
  const endRef = useRef(null)

  if (!open) return null

  const send = async (e) => {
    e?.preventDefault()
    const question = input.trim()
    if (!question) return
    if (!user) { onRequireAuth?.(); return }
    setMessages(prev => [...prev, { role: 'user', content: question }])
    setInput(''); setBusy(true)
    try {
      const data = await guideApi.chat({
        thread_id: threadId,
        anime_id: String(anime.id),
        anime_title: anime.title,
        synopsis: anime.synopsis || '',
        spoiler_mode: mode,
        episode_limit: mode === 'progress' ? progress : null,
        question
      })
      setThreadId(data.thread_id)
      setMessages(prev => [...prev, { role: 'assistant', content: data.answer, provider: data.provider }])
      requestAnimationFrame(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }))
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: `I couldn't answer that: ${err.message}`, error: true }])
    } finally { setBusy(false) }
  }

  return (
    <div className="chat-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <aside className="chat-panel">
        <div className="chat-header">
          <div className="chat-title"><span className="ai-orb"><Sparkles size={18} /></span><div><strong>MIRUMI Guide</strong><span>{anime.title}</span></div></div>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>
        <div className="spoiler-bar">
          <ShieldAlert size={15} />
          <label>Spoilers</label>
          <select value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="none">None</option>
            <option value="progress">Up to episode {progress}</option>
            <option value="full">Full spoilers</option>
          </select>
        </div>
        <div className="chat-messages">
          {!messages.length && <div className="chat-empty"><Bot size={32} /><h3>Ask without leaving the story.</h3><p>Clarify a scene, theme, timeline, character motive or term. Your spoiler boundary is included in every AI request.</p><div className="prompt-chips"><button onClick={() => setInput('Explain the core premise without spoilers.')}>Explain the premise</button><button onClick={() => setInput('What themes should I pay attention to?')}>Themes to notice</button><button onClick={() => setInput('Help me understand the world-building so far.')}>World-building</button></div></div>}
          {messages.map((m, i) => <div key={i} className={`message ${m.role} ${m.error ? 'error' : ''}`}><div className="message-label">{m.role === 'assistant' ? 'MIRUMI' : 'YOU'}{m.provider === 'offline-demo' ? ' · demo' : ''}</div><p>{m.content}</p></div>)}
          {busy && <div className="message assistant typing"><span /><span /><span /></div>}
          <div ref={endRef} />
        </div>
        <form className="chat-composer" onSubmit={send}>
          <textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about this anime…" rows="2" onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send() } }} />
          <button className="send-btn" disabled={busy || !input.trim()}><Send size={18} /></button>
        </form>
      </aside>
    </div>
  )
}
