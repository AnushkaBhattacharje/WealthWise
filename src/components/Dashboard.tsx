import React from 'react';
import { TrendingUp, TrendingDown, AlertTriangle, ArrowRight, Lightbulb } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  calculateFinancialHealth, calculateMonthlyPlan,
  getScoreLabel, getTotalExpenses
} from '../utils/calculations';
import { useCurrency } from '../hooks/useCurrency';
import { RadialBarChart, RadialBar, ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import clsx from 'clsx';

const ScoreGauge: React.FC<{ score: number; label: string; size?: 'sm' | 'lg' }> = ({ score, label, size = 'sm' }) => {
  const { color } = getScoreLabel(score);
  const isLg = size === 'lg';
  const data = [{ value: score, fill: color }, { value: 100 - score, fill: '#f1f5f9' }];
  return (
    <div className={clsx('flex flex-col items-center', isLg ? 'gap-1' : 'gap-0.5')}>
      <div className={isLg ? 'w-32 h-32' : 'w-20 h-20'}>
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart cx="50%" cy="50%" innerRadius={isLg ? '60%' : '55%'} outerRadius="100%" startAngle={180} endAngle={0} data={data}>
            <RadialBar dataKey="value" cornerRadius={4} background={{ fill: '#f1f5f9' }} />
            <text x="50%" y="55%" textAnchor="middle" dominantBaseline="middle" style={{ fontSize: isLg ? 28 : 18, fontWeight: 700, fill: color }}>
              {score}
            </text>
          </RadialBarChart>
        </ResponsiveContainer>
      </div>
      <span className={clsx('font-medium text-slate-600 text-center', isLg ? 'text-sm' : 'text-xs')}>{label}</span>
    </div>
  );
};

const Dashboard: React.FC = () => {
  const { profile, setActiveTab } = useApp();
  const { fmt, fmtC } = useCurrency();
  if (!profile) return null;

  const health = calculateFinancialHealth(profile);
  const plan = calculateMonthlyPlan(profile);
  const { label: scoreLabel, color: scoreColor } = getScoreLabel(health.overall);
  const totalExpenses = getTotalExpenses(profile) + profile.homeLoanEMI + profile.otherEMI;
  const savingsRate = plan.availableForSaving > 0 ? (plan.availableForSaving / profile.monthlySalary) * 100 : 0;

  const expensePieData = [
    { name: 'Expenses', value: totalExpenses, color: '#f87171' },
    { name: 'Savings', value: Math.max(0, plan.availableForSaving), color: '#4ade80' },
  ];

  const subScores = [
    { key: 'savingsRate', label: 'Savings Rate', value: health.savingsRate },
    { key: 'emergencyFund', label: 'Emergency Fund', value: health.emergencyFund },
    { key: 'insurance', label: 'Insurance', value: health.insurance },
    { key: 'debtManagement', label: 'Debt Management', value: health.debtManagement },
    { key: 'investmentDiversity', label: 'Investment Div.', value: health.investmentDiversity },
    { key: 'taxEfficiency', label: 'Tax Efficiency', value: health.taxEfficiency },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="animate-fade-in-up">
        <h1 className="section-title">Good morning, {profile.name.split(' ')[0]} 👋</h1>
        <p className="section-subtitle">Here's your financial health overview for {new Date().toLocaleString(profile.locale || 'en-US', { month: 'long', year: 'numeric' })}</p>
      </div>

      {/* Top cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Monthly Salary', value: fmt(profile.monthlySalary), icon: '💰', trend: null, color: 'from-green-500 to-emerald-600' },
          { label: 'Total Expenses', value: fmt(totalExpenses), icon: '💳', trend: totalExpenses > profile.monthlySalary * 0.7 ? 'high' : null, color: 'from-red-400 to-rose-500' },
          { label: 'Can Save', value: fmt(Math.max(0, plan.availableForSaving)), icon: '🏦', trend: savingsRate < 20 ? 'low' : 'good', color: 'from-blue-500 to-indigo-600' },
          { label: 'Savings Rate', value: `${savingsRate.toFixed(1)}%`, icon: '📈', trend: savingsRate < 20 ? 'low' : 'good', color: 'from-purple-500 to-violet-600' },
        ].map((card, i) => (
          <div key={card.label} className={`card animate-fade-in-up stagger-${i + 1} relative overflow-hidden`}>
            <div className={`absolute top-0 right-0 w-20 h-20 rounded-bl-3xl bg-gradient-to-br ${card.color} opacity-10`} />
            <div className="text-2xl mb-2">{card.icon}</div>
            <p className="text-xs text-slate-400 font-medium">{card.label}</p>
            <p className="text-xl font-bold text-slate-800 mt-0.5">{card.value}</p>
            {card.trend === 'high' && <span className="text-xs text-red-500 flex items-center gap-1 mt-1"><TrendingUp size={12} />Above 70%</span>}
            {card.trend === 'low' && <span className="text-xs text-amber-500 flex items-center gap-1 mt-1"><TrendingDown size={12} />Below target</span>}
            {card.trend === 'good' && <span className="text-xs text-green-500 flex items-center gap-1 mt-1"><TrendingUp size={12} />On track</span>}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Financial Health Score */}
        <div className="card animate-fade-in-up stagger-2 col-span-1">
          <h2 className="text-lg font-bold text-slate-800 mb-4">Financial Health Score</h2>
          <div className="flex flex-col items-center mb-6">
            <div className="w-40 h-40">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart cx="50%" cy="55%" innerRadius="60%" outerRadius="90%" startAngle={180} endAngle={0}
                  data={[{ value: health.overall, fill: scoreColor }, { value: 100 - health.overall, fill: '#f1f5f9' }]}>
                  <RadialBar dataKey="value" cornerRadius={6} />
                  <text x="50%" y="55%" textAnchor="middle" dominantBaseline="middle"
                    style={{ fontSize: 36, fontWeight: 800, fill: scoreColor }}>{health.overall}</text>
                  <text x="50%" y="75%" textAnchor="middle" dominantBaseline="middle"
                    style={{ fontSize: 13, fontWeight: 600, fill: '#94a3b8' }}>{scoreLabel}</text>
                </RadialBarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="space-y-2.5">
            {subScores.map(s => {
              const { color } = getScoreLabel(s.value);
              return (
                <div key={s.key}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-600">{s.label}</span>
                    <span className="font-semibold" style={{ color }}>{s.value}</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${s.value}%`, backgroundColor: color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Income vs Expense + Allocation */}
        <div className="col-span-1 lg:col-span-2 space-y-6">
          {/* Income breakdown */}
          <div className="card animate-fade-in-up stagger-3">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Income Allocation</h2>
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="w-36 h-36 flex-shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={expensePieData} cx="50%" cy="50%" innerRadius={45} outerRadius={65} paddingAngle={4} dataKey="value">
                      {expensePieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                    </Pie>
                    <Tooltip formatter={(val: number) => fmt(val)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-3 w-full">
                {plan.allocations.slice(0, 4).map(a => (
                  <div key={a.category}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-slate-700">{a.category}</span>
                      <span className="text-slate-500">{fmt(a.amount)}</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${Math.min(100, a.percentage)}%`, backgroundColor: a.color }} />
                    </div>
                    {a.instrument && <p className="text-xs text-slate-400 mt-0.5">→ {a.instrument}</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Warnings & Tips */}
          {(plan.warnings.length > 0 || plan.tips.length > 0) && (
            <div className="card animate-fade-in-up stagger-4">
              <h2 className="text-lg font-bold text-slate-800 mb-4">Smart Insights</h2>
              <div className="space-y-2">
                {plan.warnings.map((w, i) => (
                  <div key={i} className="flex gap-3 p-3 bg-red-50 border border-red-100 rounded-xl">
                    <AlertTriangle size={16} className="text-red-500 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-red-700">{w}</p>
                  </div>
                ))}
                {plan.tips.map((t, i) => (
                  <div key={i} className="flex gap-3 p-3 bg-amber-50 border border-amber-100 rounded-xl">
                    <Lightbulb size={16} className="text-amber-500 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-amber-700">{t}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Goals Summary */}
      {profile.goals.length > 0 && (
        <div className="card animate-fade-in-up">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-800">Active Goals</h2>
            <button onClick={() => setActiveTab('goals')} className="text-green-600 text-sm font-medium flex items-center gap-1 hover:gap-2 transition-all">
              View all <ArrowRight size={14} />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {profile.goals.slice(0, 3).map(goal => {
              const progress = Math.min(100, (goal.currentSaved / goal.targetAmount) * 100);
              return (
                <div key={goal.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-semibold text-slate-800 text-sm">{goal.name}</p>
                    <span className={clsx('text-xs px-2 py-0.5 rounded-full font-medium',
                      goal.priority === 'high' ? 'bg-red-100 text-red-600' :
                        goal.priority === 'medium' ? 'bg-amber-100 text-amber-600' : 'bg-green-100 text-green-600')}>
                      {goal.priority}
                    </span>
                  </div>
                  <p className="text-lg font-bold text-slate-800">{fmtC(goal.targetAmount)}</p>
                  <p className="text-xs text-slate-400 mb-2">Target: {new Date(goal.targetDate).toLocaleDateString(profile.locale || 'en-US', { month: 'short', year: 'numeric' })}</p>
                  <div className="progress-bar">
                    <div className="progress-fill bg-green-500" style={{ width: `${progress}%` }} />
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{progress.toFixed(0)}% complete</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 animate-fade-in-up">
        {[
          { tab: 'budget', label: 'Analyze Budget', icon: '📊', color: 'hover:border-blue-300 hover:bg-blue-50' },
          { tab: 'goals', label: 'Manage Goals', icon: '🎯', color: 'hover:border-purple-300 hover:bg-purple-50' },
          { tab: 'investments', label: 'Get Investments', icon: '📈', color: 'hover:border-green-300 hover:bg-green-50' },
          { tab: 'tax', label: 'Optimize Tax', icon: '💸', color: 'hover:border-amber-300 hover:bg-amber-50' },
        ].map(action => (
          <button key={action.tab} onClick={() => setActiveTab(action.tab)}
            className={clsx('card text-center transition-all border-2 border-transparent cursor-pointer active:scale-95', action.color)}>
            <div className="text-3xl mb-2">{action.icon}</div>
            <p className="text-sm font-semibold text-slate-700">{action.label}</p>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
