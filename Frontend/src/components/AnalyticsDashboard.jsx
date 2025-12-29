import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Activity, Zap, MessageSquare, Clock } from 'lucide-react';

const WS_URL = 'ws://localhost:8000/ws/metrics';

export default function AnalyticsDashboard() {
    const [metrics, setMetrics] = useState([]);
    const [currentMetrics, setCurrentMetrics] = useState({
        tokens_processed: 0,
        latency_ms: 0,
        message_count: 0
    });

    useEffect(() => {
        const ws = new WebSocket(WS_URL);

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            setCurrentMetrics(data);
            setMetrics(prev => {
                const newMetrics = [...prev, { ...data, time: new Date(data.timestamp).toLocaleTimeString() }];
                return newMetrics.slice(-20); // Keep last 20 data points
            });
        };

        return () => ws.close();
    }, []);

    return (
        <div className="space-y-6 text-slate-100">
            <h2 className="text-2xl font-bold mb-6">Real-time Performance</h2>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700 flex items-center gap-4">
                    <div className="p-3 bg-blue-600/20 text-blue-400 rounded-lg"><Zap size={20} /></div>
                    <div>
                        <p className="text-xs text-slate-500 uppercase font-bold">Latency</p>
                        <p className="text-2xl font-mono text-white">{currentMetrics.latency_ms}ms</p>
                    </div>
                </div>
                <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700 flex items-center gap-4">
                    <div className="p-3 bg-emerald-600/20 text-emerald-400 rounded-lg"><Activity size={20} /></div>
                    <div>
                        <p className="text-xs text-slate-500 uppercase font-bold">Tokens/sec</p>
                        <p className="text-2xl font-mono text-white">{currentMetrics.tokens_processed}</p>
                    </div>
                </div>
                <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-700 flex items-center gap-4">
                    <div className="p-3 bg-purple-600/20 text-purple-400 rounded-lg"><MessageSquare size={20} /></div>
                    <div>
                        <p className="text-xs text-slate-500 uppercase font-bold">Total Messages</p>
                        <p className="text-2xl font-mono text-white">{currentMetrics.message_count}</p>
                    </div>
                </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700 h-[300px]">
                    <h3 className="text-sm font-semibold text-slate-400 mb-4 flex items-center gap-2">
                        <Clock size={16} /> Latency Trend
                    </h3>
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={metrics}>
                            <defs>
                                <linearGradient id="colorLatency" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                            <XAxis dataKey="time" stroke="#64748b" fontSize={10} />
                            <YAxis stroke="#64748b" fontSize={10} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                                itemStyle={{ color: '#f8fafc' }}
                            />
                            <Area type="monotone" dataKey="latency_ms" stroke="#3b82f6" fillOpacity={1} fill="url(#colorLatency)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700 h-[300px]">
                    <h3 className="text-sm font-semibold text-slate-400 mb-4 flex items-center gap-2">
                        <Activity size={16} /> Token Processing
                    </h3>
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={metrics}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                            <XAxis dataKey="time" stroke="#64748b" fontSize={10} />
                            <YAxis stroke="#64748b" fontSize={10} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                                itemStyle={{ color: '#f8fafc' }}
                            />
                            <Line type="monotone" dataKey="tokens_processed" stroke="#10b981" strokeWidth={2} dot={false} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}
