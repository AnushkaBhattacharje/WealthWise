import React from 'react';
import { X, Chrome, Sparkles, Shield, Cloud, History } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface Props {
  onClose: () => void;
}

const AuthModal: React.FC<Props> = ({ onClose }) => {
  const { signInWithGoogle, loading } = useAuth();

  const handleGoogle = async () => {
    await signInWithGoogle();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in-up">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-emerald-500 px-6 py-8 text-center relative">
          <button onClick={onClose} className="absolute top-4 right-4 text-white/70 hover:text-white">
            <X size={18} />
          </button>
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Sparkles size={28} className="text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-1">Sign in to WealthWise</h2>
          <p className="text-green-100 text-sm">Save your plan. Access it anywhere. Never lose progress.</p>
        </div>

        {/* Benefits */}
        <div className="px-6 py-5 space-y-3 border-b border-slate-100">
          {[
            { icon: Cloud, text: 'Your profile saved to the cloud — access from any device' },
            { icon: History, text: 'Last 10 sessions saved — restore any previous state in one click' },
            { icon: Shield, text: 'Your data is private — only you can see it, protected by row-level security' },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-start gap-3">
              <div className="w-8 h-8 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <Icon size={15} className="text-green-600" />
              </div>
              <p className="text-sm text-slate-600 leading-snug pt-1">{text}</p>
            </div>
          ))}
        </div>

        {/* Sign in buttons */}
        <div className="px-6 py-5 space-y-3">
          <button
            onClick={handleGoogle}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 py-3 px-4 border-2 border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all font-semibold text-slate-700 active:scale-95 disabled:opacity-50"
          >
            {/* Google logo SVG */}
            <svg width="20" height="20" viewBox="0 0 48 48">
              <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.1 29.3 35 24 35c-6.1 0-11-4.9-11-11s4.9-11 11-11c2.8 0 5.3 1 7.2 2.7l5.7-5.7C33.5 7.1 29 5 24 5 13 5 4 14 4 25s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/>
              <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 16 19 13 24 13c2.8 0 5.3 1 7.2 2.7l5.7-5.7C33.5 7.1 29 5 24 5 16.3 5 9.7 9 6.3 14.7z"/>
              <path fill="#4CAF50" d="M24 45c4.9 0 9.3-1.9 12.7-4.9l-5.9-5c-1.7 1.3-3.9 2-6.8 2-5.2 0-9.6-3.5-11.2-8.3l-6.6 5.1C9.5 41.3 16.3 45 24 45z"/>
              <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.4l5.9 5C36.9 39.3 44 34 44 25c0-1.3-.1-2.6-.4-3.9z"/>
            </svg>
            Continue with Google
          </button>

          <button onClick={onClose} className="w-full py-2.5 text-sm text-slate-400 hover:text-slate-600 transition-colors">
            Continue without signing in (data stays local only)
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
