import React from 'react';
import { History, RotateCcw, X, Clock } from 'lucide-react';
import { useAuth, type SessionSnapshot } from '../context/AuthContext';
import { formatWithCurrency } from '../utils/currencies';
import toast from 'react-hot-toast';

interface Props {
  onClose: () => void;
}

const HistoryPanel: React.FC<Props> = ({ onClose }) => {
  const { sessionHistory, restoreSession } = useAuth();

  const handleRestore = (snap: SessionSnapshot) => {
    restoreSession(snap);
    toast.success(`Restored session from ${snap.label}`);
    onClose();
  };

  const fmtAmount = (snap: SessionSnapshot) => {
    try {
      return formatWithCurrency(snap.snapshot.monthlySalary, snap.snapshot.currencyCode, snap.snapshot.locale, true);
    } catch {
      return String(snap.snapshot.monthlySalary);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg animate-fade-in-up">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <History size={18} className="text-green-600" />
            <h2 className="text-lg font-bold text-slate-800">Session History</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={18} />
          </button>
        </div>

        {/* Session list */}
        <div className="px-6 py-4 max-h-[420px] overflow-y-auto">
          {sessionHistory.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
              <History size={36} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">No saved sessions yet.</p>
              <p className="text-xs mt-1">Sessions are saved automatically as you use the app.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {sessionHistory.map((snap, i) => (
                <div key={snap.id}
                  className="flex items-center gap-4 p-4 rounded-xl border border-slate-100 hover:border-green-200 hover:bg-green-50/30 transition-all group">
                  {/* Index badge */}
                  <div className="w-8 h-8 rounded-lg bg-slate-100 group-hover:bg-green-100 flex items-center justify-center text-xs font-bold text-slate-500 group-hover:text-green-700 flex-shrink-0 transition-colors">
                    {i + 1}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="text-sm font-semibold text-slate-800 truncate">{snap.snapshot.name}</p>
                      {i === 0 && (
                        <span className="text-xs px-1.5 py-0.5 bg-green-100 text-green-700 rounded-full font-medium flex-shrink-0">
                          Latest
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock size={10} />
                        {snap.label}
                      </span>
                      <span>·</span>
                      <span>Salary: {fmtAmount(snap)}/mo</span>
                      <span>·</span>
                      <span>{snap.snapshot.goals?.length || 0} goals</span>
                    </div>
                  </div>

                  {/* Restore button */}
                  <button
                    onClick={() => handleRestore(snap)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-green-700 bg-green-100 hover:bg-green-200 rounded-lg transition-colors flex-shrink-0 opacity-0 group-hover:opacity-100"
                  >
                    <RotateCcw size={12} />
                    Restore
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 rounded-b-2xl">
          <p className="text-xs text-slate-400 text-center">
            Sessions are saved automatically every time you update your profile. Up to 10 sessions are kept.
          </p>
        </div>
      </div>
    </div>
  );
};

export default HistoryPanel;
