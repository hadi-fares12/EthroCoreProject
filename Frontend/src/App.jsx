import React, { useState } from 'react';
import AgentWorkspace from './components/AgentWorkspace';
import ChatInterface from './components/ChatInterface';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import { Layout, Brain, BarChart3, MessageSquare, Shield } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ error, errorInfo });
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-10 bg-slate-900 text-red-500 h-screen">
          <h1 className="text-3xl font-bold mb-4">Something went wrong.</h1>
          <pre className="bg-slate-800 p-4 rounded text-sm text-white overflow-auto">
            {this.state.error && this.state.error.toString()}
            <br />
            {this.state.errorInfo && this.state.errorInfo.componentStack}
          </pre>
        </div>
      );
    }

    return this.props.children;
  }
}

function MainApp() {
  const [activeTab, setActiveTab] = useState('workspace');
  const [selectedAgent, setSelectedAgent] = useState(null);

  const handleSelectAgent = (agent) => {
    setSelectedAgent(agent);
    setActiveTab('chat');
  };

  return (
    <div className="flex h-screen bg-[#0f172a] text-slate-200 font-sans selection:bg-blue-500/30">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900/50 border-r border-slate-800 flex flex-col backdrop-blur-xl">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Brain className="text-white" size={24} />
          </div>
          <span className="font-bold text-xl tracking-tight text-white">EthroCore</span>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          <button
            onClick={() => setActiveTab('workspace')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === 'workspace' ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20 shadow-inner' : 'text-slate-400 hover:bg-slate-800'
              }`}
          >
            <Layout size={20} />
            <span className="font-medium">Workspace</span>
          </button>

          <button
            onClick={() => setActiveTab('chat')}
            disabled={!selectedAgent}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === 'chat' ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20 shadow-inner' : 'text-slate-400 hover:bg-slate-800 disabled:opacity-30'
              }`}
          >
            <MessageSquare size={20} />
            <span className="font-medium">Direct Chat</span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === 'analytics' ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20 shadow-inner' : 'text-slate-400 hover:bg-slate-800'
              }`}
          >
            <BarChart3 size={20} />
            <span className="font-medium">Analytics</span>
          </button>
        </nav>

        <div className="p-4 mt-auto">
          <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-2 uppercase tracking-widest">
              <Shield size={12} /> System Status
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-sm text-slate-300">FastAPI Online</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-900 via-[#0f172a] to-[#0f172a]">
        <div className="max-w-6xl mx-auto p-8">
          {activeTab === 'workspace' && (
            <AgentWorkspace onSelectAgent={handleSelectAgent} />
          )}

          {activeTab === 'chat' && selectedAgent && (
            <div className="max-w-4xl mx-auto">
              <ChatInterface agent={selectedAgent} onBack={() => setActiveTab('workspace')} />
            </div>
          )}

          {activeTab === 'analytics' && (
            <AnalyticsDashboard />
          )}
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MainApp />
    </ErrorBoundary>
  );
}
