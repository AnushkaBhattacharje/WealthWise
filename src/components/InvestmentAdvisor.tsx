import React, { useState } from 'react';
import { TrendingUp, Lock, Zap, Shield, ChevronDown, ChevronUp, Star, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { investmentOptions, fdRates, getRecommendedInvestments } from '../utils/investmentData';
import { calculateSIPReturns, calculateFDMaturity } from '../utils/calculations';
import { useCurrency } from '../hooks/useCurrency';
import type { InvestmentOption } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import clsx from 'clsx';

const riskColors = { low: '#22c55e', medium: '#f59e0b', high: '#ef4444' };
const riskBg = { low: 'bg-green-100 text-green-700', medium: 'bg-yellow-100 text-yellow-700', high: 'bg-red-100 text-red-700' };

const InvestmentCard: React.FC<{ option: InvestmentOption; recommended?: boolean; monthlyAmount: number }> = ({ option, recommended, monthlyAmount }) => {
  const [expanded, setExpanded] = useState(false);
  const { fmt, fmtC } = useCurrency();
  const years10 = calculateSIPReturns(monthlyAmount, option.expectedReturn, 10);
  const years5 = calculateSIPReturns(monthlyAmount, option.expectedReturn, 5);
  const lumpsum5 = calculateFDMaturity(monthlyAmount * 12, option.expectedReturn, 5);

  return (
    <div className={clsx('card transition-all hover:shadow-md', recommended && 'border-2 border-green-400 bg-green-50/30')}>
      {recommended && (
        <div className="flex items-center gap-1.5 text-green-600 text-xs font-semibold mb-3">
          <Star size={13} fill="currentColor" /> Recommended for you
        </div>
      )}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-bold text-slate-800 text-sm leading-tight">{option.name}</h3>
          {option.provider && <p className="text-xs text-slate-400 mt-0.5">{option.provider}</p>}
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className={clsx('text-xs px-2 py-0.5 rounded-full font-medium', riskBg[option.riskLevel])}>
            {option.riskLevel} risk
          </span>
          {option.taxBenefit && (
            <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-purple-100 text-purple-700">
              80C benefit
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-3">
        <div className="text-center bg-white rounded-lg p-2 border border-slate-100">
          <p className="text-xs text-slate-400">Expected Return</p>
          <p className="font-bold text-green-600">{option.expectedReturn}%</p>
          <p className="text-xs text-slate-400">p.a.</p>
        </div>
        <div className="text-center bg-white rounded-lg p-2 border border-slate-100">
          <p className="text-xs text-slate-400">Min. Invest</p>
          <p className="font-bold text-slate-800 text-sm">{fmtC(option.minInvestment)}</p>
        </div>
        <div className="text-center bg-white rounded-lg p-2 border border-slate-100">
          <p className="text-xs text-slate-400">Lock-in</p>
          <p className="font-bold text-slate-800 text-sm">{option.lockInPeriod === 0 ? 'None' : `${option.lockInPeriod}Y`}</p>
        </div>
      </div>

      <p className="text-xs text-slate-500 mb-3 line-clamp-2">{option.description}</p>

      {expanded && (
        <div className="border-t border-slate-100 pt-3 mt-3 space-y-3">
          <p className="text-xs font-semibold text-slate-600">Projected growth at {fmtC(monthlyAmount)}/mo SIP:</p>
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-blue-50 rounded-lg p-2 text-center">
              <p className="text-xs text-blue-600">5 Year Value</p>
              <p className="font-bold text-blue-700">{fmtC(Math.round(years5))}</p>
              <p className="text-xs text-blue-400">Invested: {fmtC(monthlyAmount * 60)}</p>
            </div>
            <div className="bg-green-50 rounded-lg p-2 text-center">
              <p className="text-xs text-green-600">10 Year Value</p>
              <p className="font-bold text-green-700">{fmtC(Math.round(years10))}</p>
              <p className="text-xs text-green-400">Invested: {fmtC(monthlyAmount * 120)}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-2">
            <span className="text-xs text-slate-400">Suitable for:</span>
            {option.suitableFor.map(s => (
              <span key={s} className="text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full">{s}</span>
            ))}
          </div>
        </div>
      )}

      <button onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-center gap-1 text-xs text-green-600 font-medium mt-2 py-1.5 hover:bg-green-50 rounded-lg transition-colors">
        {expanded ? <><ChevronUp size={13} /> Less details</> : <><ChevronDown size={13} /> More details & projections</>}
      </button>
    </div>
  );
};

const InvestmentAdvisor: React.FC = () => {
  const { profile } = useApp();
  const { fmt, fmtC, symbol } = useCurrency();
  const [filter, setFilter] = useState<'all' | 'low' | 'medium' | 'high'>('all');
  const [monthlyBudget, setMonthlyBudget] = useState(5000);
  const [activeTab, setActiveTab] = useState<'recommended' | 'all' | 'fd'>('recommended');

  if (!profile) return null;

  const isIndia = profile.country === 'IN';
  const has80CRoom = isIndia && profile.section80CInvestments < 150000;
  const goalCategories = profile.goals.map(g => g.category);
  const recommended = getRecommendedInvestments(profile.riskProfile, goalCategories, has80CRoom);
  const filtered = filter === 'all' ? investmentOptions : investmentOptions.filter(o => o.riskLevel === filter);

  // Return comparison chart
  const comparisonData = investmentOptions.slice(0, 8).map(o => ({
    name: o.name.split(' ').slice(0, 2).join(' '),
    return: o.expectedReturn,
    color: riskColors[o.riskLevel],
  })).sort((a, b) => b.return - a.return);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="animate-fade-in-up">
        <h1 className="section-title">Investment Advisor</h1>
        <p className="section-subtitle">Personalized investment options based on your risk profile and goals</p>
      </div>

      {/* Risk Profile Banner */}
      <div className={clsx('card border-l-4 animate-fade-in-up stagger-1',
        profile.riskProfile === 'conservative' ? 'border-green-400 bg-green-50' :
          profile.riskProfile === 'moderate' ? 'border-yellow-400 bg-yellow-50' : 'border-red-400 bg-red-50')}>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-700">Your Risk Profile: <span className="capitalize font-bold">{profile.riskProfile}</span></p>
            <p className="text-xs text-slate-500 mt-0.5">
              {profile.riskProfile === 'conservative' ? 'Prioritizing capital safety. Recommending FDs, PPF, and debt instruments.' :
                profile.riskProfile === 'moderate' ? 'Balanced approach. Mix of equity and debt for steady growth.' :
                  'Growth-focused. Equity mutual funds and index funds for long-term wealth.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {!profile.hasEmergencyFund && <span className="text-xs px-3 py-1 bg-amber-100 text-amber-700 rounded-full font-medium">⚠️ Build emergency fund first</span>}
            {isIndia && has80CRoom && <span className="text-xs px-3 py-1 bg-purple-100 text-purple-700 rounded-full font-medium">💜 80C room: {fmt(150000 - profile.section80CInvestments)}</span>}
          </div>
        </div>
      </div>

      {/* Monthly Budget Slider */}
      <div className="card animate-fade-in-up stagger-2">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-slate-800">Monthly Investment Budget</h2>
          <span className="text-2xl font-bold text-green-600">{fmt(monthlyBudget)}</span>
        </div>
        <input type="range" min={500} max={100000} step={500} value={monthlyBudget}
          onChange={e => setMonthlyBudget(Number(e.target.value))}
          className="w-full cursor-pointer" />
        <div className="flex justify-between text-xs text-slate-400 mt-1">
          <span>{fmt(500)}</span><span>{fmtC(100000)}</span>
        </div>
      </div>

      {/* Return Comparison */}
      <div className="card animate-fade-in-up stagger-3">
        <h2 className="text-lg font-bold text-slate-800 mb-4">Return Comparison (% p.a.)</h2>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={comparisonData} margin={{ left: -20 }}>
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} domain={[0, 16]} />
              <Tooltip formatter={(v: number) => `${v}% p.a.`} />
              <Bar dataKey="return" radius={[4, 4, 0, 0]}>
                {comparisonData.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex gap-4 justify-center mt-2">
          {(['low', 'medium', 'high'] as const).map(r => (
            <div key={r} className="flex items-center gap-1.5 text-xs text-slate-500">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: riskColors[r] }} />
              {r} risk
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit animate-fade-in-up">
        {([
          { id: 'recommended', label: `Recommended (${recommended.length})` },
          { id: 'all', label: 'All Instruments' },
          { id: 'fd', label: 'FD Rates' },
        ] as const).map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            className={clsx('px-4 py-2 rounded-lg text-sm font-medium transition-all',
              activeTab === t.id ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700')}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Recommended */}
      {activeTab === 'recommended' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in-up">
          {recommended.map(opt => (
            <InvestmentCard key={opt.id} option={opt} recommended monthlyAmount={monthlyBudget} />
          ))}
        </div>
      )}

      {/* All Investments */}
      {activeTab === 'all' && (
        <div className="space-y-4 animate-fade-in-up">
          <div className="flex gap-2 flex-wrap">
            {(['all', 'low', 'medium', 'high'] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={clsx('px-4 py-1.5 rounded-full text-sm font-medium transition-all capitalize',
                  filter === f ? 'bg-green-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:border-green-300')}>
                {f === 'all' ? 'All' : `${f} risk`}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(opt => (
              <InvestmentCard key={opt.id} option={opt} monthlyAmount={monthlyBudget} />
            ))}
          </div>
        </div>
      )}

      {/* FD Rates Table */}
      {activeTab === 'fd' && (
        <div className="card animate-fade-in-up overflow-x-auto">
          <h2 className="text-lg font-bold text-slate-800 mb-1">Savings / Fixed Deposit Rates</h2>
          <p className="text-xs text-slate-400 mb-4">India bank FD rates (FY 2024-25) — rates subject to change</p>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 rounded-xl">
                <th className="text-left px-3 py-2.5 text-slate-600 font-semibold rounded-l-xl">Bank</th>
                <th className="text-left px-3 py-2.5 text-slate-600 font-semibold">Tenure</th>
                <th className="text-center px-3 py-2.5 text-slate-600 font-semibold">General Rate</th>
                <th className="text-center px-3 py-2.5 text-slate-600 font-semibold">Senior Rate</th>
                <th className="text-center px-3 py-2.5 text-slate-600 font-semibold rounded-r-xl">Min Amount</th>
              </tr>
            </thead>
            <tbody>
              {fdRates.map((fd, i) => (
                <tr key={i} className={clsx('border-b border-slate-50', i % 2 === 0 ? 'bg-white' : 'bg-slate-50/50')}>
                  <td className="px-3 py-2.5 font-medium text-slate-800">{fd.bank}</td>
                  <td className="px-3 py-2.5 text-slate-600">{fd.tenure}</td>
                  <td className="px-3 py-2.5 text-center">
                    <span className="font-bold text-green-600">{fd.generalRate}%</span>
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <span className="font-bold text-blue-600">{fd.seniorRate}%</span>
                  </td>
                  <td className="px-3 py-2.5 text-center text-slate-600">{fmt(fd.minAmount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs text-slate-400 mt-4 italic">* Rates are indicative. Always verify with the bank before investing.</p>
        </div>
      )}
    </div>
  );
};

export default InvestmentAdvisor;
