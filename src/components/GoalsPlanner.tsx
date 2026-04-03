import React, { useState } from 'react';
import { Plus, Trash2, Edit3, Save, X, CheckCircle, TrendingUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { FinancialGoal } from '../types';
import {
  calculateGoalSIP, calculateSIPReturns,
  yearsMonthsFromNow
} from '../utils/calculations';
import { useCurrency } from '../hooks/useCurrency';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import clsx from 'clsx';
import toast from 'react-hot-toast';

const generateId = () => Math.random().toString(36).substr(2, 9);

const goalCategories = [
  { value: 'emergency', label: 'Emergency Fund', emoji: '🛡️' },
  { value: 'home', label: 'Buy a Home', emoji: '🏠' },
  { value: 'retirement', label: 'Retirement', emoji: '🏖️' },
  { value: 'education', label: 'Education', emoji: '🎓' },
  { value: 'vehicle', label: 'Vehicle', emoji: '🚗' },
  { value: 'travel', label: 'Travel', emoji: '✈️' },
  { value: 'wedding', label: 'Wedding', emoji: '💒' },
  { value: 'business', label: 'Business', emoji: '💼' },
  { value: 'other', label: 'Other', emoji: '🎯' },
];

const ASSUMED_RETURN = 10; // % p.a. for projections

const GoalCard: React.FC<{ goal: FinancialGoal; onDelete: () => void; onUpdate: (g: FinancialGoal) => void }> = ({ goal, onDelete, onUpdate }) => {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(goal);
  const { fmt, fmtC } = useCurrency();
  const cat = goalCategories.find(c => c.value === goal.category);
  const { totalMonths } = yearsMonthsFromNow(goal.targetDate);
  const progress = Math.min(100, (goal.currentSaved / goal.targetAmount) * 100);
  const monthlySIP = Math.max(0, calculateGoalSIP(goal.targetAmount, goal.currentSaved, ASSUMED_RETURN, totalMonths));
  const projectedData = Array.from({ length: Math.min(totalMonths, 60) + 1 }, (_, i) => ({
    month: i,
    value: Math.round(goal.currentSaved * Math.pow(1 + ASSUMED_RETURN / 100 / 12, i) + monthlySIP * ((Math.pow(1 + ASSUMED_RETURN / 100 / 12, i) - 1) / (ASSUMED_RETURN / 100 / 12))),
  }));

  const save = () => {
    onUpdate(form);
    setEditing(false);
    toast.success('Goal updated!');
  };

  if (editing) {
    return (
      <div className="card border-2 border-green-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-slate-800">Edit Goal</h3>
          <div className="flex gap-2">
            <button onClick={() => setEditing(false)} className="p-1.5 text-slate-400 hover:text-slate-600"><X size={16} /></button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <label className="label">Goal Name</label>
            <input className="input-field" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          </div>
          <div>
            <label className="label">Target Amount</label>
            <input className="input-field" type="number" value={form.targetAmount} onChange={e => setForm(f => ({ ...f, targetAmount: Number(e.target.value) }))} />
          </div>
          <div>
            <label className="label">Already Saved</label>
            <input className="input-field" type="number" value={form.currentSaved} onChange={e => setForm(f => ({ ...f, currentSaved: Number(e.target.value) }))} />
          </div>
          <div>
            <label className="label">Target Date</label>
            <input className="input-field" type="date" value={form.targetDate} onChange={e => setForm(f => ({ ...f, targetDate: e.target.value }))} />
          </div>
          <div>
            <label className="label">Priority</label>
            <select className="input-field" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value as any }))}>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          <button onClick={save} className="btn-primary flex items-center gap-2 flex-1 justify-center"><Save size={15} /> Save Goal</button>
          <button onClick={() => setEditing(false)} className="btn-secondary">Cancel</button>
        </div>
      </div>
    );
  }

  return (
    <div className="card hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-2xl">{cat?.emoji}</div>
          <div>
            <h3 className="font-bold text-slate-800">{goal.name}</h3>
            <span className={clsx('text-xs px-2 py-0.5 rounded-full font-medium',
              goal.priority === 'high' ? 'badge-high' : goal.priority === 'medium' ? 'badge-medium' : 'badge-low')}>
              {goal.priority} priority
            </span>
          </div>
        </div>
        <div className="flex gap-1">
          <button onClick={() => setEditing(true)} className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"><Edit3 size={14} /></button>
          <button onClick={onDelete} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={14} /></button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-3 text-center">
        <div className="bg-slate-50 rounded-lg p-2">
          <p className="text-xs text-slate-400">Target</p>
          <p className="font-bold text-slate-800 text-sm">{fmtC(goal.targetAmount)}</p>
        </div>
        <div className="bg-green-50 rounded-lg p-2">
          <p className="text-xs text-green-600">Saved</p>
          <p className="font-bold text-green-700 text-sm">{fmtC(goal.currentSaved)}</p>
        </div>
        <div className="bg-blue-50 rounded-lg p-2">
          <p className="text-xs text-blue-600">SIP Needed</p>
          <p className="font-bold text-blue-700 text-sm">{fmtC(Math.round(monthlySIP))}/mo</p>
        </div>
      </div>

      <div className="mb-3">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-slate-500">Progress</span>
          <span className="font-medium text-slate-700">{progress.toFixed(1)}%</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill bg-green-500" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
        <span>Target: {new Date(goal.targetDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
        <span>{totalMonths} months remaining</span>
      </div>

      {/* Mini projection chart */}
      <div className="h-20">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={projectedData} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id={`grad-${goal.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area type="monotone" dataKey="value" stroke="#22c55e" strokeWidth={2} fill={`url(#grad-${goal.id})`} dot={false} />
            <Tooltip formatter={(v: number) => fmt(v)} labelFormatter={l => `Month ${l}`} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {progress >= 100 && (
        <div className="flex items-center gap-2 mt-2 text-green-600 text-sm font-medium">
          <CheckCircle size={16} /> Goal Achieved!
        </div>
      )}
    </div>
  );
};

const GoalsPlanner: React.FC = () => {
  const { profile, updateProfile } = useApp();
  const { fmt, fmtC } = useCurrency();
  const [showAdd, setShowAdd] = useState(false);
  const [newGoal, setNewGoal] = useState({ name: '', targetAmount: '', targetDate: '', category: 'other', priority: 'medium', currentSaved: '' });

  if (!profile) return null;

  const addGoal = () => {
    if (!newGoal.name || !newGoal.targetAmount) return;
    const goal: FinancialGoal = {
      id: generateId(),
      name: newGoal.name,
      targetAmount: Number(newGoal.targetAmount),
      currentSaved: Number(newGoal.currentSaved) || 0,
      targetDate: newGoal.targetDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      priority: newGoal.priority as any,
      category: newGoal.category as any,
    };
    updateProfile({ goals: [...profile.goals, goal] });
    setNewGoal({ name: '', targetAmount: '', targetDate: '', category: 'other', priority: 'medium', currentSaved: '' });
    setShowAdd(false);
    toast.success('Goal added!');
  };

  const deleteGoal = (id: string) => {
    updateProfile({ goals: profile.goals.filter(g => g.id !== id) });
    toast.success('Goal removed');
  };

  const updateGoal = (updated: FinancialGoal) => {
    updateProfile({ goals: profile.goals.map(g => g.id === updated.id ? updated : g) });
  };

  const totalNeeded = profile.goals.reduce((s, g) => s + g.targetAmount, 0);
  const totalSaved = profile.goals.reduce((s, g) => s + g.currentSaved, 0);
  const totalMonthlySIP = profile.goals.reduce((s, g) => {
    const { totalMonths } = yearsMonthsFromNow(g.targetDate);
    return s + Math.max(0, calculateGoalSIP(g.targetAmount, g.currentSaved, ASSUMED_RETURN, totalMonths));
  }, 0);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between animate-fade-in-up">
        <div>
          <h1 className="section-title">Goals Planner</h1>
          <p className="section-subtitle">Plan and track your financial milestones</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2">
          <Plus size={16} /> Add Goal
        </button>
      </div>

      {/* Summary */}
      {profile.goals.length > 0 && (
        <div className="grid grid-cols-3 gap-4 animate-fade-in-up stagger-1">
          <div className="card text-center border-t-4 border-blue-400">
            <p className="text-xs text-slate-400 mb-1">Total Target</p>
            <p className="text-xl font-bold text-slate-800">{fmtC(totalNeeded)}</p>
          </div>
          <div className="card text-center border-t-4 border-green-400">
            <p className="text-xs text-slate-400 mb-1">Total Saved</p>
            <p className="text-xl font-bold text-green-600">{fmtC(totalSaved)}</p>
          </div>
          <div className="card text-center border-t-4 border-purple-400">
            <p className="text-xs text-slate-400 mb-1">Monthly SIP Required</p>
            <p className="text-xl font-bold text-purple-600">{fmt(Math.round(totalMonthlySIP))}</p>
          </div>
        </div>
      )}

      {/* Add Goal Form */}
      {showAdd && (
        <div className="card border-2 border-green-200 animate-fade-in-up">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-800">New Goal</h2>
            <button onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="label">Goal Name</label>
              <input className="input-field" placeholder="e.g. Buy a house in Mumbai" value={newGoal.name} onChange={e => setNewGoal(g => ({ ...g, name: e.target.value }))} />
            </div>
            <div>
              <label className="label">Target Amount</label>
              <input className="input-field" type="number" placeholder="5000000" value={newGoal.targetAmount} onChange={e => setNewGoal(g => ({ ...g, targetAmount: e.target.value }))} />
            </div>
            <div>
              <label className="label">Already Saved</label>
              <input className="input-field" type="number" placeholder="0" value={newGoal.currentSaved} onChange={e => setNewGoal(g => ({ ...g, currentSaved: e.target.value }))} />
            </div>
            <div>
              <label className="label">Target Date</label>
              <input className="input-field" type="date" value={newGoal.targetDate} onChange={e => setNewGoal(g => ({ ...g, targetDate: e.target.value }))} />
            </div>
            <div>
              <label className="label">Category</label>
              <select className="input-field" value={newGoal.category} onChange={e => setNewGoal(g => ({ ...g, category: e.target.value }))}>
                {goalCategories.map(c => <option key={c.value} value={c.value}>{c.emoji} {c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Priority</label>
              <select className="input-field" value={newGoal.priority} onChange={e => setNewGoal(g => ({ ...g, priority: e.target.value }))}>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <button onClick={addGoal} className="btn-primary flex-1 flex items-center justify-center gap-2">
              <Plus size={16} /> Add Goal
            </button>
            <button onClick={() => setShowAdd(false)} className="btn-secondary">Cancel</button>
          </div>
        </div>
      )}

      {/* Goals Grid */}
      {profile.goals.length === 0 && !showAdd ? (
        <div className="card text-center py-16 animate-fade-in-up">
          <div className="text-6xl mb-4">🎯</div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">No Goals Yet</h3>
          <p className="text-slate-400 mb-6">Start by adding your first financial goal — home, retirement, travel, or anything else!</p>
          <button onClick={() => setShowAdd(true)} className="btn-primary inline-flex items-center gap-2">
            <Plus size={16} /> Add Your First Goal
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {profile.goals.map(goal => (
            <GoalCard key={goal.id} goal={goal} onDelete={() => deleteGoal(goal.id)} onUpdate={updateGoal} />
          ))}
        </div>
      )}
    </div>
  );
};

export default GoalsPlanner;
