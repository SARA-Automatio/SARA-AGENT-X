import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const API = import.meta.env.VITE_API_URL || "http://localhost:3005";
const GLASS = "bg-white/90 backdrop-blur-xl border border-slate-200/70 shadow-[0_4px_20px_rgba(0,0,0,0.08)]";

export default function TasksTab() {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [completedIds, setCompletedIds] = useState(() => {
        try { return new Set(JSON.parse(localStorage.getItem('sara_completed_tasks') || '[]')); }
        catch { return new Set(); }
    });

    const [isAdding, setIsAdding] = useState(false);
    const [newTaskName, setNewTaskName] = useState("");
    const [newTaskDesc, setNewTaskDesc] = useState("");

    const [editingId, setEditingId] = useState(null);
    const [editName, setEditName] = useState("");
    const [editDesc, setEditDesc] = useState("");

    useEffect(() => {
        fetchTasks();
    }, []);

    const getAuthHeaders = () => {
        const token = localStorage.getItem("sara_token") || localStorage.getItem("token");
        return {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        };
    };

    const fetchTasks = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${API}/api/items/my-items`, {
                headers: getAuthHeaders()
            });
            const data = await res.json();
            if (data.success) {
                const taskItems = data.items ? data.items.filter(i => i.isTask) : [];
                if (taskItems.length > 0) {
                    setTasks(taskItems);
                } else {
                    setTasks([
                        { _id: 'dummy1', name: "Post Instagram Reel", description: "Share the new product teaser animation on Instagram.", isTask: true },
                        { _id: 'dummy2', name: "Draft Instagram Story Ideas", description: "Brainstorm 3 interactive story posts.", isTask: true },
                        { _id: 'dummy3', name: "Setup Email Marketing", description: "Configure Mailchimp for the welcome sequence.", isTask: true },
                        { _id: 'dummy4', name: "Reply to Customer Emails", description: "Clear out the support inbox.", isTask: true },
                        { _id: 'dummy5', name: "Ask yourself why you started", description: "Remember your core motivation and long-term vision.", isTask: true }
                    ]);
                }
            } else {
                setError(data.message || "Failed to load tasks.");
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleAddTask = async (e) => {
        e.preventDefault();
        if (!newTaskName.trim()) return;
        try {
            const res = await fetch(`${API}/api/items/add`, {
                method: "POST",
                headers: getAuthHeaders(),
                body: JSON.stringify({ name: newTaskName, description: newTaskDesc, isTask: true })
            });
            const data = await res.json();
            if (data.success) {
                setTasks([data.item, ...tasks]);
                setIsAdding(false);
                setNewTaskName("");
                setNewTaskDesc("");
            } else {
                alert(data.message);
            }
        } catch (err) {
            alert(err.message);
        }
    };

    const handleUpdateTask = async (id) => {
        // Dummy tasks are local-only — no API call needed
        if (id.startsWith('dummy')) {
            setTasks(tasks.map(t => t._id === id ? { ...t, name: editName, description: editDesc } : t));
            setEditingId(null);
            return;
        }
        try {
            const res = await fetch(`${API}/api/items/update/${id}`, {
                method: "PUT",
                headers: getAuthHeaders(),
                body: JSON.stringify({ name: editName, description: editDesc })
            });
            const data = await res.json();
            if (data.success) {
                setTasks(tasks.map(t => t._id === id ? data.item : t));
                setEditingId(null);
            } else {
                alert(data.message);
            }
        } catch (err) {
            alert(err.message);
        }
    };

    const handleDeleteTask = async (id) => {
        if (!window.confirm("Delete this task?")) return;
        // Dummy tasks are local-only — no API call needed
        if (id.startsWith('dummy')) {
            setTasks(tasks.filter(t => t._id !== id));
            setCompletedIds(prev => { const n = new Set(prev); n.delete(id); localStorage.setItem('sara_completed_tasks', JSON.stringify([...n])); return n; });
            return;
        }
        try {
            const res = await fetch(`${API}/api/items/remove/${id}`, {
                method: "DELETE",
                headers: getAuthHeaders()
            });
            const data = await res.json();
            if (data.success) {
                setTasks(tasks.filter(t => t._id !== id));
                setCompletedIds(prev => { const n = new Set(prev); n.delete(id); localStorage.setItem('sara_completed_tasks', JSON.stringify([...n])); return n; });
            } else {
                alert(data.message);
            }
        } catch (err) {
            alert(err.message);
        }
    };

    const toggleComplete = (id) => {
        setCompletedIds(prev => {
            const n = new Set(prev);
            n.has(id) ? n.delete(id) : n.add(id);
            localStorage.setItem('sara_completed_tasks', JSON.stringify([...n]));
            return n;
        });
    };

    const MOTIVATIONS = [
        { text: "Small progress is still progress.", author: "Anonymous" },
        { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
        { text: "Your future is created by what you do today.", author: "Robert Kiyosaki" }
    ];

    const categorizeTasks = (tasksList) => {
        const categories = {
            "Instagram": { color: "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200 ring-fuchsia-500/30", icon: "photo_camera" },
            "Email": { color: "bg-blue-50 text-blue-700 border-blue-200 ring-blue-500/30", icon: "email" },
            "Marketing": { color: "bg-orange-50 text-orange-700 border-orange-200 ring-orange-500/30", icon: "campaign" },
            "Development": { color: "bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-500/30", icon: "code" },
            "General": { color: "bg-slate-50 text-slate-700 border-slate-200 ring-slate-500/30", icon: "task_alt" },
        };

        const grouped = {
            "Instagram": [], "Email": [], "Marketing": [], "Development": [], "General": []
        };

        tasksList.forEach(task => {
            const name = task.name.toLowerCase();
            if (name.includes('instagram') || name.includes('ig') || name.includes('reel') || name.includes('story')) grouped["Instagram"].push(task);
            else if (name.includes('email') || name.includes('newsletter') || name.includes('mailchimp')) grouped["Email"].push(task);
            else if (name.includes('marketing') || name.includes('seo') || name.includes('ad')) grouped["Marketing"].push(task);
            else if (name.includes('code') || name.includes('development') || name.includes('deploy') || name.includes('build')) grouped["Development"].push(task);
            else grouped["General"].push(task);
        });

        // Filter out empty groups
        return Object.entries(grouped)
            .filter(([_, arr]) => arr.length > 0)
            .map(([cat, arr]) => ({ category: cat, items: arr, styling: categories[cat] }));
    };

    const groupedTasks = categorizeTasks(tasks);

    return (
        <div className="flex-1 overflow-y-auto p-8" style={{ scrollbarWidth: "none" }}>
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">My Tasks</h1>
                        <p className="text-sm text-slate-500 mt-1">Manage your generated operations and personal steps.</p>
                    </div>
                    <button
                        onClick={() => setIsAdding(!isAdding)}
                        className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-sm font-bold shadow-md hover:bg-slate-800 transition-colors">
                        <span className="material-icons-outlined text-[18px]">
                            {isAdding ? "close" : "add_task"}
                        </span>
                        {isAdding ? "Cancel" : "New Task"}
                    </button>
                </div>

                {error && (
                    <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 flex items-center gap-3 text-sm">
                        <span className="material-icons-outlined">error_outline</span>
                        {error}
                    </div>
                )}

                {/* Daily Motivation Section */}
                <div className="mb-10 grid grid-cols-1 md:grid-cols-3 gap-4">
                    {MOTIVATIONS.map((m, idx) => (
                        <motion.div key={idx} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}
                            className="bg-gradient-to-br from-indigo-50 to-indigo-100/50 border border-indigo-100 p-4 rounded-2xl flex flex-col justify-between shadow-sm">
                            <span className="material-icons-outlined text-indigo-300 text-3xl mb-2 opacity-50">format_quote</span>
                            <p className="text-sm font-medium text-slate-800 italic leading-snug">"{m.text}"</p>
                            <p className="text-xs text-indigo-500 font-bold mt-3 uppercase tracking-wider">— {m.author}</p>
                        </motion.div>
                    ))}
                </div>

                <AnimatePresence>
                    {isAdding && (
                        <motion.form
                            initial={{ opacity: 0, y: -10, height: 0 }}
                            animate={{ opacity: 1, y: 0, height: "auto" }}
                            exit={{ opacity: 0, y: -10, height: 0 }}
                            onSubmit={handleAddTask}
                            className={`${GLASS} p-6 rounded-2xl mb-8 overflow-hidden`}
                        >
                            <h3 className="text-sm font-bold text-slate-800 mb-4 uppercase tracking-wider">Create a New Task</h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 mb-1">Task Title</label>
                                    <input
                                        type="text"
                                        value={newTaskName}
                                        onChange={e => setNewTaskName(e.target.value)}
                                        placeholder="e.g. Register LLC"
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all"
                                        required autoFocus
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 mb-1">Description (Optional)</label>
                                    <textarea
                                        value={newTaskDesc}
                                        onChange={e => setNewTaskDesc(e.target.value)}
                                        placeholder="Add more details..."
                                        rows={3}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all resize-none"
                                    />
                                </div>
                                <div className="flex justify-end pt-2">
                                    <button
                                        type="submit"
                                        disabled={!newTaskName.trim()}
                                        className="px-6 py-2.5 bg-primary text-white rounded-xl text-sm font-bold shadow-md shadow-primary/20 hover:bg-primary/90 transition-colors disabled:opacity-50">
                                        Save Task
                                    </button>
                                </div>
                            </div>
                        </motion.form>
                    )}
                </AnimatePresence>

                {loading ? (
                    <div className="space-y-4 animate-pulse">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-24 bg-slate-200/50 rounded-2xl"></div>
                        ))}
                    </div>
                ) : tasks.length === 0 ? (
                    <div className="text-center py-16 border-2 border-dashed border-slate-200 rounded-3xl">
                        <span className="material-icons-outlined text-5xl text-slate-300 mb-3">task</span>
                        <h3 className="text-base font-bold text-slate-700">No tasks yet</h3>
                        <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">Tasks generated by the AI or added manually will appear here.</p>
                    </div>
                ) : (
                    <div className="space-y-8">
                        {groupedTasks.map((group, groupIdx) => (
                            <motion.div key={group.category} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: groupIdx * 0.1 }}>
                                <h2 className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-bold mb-4 border shadow-sm ${group.styling.color}`}>
                                    <span className="material-icons-outlined text-[16px]">{group.styling.icon}</span>
                                    {group.category} Tasks
                                </h2>

                                <div className="grid gap-4">
                                    <AnimatePresence>
                                        {group.items.map(task => (
                                            <motion.div
                                                key={task._id}
                                                layout
                                                initial={{ opacity: 0, scale: 0.98 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.95 }}
                                                className={`${GLASS} p-5 rounded-2xl group hover:border-slate-300 hover:shadow-md transition-all`}
                                            >
                                                {editingId === task._id ? (
                                                    <div className="space-y-3">
                                                        <input
                                                            type="text"
                                                            value={editName}
                                                            onChange={e => setEditName(e.target.value)}
                                                            className="w-full font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-primary/50"
                                                        />
                                                        <textarea
                                                            value={editDesc}
                                                            onChange={e => setEditDesc(e.target.value)}
                                                            rows={2}
                                                            className="w-full text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-primary/50 resize-none"
                                                        />
                                                        <div className="flex gap-2 justify-end mt-2">
                                                            <button
                                                                onClick={() => handleUpdateTask(task._id)}
                                                                className="px-4 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-bold hover:bg-emerald-100 transition-colors">
                                                                Save Changes
                                                            </button>
                                                            <button
                                                                onClick={() => setEditingId(null)}
                                                                className="px-4 py-1.5 bg-slate-100 text-slate-600 rounded-lg text-xs font-medium hover:bg-slate-200 transition-colors">
                                                                Cancel
                                                            </button>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="flex items-start justify-between gap-4">
                                                        <div className="flex items-start gap-3 flex-1 min-w-0">
                                                            {/* Complete toggle button */}
                                                            <button
                                                                onClick={() => toggleComplete(task._id)}
                                                                title={completedIds.has(task._id) ? "Mark Incomplete" : "Mark Complete"}
                                                                className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${completedIds.has(task._id)
                                                                    ? 'bg-emerald-500 border-emerald-500 text-white'
                                                                    : 'border-slate-300 hover:border-emerald-400'
                                                                    }`}>
                                                                {completedIds.has(task._id) && <span className="material-icons-outlined text-[12px]">check</span>}
                                                            </button>
                                                            <div className="flex-1 min-w-0">
                                                                <h4 className={`text-[15px] font-bold mb-1 transition-all ${completedIds.has(task._id) ? 'line-through text-slate-400' : 'text-slate-900'
                                                                    }`}>{task.name}</h4>
                                                                {task.description && (
                                                                    <p className={`text-sm whitespace-pre-wrap leading-relaxed ${completedIds.has(task._id) ? 'text-slate-300' : 'text-slate-600'
                                                                        }`}>{task.description}</p>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <button
                                                                onClick={() => {
                                                                    setEditingId(task._id);
                                                                    setEditName(task.name);
                                                                    setEditDesc(task.description || "");
                                                                }}
                                                                className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors"
                                                                title="Edit Task">
                                                                <span className="material-icons-outlined text-sm">edit</span>
                                                            </button>
                                                            <button
                                                                onClick={() => handleDeleteTask(task._id)}
                                                                className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                                                                title="Delete Task">
                                                                <span className="material-icons-outlined text-sm">delete_outline</span>
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
