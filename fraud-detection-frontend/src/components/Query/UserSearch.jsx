import React, { useState } from 'react';
import { Search, ChevronDown, ChevronUp, AlertCircle, CheckCircle, Info } from 'lucide-react';
import useFraudStore from '../../context/fraudStore';

const UserSearch = () => {
    const [userId, setUserId] = useState('');
    const [expandedTx, setExpandedTx] = useState(null);
    const { fetchFlaggedByUser, flaggedTransactions, loading, resolveFraud } = useFraudStore();

    const handleSearch = (e) => {
        e.preventDefault();
        if (userId.trim()) {
            fetchFlaggedByUser(userId.trim());
        }
    };

    const handleResolve = async (txId, status) => {
        const notes = prompt('Resolution notes:');
        if (notes !== null) {
            await resolveFraud(txId, status, 'Admin', notes);
        }
    };

    return (
        <div className="space-y-6">
            <div className="glass p-6 rounded-2xl">
                <form onSubmit={handleSearch} className="flex gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                        <input 
                            type="text" 
                            placeholder="Search by User ID (e.g. user_123)" 
                            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                            value={userId}
                            onChange={(e) => setUserId(e.target.value)}
                        />
                    </div>
                    <button type="submit" className="btn-primary" disabled={loading}>
                        {loading ? 'Searching...' : 'Search'}
                    </button>
                </form>
            </div>

            {flaggedTransactions.length > 0 ? (
                <div className="space-y-4">
                    {flaggedTransactions.map((tx) => (
                        <div key={tx.transactionId} className="glass rounded-2xl overflow-hidden">
                            <div 
                                className="p-6 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors"
                                onClick={() => setExpandedTx(expandedTx === tx.transactionId ? null : tx.transactionId)}
                            >
                                <div className="flex items-center gap-6">
                                    <div className={`p-3 rounded-xl ${tx.resolutionStatus === 'PENDING' ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'}`}>
                                        {tx.resolutionStatus === 'PENDING' ? <AlertCircle /> : <CheckCircle />}
                                    </div>
                                    <div>
                                        <p className="font-bold text-slate-900">{tx.transactionId}</p>
                                        <p className="text-sm text-slate-500">{new Date(tx.timestamp).toLocaleString()}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-8">
                                    <div className="text-right">
                                        <p className="font-bold text-slate-900">${tx.amount.toLocaleString()}</p>
                                        <span className={`text-xs font-bold px-2 py-1 rounded-md ${
                                            tx.flags[0].severity === 'HIGH' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
                                        }`}>
                                            {tx.flags[0].severity}
                                        </span>
                                    </div>
                                    {expandedTx === tx.transactionId ? <ChevronUp /> : <ChevronDown />}
                                </div>
                            </div>

                            {expandedTx === tx.transactionId && (
                                <div className="p-6 bg-slate-50 border-t border-slate-100 animate-in slide-in-from-top-4 duration-300">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div>
                                            <h4 className="font-bold mb-4 flex items-center gap-2"><AlertCircle size={18} className="text-red-500"/> Fraud Flags</h4>
                                            <div className="space-y-3">
                                                {tx.flags.map((flag, i) => (
                                                    <div key={i} className="p-4 bg-white rounded-xl border border-slate-200">
                                                        <p className="font-bold text-slate-800 text-sm">{flag.type}</p>
                                                        <p className="text-sm text-slate-600 mt-1">{flag.message}</p>
                                                        {flag.details && (
                                                            <pre className="text-xs bg-slate-50 p-2 mt-2 rounded border border-slate-100 overflow-auto">
                                                                {JSON.stringify(flag.details, null, 2)}
                                                            </pre>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                        <div>
                                            <h4 className="font-bold mb-4 flex items-center gap-2"><Info size={18} className="text-blue-500"/> Resolution</h4>
                                            <div className="p-4 bg-white rounded-xl border border-slate-200">
                                                <p className="text-sm font-medium text-slate-500">Status</p>
                                                <p className="font-bold mb-4">{tx.resolutionStatus}</p>
                                                
                                                {tx.resolutionStatus === 'PENDING' ? (
                                                    <div className="flex gap-2">
                                                        <button 
                                                            onClick={() => handleResolve(tx.transactionId, 'FRAUD')}
                                                            className="flex-1 py-2 rounded-lg bg-red-600 text-white font-bold hover:bg-red-700 transition-colors"
                                                        >
                                                            Mark as Fraud
                                                        </button>
                                                        <button 
                                                            onClick={() => handleResolve(tx.transactionId, 'LEGITIMATE')}
                                                            className="flex-1 py-2 rounded-lg bg-emerald-600 text-white font-bold hover:bg-emerald-700 transition-colors"
                                                        >
                                                            Mark Legitimate
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="space-y-2">
                                                        <p className="text-sm"><span className="text-slate-500">Reviewed By:</span> {tx.reviewedBy}</p>
                                                        <p className="text-sm"><span className="text-slate-500">Notes:</span> {tx.notes}</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            ) : userId && !loading && (
                <div className="text-center p-12 glass rounded-2xl">
                    <p className="text-slate-500">No flagged transactions found for this user.</p>
                </div>
            )}
        </div>
    );
};

export default UserSearch;
