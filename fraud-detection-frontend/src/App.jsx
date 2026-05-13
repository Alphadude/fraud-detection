import React, { useState } from 'react';
import { LayoutDashboard, Map as MapIcon, Search, ShieldAlert, RefreshCcw } from 'lucide-react';
import Dashboard from './components/Dashboard/Dashboard';
import FraudHeatmap from './components/Map/FraudHeatmap';
import UserSearch from './components/Query/UserSearch';
import { useFraudData } from './hooks/useFraudData';
import useFraudStore from './context/fraudStore';

const App = () => {
    const [activeTab, setActiveTab] = useState('dashboard');
    const { refresh } = useFraudData();
    const { error, clearError } = useFraudStore();

    const tabs = [
        { id: 'dashboard', label: 'Analytics Dashboard', icon: LayoutDashboard },
        { id: 'heatmap', label: 'Fraud Hotspots', icon: MapIcon },
        { id: 'search', label: 'Review Center', icon: Search }
    ];

    return (
        <div className="min-h-screen pb-20">
            {/* Header */}
            <header className="glass sticky top-0 z-50 px-8 py-4 mb-8">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-600 rounded-xl text-white">
                            <ShieldAlert size={28} />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight text-slate-900">GuardianAI</h1>
                            <p className="text-xs font-medium text-slate-500 uppercase tracking-widest">Fraud Detection System</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <button 
                            onClick={refresh}
                            className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500"
                            title="Refresh Data"
                        >
                            <RefreshCcw size={20} />
                        </button>
                        <div className="h-8 w-[1px] bg-slate-200" />
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-blue-600 border-2 border-white shadow-sm">
                                AD
                            </div>
                            <div className="hidden sm:block">
                                <p className="text-sm font-bold text-slate-900">Admin Analyst</p>
                                <p className="text-xs text-emerald-500 font-medium">System Online</p>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-8">
                {/* Error Banner */}
                {error && (
                    <div className="mb-8 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl flex items-center justify-between animate-in slide-in-from-top duration-300">
                        <div className="flex items-center gap-3">
                            <ShieldAlert size={20} />
                            <span className="font-medium">{error}</span>
                        </div>
                        <button onClick={clearError} className="text-sm font-bold hover:underline">Dismiss</button>
                    </div>
                )}

                {/* Tab Navigation */}
                <nav className="flex gap-2 mb-8 p-1.5 bg-slate-100 w-fit rounded-2xl border border-slate-200">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 ${
                                    isActive 
                                    ? 'bg-white text-blue-600 shadow-sm' 
                                    : 'text-slate-500 hover:text-slate-900 hover:bg-white/50'
                                }`}
                            >
                                <Icon size={18} />
                                {tab.label}
                            </button>
                        );
                    })}
                </nav>

                {/* Tab Content */}
                <div className="mt-8">
                    {activeTab === 'dashboard' && <Dashboard />}
                    {activeTab === 'heatmap' && <FraudHeatmap />}
                    {activeTab === 'search' && <UserSearch />}
                </div>
            </main>

            {/* Footer */}
            <footer className="mt-20 py-8 border-t border-slate-200 text-center">
                <p className="text-sm text-slate-400 font-medium tracking-wide uppercase">
                    &copy; 2024 GuardianAI Financial Systems &bull; Enterprise Fraud Protection
                </p>
            </footer>
        </div>
    );
};

export default App;
