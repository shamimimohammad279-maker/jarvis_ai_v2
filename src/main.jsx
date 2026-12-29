import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity, AudioLines, Bell, Bot, Check, ChevronDown, Command, Cpu, Globe2,
  Headphones, Languages, Mic, MicOff, Plus, Radio, Send, Settings2, Shield,
  Sparkles, Terminal, Volume2, VolumeX, Zap, Clock3, Trash2, ExternalLink,
  Menu, X, MessageSquare, ListTodo, NotebookPen, Wifi, WifiOff
} from "lucide-react";
import "./style.css";

const copy = {
  fa: {
    subtitle:"سامانه هوشمند یکپارچه", online:"آنلاین و آماده", dashboard:"مرکز فرماندهی",
    overview:"نمای کلی", assistant:"دستیار هوشمند", tasks:"وظایف", notes:"یادداشت‌ها",
    settings:"تنظیمات", greeting:"درود. من جارویس هستم.", intro:"سامانه آماده دریافت فرمان است. چه کاری برایتان انجام دهم؟",
    placeholder:"فرمان خود را وارد کنید…", send:"ارسال", listening:"در حال شنیدن…",
    quick:"فرمان‌های سریع", time:"زمان محلی", status:"وضعیت سامانه", secure:"اتصال امن",
    active:"فعال", voice:"ورودی صوتی", speak:"پاسخ صوتی", clear:"گفت‌وگوی جدید",
    taskTitle:"فهرست مأموریت‌ها", addTask:"افزودن وظیفه", taskPlaceholder:"عنوان وظیفه…",
    noteTitle:"یادداشت‌های سریع", notePlaceholder:"یادداشت تازه بنویسید…", save:"ذخیره",
    emptyTasks:"هنوز وظیفه‌ای ثبت نشده است.", emptyNotes:"یادداشتی وجود ندارد.",
    apiReady:"هوش مصنوعی متصل", apiMissing:"نیازمند تنظیم کلید API", connection:"اتصال",
    welcome:"خوش آمدید", commandTime:"ساعت چنده؟", commandWeb:"جست‌وجوی وب",
    commandTask:"افزودن وظیفه", commandNote:"یادداشت جدید", language:"زبان",
    help:"می‌توانم در گفتگو، مدیریت وظایف و یادداشت‌ها و اجرای فرمان‌های مرورگر کمک کنم.",
    taskAdded:"وظیفه ثبت شد.", noteAdded:"یادداشت ذخیره شد.", removed:"حذف شد.",
    noSpeech:"مرورگر شما از تشخیص گفتار پشتیبانی نمی‌کند.", micDenied:"دسترسی میکروفون ممکن نیست.",
    aiUnavailable:"سرویس هوش مصنوعی در دسترس نیست.", timer:"تایمر ۵ دقیقه‌ای شروع شد.",
    searchPrompt:"عبارت جست‌وجو را بنویسید تا در وب باز کنم.", confirmClear:"گفت‌وگو پاک شود؟",
    newSession:"جلسه تازه", ready:"آماده", local:"محلی", commandCenter:"JARVIS / رابط هوشمند"
  },
  en: {
    subtitle:"Integrated Intelligence System", online:"ONLINE & READY", dashboard:"COMMAND CENTER",
    overview:"Overview", assistant:"AI Assistant", tasks:"Tasks", notes:"Notes",
    settings:"Settings", greeting:"Good evening. I'm JARVIS.", intro:"All systems are ready. How may I assist you?",
    placeholder:"Enter a command…", send:"Send", listening:"Listening…",
    quick:"Quick actions", time:"Local time", status:"System status", secure:"Secure connection",
    active:"Active", voice:"Voice input", speak:"Voice response", clear:"New conversation",
    taskTitle:"Mission queue", addTask:"Add task", taskPlaceholder:"Task title…",
    noteTitle:"Quick notes", notePlaceholder:"Write a note…", save:"Save",
    emptyTasks:"No tasks yet.", emptyNotes:"No notes yet.",
    apiReady:"AI connected", apiMissing:"API key required", connection:"Connection",
    welcome:"Welcome", commandTime:"What time is it?", commandWeb:"Search the web",
    commandTask:"Add a task", commandNote:"New note", language:"Language",
    help:"I can help with conversation, tasks, notes and browser actions.",
    taskAdded:"Task added.", noteAdded:"Note saved.", removed:"Removed.",
    noSpeech:"Speech recognition is not supported in this browser.", micDenied:"Microphone access unavailable.",
    aiUnavailable:"AI service is unavailable.", timer:"5-minute timer started.",
    searchPrompt:"Enter a search phrase and I'll open it on the web.", confirmClear:"Clear conversation?",
    newSession:"New session", ready:"READY", local:"LOCAL", commandCenter:"JARVIS / INTELLIGENCE INTERFACE"
  }
};
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));

function App() {
  const [lang, setLang] = useState(read("jarvis-lang", "fa"));
  const t = copy[lang], rtl = lang === "fa";
  const [section, setSection] = useState("assistant");
  const [messages, setMessages] = useState([{ role:"assistant", content:copy[lang].intro, time:new Date().toLocaleTimeString() }]);
  const [input, setInput] = useState("");
  const [tasks, setTasks] = useState(read("jarvis-tasks", []));
  const [notes, setNotes] = useState(read("jarvis-notes", []));
  const [taskDraft, setTaskDraft] = useState("");
  const [noteDraft, setNoteDraft] = useState("");
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(read("jarvis-speak", false));
  const [api, setApi] = useState({ ok:false, aiConfigured:false });
  const [busy, setBusy] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [toast, setToast] = useState("");
  const [now, setNow] = useState(new Date());
  const chatEnd = useRef(null);
  const recognition = useRef(null);
  const [searchMode, setSearchMode] = useState(false);

  useEffect(() => { save("jarvis-lang", lang); document.documentElement.lang = lang; document.documentElement.dir = rtl ? "rtl" : "ltr"; }, [lang, rtl]);
  useEffect(() => { save("jarvis-tasks", tasks); }, [tasks]);
  useEffect(() => { save("jarvis-notes", notes); }, [notes]);
  useEffect(() => { save("jarvis-speak", speaking); }, [speaking]);
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(id); }, []);
  useEffect(() => { chatEnd.current?.scrollIntoView({ behavior:"smooth" }); }, [messages, busy]);
  useEffect(() => { fetch("/api/health").then(r => r.json()).then(setApi).catch(() => setApi({ok:false,aiConfigured:false})); }, []);

  const time = useMemo(() => now.toLocaleTimeString(lang === "fa" ? "fa-IR" : "en-GB", {hour:"2-digit",minute:"2-digit",second:"2-digit"}), [now,lang]);
  const date = useMemo(() => now.toLocaleDateString(lang === "fa" ? "fa-IR" : "en-GB", {weekday:"long",day:"numeric",month:"long"}), [now,lang]);

  function notify(message) { setToast(message); setTimeout(() => setToast(""), 2600); }
  function speak(text) {
    if (!speaking || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === "fa" ? "fa-IR" : "en-US"; u.rate = .96; window.speechSynthesis.speak(u);
  }
  function addTask(value) {
    const title = value.trim(); if (!title) return;
    setTasks(prev => [{ id:crypto.randomUUID(), title, done:false, created:Date.now() }, ...prev]);
    setTaskDraft(""); notify(t.taskAdded);
  }
  function addNote(value) {
    const body = value.trim(); if (!body) return;
    setNotes(prev => [{id:crypto.randomUUID(), body, created:Date.now()}, ...prev]);
    setNoteDraft(""); notify(t.noteAdded);
  }
  function runLocalCommand(text) {
    const q = text.toLowerCase();
    if (/(ساعت|time|clock)/i.test(q)) return lang === "fa" ? `ساعت محلی ${time} است.` : `The local time is ${time}.`;
    if (/(تایمر|timer)/i.test(q)) { setTimeout(() => notify(lang === "fa" ? "زمان تایمر به پایان رسید." : "Timer finished."), 300000); return t.timer; }
    if (/(وظیفه|task|یادم بنداز|remind)/i.test(q)) { const title = text.replace(/(یک )?(وظیفه|task|یادم بنداز|remind me to)/ig,"").trim(); if (title) { addTask(title); return t.taskAdded; } }
    if (/(جستجو|search|گوگل)/i.test(q)) { const query = text.replace(/(جستجو کن|جست‌وجو کن|search (for)?|گوگل)/ig,"").trim(); if(query) window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, "_blank", "noopener,noreferrer"); return query ? (lang==="fa"?"جست‌وجو در برگه جدید باز شد.":"Search opened in a new tab.") : t.searchPrompt; }
    if (/(یادداشت|note)/i.test(q)) { setSection("notes"); return lang==="fa"?"بخش یادداشت‌ها باز شد؛ متن را آنجا ثبت کنید.":"Notes is open. Add your text there."; }
    if (/(راهنما|help|چه کار)/i.test(q)) return t.help;
    return null;
  }
  async function send(text = input) {
    const content = text.trim(); if (!content || busy) return;
    setInput(""); setSearchMode(false);
    const userMsg = { role:"user", content, time:new Date().toLocaleTimeString() };
    const next = [...messages, userMsg]; setMessages(next);
    const local = runLocalCommand(content);
    if (local) { const m={role:"assistant",content:local,time:new Date().toLocaleTimeString()}; setMessages(v=>[...v,m]); speak(local); return; }
    setBusy(true);
    try {
      const r = await fetch("/api/chat", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({messages:next.map(({role,content})=>({role,content})),language:lang}) });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || t.aiUnavailable);
      const m={role:"assistant",content:data.reply,time:new Date().toLocaleTimeString()};
      setMessages(v=>[...v,m]); speak(data.reply);
    } catch (e) {
      const msg = e.message || t.aiUnavailable;
      setMessages(v=>[...v,{role:"assistant",content:msg,time:new Date().toLocaleTimeString(),error:true}]);
    } finally { setBusy(false); }
  }
  function startVoice() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { notify(t.noSpeech); return; }
    if (listening) { recognition.current?.stop(); setListening(false); return; }
    const rec = new SR(); recognition.current = rec; rec.lang = lang==="fa"?"fa-IR":"en-US"; rec.interimResults = true; rec.continuous = false;
    rec.onresult = e => { const transcript = Array.from(e.results).map(x=>x[0].transcript).join(""); setInput(transcript); if(e.results[e.results.length-1].isFinal) { setListening(false); send(transcript); } };
    rec.onerror = () => { setListening(false); notify(t.micDenied); }; rec.onend = () => setListening(false);
    try { rec.start(); setListening(true); } catch { notify(t.micDenied); }
  }
  const nav = [{id:"assistant",icon:Bot,label:t.assistant},{id:"tasks",icon:ListTodo,label:t.tasks},{id:"notes",icon:NotebookPen,label:t.notes}];

  return <div className={`app ${rtl?"rtl":"ltr"}`}>
    <div className="ambient ambient-a"/><div className="ambient ambient-b"/>
    <aside className={`sidebar ${mobileNav?"open":""}`}>
      <div className="brand"><div className="brand-mark"><span>J</span><i/></div><div><b>J.A.R.V.I.S.</b><small>{t.subtitle}</small></div><button className="icon-btn mobile-close" onClick={()=>setMobileNav(false)}><X size={18}/></button></div>
      <div className="side-label">{t.dashboard}</div>
      <nav>{nav.map(item=><button key={item.id} className={`nav-item ${section===item.id?"selected":""}`} onClick={()=>{setSection(item.id);setMobileNav(false)}}><item.icon size={18}/><span>{item.label}</span>{section===item.id&&<i/>}</button>)}</nav>
      <div className="side-divider"/>
      <div className="side-label">{t.status}</div>
      <div className="system-card"><div className="sys-top"><span className="pulse-dot"/><b>{t.online}</b></div><div className="sys-metric"><span>CORE LOAD</span><b>12.8%</b></div><div className="meter"><i style={{width:"12.8%"}}/></div><div className="sys-metric"><span>NEURAL LINK</span><b>{api.aiConfigured?"CONNECTED":"STANDBY"}</b></div><div className="meter"><i style={{width:api.aiConfigured?"92%":"28%"}}/></div></div>
      <div className="sidebar-bottom"><div className="profile"><div className="avatar">J</div><div><b>JARVIS CORE</b><small>PERSONAL INSTANCE</small></div><span className="tiny-live"/></div><div className="side-foot"><Shield size={13}/> {t.secure}</div></div>
    </aside>
    {mobileNav&&<div className="scrim" onClick={()=>setMobileNav(false)}/>}
    <main className="main">
      <header className="topbar"><div className="top-left"><button className="icon-btn menu-btn" onClick={()=>setMobileNav(true)}><Menu size={19}/></button><div className="breadcrumb"><span>JARVIS</span><b>/</b>{section==="assistant"?t.assistant:section==="tasks"?t.tasks:t.notes}</div></div><div className="top-actions"><div className="connection"><span className={`status-led ${api.aiConfigured?"green":""}`}/><span>{api.aiConfigured?t.apiReady:t.apiMissing}</span></div><button className="language" onClick={()=>setLang(lang==="fa"?"en":"fa")}><Languages size={16}/>{lang==="fa"?"EN":"فا"}</button><button className="icon-btn" title={t.speak} onClick={()=>setSpeaking(!speaking)}>{speaking?<Volume2 size={18}/>:<VolumeX size={18}/>}</button><button className="icon-btn"><Bell size={18}/><i className="notification"/></button></div></header>
      <div className="content">
        {section==="assistant"&&<>
          <section className="hero-row"><div><div className="eyebrow"><span className="eyebrow-line"/> {t.commandCenter}</div><h1>{t.welcome}<em>.</em></h1><p>{date} <span className="muted-sep">/</span> {t.online}</p></div><div className="clock-block"><div className="clock">{time}</div><div className="clock-caption"><Clock3 size={13}/>{t.time}</div></div></section>
          <section className="dashboard-grid">
            <div className="chat-panel panel">
              <div className="panel-head"><div className="panel-title"><span className="head-icon"><AudioLines size={17}/></span><div><b>{t.assistant}</b><small>NEURAL CONVERSATION CHANNEL</small></div></div><div className="panel-head-actions"><span className="live-pill"><i/> LIVE</span><button className="text-action" onClick={()=>{if(confirm(t.confirmClear))setMessages([{role:"assistant",content:t.intro,time:new Date().toLocaleTimeString()}])}}><Plus size={14}/>{t.newSession}</button></div></div>
              <div className="chat-body">
                <div className="ai-intro"><div className="mini-orb"><div className="orb-core"/><div className="orb-ring r1"/><div className="orb-ring r2"/></div><div><b>{t.greeting}</b><p>{t.intro}</p></div></div>
                {messages.slice(1).map((m,i)=><div key={i} className={`message ${m.role==="user"?"user-message":"assistant-message"}`}><div className="message-avatar">{m.role==="user"?"U":"J"}</div><div className="message-content"><div>{m.content}</div><small>{m.time}</small></div></div>)}
                {busy&&<div className="typing"><span/><span/><span/> JARVIS IS THINKING</div>}<div ref={chatEnd}/>
              </div>
              <div className={`composer ${listening?"listening":""}`}><button className={`mic-btn ${listening?"recording":""}`} onClick={startVoice}>{listening?<MicOff size={19}/>:<Mic size={19}/>}</button><input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&!e.shiftKey&&(e.preventDefault(),send())} placeholder={listening?t.listening:t.placeholder}/><button className="send-btn" onClick={()=>send()} disabled={!input.trim()||busy}><Send size={17}/></button></div>
              <div className="composer-foot"><span><span className="keycap">↵</span> {lang==="fa"?"برای ارسال":"to send"}</span><span><Radio size={12}/> {t.voice}</span></div>
            </div>
            <div className="right-rail">
              <div className="orb-panel panel"><div className="panel-head"><div className="panel-title"><span className="head-icon"><Cpu size={16}/></span><div><b>CORE SYSTEM</b><small>HOLOGRAPHIC INTERFACE</small></div></div><span className="status-led green"/></div><div className="reactor"><div className="reactor-grid"/><div className="reactor-ring rr1"/><div className="reactor-ring rr2"/><div className="reactor-ring rr3"/><div className="reactor-center"><span>J</span><small>AI</small></div><div className="reactor-label top">NEURAL CORE</div><div className="reactor-label bottom">SYSTEM NOMINAL</div></div><div className="core-stats"><div><span>UPTIME</span><b>99.98%</b></div><div><span>LATENCY</span><b>24<span>ms</span></b></div><div><span>MODE</span><b>ACTIVE</b></div></div></div>
              <div className="quick-panel panel"><div className="panel-head"><div className="panel-title"><span className="head-icon"><Zap size={16}/></span><div><b>{t.quick}</b><small>SHORTCUT PROTOCOLS</small></div></div></div><div className="quick-actions"><button onClick={()=>send(t.commandTime)}><Clock3 size={17}/><span>{t.commandTime}</span><ExternalLink size={13}/></button><button onClick={()=>{setSection("tasks");setTaskDraft("")}}><ListTodo size={17}/><span>{t.commandTask}</span><ExternalLink size={13}/></button><button onClick={()=>setSection("notes")}><NotebookPen size={17}/><span>{t.commandNote}</span><ExternalLink size={13}/></button><button onClick={()=>setSearchMode(true)}><Globe2 size={17}/><span>{t.commandWeb}</span><ExternalLink size={13}/></button></div></div>
              <div className="status-strip"><div className="status-icon"><Activity size={17}/></div><div><b>{t.connection}</b><small>{api.aiConfigured?t.apiReady:t.apiMissing}</small></div><span className={`status-led ${api.aiConfigured?"green":""}`}/></div>
            </div>
          </section>
          {searchMode&&<div className="search-overlay"><form onSubmit={e=>{e.preventDefault();const q=e.currentTarget.elements.query.value;if(q)window.open("https://www.google.com/search?q="+encodeURIComponent(q),"_blank","noopener,noreferrer");setSearchMode(false)}}><input name="query" autoFocus placeholder={t.commandWeb}/><button className="send-btn"><Send size={16}/></button><button type="button" className="icon-btn" onClick={()=>setSearchMode(false)}><X size={17}/></button></form></div>}
        </>}
        {section==="tasks"&&<section className="workspace"><div className="workspace-title"><div className="eyebrow"><span className="eyebrow-line"/> MISSION CONTROL</div><h1>{t.taskTitle}<em>.</em></h1><p>{lang==="fa"?"برنامه‌ریزی و پیگیری مأموریت‌های شما":"Organize and track your missions"}</p></div><div className="panel workspace-panel"><form className="add-row" onSubmit={e=>{e.preventDefault();addTask(taskDraft)}}><input value={taskDraft} onChange={e=>setTaskDraft(e.target.value)} placeholder={t.taskPlaceholder}/><button className="primary-btn"><Plus size={16}/>{t.addTask}</button></form><div className="task-list">{tasks.length===0?<div className="empty"><ListTodo size={30}/><span>{t.emptyTasks}</span></div>:tasks.map(task=><div className={`task-row ${task.done?"done":""}`} key={task.id}><button className="check-btn" onClick={()=>setTasks(v=>v.map(x=>x.id===task.id?{...x,done:!x.done}:x))}>{task.done&&<Check size={14}/>}</button><span>{task.title}</span><button className="delete-btn" onClick={()=>setTasks(v=>v.filter(x=>x.id!==task.id))}><Trash2 size={15}/></button></div>)}</div></div></section>}
        {section==="notes"&&<section className="workspace"><div className="workspace-title"><div className="eyebrow"><span className="eyebrow-line"/> KNOWLEDGE ARCHIVE</div><h1>{t.noteTitle}<em>.</em></h1><p>{lang==="fa"?"ایده‌ها و اطلاعات مهم را ذخیره کنید":"Capture ideas and important information"}</p></div><div className="panel workspace-panel"><form className="note-form" onSubmit={e=>{e.preventDefault();addNote(noteDraft)}}><textarea value={noteDraft} onChange={e=>setNoteDraft(e.target.value)} placeholder={t.notePlaceholder}/><div className="note-form-foot"><span>{lang==="fa"?"ذخیره‌سازی محلی روی دستگاه":"Stored locally on this device"}</span><button className="primary-btn"><Plus size={16}/>{t.save}</button></div></form><div className="notes-grid">{notes.length===0?<div className="empty"><NotebookPen size={30}/><span>{t.emptyNotes}</span></div>:notes.map(n=><article className="note-card" key={n.id}><div className="note-card-top"><span><NotebookPen size={14}/> NOTE / {new Date(n.created).toLocaleDateString()}</span><button className="delete-btn" onClick={()=>setNotes(v=>v.filter(x=>x.id!==n.id))}><Trash2 size={14}/></button></div><p>{n.body}</p></article>)}</div></div></section>}
      </div>
      <footer className="footer"><span>J.A.R.V.I.S. <i>•</i> PERSONAL INTELLIGENCE SYSTEM</span><span><span className="status-led green"/> {t.ready} <i>·</i> v1.0.0</span></footer>
    </main>
    {toast&&<div className="toast"><Check size={16}/>{toast}</div>}
  </div>;
}
createRoot(document.getElementById("root")).render(<App/>);