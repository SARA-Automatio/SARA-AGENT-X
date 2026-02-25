import { useState, useRef, useEffect, useCallback } from "react";

/* ─── Shared constants ───────────────────────────────────────────────────────── */
const NO_SCROLLBAR = { scrollbarWidth: "none", msOverflowStyle: "none" };
const GLASS = "liquid-glass rounded-3xl";

const API = import.meta.env.VITE_API_URL || "http://localhost:3005";

const AGENTS = [
    { key: 1, label: "Idea Analysis", emoji: "🔍" },
    { key: 2, label: "Execution Plan", emoji: "📋" },
    { key: 3, label: "Architecture", emoji: "🏗️" },
    { key: 4, label: "Task Generation", emoji: "⚙️" },
    { key: 5, label: "Asset Generation", emoji: "📄" },
];

/* ─── Typewriter hook ────────────────────────────────────────────────────────── */
function useTypewriter(fullText, speedMs = 5) {
    const [displayed, setDisplayed] = useState("");
    const [isDone, setIsDone] = useState(false);
    const ref = useRef(0);
    useEffect(() => {
        if (!fullText) { setDisplayed(""); setIsDone(true); return; }
        setDisplayed(""); setIsDone(false); ref.current = 0;
        const charsPerTick = fullText.length > 500 ? 5 : (fullText.length > 150 ? 2 : 1);
        const iv = setInterval(() => {
            ref.current += charsPerTick;
            setDisplayed(fullText.slice(0, ref.current));
            if (ref.current >= fullText.length) { clearInterval(iv); setIsDone(true); }
        }, speedMs);
        return () => clearInterval(iv);
    }, [fullText, speedMs]);
    return { displayedText: displayed, isDone };
}

/* ─── Typewriter body ────────────────────────────────────────────────────────── */
function TypewriterBody({ fullText, onDone, disableScroll = false }) {
    const { displayedText, isDone } = useTypewriter(fullText, 5);
    const bottomRef = useRef(null);
    useEffect(() => {
        if (!disableScroll && !isDone && bottomRef.current) bottomRef.current.scrollIntoView({ behavior: "auto", block: "end" });
    }, [displayedText, isDone, disableScroll]);
    useEffect(() => {
        if (isDone && onDone) onDone();
    }, [isDone, onDone]);
    return (
        <div className="rounded-2xl bg-white/50 border border-white/70 p-4">
            <pre className="font-mono text-[11.5px] leading-relaxed text-slate-700 whitespace-pre-wrap break-words">
                {displayedText}
                {!isDone && (
                    <span className="inline-block ml-0.5 align-middle animate-pulse"
                        style={{
                            width: "2px", height: "14px", borderRadius: "1px",
                            background: "linear-gradient(180deg,#6366f1,#818cf8)",
                            boxShadow: "0 0 6px rgba(99,102,241,0.85),0 0 14px rgba(99,102,241,0.4)"
                        }} />
                )}
            </pre>
            {!disableScroll && <span ref={bottomRef} aria-hidden="true" />}
        </div>
    );
}

/* ─── Pipeline Progress Bar ──────────────────────────────────────────────────── */
function PipelineBar({ activeAgent, completedAgents }) {
    return (
        <div className="flex items-center justify-center gap-1 py-3 px-4 flex-wrap">
            {AGENTS.map((ag, i) => {
                const done = completedAgents.includes(ag.key);
                const active = ag.key === activeAgent;
                return (
                    <div key={ag.key} className="flex items-center gap-1">
                        <div className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide transition-all duration-500
                            ${active ? "bg-primary/15 text-primary border border-primary/40 shadow-lg shadow-primary/15" :
                                done ? "bg-emerald-500/15 text-emerald-700 border border-emerald-300/50" :
                                    "bg-white/30 text-slate-400 border border-white/40"}`}>
                            <span>{done ? "✓" : ag.emoji}</span>
                            <span className="hidden sm:inline">{ag.label}</span>
                        </div>
                        {i < AGENTS.length - 1 && (
                            <span className={`text-[10px] mx-0.5 ${done ? "text-emerald-400" : "text-slate-300"}`}>→</span>
                        )}
                    </div>
                );
            })}
        </div>
    );
}

/* ─── Custom Visualizers ─────────────────────────────────────────────────────── */
function ArchitectureVisualizer({ data, onReady }) {
    useEffect(() => {
        if (onReady) setTimeout(onReady, 600);
    }, [onReady]);

    let parsed = data;
    if (typeof data === "string") {
        try { parsed = JSON.parse(data); } catch (e) { parsed = data; }
    }

    if (!parsed || typeof parsed !== 'object') {
        return <TypewriterBody fullText={String(parsed)} disableScroll={true} onDone={onReady} />; // Let it type out
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2 mb-2">
            <style>{`
                @keyframes visualizerFadeInUp {
                    from { opacity: 0; transform: translateY(15px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
            {Object.entries(parsed).map(([key, val], idx) => {
                const title = key.replace(/([A-Z])/g, ' $1').trim().toUpperCase();
                let items = [];
                if (Array.isArray(val)) items = val;
                else if (typeof val === 'object' && val !== null) Object.entries(val).forEach(([k, v]) => items.push(`${k}: ${v}`));
                else items = [String(val)];

                return (
                    <div key={key} className="bg-white/40 border border-white/60 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all hover:bg-white/60 opacity-0"
                        style={{ animation: `visualizerFadeInUp 0.5s ease-out ${idx * 0.15}s forwards` }}>
                        <div className="flex items-center gap-2 mb-3">
                            <span className="text-primary text-xl drop-shadow-sm">
                                {/frontend/i.test(key) ? "🎨" : /backend/i.test(key) ? "⚙️" : /data/i.test(key) ? "🗄️" : /infra|deploy/i.test(key) ? "☁️" : "🧩"}
                            </span>
                            <h4 className="font-bold text-[13px] text-slate-800 tracking-wide">{title}</h4>
                        </div>
                        <ul className="space-y-2">
                            {items.map((item, i) => {
                                let label = typeof item === 'object' ? JSON.stringify(item) : item;
                                return (
                                    <li key={i} className="text-[12px] text-slate-700 bg-white/60 px-3 py-2 rounded-xl border border-white/40 shadow-sm flex items-start gap-2">
                                        <span className="text-primary/60 mt-0.5">•</span>
                                        <span className="leading-relaxed">{label}</span>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                );
            })}
        </div>
    );
}

function TasksVisualizer({ data, onReady }) {
    useEffect(() => {
        if (onReady) setTimeout(onReady, 800);
    }, [onReady]);

    let parsed = data;
    if (typeof data === "string") {
        try { parsed = JSON.parse(data); } catch (e) { parsed = data; }
    }

    if (!parsed || typeof parsed !== 'object') {
        return <TypewriterBody fullText={String(parsed)} disableScroll={true} onDone={onReady} />; // Let it type out
    }

    let tasks = [];
    if (Array.isArray(parsed)) tasks = parsed;
    else if (parsed.generated_tasks && Array.isArray(parsed.generated_tasks)) tasks = parsed.generated_tasks;
    else if (parsed.tasks && Array.isArray(parsed.tasks)) tasks = parsed.tasks;
    else {
        Object.entries(parsed).forEach(([k, v]) => {
            if (Array.isArray(v)) tasks.push(...v.map(t => ({ ...t, group: k })));
        });
    }

    if (!tasks.length) {
        return <TypewriterBody fullText={JSON.stringify(parsed, null, 2)} disableScroll={true} onDone={onReady} />;
    }

    return (
        <div className="space-y-4 mt-2 relative before:absolute before:inset-0 before:left-5 before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-primary/20 before:to-transparent">
            <style>{`
                @keyframes visualizerFadeInRight {
                    from { opacity: 0; transform: translateX(15px); }
                    to { opacity: 1; transform: translateX(0); }
                }
            `}</style>
            {tasks.map((task, i) => {
                const title = task.task_title || task.title || task.name || `Task ${i + 1}`;
                const desc = task.description || task.desc || task.details || "";
                const tag = task.Week ? `Week ${task.Week}` : task.group ? task.group : task.status ? task.status : "Pending";

                return (
                    <div key={i} className="relative flex items-start gap-4 group opacity-0"
                        style={{ animation: `visualizerFadeInRight 0.5s ease-out ${i * 0.1}s forwards` }}>

                        <div className="flex-shrink-0 mt-1 flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-primary/10 text-primary shadow-sm z-10 transition-colors group-hover:bg-primary group-hover:text-white group-hover:border-primary/20">
                            <span className="text-[11px] font-bold">{i + 1}</span>
                        </div>

                        <div className="flex-1 bg-white/50 border border-white/60 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all hover:bg-white/70 hover:-translate-y-0.5 relative">
                            <div className="flex items-start justify-between gap-4 mb-1">
                                <h4 className="font-bold text-[13px] text-slate-800 leading-tight">{title}</h4>
                                <span className="flex-shrink-0 px-2 py-1 bg-primary/10 text-primary border border-primary/20 rounded-lg text-[10px] font-bold uppercase tracking-wider whitespace-nowrap shadow-sm">
                                    {tag}
                                </span>
                            </div>
                            {desc && <p className="text-[12px] text-slate-600 mt-2 leading-relaxed whitespace-normal line-clamp-3" title={desc}>{desc}</p>}
                        </div>

                    </div>
                );
            })}
        </div>
    );
}

/* ─── Agent Response Card ────────────────────────────────────────────────────── */
function AgentCard({ agentInfo, content, isJson, onApprove, onDislike, showActions, isLoading }) {
    const [feedbackMode, setFeedbackMode] = useState(false);
    const [feedbackText, setFeedbackText] = useState("");
    const [isTypingDone, setIsTypingDone] = useState(false);

    useEffect(() => {
        setIsTypingDone(false);
    }, [content]);

    const formatJsonToText = (obj, indent = "") => {
        if (!obj) return "";
        if (typeof obj === "string") {
            try {
                const parsed = JSON.parse(obj);
                return formatJsonToText(parsed, indent);
            } catch (e) {
                return obj;
            }
        }
        let text = "";
        if (Array.isArray(obj)) {
            obj.forEach(item => {
                if (typeof item === 'object' && item !== null) {
                    if (item.Week !== undefined) {
                        text += `\n${indent}WEEK ${item.Week}\n${"-".repeat(20)}\n`;
                        if (item.Tasks) text += formatJsonToText(item.Tasks, indent + "  ");
                    } else if (item.task_title) {
                        text += `\n${indent}[Task] ${item.task_title}\n${item.description ? indent + "       " + item.description + '\n' : ''}`;
                    } else {
                        text += formatJsonToText(item, indent + "  ");
                    }
                } else {
                    text += `${indent}• ${item}\n`;
                }
            });
        } else if (typeof obj === 'object') {
            Object.entries(obj).forEach(([key, val]) => {
                const title = key.replace(/([A-Z])/g, ' $1').trim().toUpperCase();
                if (typeof val === 'object' && val !== null) {
                    text += `\n${indent}${title}\n${indent}${"=".repeat(title.length)}\n`;
                    text += formatJsonToText(val, indent + "  ");
                } else {
                    text += `${indent}${title}: ${val}\n`;
                }
            });
        }
        return text;
    };

    const textContent = isJson ? formatJsonToText(content) : (content || "");

    return (
        <div className={`${GLASS} overflow-hidden transition-all duration-500`}
            style={{ animation: "cardIn 0.45s cubic-bezier(0.34,1.56,0.64,1) both" }}>
            <div className="flex items-center gap-3 p-5 pb-3">
                <span className="text-xl">{agentInfo.emoji}</span>
                <div>
                    <p className="text-[13px] font-bold text-slate-900">Agent {agentInfo.key} — {agentInfo.label}</p>
                    <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">
                        {isLoading ? "Generating…" : "Complete"}
                    </p>
                </div>
            </div>
            <div className="px-5 pb-4">
                {isLoading ? (
                    <div className="space-y-3 animate-pulse">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="h-3 rounded-full bg-white/40" style={{ width: `${90 - i * 15}%` }} />
                        ))}
                        <div className="flex items-center gap-2 pt-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-primary status-pulse" />
                            <span className="text-xs text-slate-500 font-medium">Processing…</span>
                        </div>
                    </div>
                ) : (
                    agentInfo.key === 3 ? (
                        <ArchitectureVisualizer data={content} onReady={() => setIsTypingDone(true)} />
                    ) : agentInfo.key === 4 ? (
                        <TasksVisualizer data={content} onReady={() => setIsTypingDone(true)} />
                    ) : (
                        <TypewriterBody fullText={textContent} onDone={() => setIsTypingDone(true)} />
                    )
                )}
            </div>
            {showActions && !isLoading && isTypingDone && (
                <div className="px-5 pb-5">
                    {!feedbackMode ? (
                        <div className="flex items-center gap-3">
                            <button onClick={onApprove}
                                className="flex items-center gap-1.5 rounded-2xl px-5 py-2.5 text-[12px] font-bold transition-all hover:scale-105 active:scale-95 focus:outline-none"
                                style={{ background: "rgba(16,185,129,0.15)", border: "1.5px solid rgba(16,185,129,0.4)", color: "#065f46" }}>
                                ✅ Approve
                            </button>
                            <button onClick={() => setFeedbackMode(true)}
                                className="flex items-center gap-1.5 rounded-2xl px-5 py-2.5 text-[12px] font-bold transition-all hover:scale-105 active:scale-95 focus:outline-none"
                                style={{ background: "rgba(239,68,68,0.10)", border: "1.5px solid rgba(239,68,68,0.35)", color: "#991b1b" }}>
                                👎 Dislike
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            <textarea value={feedbackText} onChange={e => setFeedbackText(e.target.value)}
                                placeholder="What should be different? Be specific…" rows={2}
                                className="w-full resize-none rounded-xl bg-white/50 border border-white/70 px-3 py-2 text-[11px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-primary/50" />
                            <div className="flex gap-2">
                                <button onClick={() => { onDislike(feedbackText); setFeedbackMode(false); setFeedbackText(""); }}
                                    disabled={!feedbackText.trim()}
                                    className="rounded-xl px-4 py-1.5 text-[11px] font-bold transition-all focus:outline-none disabled:opacity-40"
                                    style={{ background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.3)", color: "#312e81" }}>
                                    Re-generate
                                </button>
                                <button onClick={() => { setFeedbackMode(false); setFeedbackText(""); }}
                                    className="rounded-xl px-4 py-1.5 text-[11px] font-medium text-slate-500 hover:text-slate-700 transition-colors focus:outline-none">
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

/* ─── Agent 5 Asset Card ─────────────────────────────────────────────────────── */
function Asset5Card({ asset, checked, onToggle }) {
    const isSuccess = asset.status === "success";
    const statusMap = {
        success: { dot: "bg-emerald-500", text: "text-emerald-700", bg: "bg-emerald-50/60 border-emerald-200/60", label: "Generated" },
        error: { dot: "bg-red-400", text: "text-red-600", bg: "bg-red-50/60 border-red-200/60", label: "Failed" },
        skipped: { dot: "bg-slate-400", text: "text-slate-600", bg: "bg-slate-100/60 border-slate-300/60", label: "Skipped" },
    };
    const s = statusMap[asset.status] ?? statusMap.skipped;

    return (
        <div className={`${GLASS} overflow-hidden transition-all duration-500 ${isSuccess && checked ? "ring-2 ring-primary/40" : ""}`}
            style={{ animation: "cardIn 0.45s cubic-bezier(0.34,1.56,0.64,1) both" }}>
            <div className="flex items-start justify-between gap-4 p-5">
                <div className="flex items-start gap-3 min-w-0 flex-1">
                    <span className={`mt-[7px] h-2.5 w-2.5 flex-shrink-0 rounded-full ${s.dot}`} />
                    <div className="min-w-0">
                        <p className="text-[13px] font-semibold text-slate-900">{asset.task_title ?? asset.id}</p>
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase border ${s.bg} ${s.text} mt-1`}>{s.label}</span>
                    </div>
                </div>
                {isSuccess && (
                    <button onClick={() => onToggle(asset.id)}
                        className={`relative inline-flex h-6 w-11 rounded-full border transition-all ${checked ? "bg-primary border-primary" : "bg-white/50 border-white/70"}`}>
                        <span className={`inline-block h-4 w-4 mt-0.5 rounded-full shadow-sm transition-transform ${checked ? "translate-x-5 bg-white" : "translate-x-0.5 bg-primary/40"}`} />
                    </button>
                )}
            </div>
            {isSuccess && <div className="px-5 pb-5"><TypewriterBody fullText={asset.full_text ?? asset.preview ?? ""} disableScroll={true} /></div>}
            {asset.message && !isSuccess && (
                <div className="mx-5 mb-5 rounded-2xl border border-red-200/60 bg-red-50/60 px-4 py-2.5 text-xs text-red-600">{asset.message}</div>
            )}
        </div>
    );
}

/* ═══════════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT — Embeddable inside Dashboard
   ═══════════════════════════════════════════════════════════════════════════════ */

export default function AgentTester() {
    const [input, setInput] = useState("");
    const [sessionId, setSessionId] = useState(null);
    const [activeAgent, setActiveAgent] = useState(0);
    const [completedAgents, setCompletedAgents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [chatReply, setChatReply] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState([]);
    const [agent1Report, setAgent1Report] = useState(null);
    const [agent2Plan, setAgent2Plan] = useState(null);
    const [agent3Arch, setAgent3Arch] = useState(null);
    const [agent4Tasks, setAgent4Tasks] = useState(null);
    const [agent5Assets, setAgent5Assets] = useState([]);
    const [selected, setSelected] = useState({});
    const [pdfLoading, setPdfLoading] = useState(false);
    const [pdfInfo, setPdfInfo] = useState(null);

    const canvasRef = useRef(null);
    const inputRef = useRef(null);

    const scrollDown = () => setTimeout(() => canvasRef.current?.scrollTo({ top: canvasRef.current.scrollHeight, behavior: "smooth" }), 150);
    const markComplete = (n) => setCompletedAgents(prev => prev.includes(n) ? prev : [...prev, n]);

    /* ── Initial Submit ── */
    const handleSubmit = useCallback(async () => {
        if (!input.trim()) return;
        setError(null); setChatReply(null); setQuestions([]); setAnswers([]);
        setAgent1Report(null); setAgent2Plan(null); setAgent3Arch(null); setAgent4Tasks(null);
        setAgent5Assets([]); setSelected({}); setPdfInfo(null);
        setCompletedAgents([]); setActiveAgent(1);
        const userInput = input.trim();
        setInput(""); if (inputRef.current) inputRef.current.style.height = "auto";
        setLoading(true);
        try {
            const res = await fetch(`${API}/api/chat`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: userInput }) });
            const data = await res.json();
            if (!data.success) throw new Error(data.error);
            if (data.intent === "chat") { setChatReply(data.reply); setActiveAgent(0); setLoading(false); return; }
            setSessionId(data.sessionId);
            if (data.agent1?.status === "needs_info") { setQuestions(data.agent1.questions); setAnswers(data.agent1.questions.map(() => "")); setLoading(false); scrollDown(); return; }
            await runAgent1(data.sessionId);
        } catch (err) { setError(err.message); setLoading(false); }
    }, [input]);

    const handleSubmitAnswers = useCallback(async () => {
        if (!sessionId) return;
        setLoading(true);
        try {
            const res = await fetch(`${API}/api/agent1/analyze`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId, answers }) });
            const data = await res.json();
            if (!data.success) throw new Error(data.error);
            setAgent1Report(data.report); setQuestions([]); setLoading(false); scrollDown();
        } catch (err) { setError(err.message); setLoading(false); }
    }, [sessionId, answers]);

    const runAgent1 = async (sid) => {
        try {
            const res = await fetch(`${API}/api/agent1/analyze`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId: sid }) });
            const data = await res.json();
            if (!data.success) throw new Error(data.error);
            setAgent1Report(data.report); setLoading(false); scrollDown();
        } catch (err) { setError(err.message); setLoading(false); }
    };

    const handleAgent1Feedback = useCallback(async (feedback) => {
        setLoading(true); setAgent1Report(null);
        try {
            const res = await fetch(`${API}/api/agent1/feedback`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId, feedback }) });
            const data = await res.json();
            if (!data.success) throw new Error(data.error);
            setAgent1Report(data.report); setLoading(false); scrollDown();
        } catch (err) { setError(err.message); setLoading(false); }
    }, [sessionId]);

    const handleAgent1Approve = useCallback(async () => {
        setLoading(true);
        try {
            await fetch(`${API}/api/agent1/approve`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId }) });
            markComplete(1); setActiveAgent(2);
            const res = await fetch(`${API}/api/agent2/plan`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId }) });
            const data = await res.json();
            if (!data.success) throw new Error(data.error);
            setAgent2Plan(data.plan); setLoading(false); scrollDown();
        } catch (err) { setError(err.message); setLoading(false); }
    }, [sessionId]);

    const handleAgent2Feedback = useCallback(async (feedback) => {
        setLoading(true); setAgent2Plan(null);
        try {
            const res = await fetch(`${API}/api/agent2/feedback`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId, feedback }) });
            const data = await res.json();
            if (!data.success) throw new Error(data.error);
            setAgent2Plan(data.plan); setLoading(false); scrollDown();
        } catch (err) { setError(err.message); setLoading(false); }
    }, [sessionId]);

    const handleAgent2Approve = useCallback(async () => {
        setLoading(true);
        try {
            await fetch(`${API}/api/agent2/approve`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId }) });
            markComplete(2); setActiveAgent(3); scrollDown();
            const res3 = await fetch(`${API}/api/agent3/architect`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId }) });
            const data3 = await res3.json();
            if (!data3.success) throw new Error(data3.error);
            setAgent3Arch(data3.architecture); setLoading(false); scrollDown();
        } catch (err) { setError(err.message); setLoading(false); }
    }, [sessionId]);

    const handleAgent3Approve = useCallback(async () => {
        setLoading(true);
        try {
            await fetch(`${API}/api/agent3/approve`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId }) });
            markComplete(3); setActiveAgent(4); scrollDown();
            const res4 = await fetch(`${API}/api/agent4/tasks`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId }) });
            const data4 = await res4.json();
            if (!data4.success) throw new Error(data4.error);
            setAgent4Tasks(data4.tasks); setLoading(false); scrollDown();
        } catch (err) { setError(err.message); setLoading(false); }
    }, [sessionId]);

    const handleAgent4Approve = useCallback(async () => {
        setLoading(true);
        try {
            const apRes = await fetch(`${API}/api/agent4/approve`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId }) });
            const apData = await apRes.json();
            markComplete(4); setActiveAgent(5); scrollDown();
            const tasks = agent4Tasks?.generated_tasks || apData.generated_tasks?.generated_tasks || [];
            if (!tasks.length) { setLoading(false); setError("No tasks generated by Agent 4."); return; }
            const res5 = await fetch(`${API}/api/agent/generate-assets`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ generated_tasks: tasks }) });
            const data5 = await res5.json();
            if (!data5.success) throw new Error(data5.message);
            setAgent5Assets(data5.task_results ?? []); setPdfInfo(data5.pdf ?? null);
            const init = {};
            (data5.task_results ?? []).forEach(a => { if (a.status === "success") init[a.id] = true; });
            setSelected(init); markComplete(5); setLoading(false); scrollDown();
        } catch (err) { setError(err.message); setLoading(false); }
    }, [sessionId, agent4Tasks]);

    const handleAgent3Feedback = useCallback(async () => {
        setLoading(true); setAgent3Arch(null);
        try {
            const res = await fetch(`${API}/api/agent3/architect`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId }) });
            const data = await res.json();
            if (!data.success) throw new Error(data.error);
            setAgent3Arch(data.architecture); setLoading(false); scrollDown();
        } catch (err) { setError(err.message); setLoading(false); }
    }, [sessionId]);

    const handleAgent4Feedback = useCallback(async () => {
        setLoading(true); setAgent4Tasks(null);
        try {
            const res = await fetch(`${API}/api/agent4/tasks`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId }) });
            const data = await res.json();
            if (!data.success) throw new Error(data.error);
            setAgent4Tasks(data.tasks); setLoading(false); scrollDown();
        } catch (err) { setError(err.message); setLoading(false); }
    }, [sessionId]);

    const toggleAsset = useCallback(id => setSelected(p => ({ ...p, [id]: !p[id] })), []);
    const successAssets = agent5Assets.filter(a => a.status === "success");
    const selectedCount = Object.values(selected).filter(Boolean).length;
    const canDownload = successAssets.length > 0 && selectedCount > 0 && !loading;

    const handleDownloadPDF = useCallback(async () => {
        const chosen = agent5Assets.filter(a => a.status === "success" && selected[a.id]);
        if (!chosen.length) return; setPdfLoading(true);
        try {
            const res = await fetch(`${API}/api/agent/compile-pdf`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ selected_assets: chosen }) });
            if (!res.ok) throw new Error(`PDF error: ${res.status}`);
            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url; a.download = "SARA_Master_Deliverable.pdf";
            document.body.appendChild(a); a.click(); a.remove();
            URL.revokeObjectURL(url);
        } catch (err) { setError(err.message); } finally { setPdfLoading(false); }
    }, [agent5Assets, selected]);

    const handleInputChange = useCallback(e => {
        setInput(e.target.value);
        e.target.style.height = "auto";
        e.target.style.height = Math.min(e.target.scrollHeight, 200) + "px";
    }, []);

    return (
        <div className="relative flex h-full w-full flex-col overflow-hidden">

            {/* Pipeline Progress */}
            {activeAgent > 0 && <PipelineBar activeAgent={activeAgent} completedAgents={completedAgents} />}

            {/* Scrollable content area */}
            <main ref={canvasRef} className="relative flex-1 overflow-y-auto px-4 pt-4 scrollbar-hide"
                style={NO_SCROLLBAR}>
                <div className="mx-auto max-w-2xl space-y-4 pb-44">

                    {/* Error */}
                    {error && (
                        <div className="liquid-glass rounded-2xl px-4 py-3 text-[12px] text-red-700 font-medium flex items-start gap-2">
                            <span className="font-bold">⚠</span> {error}
                            <button onClick={() => setError(null)} className="ml-auto text-red-400 hover:text-red-600 text-sm">✕</button>
                        </div>
                    )}

                    {/* Chat reply */}
                    {chatReply && (
                        <div className="liquid-glass rounded-3xl p-5">
                            <p className="text-[13px] text-slate-800 leading-relaxed">{chatReply}</p>
                        </div>
                    )}

                    {/* Questions from Agent 1 */}
                    {questions.length > 0 && (
                        <div className="liquid-glass rounded-3xl p-5 space-y-4"
                            style={{ animation: "cardIn 0.45s cubic-bezier(0.34,1.56,0.64,1) both" }}>
                            <div className="flex items-center gap-2">
                                <span className="text-lg">🔍</span>
                                <p className="text-[13px] font-bold text-slate-900">Agent 1 needs more details</p>
                            </div>
                            {questions.map((q, i) => (
                                <div key={i} className="space-y-1">
                                    <p className="text-[12px] text-slate-700 font-medium">{i + 1}. {q}</p>
                                    <input type="text" value={answers[i] || ""}
                                        onChange={e => { const a = [...answers]; a[i] = e.target.value; setAnswers(a); }}
                                        className="w-full rounded-xl bg-white/50 border border-white/70 px-3 py-2 text-[11px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-primary/50"
                                        placeholder="Your answer…" />
                                </div>
                            ))}
                            <button onClick={handleSubmitAnswers}
                                disabled={answers.some(a => !a?.trim()) || loading}
                                className="rounded-2xl px-5 py-2 text-[12px] font-bold transition-all hover:scale-105 disabled:opacity-40 focus:outline-none"
                                style={{ background: "rgba(99,102,241,0.15)", border: "1.5px solid rgba(99,102,241,0.4)", color: "#312e81" }}>
                                Submit Answers →
                            </button>
                        </div>
                    )}

                    {/* Agent 1 Report */}
                    {(agent1Report || (loading && activeAgent === 1 && questions.length === 0)) && (
                        <AgentCard agentInfo={AGENTS[0]} content={agent1Report}
                            isLoading={loading && activeAgent === 1 && !agent1Report}
                            showActions={!!agent1Report && !completedAgents.includes(1)}
                            onApprove={handleAgent1Approve} onDislike={handleAgent1Feedback} />
                    )}

                    {/* Agent 2 */}
                    {(agent2Plan || (loading && activeAgent === 2)) && (
                        <AgentCard agentInfo={AGENTS[1]} content={agent2Plan}
                            isLoading={loading && activeAgent === 2 && !agent2Plan}
                            showActions={!!agent2Plan && !completedAgents.includes(2)}
                            onApprove={handleAgent2Approve} onDislike={handleAgent2Feedback} />
                    )}

                    {/* Agent 3 */}
                    {(agent3Arch || (loading && activeAgent === 3)) && (
                        <AgentCard agentInfo={AGENTS[2]} content={agent3Arch} isJson
                            isLoading={loading && activeAgent === 3 && !agent3Arch}
                            showActions={!!agent3Arch && !completedAgents.includes(3)}
                            onApprove={handleAgent3Approve} onDislike={handleAgent3Feedback} />
                    )}

                    {/* Agent 4 */}
                    {(agent4Tasks || (loading && activeAgent === 4)) && (
                        <AgentCard agentInfo={AGENTS[3]} content={agent4Tasks} isJson
                            isLoading={loading && activeAgent === 4 && !agent4Tasks}
                            showActions={!!agent4Tasks && !completedAgents.includes(4)}
                            onApprove={handleAgent4Approve} onDislike={handleAgent4Feedback} />
                    )}

                    {/* Agent 5 Assets */}
                    {agent5Assets.length > 0 && (
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 px-1">
                                <span className="text-lg">📄</span>
                                <p className="text-[13px] font-bold text-slate-900">Agent 5 — Generated Assets</p>
                            </div>
                            {agent5Assets.map(asset => (
                                <Asset5Card key={asset.id} asset={asset} checked={!!selected[asset.id]} onToggle={toggleAsset} />
                            ))}
                        </div>
                    )}

                    {loading && activeAgent === 5 && agent5Assets.length === 0 && (
                        <AgentCard agentInfo={AGENTS[4]} content={null} isLoading={true} showActions={false} />
                    )}
                </div>
            </main>

            {/* Download FAB */}
            {canDownload && (
                <button onClick={handleDownloadPDF} disabled={pdfLoading}
                    className="absolute z-30 right-6 flex items-center gap-2.5 rounded-full px-5 py-2.5 text-[13px] font-bold transition-all disabled:opacity-50 focus:outline-none hover:scale-105 liquid-glass"
                    style={{
                        bottom: "calc(100px + 20px)", animation: "fabIn 0.4s cubic-bezier(0.34,1.56,0.64,1) both",
                        color: "#312e81",
                    }}>
                    {pdfLoading ? <><span className="h-4 w-4 rounded-full border-2 border-primary/40 border-t-primary animate-spin" /> Compiling…</> :
                        <>⬇ Download PDF <span className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold"
                            style={{ background: "rgba(99,102,241,0.2)", color: "#312e81" }}>{selectedCount}</span></>}
                </button>
            )}

            {/* Bottom Chat Input */}
            <footer className="relative z-20 flex-shrink-0 p-4 pb-5 bg-white/20 backdrop-blur-sm border-t border-white/30">
                <div className="mx-auto max-w-2xl">
                    <div className="flex items-end gap-3">
                        <div className="liquid-glass flex-1 rounded-2xl px-4 py-3">
                            <textarea ref={inputRef} value={input}
                                onChange={handleInputChange}
                                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSubmit(); } }}
                                placeholder="Tell SARA your startup idea…" spellCheck={false} rows={1}
                                className="w-full resize-none bg-transparent text-[13px] leading-relaxed text-slate-800 placeholder:text-slate-400 focus:outline-none"
                                style={{ ...NO_SCROLLBAR, minHeight: "24px", maxHeight: "200px" }} />
                        </div>
                        <button onClick={handleSubmit} disabled={loading || !input.trim()}
                            className="flex-shrink-0 flex items-center justify-center gap-2 rounded-xl px-5 py-3 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 focus:outline-none"
                            style={{
                                background: loading ? "rgba(99,102,241,0.1)" : "linear-gradient(135deg, #6366f1, #8b5cf6)",
                                color: loading ? "#6366f1" : "#fff",
                                boxShadow: loading ? "none" : "0 4px 20px rgba(99,102,241,0.35)",
                            }}>
                            {loading ? <span className="h-5 w-5 rounded-full border-2 animate-spin" style={{ borderColor: "rgba(99,102,241,0.3)", borderTopColor: "#6366f1" }} />
                                : <><span className="material-icons-outlined text-[18px]">send</span><span className="text-[12px] font-bold">RUN</span></>}
                        </button>
                    </div>
                </div>
            </footer>
        </div>
    );
}
