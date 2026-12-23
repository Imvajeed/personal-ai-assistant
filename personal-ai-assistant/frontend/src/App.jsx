import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  Bot,
  Check,
  Code2,
  Lightbulb,
  MessageCircle,
  Plus,
  Sparkles,
  UserRound,
} from "lucide-react";

import { sendChatMessage } from "./services/chatApi.js";

const suggestedPrompts = [
  {
    icon: Lightbulb,
    title: "Explain something simply",
    prompt: "Explain how the internet works in a simple way.",
  },
  {
    icon: Code2,
    title: "Help me with code",
    prompt: "What is a Python list? Show me a small example.",
  },
  {
    icon: MessageCircle,
    title: "Help me get started",
    prompt: "Give me three fun ideas for learning something new.",
  },
];

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const messageEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  async function handleSend(event) {
    event?.preventDefault();
    const text = input.trim();
    if (!text || isLoading) return;

    const nextMessages = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setInput("");
    setError("");
    setIsLoading(true);

    try {
      const { reply } = await sendChatMessage(nextMessages);
      setMessages([...nextMessages, { role: "assistant", content: reply }]);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  }

  function startNewChat() {
    if (isLoading) return;
    setMessages([]);
    setInput("");
    setError("");
    inputRef.current?.focus();
  }

  function usePrompt(prompt) {
    setInput(prompt);
    inputRef.current?.focus();
  }

  return (
    <div className="app-shell min-h-screen flex flex-col antialiased">
      <header className="topbar flex items-center justify-between">
        <a className="brand" href="/" aria-label="Personal AI Assistant home">
          <span className="brand-mark">
            <Sparkles size={19} strokeWidth={2.2} />
          </span>
          <span className="brand-name">little<span>mind</span></span>
        </a>
        <div className="header-right">
          <span className="status-pill"><span className="status-dot" /> Ready to help</span>
          <button
            className="new-chat-button"
            type="button"
            onClick={startNewChat}
            disabled={isLoading || messages.length === 0}
            title="Clear conversation"
          >
            <Plus size={16} />
            <span>New chat</span>
          </button>
        </div>
      </header>

      <main className="chat-layout">
        <section className="conversation" aria-label="Chat conversation">
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-icon"><Sparkles size={25} /></div>
              <p className="eyebrow">YOUR FRIENDLY AI COMPANION</p>
              <h1>A little help goes<br />a <span>long way.</span></h1>
              <p className="welcome-copy">
                Curious about something? Need a hand? Ask away — we can figure it out together.
              </p>
              <div className="suggestion-grid">
                {suggestedPrompts.map(({ icon: Icon, title, prompt }) => (
                  <button
                    className="suggestion-card"
                    key={title}
                    type="button"
                    onClick={() => usePrompt(prompt)}
                  >
                    <span className="suggestion-icon"><Icon size={17} /></span>
                    <span>{title}</span>
                    <span className="suggestion-arrow">↗</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="message-list">
              {messages.map((message, index) => (
                <article className={`message-row ${message.role}`} key={`${index}-${message.role}`}>
                  <div className={`avatar ${message.role}`}>
                    {message.role === "assistant" ? <Bot size={17} /> : <UserRound size={17} />}
                  </div>
                  <div className="message-content">
                    <p className="message-author">
                      {message.role === "assistant" ? "Little mind" : "You"}
                    </p>
                    <p className="message-text">{message.content}</p>
                  </div>
                </article>
              ))}
              {isLoading && (
                <article className="message-row assistant" aria-live="polite">
                  <div className="avatar assistant"><Bot size={17} /></div>
                  <div className="message-content">
                    <p className="message-author">Little mind</p>
                    <div className="typing-indicator" aria-label="Assistant is thinking">
                      <span /><span /><span />
                    </div>
                  </div>
                </article>
              )}
              <div ref={messageEndRef} />
            </div>
          )}

          {error && (
            <div className="error-banner" role="alert">
              <span>{error}</span>
              <button type="button" onClick={() => setError("")} aria-label="Dismiss error">×</button>
            </div>
          )}
        </section>

        <div className="composer-wrap">
          <form className="composer" onSubmit={handleSend}>
            <textarea
              ref={inputRef}
              aria-label="Message"
              placeholder="Ask me anything..."
              value={input}
              rows={1}
              maxLength={4000}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  handleSend(event);
                }
              }}
            />
            <button
              className="send-button"
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              title="Send message"
            >
              {isLoading ? <Check size={18} /> : <ArrowUp size={19} />}
            </button>
          </form>
          <p className="composer-hint">A curious mind is a powerful thing <span>✳</span> Press Enter to send</p>
        </div>
      </main>
      <footer className="footer">
        <span>Made for curious minds.</span>
        <span className="footer-separator">·</span>
        <span>AI can make mistakes — double-check important things.</span>
      </footer>
    </div>
  );
}

export default App;
