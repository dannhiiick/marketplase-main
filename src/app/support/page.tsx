"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Send, X, MessageSquare, Clock, CheckCircle2 } from "lucide-react";
import { NexusLogo } from "@/components/NexusLogo";

export default function SupportPage() {
  const [userId, setUserId] = useState("");
  const [userName, setUserName] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [tickets, setTickets] = useState<any[]>([]);
  const [activeTicket, setActiveTicket] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [showNewTicket, setShowNewTicket] = useState(false);
  const [newSubject, setNewSubject] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchTickets = async () => {
    if (!userId) return;
    const res = await fetch(`/api/support?userId=${userId}`);
    if (res.ok) setTickets(await res.json());
  };

  const fetchMessages = async (ticketId: string) => {
    const res = await fetch(`/api/support/${ticketId}`);
    if (res.ok) {
      const ticket = await res.json();
      setMessages(ticket.messages || []);
      setActiveTicket(ticketId);
    }
  };

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);
  useEffect(() => { if (userId) fetchTickets(); }, [userId]);
  useEffect(() => {
    if (!activeTicket) return;
    const interval = setInterval(() => fetchMessages(activeTicket), 5000);
    return () => clearInterval(interval);
  }, [activeTicket]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError("");
    try {
      const body: any = { email: authEmail, password: authPassword };
      if (isRegister) { body.name = authName; body.action = "register"; }
      const res = await fetch("/api/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      if (isRegister) { setIsRegister(false); setAuthLoading(false); return; }
      setUserId(data.id);
      setUserName(data.name);
      setIsLoggedIn(true);
    } catch (err: any) { setAuthError(err.message); }
    setAuthLoading(false);
  };

  const handleSendMessage = async () => {
    if (!input.trim() || !activeTicket) return;
    setSending(true);
    await fetch(`/api/support/${activeTicket}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, senderName: userName, text: input, isSupport: false }),
    });
    setInput("");
    setSending(false);
    fetchMessages(activeTicket);
  };

  const handleNewTicket = async () => {
    if (!newMessage.trim()) return;
    setLoading(true);
    const res = await fetch("/api/support", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, userName, subject: newSubject || "Support Request", message: newMessage }),
    });
    if (res.ok) {
      const ticket = await res.json();
      setShowNewTicket(false);
      setNewSubject("");
      setNewMessage("");
      setActiveTicket(ticket.id);
      fetchTickets();
    }
    setLoading(false);
  };

  const handleCloseTicket = async (ticketId: string) => {
    await fetch(`/api/support/${ticketId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "closed" }) });
    fetchTickets();
    if (activeTicket === ticketId) setActiveTicket(null);
  };

  // Auth screen
  if (!isLoggedIn) {
    return (
      <main className="min-h-screen bg-black text-white flex items-center justify-center p-4">
        <div className="w-full max-w-md p-8 rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl">
          <div className="mb-8 text-center">
            <div className="flex items-center justify-center gap-3 mb-3">
              <NexusLogo size={44} />
              <span className="text-3xl font-black tracking-[-0.04em]">Play<span className="text-[#FF1493]">Toys</span></span>
            </div>
            <p className="text-white/40">Support Center</p>
          </div>
          {authError && <div className="mb-4 p-3 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 text-sm">{authError}</div>}
          <form onSubmit={handleAuth} className="flex flex-col gap-4">
            {isRegister && (
              <input type="text" placeholder="Имя" value={authName} onChange={e => setAuthName(e.target.value)} required
                className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 focus:border-[#FF1493] focus:outline-none transition-colors" />
            )}
            <input type="email" placeholder="Email" value={authEmail} onChange={e => setAuthEmail(e.target.value)} required
              className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 focus:border-[#FF1493] focus:outline-none transition-colors" />
            <input type="password" placeholder="Пароль" value={authPassword} onChange={e => setAuthPassword(e.target.value)} required
              className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 focus:border-[#FF1493] focus:outline-none transition-colors" />
            <button type="submit" disabled={authLoading}
              className="w-full py-3 rounded-xl bg-[#FF1493] text-black font-bold hover:bg-[#ff3373] transition-colors disabled:opacity-50">
              {authLoading ? (isRegister ? "Регистрация..." : "Вход...") : (isRegister ? "Зарегистрироваться" : "Войти")}
            </button>
          </form>
          <div className="mt-4 text-center">
            <button onClick={() => { setIsRegister(!isRegister); setAuthError(""); }} className="text-sm text-white/40 hover:text-[#FF1493] transition-colors">
              {isRegister ? "Уже есть аккаунт? Войти" : "Нет аккаунта? Зарегистрироваться"}
            </button>
          </div>
          <div className="mt-6 pt-6 border-t border-white/10 text-center">
            <Link href="/" className="text-white/40 hover:text-white text-sm font-medium flex items-center justify-center gap-2">
              <ArrowLeft className="w-4 h-4" /> На главную
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const activeTicketData = tickets.find((t: any) => t.id === activeTicket);

  return (
    <main className="min-h-screen bg-black text-white">
      <nav className="h-16 border-b border-white/10 flex items-center justify-between px-4 sm:px-6 md:px-12 bg-black/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm font-semibold">
            <ArrowLeft className="w-4 h-4" /> Назад
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FF1493]/10 border border-[#FF1493]/20">
            <MessageSquare className="w-3.5 h-3.5 text-[#FF1493]" />
            <span className="text-xs font-bold text-[#FF1493]">Поддержка</span>
          </div>
          <span className="text-sm text-white/50">{userName}</span>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto p-4 sm:p-6 h-[calc(100vh-64px)] flex flex-col">
        <div className="flex flex-1 gap-4 overflow-hidden mt-4">
          {/* Ticket list - desktop */}
          <div className="hidden md:flex w-80 shrink-0 flex-col border border-white/[0.06] rounded-2xl bg-white/[0.02] overflow-hidden">
            <div className="p-4 border-b border-white/[0.06] flex items-center justify-between">
              <h3 className="text-sm font-bold">Обращения</h3>
              <button onClick={() => { setActiveTicket(null); setShowNewTicket(!showNewTicket); }}
                className="p-2 rounded-lg bg-[#FF1493] text-black hover:bg-[#ff3373] transition-colors">
                <Send className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {tickets.length === 0 && !showNewTicket && (
                <div className="flex flex-col items-center justify-center h-full text-center p-4">
                  <MessageSquare className="w-10 h-10 text-white/10 mb-3" />
                  <p className="text-white/30 text-sm">Нет обращений</p>
                </div>
              )}
              {showNewTicket && (
                <div className="p-4 border-b border-white/[0.06] space-y-3">
                  <input type="text" placeholder="Тема обращения" value={newSubject} onChange={e => setNewSubject(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg bg-white/[0.04] border border-white/10 text-sm focus:outline-none focus:border-[#FF1493] transition-colors" />
                  <textarea placeholder="Опишите вашу проблему..." value={newMessage} onChange={e => setNewMessage(e.target.value)} rows={4}
                    className="w-full px-3 py-2.5 rounded-lg bg-white/[0.04] border border-white/10 text-sm focus:outline-none focus:border-[#FF1493] transition-colors resize-none" />
                  <div className="flex gap-2">
                    <button onClick={() => setShowNewTicket(false)} className="flex-1 py-2 rounded-lg border border-white/10 text-sm font-semibold hover:bg-white/5 transition-colors">Отмена</button>
                    <button onClick={handleNewTicket} disabled={loading} className="flex-1 py-2 rounded-lg bg-[#FF1493] text-black text-sm font-bold hover:bg-[#ff3373] transition-colors disabled:opacity-50">{loading ? "..." : "Отправить"}</button>
                  </div>
                </div>
              )}
              {tickets.map((ticket: any) => (
                <button key={ticket.id}
                  onClick={() => { setActiveTicket(ticket.id); fetchMessages(ticket.id); setShowNewTicket(false); }}
                  className={`w-full text-left p-3 border-b border-white/[0.04] hover:bg-white/[0.03] transition-colors ${activeTicket === ticket.id ? "bg-[#FF1493]/10 border-l-2 border-l-[#FF1493]" : ""}`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold truncate flex-1">{ticket.subject}</span>
                    {ticket.status === "open" ? (
                      <span className="flex items-center gap-1 text-[10px] text-[#FF1493]"><Clock className="w-3 h-3" /> Открыт</span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] text-green-400"><CheckCircle2 className="w-3 h-3" /> Решён</span>
                    )}
                  </div>
                  <p className="text-[11px] text-white/25">{ticket.userName} · {ticket.messages?.length || 0} сообщ.</p>
                </button>
              ))}
            </div>
          </div>

          {/* Chat area */}
          <div className="flex-1 flex flex-col border border-white/[0.06] rounded-2xl bg-white/[0.02] overflow-hidden">
            {!activeTicket ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                <MessageSquare className="w-16 h-16 text-white/10 mb-4" />
                <h3 className="text-lg font-bold mb-2 text-white/60">Центр поддержки</h3>
                <p className="text-sm text-white/30 max-w-sm">Выберите обращение из списка слева или создайте новое.</p>
              </div>
            ) : (
              <>
                <div className="p-4 border-b border-white/[0.06] flex items-center justify-between shrink-0">
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold truncate">{activeTicketData?.subject}</h4>
                    <p className="text-[11px] text-white/30">{activeTicketData?.userName} · #{activeTicket?.slice(-6)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {activeTicketData?.status === "open" && (
                      <button onClick={() => handleCloseTicket(activeTicket)}
                        className="text-[10px] text-white/30 hover:text-green-400 transition-colors px-2 py-1 rounded border border-white/10 hover:border-green-400/30">Закрыть</button>
                    )}
                    <button onClick={() => setActiveTicket(null)} className="p-1.5 rounded-lg hover:bg-white/5 text-white/40"><X className="w-4 h-4" /></button>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {messages.map((msg: any) => (
                    <div key={msg.id} className={`max-w-[80%] p-3 rounded-2xl text-sm ${msg.isSupport ? "bg-[#FF1493]/15 text-white self-start rounded-tl-none border border-[#FF1493]/20" : "bg-white/[0.05] text-white/90 self-end rounded-br-none"}`}>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[11px] font-bold">{msg.senderName}</span>
                        <span className="text-[9px] text-white/20">{msg.isSupport ? "Поддержка" : "Вы"} · {new Date(msg.createdAt).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}</span>
                      </div>
                      <p className="text-white/70 text-xs leading-relaxed">{msg.text}</p>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
                <div className="p-3 border-t border-white/[0.06] flex items-center gap-2 shrink-0">
                  <input value={input} onChange={e => setInput(e.target.value)} placeholder="Введите сообщение..."
                    onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSendMessage()}
                    className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#FF1493] transition-colors" />
                  <button onClick={handleSendMessage} disabled={sending || !input.trim()}
                    className="p-2.5 bg-[#FF1493] text-black rounded-xl hover:bg-[#ff3373] transition-colors disabled:opacity-50">
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Mobile */}
        <div className="md:hidden mt-4">
          {!activeTicket ? (
            <div className="border border-white/[0.06] rounded-2xl bg-white/[0.02] overflow-hidden">
              <div className="p-4 border-b border-white/[0.06] flex items-center justify-between">
                <h3 className="text-sm font-bold">Обращения</h3>
                <button onClick={() => setShowNewTicket(!showNewTicket)} className="p-2 rounded-lg bg-[#FF1493] text-black hover:bg-[#ff3373] transition-colors"><Send className="w-4 h-4" /></button>
              </div>
              {showNewTicket && (
                <div className="p-4 border-b border-white/[0.06] space-y-3">
                  <input type="text" placeholder="Тема" value={newSubject} onChange={e => setNewSubject(e.target.value)} className="w-full px-3 py-2.5 rounded-lg bg-white/[0.04] border border-white/10 text-sm" />
                  <textarea placeholder="Опишите проблему..." value={newMessage} onChange={e => setNewMessage(e.target.value)} rows={3} className="w-full px-3 py-2.5 rounded-lg bg-white/[0.04] border border-white/10 text-sm resize-none" />
                  <div className="flex gap-2">
                    <button onClick={() => setShowNewTicket(false)} className="flex-1 py-2.5 rounded-lg border border-white/10 text-sm font-semibold">Отмена</button>
                    <button onClick={handleNewTicket} disabled={loading} className="flex-1 py-2.5 rounded-lg bg-[#FF1493] text-black text-sm font-bold disabled:opacity-50">{loading ? "..." : "Отправить"}</button>
                  </div>
                </div>
              )}
              <div className="max-h-48 overflow-y-auto">
                {tickets.length === 0 && !showNewTicket && <div className="flex items-center justify-center h-24 text-white/30 text-sm p-4">Нет обращений</div>}
                {tickets.map((ticket: any) => (
                  <button key={ticket.id}
                    onClick={() => { setActiveTicket(ticket.id); fetchMessages(ticket.id); setShowNewTicket(false); }}
                    className={`w-full text-left p-3 border-b border-white/[0.04] hover:bg-white/[0.03] transition-colors ${activeTicket === ticket.id ? "bg-[#FF1493]/10" : ""}`}>
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-xs font-bold truncate flex-1">{ticket.subject}</span>
                      {ticket.status === "open" ? <span className="text-[10px] text-[#FF1493]"><Clock className="w-3 h-3 inline" /> Открыт</span> : <span className="text-[10px] text-green-400"><CheckCircle2 className="w-3 h-3 inline" /> Решён</span>}
                    </div>
                    <p className="text-[10px] text-white/20">{ticket.userName} · {ticket.messages?.length || 0} сообщ.</p>
                  </button>
                ))}
              </div>
            </div>
          ) : null}
          {activeTicket && (
            <div className="md:hidden flex flex-col border border-white/[0.06] rounded-2xl bg-white/[0.02] overflow-hidden" style={{ height: "calc(100vh - 160px)" }}>
              <div className="p-3 border-b border-white/[0.06] flex items-center justify-between shrink-0">
                <button onClick={() => setActiveTicket(null)} className="p-1.5 rounded-lg hover:bg-white/5 text-white/40 mr-2"><ArrowLeft className="w-4 h-4" /></button>
                <span className="text-xs font-bold truncate flex-1">{activeTicketData?.subject}</span>
                {activeTicketData?.status === "open" && (
                  <button onClick={() => handleCloseTicket(activeTicket)} className="text-[10px] text-white/30 hover:text-green-400 transition-colors px-2 py-1 rounded border border-white/10 hover:border-green-400/30 ml-2">Закрыть</button>
                )}
              </div>
              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {messages.map((msg: any) => (
                  <div key={msg.id} className={`max-w-[85%] p-3 rounded-2xl text-xs ${msg.isSupport ? "bg-[#FF1493]/15 self-start rounded-tl-none border border-[#FF1493]/20" : "bg-white/5 self-end rounded-br-none"}`}>
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="text-[10px] font-bold">{msg.senderName}</span>
                      <span className="text-[9px] text-white/20">{msg.isSupport ? "Поддержка" : "Вы"} · {new Date(msg.createdAt).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" })}</span>
                    </div>
                    <p className="text-white/70 leading-relaxed">{msg.text}</p>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
              <div className="p-3 border-t border-white/[0.06] flex items-center gap-2 shrink-0">
                <input value={input} onChange={e => setInput(e.target.value)} placeholder="Введите сообщение..."
                  onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSendMessage()}
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#FF1493] transition-colors" />
                <button onClick={handleSendMessage} disabled={sending || !input.trim()} className="p-3 bg-[#FF1493] text-black rounded-xl hover:bg-[#ff3373] transition-colors disabled:opacity-50"><Send className="w-4 h-4" /></button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
