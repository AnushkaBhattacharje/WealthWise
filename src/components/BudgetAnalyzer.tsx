import React, { useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Legend } from 'recharts';
import { useApp } from '../context/AppContext';
import { getTotalExpenses } from '../utils/calculations';
import { useCurrency } from '../hooks/useCurrency';
import { Edit3, Save, X } from 'lucide-react';
import type { ExpenseBreakdown } from '../types';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const EXPENSE_COLORS = [
  '#f87171', '#fb923c', '#fbbf24', '#a3e635', '#34d399',
  '#22d3ee', '#60a5fa', '#a78bfa', '#f472b6', '#94a3b8',
];

const EXPENSE_LABELS: Record<keyof ExpenseBreakdown, string> = {
  rent: 'Rent / Housing',
  groceries: 'Groceries',
  utilities: 'Utilities',
  transport: 'Transport',
  dining: 'Dining Out',
  entertainment: 'Entertainment',
  clothing: 'Clothing',
  healthcare: 'Healthcare',
  education: 'Education',
  miscellaneous: 'Miscellaneous',
};

const IDEAL_RATIOS: Record<keyof ExpenseBreakdown, number> = {
  rent: 30, groceries: 10, utilities: 5, transport: 8, dining: 5,
  entertainment: 3, clothing: 3, healthcare: 3, education: 5, miscellaneous: 5,
};

const BudgetAnalyzer: React.FC = () => {
  const { profile, updateProfile } = useApp();
  const { fmt } = useCurrency();
  const [editing, setEditing] = useState(false);
  const [tempExpenses, setTempExpenses] = useState<ExpenseBreakdown | null>(null);

  if (!profile) return null;

  const expenses = editing && tempExpenses ? tempExpenses : profile.monthlyExpenses;
  const totalExpenses = getTotalExpenses({ ...profile, monthlyExpenses: expenses });
  const keys = Object.keys(expenses) as (keyof ExpenseBreakdown)[];

  const pieData = keys.map((k, i) => ({
    name: EXPENSE_LABELS[k],
    value: expenses[k],
    color: EXPENSE_COLORS[i],
  })).filter(d => d.value > 0);

  const comparisonData = keys.map(k => ({
    category: EXPENSE_LABELS[k].split(' / ')[0],
    actual: Math.round((expenses[k] / profile.monthlySalary) * 100 * 10) / 10,
    ideal: IDEAL_RATIOS[k],
  })).filter(d => d.actual > 0 || d.ideal > 0);

  const startEdit = () => { setTempExpenses({ ...profile.monthlyExpenses }); setEditing(true); };
  const saveEdit = () => {
    if (tempExpenses) { updateProfile({ monthlyExpenses: tempExpenses }); toast.success('Budget updated!'); }
    setEditing(false); setTempExpenses(null);
  };
  const cancelEdit = () => { setEditing(false); setTempExpenses(null); };

  const updateTemp = (key: keyof ExpenseBreakdown, val: string) => {
    setTempExpenses(e => e ? { ...e, [key]: Number(val) || 0 } : null);
  };

  const savingsLeft = profile.monthlySalary - totalExpenses - profile.homeLoanEMI - profile.otherEMI;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between animate-fade-in-up">
        <div>
          <h1 className="section-title">Budget Analyzer</h1>
          <p className="section-subtitle">Understand where your money goes every month</p>
        </div>
        {!editing ? (
          <button onClick={startEdit} className="btn-secondary flex items-center gap-2">
            <Edit3 size={15} /> Edit Budget
          </button>
        ) : (
          <div className="flex gap-2">
            <button onClick={cancelEdit} className="btn-secondary flex items-center gap-2"><X size={15} /> Cancel</button>
            <button onClick={saveEdit} className="btn-primary flex items-center gap-2"><Save size={15} /> Save</button>
          </div>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4 animate-fade-in-up stagger-1">
        <div className="card text-center border-l-4 border-green-400">
          <p className="text-xs text-slate-400 mb-1">Monthly Income</p>
          <p className="text-2xl font-bold text-slate-800">{fmt(profile.monthlySalary)}</p>
        </div>
        <div className="card text-center border-l-4 border-red-400">
          <p className="text-xs text-slate-400 mb-1">Total Expenses + EMIs</p>
          <p className="text-2xl font-bold text-slate-800">{fmt(totalExpenses + profile.homeLoanEMI + profile.otherEMI)}</p>
          <p className="text-xs text-slate-400">{((totalExpenses + profile.homeLoanEMI + profile.otherEMI) / profile.monthlySalary * 100).toFixed(1)}% of income</p>
        </div>
        <div className={clsx('card text-center border-l-4', savingsLeft >= 0 ? 'border-blue-400' : 'border-red-500')}>
          <p className="text-xs text-slate-400 mb-1">Available to Save</p>
          <p className={clsx('text-2xl font-bold', savingsLeft >= 0 ? 'text-slate-800' : 'text-red-500')}>{fmt(savingsLeft)}</p>
          <p className="text-xs text-slate-400">{(savingsLeft / profile.monthlySalary * 100).toFixed(1)}% savings rate</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="card animate-fade-in-up stagger-2">
          <h2 className="text-lg font-bold text-slate-800 mb-4">Expense Breakdown</h2>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="w-48 h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                    {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                  <Tooltip formatter={(val: number) => fmt(val)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 space-y-1.5 w-full">
              {pieData.sort((a, b) => b.value - a.value).map((d, i) => (
                <div key={d.name} className="flex items-center gap-2 text-sm">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: d.color }} />
                  <span className="flex-1 text-slate-600 truncate">{d.name}</span>
                  <span className="font-semibold text-slate-800">{fmt(d.value)}</span>
                  <span className="text-slate-400 text-xs w-10 text-right">{(d.value / profile.monthlySalary * 100).toFixed(0)}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Actual vs Ideal */}
        <div className="card animate-fade-in-up stagger-3">
          <h2 className="text-lg font-bold text-slate-800 mb-4">Actual vs Ideal (% of income)</h2>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} layout="vertical" margin={{ left: -20 }}>
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="category" tick={{ fontSize: 10 }} width={70} />
                <Tooltip formatter={(v: number) => `${v}%`} />
                <Legend />
                <Bar dataKey="actual" name="Your %" fill="#f87171" radius={[0, 3, 3, 0]} />
                <Bar dataKey="ideal" name="Ideal %" fill="#4ade80" radius={[0, 3, 3, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Expense Details / Edit */}
      <div className="card animate-fade-in-up stagger-4">
        <h2 className="text-lg font-bold text-slate-800 mb-4">
          {editing ? 'Edit Monthly Expenses' : 'Expense Details & Recommendations'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {keys.map((key, i) => {
            const val = expenses[key];
            const pct = profile.monthlySalary > 0 ? (val / profile.monthlySalary) * 100 : 0;
            const ideal = IDEAL_RATIOS[key];
            const over = pct > ideal;
            return (
              <div key={key} className={clsx('p-3 rounded-xl border', over && val > 0 ? 'bg-red-50 border-red-100' : 'bg-slate-50 border-slate-100')}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium text-slate-700">{EXPENSE_LABELS[key]}</span>
                  {over && val > 0 && <span className="text-xs text-red-500 font-medium">↑ Above ideal {ideal}%</span>}
                </div>
                {editing ? (
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 text-sm">{profile?.currencyCode || ''}</span>
                    <input type="number" className="input-field py-1.5 text-sm flex-1"
                      value={tempExpenses?.[key] || ''} placeholder="0"
                      onChange={e => updateTemp(key, e.target.value)} />
                  </div>
                ) : (
                  <div>
                    <div className="flex justify-between text-sm">
                      <span className="font-bold text-slate-800">{fmt(val)}</span>
                      <span className={clsx('text-xs', over && val > 0 ? 'text-red-500' : 'text-slate-400')}>{pct.toFixed(1)}% of income</span>
                    </div>
                    <div className="progress-bar mt-1.5">
                      <div className="progress-fill" style={{ width: `${Math.min(100, pct / ideal * 100)}%`, backgroundColor: over ? '#f87171' : '#4ade80' }} />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 50/30/20 Rule analysis */}
      <div className="card animate-fade-in-up stagger-5">
        <h2 className="text-lg font-bold text-slate-800 mb-1">50/30/20 Rule Analysis</h2>
        <p className="text-sm text-slate-400 mb-4">The 50/30/20 rule: 50% needs, 30% wants, 20% savings</p>
        <div className="grid grid-cols-3 gap-4">
          {[
            {
              label: 'Needs (50%)', target: 0.5,
              actual: (profile.monthlyExpenses.rent + profile.monthlyExpenses.groceries + profile.monthlyExpenses.utilities + profile.monthlyExpenses.transport + profile.monthlyExpenses.healthcare + profile.homeLoanEMI) / profile.monthlySalary,
              color: '#3b82f6', items: 'Rent, Groceries, Transport, Healthcare'
            },
            {
              label: 'Wants (30%)', target: 0.3,
              actual: (profile.monthlyExpenses.dining + profile.monthlyExpenses.entertainment + profile.monthlyExpenses.clothing + profile.monthlyExpenses.miscellaneous) / profile.monthlySalary,
              color: '#f59e0b', items: 'Dining, Entertainment, Shopping'
            },
            {
              label: 'Savings (20%)', target: 0.2,
              actual: Math.max(0, savingsLeft) / profile.monthlySalary,
              color: '#22c55e', items: 'Investments, Emergency, Goals'
            },
          ].map(b => {
            const pct = (b.actual * 100).toFixed(1);
            const good = b.actual <= b.target + 0.03;
            return (
              <div key={b.label} className="text-center p-4 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-sm font-semibold text-slate-700 mb-1">{b.label}</p>
                <p className="text-2xl font-bold mb-1" style={{ color: good ? b.color : '#ef4444' }}>{pct}%</p>
                <p className="text-xs text-slate-400 mb-2">Target: {(b.target * 100).toFixed(0)}%</p>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${Math.min(100, b.actual / b.target * 100)}%`, backgroundColor: good ? b.color : '#ef4444' }} />
                </div>
                <p className="text-xs text-slate-400 mt-2">{b.items}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default BudgetAnalyzer;
