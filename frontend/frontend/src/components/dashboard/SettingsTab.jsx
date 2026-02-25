import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const API = import.meta.env.VITE_API_URL || "http://localhost:3005";
const GLASS = "bg-white/90 backdrop-blur-xl border border-slate-200/70 shadow-[0_4px_20px_rgba(0,0,0,0.08)]";

export default function SettingsTab() {
    const [user, setUser] = useState(null);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Admin Data
    const [allUsers, setAllUsers] = useState([]);
    const [viewingAdmin, setViewingAdmin] = useState(false);

    // Form states
    const [formData, setFormData] = useState({});
    const [newItem, setNewItem] = useState({ name: '', description: '' });

    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchUserData();
    }, []);

    const fetchUserData = async () => {
        try {
            setLoading(true);
            const res = await fetch(`${API}/api/user/me`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            const data = await res.json();
            if (!data.success) throw new Error(data.message);

            setUser(data.user);
            setFormData({
                name: data.user.name, surname: data.user.surname,
                gender: data.user.gender || '', companyName: data.user.companyName || '',
                domainType: data.user.domainType || '', targetUser: data.user.targetUser || ''
            });

            const resItems = await fetch(`${API}/api/items/my-items`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            const dataItems = await resItems.json();
            if (dataItems.success) setItems((dataItems.items || []).filter(i => !i.isTask));

            // If admin, fetch all users
            if (data.user.role === 'admin') {
                const adminRes = await fetch(`${API}/api/user/admin/users`, {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                const adminData = await adminRes.json();
                if (adminData.success) setAllUsers(adminData.users);
            }
        } catch (err) {
            setError("Failed to load user data.");
        } finally {
            setLoading(false);
        }
    };

    const handleProfileUpdate = async () => {
        try {
            const res = await fetch(`${API}/api/user/update`, {
                method: 'PUT',
                headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                body: JSON.stringify(formData)
            });
            const data = await res.json();
            if (data.success) {
                alert("Profile updated successfully!");
                setUser(data.user);
            } else {
                alert(data.message);
            }
        } catch (err) {
            alert("Error updating profile.");
        }
    };

    const handleAddItem = async () => {
        if (!newItem.name) return;
        try {
            const res = await fetch(`${API}/api/items/add`, {
                method: 'POST',
                headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                body: JSON.stringify(newItem)
            });
            const data = await res.json();
            if (data.success) {
                setItems([data.item, ...items]);
                setNewItem({ name: '', description: '' });
            } else {
                alert(data.message);
            }
        } catch (err) {
            alert("Error adding item.");
        }
    };

    const handleDeleteItem = async (id) => {
        try {
            const res = await fetch(`${API}/api/items/remove/${id}`, {
                method: 'DELETE',
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) setItems(items.filter(i => i._id !== id));
        } catch (e) {
            alert("Error deleting item.");
        }
    };

    if (loading) return <div className="p-8">Loading settings...</div>;
    if (error) return <div className="p-8 text-red-500">{error}</div>;

    return (
        <div className="flex-1 overflow-y-auto p-8 max-w-4xl mx-auto w-full">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-slate-900">Account Settings</h1>
                {user?.role === 'admin' && (
                    <button onClick={() => setViewingAdmin(!viewingAdmin)} className="bg-slate-900 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-md">
                        {viewingAdmin ? "View My Profile" : "Admin Dashboard"}
                    </button>
                )}
            </div>

            {viewingAdmin && user?.role === 'admin' ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                    <div className={`${GLASS} rounded-3xl p-6`}>
                        <h2 className="text-xl font-bold mb-4">All Users & Items</h2>
                        <div className="space-y-4">
                            {allUsers.map((u) => (
                                <div key={u._id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <p className="font-bold text-slate-900">{u.name} {u.surname} <span className="text-xs text-slate-500 uppercase ml-2 bg-slate-200 px-2 py-0.5 rounded-md">{u.role}</span></p>
                                            <p className="text-xs text-slate-500">{u.email} • {u.businessType.replace('_', ' ')}</p>
                                        </div>
                                        {u.companyName && <p className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-1 rounded">{u.companyName}</p>}
                                    </div>

                                    {u.items && u.items.length > 0 && (
                                        <div className="mt-3">
                                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Sales Items ({u.items.length})</p>
                                            <div className="grid grid-cols-2 gap-2">
                                                {u.items.map(item => (
                                                    <div key={item._id} className="bg-white border border-slate-200 p-2 rounded-lg shadow-sm">
                                                        <p className="text-sm font-bold text-slate-800">{item.name}</p>
                                                        <p className="text-xs text-slate-500 truncate">{item.description}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>
            ) : (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                    {/* Profile Section */}
                    <div className={`${GLASS} rounded-3xl p-6`}>
                        <h2 className="text-sl font-bold mb-4 text-slate-800">Personal Information</h2>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase ml-1">First Name</label>
                                <input value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase ml-1">Last Name</label>
                                <input value={formData.surname} onChange={e => setFormData({ ...formData, surname: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase ml-1">Gender</label>
                                <select value={formData.gender} onChange={e => setFormData({ ...formData, gender: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50">
                                    <option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase ml-1">Company Name</label>
                                <input value={formData.companyName} onChange={e => setFormData({ ...formData, companyName: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50" />
                            </div>
                        </div>
                        <div className="mt-4 flex justify-end">
                            <button onClick={handleProfileUpdate} className="bg-primary text-white px-5 py-2 rounded-xl text-sm font-bold shadow-md hover:bg-indigo-600 transition">Save Profile</button>
                        </div>
                    </div>

                    {/* Items Section */}
                    <div className={`${GLASS} rounded-3xl p-6`}>
                        <h2 className="text-sl font-bold mb-1 text-slate-800">My Sales Items</h2>
                        <p className="text-xs text-slate-500 mb-4">Manage the items you plan to sell.</p>

                        <div className="flex gap-2 mb-6 bg-slate-50 p-3 rounded-xl border border-slate-200">
                            <input value={newItem.name} onChange={e => setNewItem({ ...newItem, name: e.target.value })} placeholder="Item Name" className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm focus:outline-none" />
                            <input value={newItem.description} onChange={e => setNewItem({ ...newItem, description: e.target.value })} placeholder="Short Description" className="flex-[2] rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm focus:outline-none" />
                            <button onClick={handleAddItem} disabled={!newItem.name} className="bg-emerald-500 text-white px-4 py-1.5 rounded-lg text-sm font-bold shadow shadow-emerald-500/30 disabled:opacity-50 hover:bg-emerald-600 transition">Add</button>
                        </div>

                        <div className="space-y-3">
                            {items.map(item => (
                                <div key={item._id} className="flex justify-between items-center p-3 bg-white border border-slate-200 rounded-xl shadow-sm">
                                    <div>
                                        <h3 className="text-sm font-bold text-slate-800">{item.name}</h3>
                                        <p className="text-xs text-slate-500 mt-0.5">{item.description}</p>
                                    </div>
                                    <button onClick={() => handleDeleteItem(item._id)} className="w-8 h-8 rounded-full bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 transition">
                                        <span className="material-icons-outlined text-[16px]">delete</span>
                                    </button>
                                </div>
                            ))}
                            {items.length === 0 && <p className="text-sm text-slate-400 italic text-center py-4">No items added yet.</p>}
                        </div>
                    </div>
                </motion.div>
            )}
        </div>
    );
}
