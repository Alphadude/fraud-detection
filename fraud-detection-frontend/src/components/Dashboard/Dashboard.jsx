import React from 'react';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell
} from 'recharts';
import { AlertTriangle, ShieldCheck, Clock, Users, Activity } from 'lucide-react';
import useFraudStore from '../../context/fraudStore';

const COLORS = ['#3b82f6', '#ef4444', '#f59e0b', '#10b981', '#8b5cf6'];

const StatCard = ({ title, value, icon: Icon, color }) => (
    <div className="stat-card flex items-center gap-4">
        <div className={`p-4 rounded-xl bg-${color}-100 text-${color}-600`}>
            <Icon size={24} />
        </div>
        <div>
            <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">{title}</p>
            <p className="text-2xl font-bold text-slate-900">{value || 0}</p>
        </div>
    </div>
);

const Dashboard = () => {
    const { stats } = useFraudStore();

    if (!stats) return (
        <div className="flex items-center justify-center h-64">
            <Activity className="animate-spin text-blue-500" size={48} />
        </div>
    );

    const { totalFlagged, highSeverity, pending, fraudTypeDistribution, topFraudulentUsers } = stats;

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                    title="Total Flagged" 
                    value={totalFlagged} 
                    icon={AlertTriangle} 
                    color="blue" 
                />
                <StatCard 
                    title="High Severity" 
                    value={highSeverity} 
                    icon={ShieldCheck} 
                    color="red" 
                />
                <StatCard 
                    title="Pending Review" 
                    value={pending} 
                    icon={Clock} 
                    color="amber" 
                />
                <StatCard 
                    title="System Uptime" 
                    value={`${Math.floor(stats.serviceMetrics.uptime / 3600)}h`} 
                    icon={Activity} 
                    color="emerald" 
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Fraud Type Distribution */}
                <div className="glass p-8 rounded-2xl">
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                        <AlertTriangle className="text-blue-500" />
                        Fraud Type Distribution
                    </h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={fraudTypeDistribution}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="_id" axisLine={false} tickLine={false} />
                                <YAxis axisLine={false} tickLine={false} />
                                <Tooltip 
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                />
                                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Top Fraudulent Users */}
                <div className="glass p-8 rounded-2xl">
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                        <Users className="text-blue-500" />
                        Top At-Risk Users
                    </h3>
                    <div className="space-y-4">
                        {topFraudulentUsers.map((user, idx) => (
                            <div key={user._id} className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-sm font-bold text-slate-500">
                                        {idx + 1}
                                    </div>
                                    <span className="font-medium text-slate-700">{user._id}</span>
                                </div>
                                <span className="px-3 py-1 rounded-full bg-red-100 text-red-600 text-sm font-bold">
                                    {user.flagCount} flags
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
