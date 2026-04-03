import React, { useState } from 'react';
import { calculateTax } from '../utils/calculations';
import { useApp } from '../context/AppContext';
import { useCurrency } from '../hooks/useCurrency';
import { getCountryByCode } from '../utils/currencies';
import { CheckCircle, AlertCircle, TrendingDown } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import clsx from 'clsx';
import toast from 'react-hot-toast';

// Generic tax tips by country
const TAX_TIPS: Record<string, { tip: string; detail: string; icon: string }[]> = {
  IN: [
    { tip: 'Max out Section 80C (₹1.5L)', detail: 'PPF, ELSS, NSC, LIC premium all qualify', icon: '💜' },
    { tip: 'Invest in NPS for extra ₹50K', detail: 'Section 80CCD(1B) — over and above 80C limit', icon: '🏦' },
    { tip: 'Get health insurance (80D)', detail: 'Up to ₹25K deduction for self + family', icon: '🏥' },
    { tip: 'Claim HRA if you pay rent', detail: 'Submit rent receipts to employer to reduce TDS', icon: '🏠' },
    { tip: 'Use both old and new regime', detail: 'Calculate both before filing to choose optimally', icon: '📊' },
    { tip: 'Invest in ELSS via SIP', detail: 'Lowest lock-in (3Y) in 80C + best return potential', icon: '📈' },
  ],
  US: [
    { tip: 'Max out 401(k) contributions', detail: '$23,000 limit for 2024 — reduces taxable income', icon: '💜' },
    { tip: 'Contribute to an IRA / Roth IRA', detail: 'Up to $7,000/year in tax-advantaged savings', icon: '🏦' },
    { tip: 'Use an HSA if eligible', detail: 'Triple tax advantage for healthcare savings', icon: '🏥' },
    { tip: 'Claim mortgage interest deduction', detail: 'Itemize if above standard deduction threshold', icon: '🏠' },
    { tip: 'Harvest tax losses in your portfolio', detail: 'Offset capital gains with losing investments', icon: '📉' },
    { tip: 'Defer income to lower tax brackets', detail: 'Consider timing bonuses and freelance income', icon: '📅' },
  ],
  GB: [
    { tip: 'Max ISA allowance (£20,000/yr)', detail: 'Tax-free growth — use it before April each year', icon: '💜' },
    { tip: 'Contribute to workplace pension', detail: 'Employer match + tax relief = free money', icon: '🏦' },
    { tip: 'Use your personal allowance', detail: 'First £12,570 is tax free in 2024/25', icon: '🏠' },
    { tip: 'Claim Marriage Allowance', detail: 'Transfer unused personal allowance to spouse', icon: '💒' },
    { tip: 'Claim Gift Aid on donations', detail: 'Charity donations qualify for basic rate relief', icon: '❤️' },
    { tip: 'Consider SIPP for retirement', detail: 'Self-invested personal pension with tax relief', icon: '🏖️' },
  ],
  CA: [
    { tip: 'Max RRSP contribution (18% of income)', detail: 'Tax-deductible contributions reduce income now', icon: '💜' },
    { tip: 'Contribute to TFSA (up to $7,000/yr)', detail: 'Tax-free growth — withdraw anytime', icon: '🏦' },
    { tip: 'Claim home office expenses', detail: 'Working from home? Deduct a portion of costs', icon: '🏠' },
    { tip: 'Use the basic personal amount', detail: 'First ~$15,705 federally is tax-free', icon: '📋' },
    { tip: 'Pension income splitting', detail: 'Split eligible pension income with lower-income spouse', icon: '💒' },
    { tip: 'RESP for children education', detail: 'Govt contributes 20% match (CESG) on first $2,500', icon: '🎓' },
  ],
  AU: [
    { tip: 'Maximize concessional super contributions ($27,500)', detail: 'Taxed at 15% vs your marginal rate', icon: '💜' },
    { tip: 'Salary sacrifice into super', detail: 'Reduce taxable income, boost retirement savings', icon: '🏦' },
    { tip: 'Claim work-related deductions', detail: 'Tools, uniforms, training courses all deductible', icon: '💼' },
    { tip: 'Negative gearing on investment property', detail: 'Net rental losses reduce taxable income', icon: '🏠' },
    { tip: 'CGT discount on long-term assets', detail: '50% CGT discount if held over 12 months', icon: '📈' },
    { tip: 'Offset gains with losses', detail: 'Capital losses reduce capital gains tax', icon: '📉' },
  ],
  DEFAULT: [
    { tip: 'Maximize pension/retirement contributions', detail: 'Contributions are often tax-deductible or tax-free growth', icon: '🏦' },
    { tip: 'Claim all eligible deductions', detail: 'Work expenses, education, and professional fees', icon: '📋' },
    { tip: 'Invest in tax-advantaged accounts', detail: 'Use your country\'s equivalent of ISA, 401k, or RRSP', icon: '💜' },
    { tip: 'Hold investments for long-term', detail: 'Many countries offer reduced capital gains tax for long holds', icon: '📈' },
    { tip: 'Document everything', detail: 'Keep receipts for all potentially deductible expenses', icon: '🗂️' },
    { tip: 'Consult a local tax advisor', detail: 'Country-specific rules can save thousands annually', icon: '💼' },
  ],
};

const TaxOptimizer: React.FC = () => {
  const { profile, updateProfile } = useApp();
  const { fmt } = useCurrency();
  const country = profile?.country || 'IN';
  const countryData = getCountryByCode(country);
  const isIndia = country === 'IN';

  const [regime, setRegime] = useState<'old' | 'new'>(profile?.taxRegime || 'new');
  const [edits, setEdits] = useState({
    section80C: profile?.section80CInvestments || 0,
    hasHealthInsurance: profile?.hasHealthInsurance || false,
    rentPaid: profile?.monthlyExpenses.rent || 0,
  });
  const [genericDeductions, setGenericDeductions] = useState(0);

  if (!profile) return null;

  const annualIncome = profile.monthlySalary * 12;
  const tips = TAX_TIPS[country] || TAX_TIPS.DEFAULT;

  // India-specific calculations
  const oldCalc = isIndia ? calculateTax({ ...profile, section80CInvestments: edits.section80C, hasHealthInsurance: edits.hasHealthInsurance, monthlyExpenses: { ...profile.monthlyExpenses, rent: edits.rentPaid } }, 'old') : null;
  const newCalc = isIndia ? calculateTax({ ...profile }, 'new') : null;
  const currentCalc = isIndia ? (regime === 'old' ? oldCalc! : newCalc!) : null;
  const betterRegime = isIndia && oldCalc && newCalc ? (oldCalc.taxPayable <= newCalc.taxPayable ? 'old' : 'new') : null;
  const savings = isIndia && oldCalc && newCalc ? Math.abs(oldCalc.taxPayable - newCalc.taxPayable) : 0;

  // Generic approximate tax (for non-India countries)
  const genericTaxableIncome = Math.max(0, annualIncome - genericDeductions);
  const estimatedTaxRate = genericTaxableIncome < 50000 ? 0.10 : genericTaxableIncome < 100000 ? 0.22 : genericTaxableIncome < 200000 ? 0.32 : 0.37;
  const estimatedTax = genericTaxableIncome * estimatedTaxRate;

  const compareData = isIndia && oldCalc && newCalc ? [
    { name: 'Old Regime', tax: Math.round(oldCalc.taxPayable), color: oldCalc.taxPayable > newCalc.taxPayable ? '#f87171' : '#4ade80' },
    { name: 'New Regime', tax: Math.round(newCalc.taxPayable), color: newCalc.taxPayable > oldCalc.taxPayable ? '#f87171' : '#4ade80' },
  ] : [];

  const deductions = isIndia && oldCalc ? [
    { label: 'Standard Deduction', amount: oldCalc.standardDeduction, available: true, maxAmount: 75000 },
    { label: `${countryData.taxTerms.deduction1}`, amount: oldCalc.section80C, available: true, maxAmount: 150000, editable: true },
    { label: `${countryData.taxTerms.deduction2}`, amount: oldCalc.section80D, available: oldCalc.section80D > 0, maxAmount: 25000 },
    { label: 'HRA Exemption', amount: oldCalc.hraExemption, available: oldCalc.hraExemption > 0, maxAmount: undefined },
    { label: `${countryData.taxTerms.retirementAccount} (Extra deduction)`, amount: 0, available: false, maxAmount: 50000, note: `Invest in ${countryData.taxTerms.pensionScheme} for extra deduction` },
  ] : [];

  const save80C = (val: string) => {
    const v = Math.min(150000, Number(val) || 0);
    setEdits(e => ({ ...e, section80C: v }));
    updateProfile({ section80CInvestments: v });
    toast.success('Updated!');
  };

  const taxSlabs = regime === 'new' ? [
    { range: `Up to ${fmt(300000)}`, rate: '0%', applicable: annualIncome > 300000 },
    { range: `${fmt(300000)} – ${fmt(700000)}`, rate: '5%', applicable: annualIncome > 300000 },
    { range: `${fmt(700000)} – ${fmt(1000000)}`, rate: '10%', applicable: annualIncome > 700000 },
    { range: `${fmt(1000000)} – ${fmt(1200000)}`, rate: '15%', applicable: annualIncome > 1000000 },
    { range: `${fmt(1200000)} – ${fmt(1500000)}`, rate: '20%', applicable: annualIncome > 1200000 },
    { range: `Above ${fmt(1500000)}`, rate: '30%', applicable: annualIncome > 1500000 },
  ] : [
    { range: `Up to ${fmt(250000)}`, rate: '0%', applicable: annualIncome > 250000 },
    { range: `${fmt(250000)} – ${fmt(500000)}`, rate: '5%', applicable: annualIncome > 250000 },
    { range: `${fmt(500000)} – ${fmt(1000000)}`, rate: '20%', applicable: annualIncome > 500000 },
    { range: `Above ${fmt(1000000)}`, rate: '30%', applicable: annualIncome > 1000000 },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="animate-fade-in-up">
        <h1 className="section-title">Tax Optimizer</h1>
        <p className="section-subtitle">
          Minimize your tax liability — {countryData.flag} {countryData.name} · Filing: {countryData.taxTerms.taxFiling}
        </p>
      </div>

      {/* India: Old vs New Regime */}
      {isIndia && oldCalc && newCalc && (
        <div className="card animate-fade-in-up stagger-1">
          <h2 className="text-lg font-bold text-slate-800 mb-4">Old vs New Tax Regime</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            <div className={clsx('p-4 rounded-xl border-2 cursor-pointer transition-all', regime === 'new' ? 'border-green-400 bg-green-50' : 'border-slate-200')} onClick={() => setRegime('new')}>
              <p className="font-bold text-slate-800 mb-1">New Regime</p>
              <p className="text-2xl font-bold text-slate-800">{fmt(Math.round(newCalc.taxPayable))}</p>
              <p className="text-xs text-slate-400 mt-1">Effective rate: {newCalc.effectiveTaxRate.toFixed(1)}%</p>
              {betterRegime === 'new' && <span className="text-xs text-green-600 font-medium mt-2 block">✓ Better for you</span>}
            </div>
            <div className="flex items-center justify-center">
              <div className="h-48">
                <ResponsiveContainer width={120} height="100%">
                  <BarChart data={compareData}>
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => fmtShort(v, annualIncome)} />
                    <Tooltip formatter={(v: number) => fmt(v)} />
                    <Bar dataKey="tax" radius={[4, 4, 0, 0]}>
                      {compareData.map((d, i) => <Cell key={i} fill={d.color} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className={clsx('p-4 rounded-xl border-2 cursor-pointer transition-all', regime === 'old' ? 'border-green-400 bg-green-50' : 'border-slate-200')} onClick={() => setRegime('old')}>
              <p className="font-bold text-slate-800 mb-1">Old Regime</p>
              <p className="text-2xl font-bold text-slate-800">{fmt(Math.round(oldCalc.taxPayable))}</p>
              <p className="text-xs text-slate-400 mt-1">Effective rate: {oldCalc.effectiveTaxRate.toFixed(1)}%</p>
              {betterRegime === 'old' && <span className="text-xs text-green-600 font-medium mt-2 block">✓ Better for you</span>}
            </div>
          </div>
          <div className={clsx('p-4 rounded-xl flex items-center gap-3',
            betterRegime === 'new' ? 'bg-green-50 border border-green-200' : 'bg-amber-50 border border-amber-200')}>
            <TrendingDown size={20} className={betterRegime === 'new' ? 'text-green-600' : 'text-amber-600'} />
            <p className="text-sm font-medium text-slate-700">
              The <strong>{betterRegime === 'new' ? 'New' : 'Old'} Regime</strong> saves you{' '}
              <strong className="text-green-700">{fmt(Math.round(savings))}</strong> per year!
            </p>
          </div>
        </div>
      )}

      {/* Non-India: Generic Tax Overview */}
      {!isIndia && (
        <div className="card animate-fade-in-up stagger-1">
          <h2 className="text-lg font-bold text-slate-800 mb-4">Tax Overview — {countryData.name}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div className="p-4 bg-slate-50 rounded-xl">
              <p className="text-sm text-slate-500 mb-1">Annual Gross Income</p>
              <p className="text-2xl font-bold text-slate-800">{fmt(annualIncome)}</p>
            </div>
            <div className="p-4 bg-green-50 rounded-xl">
              <label className="text-sm text-green-600 font-medium">Estimated Annual Deductions</label>
              <input type="number" className="input-field mt-1 py-2" placeholder="0"
                value={genericDeductions || ''} onChange={e => setGenericDeductions(Number(e.target.value) || 0)} />
            </div>
            <div className="p-4 bg-blue-50 rounded-xl">
              <p className="text-sm text-blue-600 mb-1">Taxable Income</p>
              <p className="text-2xl font-bold text-blue-700">{fmt(genericTaxableIncome)}</p>
            </div>
            <div className="p-4 bg-red-50 rounded-xl">
              <p className="text-sm text-red-500 mb-1">Approximate Tax (indicative)</p>
              <p className="text-2xl font-bold text-red-600">{fmt(Math.round(estimatedTax))}</p>
              <p className="text-xs text-red-300 mt-1">Effective rate: ~{(estimatedTaxRate * 100).toFixed(0)}% · Consult a local tax advisor</p>
            </div>
          </div>
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-700">
            💡 Tax laws in <strong>{countryData.name}</strong> are complex. The figures above are simplified estimates.
            Key accounts: <strong>{countryData.taxTerms.retirementAccount}</strong> · Pension: <strong>{countryData.taxTerms.pensionScheme}</strong>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* India: Tax Calculation Breakdown */}
        {isIndia && currentCalc && (
          <div className="card animate-fade-in-up stagger-2">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Tax Calculation ({regime === 'new' ? 'New' : 'Old'} Regime)</h2>
            <div className="space-y-3">
              {[
                { label: 'Gross Annual Income', value: currentCalc.grossIncome, highlight: false },
                { label: '− Standard Deduction', value: -currentCalc.standardDeduction, highlight: false },
                ...(regime === 'old' ? [
                  { label: `− ${countryData.taxTerms.deduction1}`, value: -currentCalc.section80C, highlight: false },
                  { label: `− ${countryData.taxTerms.deduction2}`, value: -currentCalc.section80D, highlight: false },
                  { label: '− HRA Exemption', value: -currentCalc.hraExemption, highlight: false },
                ] : []),
                { label: '= Taxable Income', value: currentCalc.taxableIncome, highlight: true },
                { label: 'Tax Payable', value: currentCalc.taxPayable, highlight: true, green: true },
              ].map((row, i) => (
                <div key={i} className={clsx('flex justify-between py-2', row.highlight ? 'border-t border-b border-slate-200 font-semibold' : 'border-b border-slate-50')}>
                  <span className="text-slate-600 text-sm">{row.label}</span>
                  <span className={clsx('text-sm font-semibold', (row as any).green ? 'text-red-600' : row.value < 0 ? 'text-green-600' : 'text-slate-800')}>
                    {row.value < 0 ? `−${fmt(-row.value)}` : fmt(row.value)}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 bg-slate-50 rounded-xl">
              <p className="text-xs text-slate-500">Monthly tax: <strong>{fmt(Math.round(currentCalc.taxPayable / 12))}</strong></p>
              <p className="text-xs text-slate-500 mt-0.5">Effective tax rate: <strong>{currentCalc.effectiveTaxRate.toFixed(2)}%</strong></p>
            </div>
          </div>
        )}

        {/* India: Tax Slabs */}
        {isIndia && (
          <div className="card animate-fade-in-up stagger-3">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Tax Slabs ({regime === 'new' ? 'New' : 'Old'} Regime)</h2>
            <div className="space-y-2">
              {taxSlabs.map((slab, i) => (
                <div key={i} className={clsx('flex items-center justify-between p-3 rounded-xl',
                  slab.applicable ? 'bg-slate-50 border border-slate-100' : 'opacity-40')}>
                  <span className="text-sm text-slate-600">{slab.range}</span>
                  <span className={clsx('font-bold text-sm px-3 py-0.5 rounded-full',
                    slab.rate === '0%' ? 'bg-green-100 text-green-700' :
                      slab.rate === '5%' ? 'bg-yellow-100 text-yellow-700' :
                        slab.rate === '10%' ? 'bg-orange-100 text-orange-700' :
                          'bg-red-100 text-red-700')}>{slab.rate}</span>
                </div>
              ))}
            </div>
            {annualIncome <= 700000 && regime === 'new' && (
              <div className="mt-4 p-3 bg-green-50 rounded-xl border border-green-200 flex items-start gap-2">
                <CheckCircle size={16} className="text-green-600 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-green-700">
                  Under the new regime, income up to {fmt(700000)} gets full tax rebate under Section 87A. Your tax is effectively <strong>{fmt(0)}</strong>!
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* India: Deductions Panel */}
      {isIndia && regime === 'old' && oldCalc && (
        <div className="card animate-fade-in-up stagger-4">
          <h2 className="text-lg font-bold text-slate-800 mb-1">Available Deductions (Old Regime)</h2>
          <div className="space-y-3 mt-4">
            {deductions.map((d, i) => (
              <div key={i} className={clsx('p-4 rounded-xl border', d.available ? 'bg-green-50 border-green-200' : 'bg-slate-50 border-slate-200')}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-2">
                    {d.available
                      ? <CheckCircle size={16} className="text-green-600 mt-0.5 flex-shrink-0" />
                      : <AlertCircle size={16} className="text-slate-400 mt-0.5 flex-shrink-0" />}
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{d.label}</p>
                      {(d as any).note && <p className="text-xs text-slate-400 mt-0.5">{(d as any).note}</p>}
                      {d.maxAmount && <p className="text-xs text-slate-400">Max: {fmt(d.maxAmount)}</p>}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-bold text-sm text-green-700">{fmt(d.amount)}</p>
                    {d.maxAmount && d.amount < d.maxAmount && (
                      <p className="text-xs text-red-400">Unused: {fmt(d.maxAmount - d.amount)}</p>
                    )}
                  </div>
                </div>
                {(d as any).editable && (
                  <div className="mt-2">
                    <label className="label text-xs">Update investments ({profile.currencyCode})</label>
                    <input type="number" className="input-field py-1.5 text-sm" value={edits.section80C}
                      onChange={e => setEdits(prev => ({ ...prev, section80C: Number(e.target.value) }))}
                      onBlur={e => save80C(e.target.value)}
                      max={150000} />
                    <div className="progress-bar mt-1.5">
                      <div className="progress-fill bg-purple-500" style={{ width: `${Math.min(100, (edits.section80C / 150000) * 100)}%` }} />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tax Saving Tips */}
      <div className="card animate-fade-in-up stagger-5">
        <h2 className="text-lg font-bold text-slate-800 mb-4">
          Tax Saving Tips — {countryData.flag} {countryData.name}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {tips.map((item, i) => (
            <div key={i} className="flex gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-xl">{item.icon}</span>
              <div>
                <p className="text-sm font-semibold text-slate-800">{item.tip}</p>
                <p className="text-xs text-slate-400 mt-0.5">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Helper for BarChart Y-axis (compact)
function fmtShort(v: number, annualIncome: number): string {
  if (annualIncome >= 10000000) return `${(v / 10000000).toFixed(1)}Cr`;
  if (annualIncome >= 100000) return `${(v / 100000).toFixed(0)}L`;
  if (v >= 1000000) return `${(v / 1000000).toFixed(1)}M`;
  if (v >= 1000) return `${(v / 1000).toFixed(0)}K`;
  return String(v);
}

export default TaxOptimizer;
