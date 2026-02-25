import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import Sidebar from '../components/layout/Sidebar';
import LogPanel from '../components/dashboard/LogPanel';
import AgentWorkflow from '../components/dashboard/AgentWorkflow';
import TopBar from '../components/layout/TopBar';
import SettingsTab from '../components/dashboard/SettingsTab';
import TasksTab from '../components/dashboard/TasksTab';

const API = import.meta.env.VITE_API_URL || "http://localhost:3005";
const GLASS = "bg-white/90 backdrop-blur-xl border border-slate-200/70 shadow-[0_4px_20px_rgba(0,0,0,0.08)]";

const AGENTS = [
    { key: 1, label: "Idea Analysis", emoji: "🔍" },
    { key: 2, label: "Execution Plan", emoji: "📋" },
    { key: 3, label: "Architecture", emoji: "🏗️" },
    { key: 4, label: "Task Generation", emoji: "⚙️" },
    { key: 5, label: "Asset Gen", emoji: "📄" },
];

/* ── Typewriter Animation Cache ── */
// Stores completed texts so they don't re-animate when switching tabs back and forth
const animationCache = new Set();

/* ── Typewriter ── */
function useTypewriter(fullText, speedMs = 5) {
    const [displayed, setDisplayed] = React.useState("");
    const [isDone, setIsDone] = React.useState(false);
    const ref = useRef(0);
    React.useEffect(() => {
        if (!fullText) { setDisplayed(""); setIsDone(true); return; }

        // Check cache first to prevent re-animation on tab re-mount
        if (animationCache.has(fullText)) {
            setDisplayed(fullText);
            setIsDone(true);
            return;
        }

        setDisplayed(""); setIsDone(false); ref.current = 0;
        const charsPerTick = fullText.length > 500 ? 5 : (fullText.length > 150 ? 2 : 1);
        const iv = setInterval(() => {
            ref.current += charsPerTick;
            setDisplayed(fullText.slice(0, ref.current));
            if (ref.current >= fullText.length) {
                clearInterval(iv);
                setIsDone(true);
                animationCache.add(fullText); // Add to cache upon true completion
            }
        }, speedMs);
        return () => clearInterval(iv);
    }, [fullText, speedMs]);
    return { displayedText: displayed, isDone };
}

function TypewriterBody({ fullText, onDone, disableScroll = false, disableTyping = false }) {
    const { displayedText, isDone } = useTypewriter(disableTyping ? "" : fullText, 5);
    const textToShow = disableTyping ? fullText : displayedText;
    const isActuallyDone = disableTyping || isDone;

    const bottomRef = useRef(null);
    React.useEffect(() => {
        if (!disableScroll && !isActuallyDone && bottomRef.current) bottomRef.current.scrollIntoView({ behavior: "auto", block: "end" });
    }, [textToShow, isActuallyDone, disableScroll]);

    React.useEffect(() => {
        if (isActuallyDone && onDone) onDone();
    }, [isActuallyDone, onDone]);

    return (
        <div className="mt-3 space-y-1">
            <div className="prose prose-sm max-w-none
                prose-headings:font-bold prose-headings:text-slate-900 prose-headings:mt-4 prose-headings:mb-1
                prose-h1:text-base prose-h2:text-sm prose-h3:text-xs
                prose-p:text-slate-700 prose-p:leading-relaxed prose-p:my-1.5
                prose-strong:text-slate-900 prose-strong:font-semibold
                prose-em:text-slate-600
                prose-ul:my-1.5 prose-ul:pl-5 prose-li:my-0.5 prose-li:text-slate-700
                prose-ol:my-1.5 prose-ol:pl-5
                prose-code:bg-indigo-50 prose-code:text-indigo-700 prose-code:text-[11px] prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:font-mono prose-code:before:content-none prose-code:after:content-none
                prose-pre:bg-slate-900 prose-pre:text-slate-100 prose-pre:rounded-xl prose-pre:text-[11px] prose-pre:p-4 prose-pre:overflow-x-auto
                prose-table:text-xs prose-table:w-full prose-table:border-collapse
                prose-th:bg-slate-100 prose-th:px-3 prose-th:py-2 prose-th:text-left prose-th:font-semibold prose-th:text-slate-700 prose-th:border prose-th:border-slate-200
                prose-td:px-3 prose-td:py-2 prose-td:border prose-td:border-slate-200 prose-td:text-slate-600
                prose-blockquote:border-l-4 prose-blockquote:border-primary/40 prose-blockquote:pl-4 prose-blockquote:text-slate-500 prose-blockquote:italic
                prose-a:text-primary prose-a:underline">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {textToShow}
                </ReactMarkdown>
                {!isActuallyDone && (
                    <span className="inline-block ml-0.5 w-[2px] h-[13px] rounded-sm bg-primary animate-pulse" style={{ verticalAlign: "text-bottom" }} />
                )}
            </div>
            {!disableScroll && <span ref={bottomRef} aria-hidden="true" />}
        </div>
    );
}

/* ── Agent Card ── */
function AgentCard({ agentInfo, content, isJson, onApprove, onDislike, showActions, isLoading, userData, disableTyping, matchedProvider }) {
    const [feedbackMode, setFeedbackMode] = React.useState(false);
    const [feedbackText, setFeedbackText] = React.useState("");
    const [isTypingDone, setIsTypingDone] = React.useState(false);

    React.useEffect(() => {
        setIsTypingDone(false);
    }, [content]);

    const formatJsonToMarkdown = (obj, depth = 0) => {
        if (!obj) return "";
        if (typeof obj === "string") {
            try {
                const parsed = JSON.parse(obj);
                return formatJsonToMarkdown(parsed, depth);
            } catch (e) {
                return obj;
            }
        }
        let md = "";
        if (Array.isArray(obj)) {
            obj.forEach(item => {
                if (typeof item === 'object' && item !== null) {
                    if (item.Week !== undefined) {
                        md += `\n#### Week ${item.Week}\n`;
                        if (item.Tasks) md += formatJsonToMarkdown(item.Tasks, depth + 1);
                    } else if (item.task_title) {
                        md += `\n**${item.task_title}**\n${item.description ? item.description + '\n' : ''}`;
                    } else {
                        md += formatJsonToMarkdown(item, depth + 1);
                    }
                } else {
                    md += `- ${item}\n`;
                }
            });
        } else if (typeof obj === 'object') {
            Object.entries(obj).forEach(([key, val]) => {
                const title = key.replace(/([A-Z])/g, ' $1').trim();
                if (typeof val === 'object' && val !== null) {
                    if (depth === 0) md += `\n### ${title}\n`;
                    else md += `\n**${title}**\n`;
                    md += formatJsonToMarkdown(val, depth + 1);
                } else {
                    md += `**${title}**: ${val}\n\n`;
                }
            });
        }
        return md;
    };

    const textContent = isJson ? formatJsonToMarkdown(content) : (content || "");

    return (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
            className={`${GLASS} rounded-2xl overflow-hidden mb-4`}>
            <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm
          ${isLoading ? "bg-primary animate-pulse" : "bg-emerald-500"}`}>
                    <span className="material-icons-outlined text-[15px]">{isLoading ? "pending" : "check"}</span>
                </div>
                <div>
                    <p className="text-[13px] font-bold text-slate-900">Agent {agentInfo.key} — {agentInfo.label}</p>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-medium">{isLoading ? "Generating…" : "Complete"}</p>
                </div>
            </div>

            <div className="px-5 pb-4">
                {isLoading ? (
                    <div className="space-y-2 mt-4 animate-pulse">
                        {[90, 75, 60, 45].map((w, i) => <div key={i} className="h-2.5 rounded-full bg-slate-200" style={{ width: `${w}%` }} />)}
                    </div>
                ) : <TypewriterBody fullText={textContent} disableTyping={disableTyping} onDone={() => setIsTypingDone(true)} />}
            </div>

            {showActions && !isLoading && isTypingDone && (
                <div className="px-5 pb-5">
                    {!feedbackMode ? (
                        <div className="flex gap-2">
                            <button onClick={onApprove}
                                className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all hover:scale-105"
                                style={{ background: "rgba(16,185,129,0.12)", border: "1.5px solid rgba(16,185,129,0.35)", color: "#065f46" }}>
                                <span className="material-icons-outlined text-sm">check_circle</span> Approve
                            </button>
                            <button onClick={() => setFeedbackMode(true)}
                                className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all hover:scale-105"
                                style={{ background: "rgba(239,68,68,0.08)", border: "1.5px solid rgba(239,68,68,0.3)", color: "#991b1b" }}>
                                <span className="material-icons-outlined text-sm">thumb_down</span> Dislike
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            <textarea value={feedbackText} onChange={e => setFeedbackText(e.target.value)}
                                placeholder="What should be different?" rows={2}
                                className="w-full resize-none rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-primary/50" />
                            <div className="flex gap-2">
                                <button onClick={() => { onDislike(feedbackText); setFeedbackMode(false); setFeedbackText(""); }}
                                    disabled={!feedbackText.trim()}
                                    className="rounded-lg px-4 py-1.5 text-xs font-bold disabled:opacity-40"
                                    style={{ background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.3)", color: "#312e81" }}>
                                    Re-generate
                                </button>
                                <button onClick={() => { setFeedbackMode(false); setFeedbackText(""); }}
                                    className="rounded-lg px-4 py-1.5 text-xs text-slate-500 hover:text-slate-700">Cancel</button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Added: Specific rendering for generated tasks allowing user to save them */}
            {isJson && content?.generated_tasks && isTypingDone && (
                <div className="px-5 pb-5 pt-0 border-t border-slate-100 mt-2 space-y-3">
                    <div className="flex items-center justify-between pt-4">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Generated Tasks</p>
                        <button
                            onClick={async (e) => {
                                const btn = e.currentTarget;
                                btn.disabled = true;
                                const originalText = btn.innerHTML;
                                btn.innerHTML = '<span class="material-icons-outlined text-sm animate-spin">sync</span> Saving All...';
                                try {
                                    const token = localStorage.getItem("sara_token") || localStorage.getItem("token");
                                    const promises = content.generated_tasks.map(task =>
                                        fetch(`${API}/api/items/add`, {
                                            method: "POST",
                                            headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                                            body: JSON.stringify({ name: task.task_title, description: task.description })
                                        })
                                    );
                                    await Promise.all(promises);
                                    btn.innerHTML = '<span class="material-icons-outlined text-sm">done_all</span> All Saved!';
                                    btn.classList.add("bg-emerald-50", "text-emerald-700", "border-emerald-200");
                                } catch (err) {
                                    btn.innerHTML = 'Error Saving All';
                                    setTimeout(() => { btn.disabled = false; btn.innerHTML = originalText; }, 2000);
                                }
                            }}
                            className="flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-md bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 transition-colors shadow-sm">
                            <span className="material-icons-outlined text-[14px]">library_add</span>
                            Save All
                        </button>
                    </div>
                    {content.generated_tasks.map((task, idx) => (
                        <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 rounded-xl p-3 border border-slate-200 hover:border-slate-300 transition-colors">
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-slate-900">{task.task_title}</p>
                                <p className="text-xs text-slate-500 truncate">{task.description}</p>
                            </div>
                            <button
                                onClick={async (e) => {
                                    const btn = e.currentTarget;
                                    btn.disabled = true;
                                    btn.innerHTML = '<span class="material-icons-outlined text-sm animate-spin">sync</span> Saving...';
                                    try {
                                        const token = localStorage.getItem("sara_token") || localStorage.getItem("token");
                                        const res = await fetch(`${API}/api/items/add`, {
                                            method: "POST",
                                            headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                                            body: JSON.stringify({ name: task.task_title, description: task.description })
                                        });
                                        const data = await res.json();
                                        if (data.success) {
                                            btn.innerHTML = '<span class="material-icons-outlined text-sm">check</span> Saved to Tasks';
                                            btn.classList.add("bg-emerald-50", "text-emerald-700", "border-emerald-200");
                                        } else {
                                            btn.innerHTML = 'Failed';
                                            setTimeout(() => { btn.disabled = false; btn.innerHTML = 'Save to Tasks'; }, 2000);
                                        }
                                    } catch (err) {
                                        btn.innerHTML = 'Error';
                                        setTimeout(() => { btn.disabled = false; btn.innerHTML = 'Save to Tasks'; }, 2000);
                                    }
                                }}
                                className="shrink-0 flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors shadow-sm">
                                <span className="material-icons-outlined text-sm">add_task</span>
                                Save to Tasks
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Added: Specific rendering for ANY inner arrays in JSON (for Agent 3 architecture steps/tasks) */}
            {isJson && !content?.generated_tasks && isTypingDone && (() => {
                try {
                    const parsed = typeof content === 'string' ? JSON.parse(content) : content;
                    let tasksArray = [];

                    // Recursive search to find ALL tasks nested anywhere in the JSON
                    const extractTasks = (obj) => {
                        if (Array.isArray(obj)) {
                            obj.forEach(item => {
                                if (typeof item === 'object' && item !== null) {
                                    // If this object looks like a single task/step, push it
                                    if (item.task || item.task_title || item.title || item.name || item.step || item.description) {
                                        tasksArray.push(item);
                                    } else {
                                        // Otherwise it might be a phase group containing tasks
                                        extractTasks(item);
                                    }
                                }
                            });
                        } else if (typeof obj === 'object' && obj !== null) {
                            Object.values(obj).forEach(val => extractTasks(val));
                        }
                    };

                    extractTasks(parsed);

                    if (tasksArray.length > 0) {
                        return (
                            <div className="px-5 pb-5 pt-0 border-t border-slate-100 mt-2 space-y-3">
                                <div className="flex items-center justify-between pt-4">
                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Generated Items</p>
                                    <button
                                        onClick={async (e) => {
                                            const btn = e.currentTarget;
                                            btn.disabled = true;
                                            const originalText = btn.innerHTML;
                                            btn.innerHTML = '<span class="material-icons-outlined text-sm animate-spin">sync</span> Saving All...';
                                            try {
                                                const token = localStorage.getItem("sara_token") || localStorage.getItem("token");
                                                const promises = tasksArray.map(task => {
                                                    const titleStr = task.task_title || task.title || task.task || task.name || task.step || `Item`;
                                                    const descStr = task.description || task.details || task.desc || "";
                                                    return fetch(`${API}/api/items/add`, {
                                                        method: "POST",
                                                        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                                                        body: JSON.stringify({ name: titleStr, description: descStr })
                                                    });
                                                });
                                                await Promise.all(promises);
                                                btn.innerHTML = '<span class="material-icons-outlined text-sm">done_all</span> All Saved!';
                                                btn.classList.add("bg-emerald-50", "text-emerald-700", "border-emerald-200");
                                            } catch (err) {
                                                btn.innerHTML = 'Error Saving All';
                                                setTimeout(() => { btn.disabled = false; btn.innerHTML = originalText; }, 2000);
                                            }
                                        }}
                                        className="flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-md bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 transition-colors shadow-sm">
                                        <span className="material-icons-outlined text-[14px]">library_add</span>
                                        Save All
                                    </button>
                                </div>
                                {tasksArray.map((task, idx) => {
                                    const titleStr = task.task_title || task.title || task.task || task.name || task.step || `Item ${idx + 1}`;
                                    const descStr = task.description || task.details || task.desc || "";

                                    return (
                                        <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 rounded-xl p-3 border border-slate-200 hover:border-slate-300 transition-colors">
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-semibold text-slate-900">{titleStr}</p>
                                                {descStr && <p className="text-xs text-slate-500 truncate">{descStr}</p>}
                                            </div>
                                            <button
                                                onClick={async (e) => {
                                                    const btn = e.currentTarget;
                                                    btn.disabled = true;
                                                    btn.innerHTML = '<span class="material-icons-outlined text-sm animate-spin">sync</span> Saving...';
                                                    try {
                                                        const token = localStorage.getItem("sara_token") || localStorage.getItem("token");
                                                        const res = await fetch(`${API}/api/items/add`, {
                                                            method: "POST",
                                                            headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                                                            body: JSON.stringify({ name: titleStr, description: descStr })
                                                        });
                                                        const data = await res.json();
                                                        if (data.success) {
                                                            btn.innerHTML = '<span class="material-icons-outlined text-sm">check</span> Saved to Tasks';
                                                            btn.classList.add("bg-emerald-50", "text-emerald-700", "border-emerald-200");
                                                        } else {
                                                            btn.innerHTML = 'Failed';
                                                            setTimeout(() => { btn.disabled = false; btn.innerHTML = 'Save to Tasks'; }, 2000);
                                                        }
                                                    } catch (err) {
                                                        btn.innerHTML = 'Error';
                                                        setTimeout(() => { btn.disabled = false; btn.innerHTML = 'Save to Tasks'; }, 2000);
                                                    }
                                                }}
                                                className="shrink-0 flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors shadow-sm">
                                                <span className="material-icons-outlined text-sm">add_task</span>
                                                Save to Tasks
                                            </button>
                                        </div>
                                    )
                                })}
                            </div>
                        );
                    }
                } catch (e) {
                    // ignore JSON parse errors
                }
                return null;
            })()}

            {/* Added: Support Connect Note containing User Data */}
            {isTypingDone && matchedProvider && (
                <div className="mx-5 mb-5 mt-2 bg-gradient-to-r from-emerald-50/80 to-teal-50/80 border border-emerald-100/60 rounded-xl p-4 shadow-sm flex items-start gap-3">
                    <span className="material-icons-outlined text-emerald-500 mt-0.5" style={{ fontSize: "20px" }}>handshake</span>
                    <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-medium text-slate-800 leading-relaxed">
                            <span className="font-bold text-emerald-700">Service Match! </span>
                            SARA found another user offering services you might need: <span className="font-bold opacity-80 backdrop-blur-sm bg-white/50 px-1 py-0.5 rounded border border-emerald-200/50">[{matchedProvider.email}]</span>.
                            You can connect with them for <span className="font-bold">[{matchedProvider.domainType || matchedProvider.companyName || 'specialized services'}]</span>.
                        </p>
                    </div>
                </div>
            )}
        </motion.div>
    );
}

/* ── Asset5 Card ── */
function Asset5Card({ asset, checked, onToggle }) {
    const isSuccess = asset.status === "success";
    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className={`${GLASS} rounded-2xl overflow-hidden mb-3 ${isSuccess && checked ? "ring-2 ring-primary/40" : ""}`}>
            <div className="flex items-start justify-between gap-4 px-5 py-4">
                <div className="flex items-start gap-2 min-w-0 flex-1">
                    <span className={`mt-1.5 h-2 w-2 flex-shrink-0 rounded-full ${isSuccess ? "bg-emerald-500" : "bg-red-400"}`} />
                    <p className="text-[13px] font-semibold text-slate-900">{asset.task_title ?? asset.id}</p>
                </div>
                {isSuccess && (
                    <button onClick={() => onToggle(asset.id)}
                        className={`relative inline-flex h-6 w-11 rounded-full border transition-all flex-shrink-0 ${checked ? "bg-primary border-primary" : "bg-white/50 border-slate-300"}`}>
                        <span className={`inline-block h-4 w-4 mt-0.5 rounded-full shadow transition-transform ${checked ? "translate-x-5 bg-white" : "translate-x-0.5 bg-slate-300"}`} />
                    </button>
                )}
            </div>
            {isSuccess && <div className="px-5 pb-5"><TypewriterBody fullText={asset.full_text ?? asset.preview ?? ""} disableScroll={true} /></div>}
        </motion.div>
    );
}

/* ─── 5-Agent Progress Bar ─────────────────────────────────────────────────── */
function AgentProgressBar({ activeAgent, completedAgents }) {
    return (
        <div className="flex items-center justify-center w-full gap-0">
            {AGENTS.map((ag, i) => {
                const done = completedAgents.includes(ag.key);
                const active = ag.key === activeAgent;
                return (
                    <React.Fragment key={ag.key}>
                        {/* Step pill */}
                        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold transition-all duration-500
              ${active
                                ? "bg-primary text-white shadow-md shadow-primary/30"
                                : done
                                    ? "bg-emerald-500/15 text-emerald-700 border border-emerald-300/60"
                                    : "bg-white/60 text-slate-400 border border-slate-200"}`}>
                            <span className="text-[11px] leading-none">{done ? "✓" : ag.emoji}</span>
                            <span className="hidden sm:inline whitespace-nowrap">{ag.label}</span>
                        </div>
                        {/* Connector line */}
                        {i < AGENTS.length - 1 && (
                            <div className="flex-1 h-px mx-1 max-w-[32px] relative overflow-hidden rounded-full bg-slate-200">
                                <motion.div
                                    animate={{ width: done ? "100%" : "0%" }}
                                    transition={{ duration: 0.6, ease: "easeOut" }}
                                    className="absolute inset-y-0 left-0 bg-emerald-400 rounded-full"
                                />
                            </div>
                        )}
                    </React.Fragment>
                );
            })}
        </div>
    );
}

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN DASHBOARD
═══════════════════════════════════════════════════════════════════════════ */

// Helper to load persisted pipeline state — keyed by user so sessions don't bleed across logins
const getPipelineKey = () => {
    try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        return user.id ? `sara_pipeline_state_${user.id}` : 'sara_pipeline_state_guest';
    } catch { return 'sara_pipeline_state_guest'; }
};

const getPersistedState = (key, defaultVal) => {
    try {
        const saved = localStorage.getItem(getPipelineKey());
        if (saved) {
            const parsed = JSON.parse(saved);
            return parsed[key] !== undefined ? parsed[key] : defaultVal;
        }
    } catch (e) { }
    return defaultVal;
};

export default function Dashboard() {
    const [activeTab, setActiveTab] = useState('dashboard');

    // Pipeline state
    const [sessionId, setSessionId] = useState(() => getPersistedState('sessionId', null));
    const [activeAgent, setActiveAgent] = useState(() => getPersistedState('activeAgent', 0));
    const [completedAgents, setCompletedAgents] = useState(() => getPersistedState('completedAgents', []));
    const [loading, setLoading] = useState(false); // Don't persist loading status
    const [started, setStarted] = useState(() => getPersistedState('started', false));
    const [input, setInput] = useState(() => getPersistedState('input', ""));
    const [error, setError] = useState(null);
    const [isPaused, setIsPaused] = useState(false);
    const executeRef = useRef(null);

    // Voice Input State
    const [isListening, setIsListening] = useState(false);
    const recognitionRef = useRef(null);

    // History Modal & Search State
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [historySessions, setHistorySessions] = useState([]);
    const [loadingHistory, setLoadingHistory] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    // Log panel entries
    const [pipelineLogs, setPipelineLogs] = useState(() => getPersistedState('pipelineLogs', []));

    // Agent outputs
    const [chatReply, setChatReply] = useState(() => getPersistedState('chatReply', null));
    const [questions, setQuestions] = useState(() => getPersistedState('questions', []));
    const [answers, setAnswers] = useState(() => getPersistedState('answers', []));
    const [agent1Report, setAgent1Report] = useState(() => getPersistedState('agent1Report', null));
    const [agent2Plan, setAgent2Plan] = useState(() => getPersistedState('agent2Plan', null));
    const [agent3Arch, setAgent3Arch] = useState(() => getPersistedState('agent3Arch', null));
    const [agent4Tasks, setAgent4Tasks] = useState(() => getPersistedState('agent4Tasks', null));
    const [agent5Assets, setAgent5Assets] = useState(() => getPersistedState('agent5Assets', []));
    const [selected, setSelected] = useState(() => getPersistedState('selected', {}));
    const [pdfLoading, setPdfLoading] = useState(false);
    const [userData, setUserData] = useState(null);
    const [matchedProvider, setMatchedProvider] = useState(() => getPersistedState('matchedProvider', null));

    const abortRef = useRef(null);
    const canvasRef = useRef(null);
    const inputRef = useRef(null);
    const fileInputRef = useRef(null);
    const suggestIndexRef = useRef(0);

    const SAMPLE_IDEAS = [
        "An AI-powered personal finance app that automatically categorises expenses and suggests savings goals based on spending patterns.",
        "A SaaS platform for small restaurants to manage inventory, predict waste, and auto-generate purchase orders using AI.",
        "A marketplace that connects freelance engineers with pre-vetted hardware startups for short-term contract work.",
        "An app that gamifies learning programming for kids aged 8-14 using story-driven coding challenges.",
        "A B2B tool that uses LLMs to auto-draft grant applications for NGOs based on their existing documentation.",
    ];

    const handleFileAttach = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            const text = ev.target.result;
            setInput(prev => prev ? `${text}\n\n${prev}` : text);
            setTimeout(() => {
                if (inputRef.current) {
                    inputRef.current.style.height = 'auto';
                    inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 140) + 'px';
                }
            }, 50);
        };
        reader.readAsText(file);
        e.target.value = '';
    };

    const handleSuggest = () => {
        const idea = SAMPLE_IDEAS[suggestIndexRef.current % SAMPLE_IDEAS.length];
        suggestIndexRef.current += 1;
        setInput(idea);
        setTimeout(() => {
            if (inputRef.current) {
                inputRef.current.style.height = 'auto';
                inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 140) + 'px';
                inputRef.current.focus();
            }
        }, 50);
    };

    const toggleListening = useCallback(() => {
        if (isListening) {
            if (recognitionRef.current) recognitionRef.current.stop();
            setIsListening(false);
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            setError("Voice input isn't supported in this browser. Try Chrome/Edge.");
            return;
        }

        const recognition = new SpeechRecognition();
        recognitionRef.current = recognition;
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        let originalInput = input;
        recognition.onstart = () => setIsListening(true);
        recognition.onresult = (event) => {
            let currentTranscript = '';
            for (let i = 0; i < event.results.length; i++) {
                currentTranscript += event.results[i][0].transcript;
            }
            const updatedText = (originalInput + (originalInput ? " " : "") + currentTranscript).trim();
            setInput(updatedText);

            if (inputRef.current) {
                inputRef.current.style.height = "auto";
                inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 140) + "px";
            }
        };

        recognition.onerror = (e) => {
            console.error("Speech recognition error", e.error);
            setIsListening(false);
        };
        recognition.onend = () => setIsListening(false);
        recognition.start();
    }, [input, isListening]);

    const scrollDown = () => setTimeout(() => canvasRef.current?.scrollTo({ top: canvasRef.current.scrollHeight, behavior: "smooth" }), 150);
    const markComplete = (n) => setCompletedAgents(prev => prev.includes(n) ? prev : [...prev, n]);

    // Load User Data explicitly for Support Connections
    useEffect(() => {
        const fetchUser = async () => {
            try {
                const token = localStorage.getItem("sara_token") || localStorage.getItem("token");
                if (!token) return;
                const res = await fetch(`${API}/api/user/me`, {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                const data = await res.json();
                if (data.success && data.user) {
                    setUserData(data.user);
                }
            } catch (err) {
                console.error("Failed to load user data:", err);
            }
        };
        fetchUser();
    }, []);

    const addLog = (id, type, title, desc = "") => {
        const ICON_MAP = {
            running: { icon: 'pending', iconColor: 'text-primary', titleColor: 'text-primary', border: 'border-l-4 border-l-primary' },
            complete: { icon: 'check_circle', iconColor: 'text-emerald-500', titleColor: 'text-emerald-600', border: 'border-l-4 border-l-emerald-500' },
            error: { icon: 'error_outline', iconColor: 'text-red-500', titleColor: 'text-red-600', border: 'border-l-4 border-l-red-400' },
            info: { icon: 'info_outline', iconColor: 'text-slate-400', titleColor: 'text-slate-500', border: '' },
            stopped: { icon: 'stop_circle', iconColor: 'text-amber-500', titleColor: 'text-amber-600', border: 'border-l-4 border-l-amber-400' },
        };
        const s = ICON_MAP[type] ?? ICON_MAP.info;
        setPipelineLogs(prev => {
            const filtered = prev.filter(l => l.id !== id); // replace if same id
            return [...filtered, { id, type, title, desc, ...s }];
        });
    };

    const handleStop = useCallback(() => {
        if (abortRef.current) { abortRef.current.abort(); abortRef.current = null; }
        setLoading(false);
        setIsPaused(true);
        addLog('stopped', 'stopped', 'Sequence Stopped', 'Pipeline was manually stopped by user.');
    }, []);

    const handleContinue = useCallback(() => {
        setIsPaused(false);
        if (executeRef.current) executeRef.current();
    }, []);

    const resetAll = () => {
        if (abortRef.current) abortRef.current.abort();
        setIsPaused(false);
        setChatReply(null); setQuestions([]); setAnswers([]);
        setAgent1Report(null); setAgent2Plan(null); setAgent3Arch(null);
        setAgent4Tasks(null); setAgent5Assets([]); setSelected({});
        setCompletedAgents([]); setActiveAgent(0); setError(null);
        setPipelineLogs([]); setMatchedProvider(null);
        localStorage.removeItem(getPipelineKey());
    };

    // Auto-save pipeline state to localStorage
    useEffect(() => {
        const stateToSave = {
            sessionId, activeAgent, completedAgents, started, input,
            chatReply, questions, answers, agent1Report, agent2Plan,
            agent3Arch, agent4Tasks, agent5Assets, selected, pipelineLogs,
            matchedProvider
        };
        localStorage.setItem(getPipelineKey(), JSON.stringify(stateToSave));
    }, [sessionId, activeAgent, completedAgents, started, input, chatReply, questions, answers, agent1Report, agent2Plan, agent3Arch, agent4Tasks, agent5Assets, selected, pipelineLogs, matchedProvider]);

    const loadHistory = useCallback(async () => {
        setLoadingHistory(true);
        try {
            const res = await fetch(`${API}/api/sessions`);
            const data = await res.json();
            if (data.success) {
                setHistorySessions(data.sessions);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoadingHistory(false);
        }
    }, []);

    const deleteHistorySession = async (id) => {
        try {
            const res = await fetch(`${API}/api/sessions/${id}`, { method: 'DELETE' });
            if (res.ok) {
                setHistorySessions(prev => prev.filter(s => s.id !== id));
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleOpenHistory = () => {
        setShowHistoryModal(true);
        loadHistory();
    };

    const handleGlobalSearch = (val) => {
        setSearchQuery(val);
        if (val.trim().length > 0 && !showHistoryModal) {
            setShowHistoryModal(true);
            loadHistory();
        }
    };

    const handleCloseHistoryModal = () => {
        setShowHistoryModal(false);
        setSearchQuery("");
    };

    const filteredHistorySessions = historySessions.filter(session =>
        session.idea.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const apiFetch = async (url, body) => {
        abortRef.current = new AbortController();
        try {
            const res = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
                signal: abortRef.current.signal,
            });
            if (!res.ok) {
                const text = await res.text();
                let errMsg = `HTTP Error ${res.status}`;
                try {
                    const data = JSON.parse(text);
                    errMsg = data.error || data.message || errMsg;
                } catch {
                    errMsg = `Server error ${res.status}: ${text.substring(0, 100)}`;
                }
                throw new Error(errMsg);
            }
            return await res.json();
        } catch (err) {
            throw err;
        }
    };

    /* ── Submit ── */
    const handleSubmit = useCallback(() => {
        if (!input.trim() || loading) return;
        resetAll();
        setStarted(true);
        const userInput = input.trim();
        setInput(""); if (inputRef.current) inputRef.current.style.height = "auto";

        const action = async () => {
            setLoading(true); setActiveAgent(1); setIsPaused(false);
            addLog('agent1', 'running', 'Agent 1 — Idea Analysis', 'Analyzing your startup idea…');

            // Find a service match in background
            apiFetch(`${API}/api/agent/match-providers`, { idea: userInput })
                .then(res => {
                    if (res && res.success && res.match) setMatchedProvider(res.match);
                })
                .catch(err => console.error("Match error:", err));
            try {
                const data = await apiFetch(`${API}/api/chat`, {
                    message: userInput,
                    userName: userData?.name || 'Guest'
                });
                if (!data.success) throw new Error(data.error);

                if (data.intent === "chat") {
                    setChatReply(data.reply);
                    setActiveAgent(0); setLoading(false);
                    addLog('agent1', 'complete', 'Chat Response', 'Non-idea message handled.');
                    return;
                }
                setSessionId(data.sessionId);

                if (data.agent1?.status === "needs_info") {
                    setQuestions(data.agent1.questions);
                    setAnswers(data.agent1.questions.map(() => ""));
                    setLoading(false);
                    addLog('agent1', 'running', 'Agent 1 — Awaiting Input', `Needs ${data.agent1.questions.length} clarification${data.agent1.questions.length > 1 ? 's' : ''} before proceeding.`);
                    scrollDown(); return;
                }
                await runAgent1(data.sessionId);
            } catch (err) {
                if (err.name !== "AbortError") { setError(err.message); addLog('err', 'error', 'Error', err.message); }
                setLoading(false);
            }
        };
        executeRef.current = action;
        action();
    }, [input, loading]);

    const handleSubmitAnswers = useCallback(() => {
        if (!sessionId) return;
        const action = async () => {
            setLoading(true); setIsPaused(false);
            addLog('agent1', 'running', 'Agent 1 — Analyzing Answers', 'Processing your clarifications…');
            try {
                const data = await apiFetch(`${API}/api/agent1/analyze`, { sessionId, answers });
                if (!data.success) throw new Error(data.error);
                setAgent1Report(data.report); setQuestions([]);
                setLoading(false);
                addLog('agent1', 'complete', 'Agent 1 — Complete', 'Idea analysis report ready.');
                scrollDown();
            } catch (err) {
                if (err.name !== "AbortError") { setError(err.message); addLog('err', 'error', 'Error', err.message); }
                setLoading(false);
            }
        };
        executeRef.current = action;
        action();
    }, [sessionId, answers]);

    const runAgent1 = async (sid) => {
        const action = async () => {
            setLoading(true); setIsPaused(false);
            try {
                const data = await apiFetch(`${API}/api/agent1/analyze`, { sessionId: sid });
                if (!data.success) throw new Error(data.error);
                setAgent1Report(data.report); setLoading(false);
                addLog('agent1', 'complete', 'Agent 1 — Complete', 'Idea analysis report ready.');
                scrollDown();
            } catch (err) {
                if (err.name !== "AbortError") { setError(err.message); addLog('err', 'error', 'Error', err.message); }
                setLoading(false);
            }
        };
        executeRef.current = action;
        await action();
    };

    const handleAgent1Feedback = useCallback((feedback) => {
        const action = async () => {
            setLoading(true); setAgent1Report(null); setIsPaused(false);
            addLog('agent1', 'running', 'Agent 1 — Re-generating', 'Applying your feedback…');
            try {
                const data = await apiFetch(`${API}/api/agent1/feedback`, { sessionId, feedback });
                if (!data.success) throw new Error(data.error);
                setAgent1Report(data.report); setLoading(false);
                addLog('agent1', 'complete', 'Agent 1 — Updated', 'Report regenerated with feedback.');
                scrollDown();
            } catch (err) {
                if (err.name !== "AbortError") setError(err.message);
                setLoading(false);
            }
        };
        executeRef.current = action;
        action();
    }, [sessionId]);

    const handleAgent1Approve = useCallback(() => {
        const action = async () => {
            setLoading(true); setIsPaused(false);
            addLog('agent1', 'complete', 'Agent 1 ✓ Approved', 'Moving to Execution Plan.');
            try {
                await apiFetch(`${API}/api/agent1/approve`, { sessionId });
                markComplete(1); setActiveAgent(2);
                addLog('agent2', 'running', 'Agent 2 — Execution Plan', 'Building your execution roadmap…');
                const data = await apiFetch(`${API}/api/agent2/plan`, { sessionId });
                if (!data.success) throw new Error(data.error);
                setAgent2Plan(data.plan); setLoading(false);
                addLog('agent2', 'complete', 'Agent 2 — Complete', 'Execution plan ready for review.');
                scrollDown();
            } catch (err) {
                if (err.name !== "AbortError") setError(err.message);
                setLoading(false);
            }
        };
        executeRef.current = action;
        action();
    }, [sessionId]);

    const handleAgent2Feedback = useCallback((feedback) => {
        const action = async () => {
            setLoading(true); setAgent2Plan(null); setIsPaused(false);
            addLog('agent2', 'running', 'Agent 2 — Re-generating', 'Revising execution plan…');
            try {
                const data = await apiFetch(`${API}/api/agent2/feedback`, { sessionId, feedback });
                if (!data.success) throw new Error(data.error);
                setAgent2Plan(data.plan); setLoading(false);
                addLog('agent2', 'complete', 'Agent 2 — Updated', 'Plan revised.');
                scrollDown();
            } catch (err) {
                if (err.name !== "AbortError") setError(err.message);
                setLoading(false);
            }
        };
        executeRef.current = action;
        action();
    }, [sessionId]);

    const handleAgent2Approve = useCallback(() => {
        const action = async () => {
            setLoading(true); setIsPaused(false);
            addLog('agent2', 'complete', 'Agent 2 ✓ Approved', 'Moving to Architecture.');
            try {
                await apiFetch(`${API}/api/agent2/approve`, { sessionId });
                markComplete(2); setActiveAgent(3);
                addLog('agent3', 'running', 'Agent 3 — Architecture', 'Designing technical architecture…');
                scrollDown();
                const data3 = await apiFetch(`${API}/api/agent3/architect`, { sessionId });
                if (!data3.success) throw new Error(data3.error);
                setAgent3Arch(data3.architecture); setLoading(false);
                addLog('agent3', 'complete', 'Agent 3 — Complete', 'Architecture blueprint ready.');
                scrollDown();
            } catch (err) {
                if (err.name !== "AbortError") setError(err.message);
                setLoading(false);
            }
        };
        executeRef.current = action;
        action();
    }, [sessionId]);

    const handleAgent3Approve = useCallback(() => {
        const action = async () => {
            setLoading(true); setIsPaused(false);
            addLog('agent3', 'complete', 'Agent 3 ✓ Approved', 'Moving to Task Generation.');
            try {
                await apiFetch(`${API}/api/agent3/approve`, { sessionId });
                markComplete(3); setActiveAgent(4);
                addLog('agent4', 'running', 'Agent 4 — Task Generation', 'Generating development task list…');
                scrollDown();
                const data4 = await apiFetch(`${API}/api/agent4/tasks`, { sessionId });
                if (!data4.success) throw new Error(data4.error);
                setAgent4Tasks(data4.tasks); setLoading(false);
                addLog('agent4', 'complete', 'Agent 4 — Complete', 'Task list generated.');
                scrollDown();
            } catch (err) {
                if (err.name !== "AbortError") setError(err.message);
                setLoading(false);
            }
        };
        executeRef.current = action;
        action();
    }, [sessionId]);

    const handleAgent4Approve = useCallback(() => {
        const action = async () => {
            setLoading(true); setIsPaused(false);
            addLog('agent4', 'complete', 'Agent 4 ✓ Approved', 'Generating assets now.');
            try {
                const apData = await apiFetch(`${API}/api/agent4/approve`, { sessionId });
                markComplete(4); setActiveAgent(5);
                addLog('agent5', 'running', 'Agent 5 — Asset Generation', 'Writing all deliverable documents…');
                scrollDown();
                const tasks = agent4Tasks?.generated_tasks || apData.generated_tasks?.generated_tasks || [];
                if (!tasks.length) { setLoading(false); setError("No tasks from Agent 4."); return; }
                const data5 = await apiFetch(`${API}/api/agent/generate-assets`, { generated_tasks: tasks });
                if (!data5.success) throw new Error(data5.message);
                setAgent5Assets(data5.task_results ?? []);
                const init = {};
                (data5.task_results ?? []).forEach(a => { if (a.status === "success") init[a.id] = true; });
                setSelected(init); markComplete(5); setLoading(false);
                addLog('agent5', 'complete', 'Agent 5 — Complete 🎉', 'All assets generated. Ready to download.');
                scrollDown();
            } catch (err) {
                if (err.name !== "AbortError") setError(err.message);
                setLoading(false);
            }
        };
        executeRef.current = action;
        action();
    }, [sessionId, agent4Tasks]);

    const handleAgent3Feedback = useCallback(() => {
        const action = async () => {
            setLoading(true); setAgent3Arch(null); setIsPaused(false);
            addLog('agent3', 'running', 'Agent 3 — Re-generating', 'Revising architecture…');
            try {
                const data = await apiFetch(`${API}/api/agent3/architect`, { sessionId });
                if (!data.success) throw new Error(data.error);
                setAgent3Arch(data.architecture); setLoading(false);
                addLog('agent3', 'complete', 'Agent 3 — Updated', 'Architecture revised.'); scrollDown();
            } catch (err) {
                if (err.name !== "AbortError") setError(err.message);
                setLoading(false);
            }
        };
        executeRef.current = action;
        action();
    }, [sessionId]);

    const handleAgent4Feedback = useCallback(() => {
        const action = async () => {
            setLoading(true); setAgent4Tasks(null); setIsPaused(false);
            addLog('agent4', 'running', 'Agent 4 — Re-generating', 'Revising task list…');
            try {
                const data = await apiFetch(`${API}/api/agent4/tasks`, { sessionId });
                if (!data.success) throw new Error(data.error);
                setAgent4Tasks(data.tasks); setLoading(false);
                addLog('agent4', 'complete', 'Agent 4 — Updated', 'Task list revised.'); scrollDown();
            } catch (err) {
                if (err.name !== "AbortError") setError(err.message);
                setLoading(false);
            }
        };
        executeRef.current = action;
        action();
    }, [sessionId]);

    const handleRegenerateAgentFromLog = useCallback(async (agentId) => {
        if (!sessionId) return;
        if (agentId === 'agent1') return handleAgent1Feedback("Please re-evaluate and provide an alternative analysis.");
        if (agentId === 'agent2') return handleAgent2Feedback("Please generate a new alternative step-by-step plan.");
        if (agentId === 'agent3') return handleAgent3Feedback();
        if (agentId === 'agent4') return handleAgent4Feedback();
    }, [sessionId, handleAgent1Feedback, handleAgent2Feedback, handleAgent3Feedback, handleAgent4Feedback]);

    const toggleAsset = useCallback(id => setSelected(p => ({ ...p, [id]: !p[id] })), []);
    const selectedCount = Object.values(selected).filter(Boolean).length;
    const canDownload = agent5Assets.filter(a => a.status === "success").length > 0 && selectedCount > 0 && !loading;

    const handleDownloadPDF = useCallback(async () => {
        const chosen = agent5Assets.filter(a => a.status === "success" && selected[a.id]);
        if (!chosen.length) return;
        setPdfLoading(true);
        try {
            const { default: jsPDF } = await import('jspdf');
            const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
            const pageW = doc.internal.pageSize.getWidth();
            const pageH = doc.internal.pageSize.getHeight();
            const margin = 15;
            const usableW = pageW - margin * 2;

            // Cover page
            doc.setFillColor(15, 23, 42);
            doc.rect(0, 0, pageW, pageH, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(32); doc.setFont('helvetica', 'bold');
            doc.text('SARA AI', pageW / 2, 80, { align: 'center' });
            doc.setFontSize(14); doc.setFont('helvetica', 'normal');
            doc.setTextColor(148, 163, 184);
            doc.text('Master Deliverable Report', pageW / 2, 95, { align: 'center' });
            doc.setFontSize(10);
            doc.text(new Date().toDateString(), pageW / 2, 108, { align: 'center' });

            // One asset per page
            chosen.forEach((asset, idx) => {
                doc.addPage();
                let y = margin;
                doc.setFillColor(99, 102, 241);
                doc.rect(0, 0, pageW, 18, 'F');
                doc.setTextColor(255, 255, 255);
                doc.setFontSize(11); doc.setFont('helvetica', 'bold');
                doc.text(`${idx + 1}. ${asset.task_title}`, margin, 12);
                y = 26;
                doc.setTextColor(30, 41, 59);
                doc.setFontSize(9); doc.setFont('helvetica', 'normal');
                const raw = (asset.full_text || asset.preview || '').replace(/[#*`>]/g, '').trim();
                const lines = doc.splitTextToSize(raw, usableW);
                lines.forEach(line => {
                    if (y > pageH - margin) { doc.addPage(); y = margin; }
                    doc.text(line, margin, y);
                    y += 5;
                });
            });

            doc.save('SARA_AI_Deliverable.pdf');
        } catch (err) {
            setError('PDF generation failed: ' + err.message);
        } finally {
            setPdfLoading(false);
        }
    }, [agent5Assets, selected]);

    const handleInputChange = useCallback(e => {
        setInput(e.target.value);
        e.target.style.height = "auto";
        e.target.style.height = Math.min(e.target.scrollHeight, 140) + "px";
    }, []);

    /* ─── RENDER ─── */
    return (
        <div className="flex flex-col md:flex-row h-screen overflow-hidden mesh-gradient font-sans text-slate-800">
            <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} onOpenHistory={handleOpenHistory} />

            {/* Left: LogPanel with live pipeline logs */}
            {activeTab === 'dashboard' && (
                <LogPanel pipelineLogs={pipelineLogs} activeAgent={activeAgent} onRegenerate={handleRegenerateAgentFromLog} loading={loading} />
            )}

            <main className="flex-1 flex flex-col relative overflow-hidden bg-slate-50/40">
                <TopBar searchQuery={searchQuery} onSearch={handleGlobalSearch} />

                {activeTab === 'dashboard' && (
                    <>
                        {/* ── Center: Animation OR Conversation ── */}
                        <div ref={canvasRef} className="flex-1 overflow-y-auto"
                            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}>

                            {/* IDLE: show the Sara Light AgentWorkflow animation */}
                            <AnimatePresence>
                                {!started && (
                                    <motion.div key="animation"
                                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.97 }}
                                        transition={{ duration: 0.4 }}
                                        className="h-full flex flex-col items-center justify-center">
                                        <AgentWorkflow />
                                        <p className="text-xs text-slate-400 font-medium -mt-6 pb-8">
                                            Enter your startup idea below to begin
                                        </p>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* ACTIVE: conversation cards */}
                            {started && (
                                <motion.div key="conversation"
                                    initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
                                    className="max-w-2xl mx-auto px-6 py-6 pb-4">

                                    {error && (
                                        <div className={`${GLASS} rounded-xl px-4 py-3 text-xs text-red-700 flex items-center gap-2 mb-4`}>
                                            <span className="material-icons-outlined text-sm">warning</span> {error}
                                            <button onClick={() => setError(null)} className="ml-auto text-red-400 hover:text-red-600">✕</button>
                                        </div>
                                    )}

                                    {chatReply && (
                                        <div className={`${GLASS} rounded-2xl p-5 mb-4`}>
                                            <p className="text-sm text-slate-800 leading-relaxed">{chatReply}</p>
                                        </div>
                                    )}

                                    {questions.length > 0 && (
                                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                                            className={`${GLASS} rounded-2xl p-5 mb-4 space-y-3`}>
                                            <p className="text-sm font-bold text-slate-900 flex items-center gap-2">
                                                <span className="material-icons-outlined text-primary text-base">help_outline</span>
                                                Agent 1 needs more details
                                            </p>
                                            {questions.map((q, i) => (
                                                <div key={i} className="space-y-1">
                                                    <p className="text-xs text-slate-700 font-medium">{i + 1}. {q}</p>
                                                    <input type="text" value={answers[i] || ""}
                                                        onChange={e => { const a = [...answers]; a[i] = e.target.value; setAnswers(a); }}
                                                        className="w-full rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-primary/50"
                                                        placeholder="Your answer…" />
                                                </div>
                                            ))}
                                            <button onClick={handleSubmitAnswers}
                                                disabled={answers.some(a => !a?.trim()) || loading}
                                                className="rounded-xl px-4 py-2 text-xs font-bold disabled:opacity-40 transition-all hover:scale-105"
                                                style={{ background: "rgba(99,102,241,0.12)", border: "1.5px solid rgba(99,102,241,0.4)", color: "#312e81" }}>
                                                Submit Answers →
                                            </button>
                                        </motion.div>
                                    )}

                                    {(agent1Report || (loading && activeAgent === 1 && !questions.length)) && (
                                        <AgentCard agentInfo={AGENTS[0]} content={agent1Report} userData={userData}
                                            isLoading={loading && activeAgent === 1 && !agent1Report}
                                            showActions={!!agent1Report && !completedAgents.includes(1)}
                                            onApprove={handleAgent1Approve} onDislike={handleAgent1Feedback}
                                            disableTyping={completedAgents.includes(1)} />

                                    )}
                                    {(agent2Plan || (loading && activeAgent === 2)) && (
                                        <AgentCard agentInfo={AGENTS[1]} content={agent2Plan} userData={userData}
                                            isLoading={loading && activeAgent === 2 && !agent2Plan}
                                            showActions={!!agent2Plan && !completedAgents.includes(2)}
                                            onApprove={handleAgent2Approve} onDislike={handleAgent2Feedback}
                                            disableTyping={completedAgents.includes(2)} />

                                    )}
                                    {(agent3Arch || (loading && activeAgent === 3)) && (
                                        <AgentCard agentInfo={AGENTS[2]} content={agent3Arch} isJson userData={userData}
                                            isLoading={loading && activeAgent === 3 && !agent3Arch}
                                            showActions={!!agent3Arch && !completedAgents.includes(3)}
                                            onApprove={handleAgent3Approve} onDislike={handleAgent3Feedback}
                                            disableTyping={completedAgents.includes(3)} />

                                    )}
                                    {(agent4Tasks || (loading && activeAgent === 4)) && (
                                        <AgentCard agentInfo={AGENTS[3]} content={agent4Tasks} isJson userData={userData}
                                            isLoading={loading && activeAgent === 4 && !agent4Tasks}
                                            showActions={!!agent4Tasks && !completedAgents.includes(4)}
                                            onApprove={handleAgent4Approve} onDislike={handleAgent4Feedback}
                                            disableTyping={completedAgents.includes(4)}
                                            matchedProvider={matchedProvider} />
                                    )}
                                    {agent5Assets.length > 0 && (
                                        <div>
                                            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                                                <span className="material-icons-outlined text-primary text-sm">description</span>
                                                Agent 5 — Generated Assets
                                            </p>
                                            {agent5Assets.map(asset => (
                                                <Asset5Card key={asset.id} asset={asset} checked={!!selected[asset.id]} onToggle={toggleAsset} />
                                            ))}
                                            {canDownload && (
                                                <button onClick={handleDownloadPDF} disabled={pdfLoading}
                                                    className="w-full mt-2 flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition-all hover:scale-[1.02] disabled:opacity-50"
                                                    style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", boxShadow: "0 4px 15px rgba(99,102,241,0.35)" }}>
                                                    {pdfLoading ? <><span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />Compiling…</>
                                                        : <><span className="material-icons-outlined text-sm">download</span>Download PDF ({selectedCount})</>}
                                                </button>
                                            )}
                                        </div>
                                    )}
                                    {loading && activeAgent === 5 && !agent5Assets.length && (
                                        <AgentCard agentInfo={AGENTS[4]} content={null} isLoading showActions={false} />
                                    )}
                                </motion.div>
                            )}
                        </div>

                        {/* ── Bottom Footer: Progress Bar + Input ── */}
                        <footer className="shrink-0 z-20 border-t border-slate-200/50 bg-white/30 backdrop-blur-md">
                            {/* 5-Agent Progress Bar — only visible once pipeline started */}
                            <AnimatePresence>
                                {started && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                                        className="px-6 pt-4 pb-2">
                                        <AgentProgressBar activeAgent={activeAgent} completedAgents={completedAgents} />
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* --- HISTORY MODAL OVERLAY --- */}
                            <AnimatePresence>
                                {showHistoryModal && (
                                    <motion.div
                                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                        className="absolute inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
                                        style={{ backgroundColor: "rgba(15,23,42,0.4)", backdropFilter: "blur(4px)" }}>
                                        <motion.div
                                            initial={{ scale: 0.95, opacity: 0, y: 10 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 10 }}
                                            className={`${GLASS} w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col overflow-hidden max-h-[85vh]`}>
                                            <div className="px-6 py-4 border-b border-slate-200/60 bg-white/50 flex items-center justify-between shrink-0">
                                                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                                                    <span className="material-icons-outlined text-primary">history</span> Session History
                                                </h3>
                                                <button onClick={handleCloseHistoryModal} className="p-1.5 rounded-full hover:bg-slate-200/50 text-slate-500 hover:text-slate-800 transition-colors">
                                                    <span className="material-icons-outlined text-sm">close</span>
                                                </button>
                                            </div>

                                            {searchQuery && (
                                                <div className="bg-indigo-50 border-b border-indigo-100 px-6 py-2 text-xs text-indigo-700 font-medium">
                                                    Showing results for "{searchQuery}"
                                                </div>
                                            )}

                                            <div className="p-6 overflow-y-auto flex-1 space-y-4" style={{ scrollbarWidth: "thin" }}>
                                                {loadingHistory ? (
                                                    <div className="flex justify-center items-center py-12">
                                                        <span className="material-icons-outlined animate-spin text-primary text-3xl">sync</span>
                                                    </div>
                                                ) : filteredHistorySessions.length === 0 ? (
                                                    <div className="text-center py-12 px-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/50">
                                                        <span className="material-icons-outlined text-slate-300 text-4xl mb-2">auto_awesome</span>
                                                        <p className="text-sm font-medium text-slate-500">{searchQuery ? "No matching sessions found." : "No session history found"}</p>
                                                        <p className="text-xs text-slate-400 mt-1">{searchQuery ? "Try a different search term." : "Generate a startup idea to see it here."}</p>
                                                    </div>
                                                ) : (
                                                    filteredHistorySessions.map(session => (
                                                        <div key={session.id} className="group bg-white/60 border border-slate-200 rounded-xl p-4 hover:border-indigo-300 hover:shadow-md transition-all flex flex-col sm:flex-row gap-4 sm:items-center justify-between">
                                                            <div className="flex-1 min-w-0">
                                                                <p className="text-sm font-semibold text-slate-800 line-clamp-2 truncate whitespace-normal mb-1" title={session.idea}>
                                                                    {session.idea.length > 100 ? session.idea.substring(0, 100) + '...' : session.idea}
                                                                </p>
                                                                <div className="flex items-center gap-3 text-xs font-medium text-slate-500">
                                                                    <span className="flex items-center gap-1"><span className="material-icons-outlined text-[14px]">calendar_today</span> {new Date(session.createdAt).toLocaleDateString()}</span>
                                                                    <span className="flex items-center gap-1 text-slate-400 capitalize px-2 py-0.5 rounded-md bg-slate-100 ring-1 ring-slate-200/50"><span className="w-1.5 h-1.5 rounded-full bg-primary/70"></span>{session.status.replace(/_/g, " ").toLowerCase()}</span>
                                                                </div>
                                                            </div>
                                                            <div className="shrink-0 flex items-center gap-2">
                                                                <button onClick={() => deleteHistorySession(session.id)}
                                                                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-bold ring-1 ring-slate-200 hover:ring-red-200">
                                                                    <span className="material-icons-outlined text-sm">delete</span>
                                                                    <span className="hidden sm:inline">Delete</span>
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        </motion.div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Chat Input */}
                            <div className="p-4 px-6 pb-5">
                                <motion.div whileHover={{ boxShadow: "0px 12px 30px rgba(99,102,241,0.10)" }}
                                    className="liquid-glass rounded-2xl border border-white/80 bg-white/70 shadow-xl transition-shadow duration-300">


                                    <div className="flex items-center gap-3 px-4 py-3">
                                        <motion.button
                                            onClick={handleSuggest}
                                            title="Suggest a startup idea"
                                            animate={{ rotate: [0, -12, 12, -12, 12, 0] }}
                                            transition={{ repeat: Infinity, repeatDelay: 4, duration: 0.9 }}
                                            whileTap={{ scale: 0.9 }}
                                            className="material-icons-outlined text-primary bg-primary/10 p-2 rounded-lg select-none text-lg hover:bg-primary/20 transition-colors">
                                            auto_fix_high
                                        </motion.button>
                                        <textarea
                                            ref={inputRef}
                                            value={input} onChange={handleInputChange}
                                            onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSubmit(); } }}
                                            rows={1}
                                            maxLength={1500}
                                            className="flex-1 bg-transparent border-none focus:ring-0 text-slate-700 placeholder-slate-400 font-medium py-1 outline-none w-full resize-none text-sm"
                                            placeholder="Tell SARA your startup idea…"
                                            style={{ scrollbarWidth: "none", maxHeight: "120px" }}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between px-4 pb-3 border-t border-slate-100 pt-2">
                                        <div className="flex items-center gap-3 pl-1">
                                            <button
                                                onClick={toggleListening}
                                                title={isListening ? "Stop listening" : "Voice Input"}
                                                className={`p-2 rounded-full transition-all flex items-center justify-center ${isListening ? 'text-rose-500 bg-rose-50 hover:bg-rose-100 animate-pulse ring-1 ring-rose-200' : 'text-slate-400 hover:text-primary hover:bg-slate-100'}`}
                                            >
                                                <span className="material-icons-outlined text-[18px]">{isListening ? 'mic' : 'mic_none'}</span>
                                            </button>
                                            <div className="text-xs text-slate-400 font-medium">
                                                {input.length} / 1500
                                            </div>
                                        </div>

                                        <AnimatePresence mode="wait">
                                            {loading ? (
                                                <motion.button key="stop"
                                                    initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.85, opacity: 0 }}
                                                    onClick={handleStop}
                                                    className="flex items-center gap-2 px-5 py-2 bg-rose-600 text-white rounded-xl text-xs font-bold hover:bg-rose-700 transition-colors shadow-md shadow-rose-500/30">
                                                    <span className="material-icons-outlined text-sm">pause_circle</span>
                                                    PAUSE SEQUENCE
                                                </motion.button>
                                            ) : isPaused ? (
                                                <motion.button key="continue"
                                                    initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.85, opacity: 0 }}
                                                    onClick={handleContinue}
                                                    className="flex items-center gap-2 px-5 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-colors shadow-md shadow-emerald-500/30">
                                                    <span className="material-icons-outlined text-sm">play_circle</span>
                                                    CONTINUE SEQUENCE
                                                </motion.button>
                                            ) : (
                                                <motion.button key="run"
                                                    initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.85, opacity: 0 }}
                                                    onClick={handleSubmit} disabled={!input.trim()}
                                                    className="flex items-center gap-2 px-5 py-2 bg-slate-800 text-white rounded-xl text-xs font-bold hover:bg-slate-900 transition-colors shadow-md disabled:opacity-40">
                                                    <span className="material-icons-outlined text-sm">send</span>
                                                    RUN SEQUENCE
                                                </motion.button>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </motion.div>
                            </div>
                        </footer>
                    </>
                )}

                {activeTab === 'settings' && <SettingsTab />}
                {activeTab === 'tasks' && <TasksTab />}

                {activeTab !== 'dashboard' && activeTab !== 'tasks' && activeTab !== 'settings' && (
                    <div className="flex-1 flex items-center justify-center text-slate-500">
                        <div className="flex flex-col items-center gap-4 opacity-60">
                            <span className="material-icons-outlined text-6xl">build</span>
                            <p className="text-sm font-medium">Module under construction.</p>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
