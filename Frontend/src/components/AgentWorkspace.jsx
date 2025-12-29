import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Bot, Settings, Trash2 } from 'lucide-react';

const API_BASE = 'http://localhost:8000';

export default function AgentWorkspace({ onSelectAgent }) {
    const [agents, setAgents] = useState([]);
    const [editingAgent, setEditingAgent] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        system_prompt: '',
        model_selection: 'gemini-2.0-flash'
    });

    useEffect(() => {
        fetchAgents();
    }, []);

    const fetchAgents = async () => {
        try {
            const resp = await axios.get(`${API_BASE}/agents/`);
            setAgents(resp.data);
        } catch (err) {
            console.error("Error fetching agents:", err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingAgent) {
                await axios.put(`${API_BASE}/agents/${editingAgent.id}`, formData);
            } else {
                await axios.post(`${API_BASE}/agents/`, formData);
            }
            resetForm();
            fetchAgents();
        } catch (err) {
            console.error("Error saving agent:", err);
        }
    };

    const handleDelete = async (id, e) => {
        e.stopPropagation();
        if (!window.confirm("Are you sure you want to delete this agent?")) return;
        try {
            await axios.delete(`${API_BASE}/agents/${id}`);
            fetchAgents();
        } catch (err) {
            console.error("Error deleting agent:", err);
        }
    };

    const handleEdit = (agent, e) => {
        e.stopPropagation();
        setEditingAgent(agent);
        setFormData({
            name: agent.name,
            system_prompt: agent.system_prompt,
            model_selection: agent.model_selection
        });
        setShowForm(true);
    };

    const resetForm = () => {
        setFormData({ name: '', system_prompt: '', model_selection: 'gemini-2.0-flash' });
        setEditingAgent(null);
        setShowForm(false);
    };

    return (
        <div className="p-6 text-slate-100">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
                    Agent Workspace
                </h1>
                <button
                    onClick={() => {
                        if (showForm) resetForm();
                        else setShowForm(true);
                    }}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg transition-all shadow-lg shadow-blue-900/20"
                >
                    <Plus size={20} className={showForm ? 'rotate-45' : ''} />
                    {showForm ? 'Cancel' : 'Create Agent'}
                </button>
            </div>

            {showForm && (
                <form onSubmit={handleSubmit} className="mb-8 p-6 bg-slate-800/50 border border-blue-500/30 rounded-xl backdrop-blur-sm shadow-xl shadow-blue-900/10">
                    <h2 className="text-xl font-semibold mb-4 text-blue-400">
                        {editingAgent ? `Edit Agent: ${editingAgent.name}` : 'Create New AI Agent'}
                    </h2>
                    <div className="grid gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">Agent Name</label>
                            <input
                                type="text"
                                required
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">System Prompt</label>
                            <textarea
                                required
                                rows={3}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                                value={formData.system_prompt}
                                onChange={(e) => setFormData({ ...formData, system_prompt: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">Model Selection</label>
                            <select
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                                value={formData.model_selection}
                                onChange={(e) => setFormData({ ...formData, model_selection: e.target.value })}
                            >
                                <option value="gemini-1.5-flash">Gemini 1.5 Flash (Recommended)</option>
                                <option value="gemini-1.5-pro">Gemini 1.5 Pro</option>
                                <option value="gemini-2.0-flash-exp">Gemini 2.0 Flash (Experimental)</option>
                            </select>
                        </div>
                        <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 rounded-lg transition-all shadow-lg shadow-blue-900/20">
                            {editingAgent ? 'Save Changes' : 'Initialize Agent'}
                        </button>
                    </div>
                </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {agents.map((agent) => (
                    <div
                        key={agent.id}
                        className="group p-6 bg-slate-800/40 border border-slate-700/50 rounded-xl hover:border-blue-500/50 transition-all cursor-pointer hover:shadow-xl hover:shadow-blue-900/10"
                        onClick={() => onSelectAgent(agent)}
                    >
                        <div className="flex items-center gap-4 mb-4">
                            <div className="p-3 bg-blue-600/20 rounded-lg text-blue-400 group-hover:scale-110 transition-transform">
                                <Bot size={24} />
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold text-white">{agent.name}</h3>
                                <p className="text-xs text-slate-500 uppercase tracking-wider">{agent.model_selection}</p>
                            </div>
                        </div>
                        <p className="text-sm text-slate-400 line-clamp-2 mb-4 h-10">
                            {agent.system_prompt}
                        </p>
                        <div className="flex justify-between items-center text-slate-500 text-xs border-t border-slate-700/50 pt-4">
                            <span>Created {new Date(agent.created_at).toLocaleDateString()}</span>
                            <div className="flex gap-3">
                                <button
                                    onClick={(e) => handleEdit(agent, e)}
                                    className="p-1.5 hover:bg-blue-500/20 hover:text-blue-400 rounded-md transition-colors"
                                    title="Edit Agent"
                                >
                                    <Settings size={16} />
                                </button>
                                <button
                                    onClick={(e) => handleDelete(agent.id, e)}
                                    className="p-1.5 hover:bg-red-500/20 hover:text-red-400 rounded-md transition-colors"
                                    title="Delete Agent"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
