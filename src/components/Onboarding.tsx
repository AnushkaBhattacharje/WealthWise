import React, { useState } from 'react';
import { ChevronRight, ChevronLeft, Sparkles, User, DollarSign, Target, Shield, Plus, Trash2, Globe } from 'lucide-react';
import { useApp, defaultExpenses } from '../context/AppContext';
import type { UserProfile, FinancialGoal } from '../types';
import { COUNTRIES, getCountryByCode } from '../utils/currencies';
import clsx from 'clsx';

const generateId = () => Math.random().toString(36).substr(2, 9);

const STEPS = [
  { id: 1, title: 'Country & Profile', subtitle: 'Tell us about yourself', icon: User },
  { id: 2, title: 'Income & Expenses', subtitle: 'Your monthly cash flow', icon: DollarSign },
  { id: 3, title: 'Financial Goals', subtitle: 'What are you saving for?', icon: Target },
  { id: 4, title: 'Risk & Insurance', subtitle: 'Your financial safety net', icon: Shield },
];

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

const Onboarding: React.FC = () => {
  const { setProfile } = useApp();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: '',
    age: '',
    city: '',
    country: 'IN',
    monthlySalary: '',
    existingSavings: '',
    section80CInvestments: '',
    homeLoanEMI: '',
    otherEMI: '',
    riskProfile: 'moderate' as 'conservative' | 'moderate' | 'aggressive',
    hasEmergencyFund: false,
    hasLifeInsurance: false,
    hasHealthInsurance: false,
    employmentType: 'salaried' as 'salaried' | 'self-employed',
    taxRegime: 'new' as 'old' | 'new',
    expenses: { ...defaultExpenses },
    goals: [] as FinancialGoal[],
  });

  const selectedCountry = getCountryByCode(form.country);
  const [newGoal, setNewGoal] = useState({ name: '', targetAmount: '', targetDate: '', category: 'other', priority: 'medium' });

  const update = (field: string, value: any) => setForm(f => ({ ...f, [field]: value }));
  const updateExpense = (field: string, value: string) =>
    setForm(f => ({ ...f, expenses: { ...f.expenses, [field]: Number(value) || 0 } }));

  const addGoal = () => {
    if (!newGoal.name || !newGoal.targetAmount) return;
    const goal: FinancialGoal = {
      id: generateId(),
      name: newGoal.name,
      targetAmount: Number(newGoal.targetAmount),
      currentSaved: 0,
      targetDate: newGoal.targetDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      priority: newGoal.priority as any,
      category: newGoal.category as any,
    };
    setForm(f => ({ ...f, goals: [...f.goals, goal] }));
    setNewGoal({ name: '', targetAmount: '', targetDate: '', category: 'other', priority: 'medium' });
  };

  const removeGoal = (id: string) => setForm(f => ({ ...f, goals: f.goals.filter(g => g.id !== id) }));

  const handleFinish = () => {
    const country = getCountryByCode(form.country);
    const profile: UserProfile = {
      name: form.name,
      age: Number(form.age),
      city: form.city,
      country: form.country,
      currencyCode: country.currency,
      locale: country.locale,
      monthlySalary: Number(form.monthlySalary),
      monthlyExpenses: form.expenses,
      goals: form.goals,
      riskProfile: form.riskProfile,
      existingSavings: Number(form.existingSavings) || 0,
      hasEmergencyFund: form.hasEmergencyFund,
      hasLifeInsurance: form.hasLifeInsurance,
      hasHealthInsurance: form.hasHealthInsurance,
      employmentType: form.employmentType,
      taxRegime: form.taxRegime,
      section80CInvestments: Number(form.section80CInvestments) || 0,
      homeLoanEMI: Number(form.homeLoanEMI) || 0,
      otherEMI: Number(form.otherEMI) || 0,
    };
    setProfile(profile);
  };

  const expenseFields = [
    { key: 'rent', label: 'Rent / Home Loan EMI' },
    { key: 'groceries', label: 'Groceries & Food' },
    { key: 'utilities', label: 'Utilities (Electricity, Water, Internet)' },
    { key: 'transport', label: 'Transport & Fuel' },
    { key: 'dining', label: 'Dining Out & Cafes' },
    { key: 'entertainment', label: 'Entertainment & Subscriptions' },
    { key: 'clothing', label: 'Clothing & Shopping' },
    { key: 'healthcare', label: 'Healthcare & Medicines' },
    { key: 'education', label: 'Education & Courses' },
    { key: 'miscellaneous', label: 'Miscellaneous' },
  ];

  const progress = ((step - 1) / (STEPS.length - 1)) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-green-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur px-4 py-2 rounded-full text-white/80 text-sm mb-4">
            <Sparkles size={14} />
            Smart Financial Planning for Everyone
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">WealthWise</h1>
          <p className="text-white/60">Set up your personalized financial plan in 2 minutes</p>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-2 mb-6">
          {STEPS.map((s, i) => (
            <React.Fragment key={s.id}>
              <div className={clsx(
                'flex items-center gap-2 text-sm font-medium transition-all',
                step === s.id ? 'text-white' : step > s.id ? 'text-green-400' : 'text-white/40'
              )}>
                <div className={clsx(
                  'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all',
                  step === s.id ? 'bg-green-500 text-white' : step > s.id ? 'bg-green-500/30 text-green-400' : 'bg-white/10 text-white/40'
                )}>
                  {step > s.id ? '✓' : s.id}
                </div>
                <span className="hidden sm:block">{s.title}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div className="flex-1 h-0.5 bg-white/10 rounded-full overflow-hidden">
                  <div className={clsx('h-full bg-green-500 transition-all duration-500', step > s.id ? 'w-full' : 'w-0')} />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-green-600 to-emerald-500 px-6 py-4">
            <h2 className="text-xl font-bold text-white">{STEPS[step - 1].title}</h2>
            <p className="text-green-100 text-sm">{STEPS[step - 1].subtitle}</p>
          </div>

          <div className="p-6">
            {/* Step 1: Personal Info */}
            {step === 1 && (
              <div className="space-y-4">
                {/* Country Selector */}
                <div>
                  <label className="label flex items-center gap-1.5"><Globe size={13} />Country</label>
                  <select className="input-field" value={form.country}
                    onChange={e => { update('country', e.target.value); }}>
                    {COUNTRIES.map(c => (
                      <option key={c.code} value={c.code}>{c.flag} {c.name} ({c.currency})</option>
                    ))}
                  </select>
                  {selectedCountry && (
                    <p className="text-xs text-slate-400 mt-1">Currency: {selectedCountry.currencySymbol} {selectedCountry.currency}</p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="label">Full Name</label>
                    <input className="input-field" placeholder="Your name" value={form.name} onChange={e => update('name', e.target.value)} />
                  </div>
                  <div>
                    <label className="label">Age</label>
                    <input className="input-field" type="number" placeholder="27" value={form.age} onChange={e => update('age', e.target.value)} />
                  </div>
                  <div>
                    <label className="label">City</label>
                    <input className="input-field" placeholder="City" value={form.city} onChange={e => update('city', e.target.value)} />
                  </div>
                </div>
                <div>
                  <label className="label">Employment Type</label>
                  <div className="grid grid-cols-2 gap-3">
                    {(['salaried', 'self-employed'] as const).map(t => (
                      <button key={t} onClick={() => update('employmentType', t)}
                        className={clsx('py-3 px-4 rounded-xl border-2 text-sm font-medium transition-all capitalize',
                          form.employmentType === t ? 'border-green-500 bg-green-50 text-green-700' : 'border-slate-200 text-slate-600 hover:border-slate-300')}>
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Income & Expenses */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="label">Monthly Take-home Salary ({selectedCountry.currencySymbol})</label>
                    <input className="input-field" type="number" placeholder="75000" value={form.monthlySalary} onChange={e => update('monthlySalary', e.target.value)} />
                  </div>
                  <div>
                    <label className="label">Home Loan EMI (₹)</label>
                    <input className="input-field" type="number" placeholder="0" value={form.homeLoanEMI} onChange={e => update('homeLoanEMI', e.target.value)} />
                  </div>
                  <div>
                    <label className="label">Other EMIs (₹)</label>
                    <input className="input-field" type="number" placeholder="0" value={form.otherEMI} onChange={e => update('otherEMI', e.target.value)} />
                  </div>
                </div>
                <p className="text-sm font-semibold text-slate-700 mt-2">Monthly Expenses Breakdown</p>
                <div className="grid grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-1">
                  {expenseFields.map(f => (
                    <div key={f.key}>
                      <label className="label text-xs">{f.label} (₹)</label>
                      <input className="input-field py-2 text-sm" type="number" placeholder="0"
                        value={form.expenses[f.key as keyof typeof form.expenses] || ''}
                        onChange={e => updateExpense(f.key, e.target.value)} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: Goals */}
            {step === 3 && (
              <div className="space-y-4">
                {form.goals.length > 0 && (
                  <div className="space-y-2">
                    {form.goals.map(g => {
                      const cat = goalCategories.find(c => c.value === g.category);
                      return (
                        <div key={g.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                          <span className="text-2xl">{cat?.emoji}</span>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-slate-800 text-sm truncate">{g.name}</p>
                            <p className="text-xs text-slate-400">₹{Number(g.targetAmount).toLocaleString('en-IN')} by {g.targetDate}</p>
                          </div>
                          <button onClick={() => removeGoal(g.id)} className="text-slate-400 hover:text-red-500 transition-colors">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 space-y-3">
                  <p className="text-sm font-semibold text-slate-600">Add a Goal</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="col-span-2">
                      <label className="label text-xs">Goal Name</label>
                      <input className="input-field py-2 text-sm" placeholder="e.g. Buy a car" value={newGoal.name} onChange={e => setNewGoal(g => ({ ...g, name: e.target.value }))} />
                    </div>
                    <div>
                      <label className="label text-xs">Target Amount (₹)</label>
                      <input className="input-field py-2 text-sm" type="number" placeholder="500000" value={newGoal.targetAmount} onChange={e => setNewGoal(g => ({ ...g, targetAmount: e.target.value }))} />
                    </div>
                    <div>
                      <label className="label text-xs">Target Date</label>
                      <input className="input-field py-2 text-sm" type="date" value={newGoal.targetDate} onChange={e => setNewGoal(g => ({ ...g, targetDate: e.target.value }))} />
                    </div>
                    <div>
                      <label className="label text-xs">Category</label>
                      <select className="input-field py-2 text-sm" value={newGoal.category} onChange={e => setNewGoal(g => ({ ...g, category: e.target.value }))}>
                        {goalCategories.map(c => <option key={c.value} value={c.value}>{c.emoji} {c.label}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="label text-xs">Priority</label>
                      <select className="input-field py-2 text-sm" value={newGoal.priority} onChange={e => setNewGoal(g => ({ ...g, priority: e.target.value }))}>
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                      </select>
                    </div>
                  </div>
                  <button onClick={addGoal} className="w-full flex items-center justify-center gap-2 py-2 border-2 border-green-300 text-green-700 rounded-xl hover:bg-green-50 transition-colors text-sm font-medium">
                    <Plus size={16} /> Add Goal
                  </button>
                </div>
                {form.goals.length === 0 && (
                  <p className="text-center text-slate-400 text-sm py-2">No goals added yet (optional — you can add later)</p>
                )}
              </div>
            )}

            {/* Step 4: Risk & Insurance */}
            {step === 4 && (
              <div className="space-y-5">
                <div>
                  <label className="label">Risk Tolerance</label>
                  <div className="grid grid-cols-3 gap-3">
                    {([
                      { value: 'conservative', label: 'Conservative', emoji: '🛡️', desc: 'Safety first' },
                      { value: 'moderate', label: 'Moderate', emoji: '⚖️', desc: 'Balanced' },
                      { value: 'aggressive', label: 'Aggressive', emoji: '🚀', desc: 'High growth' },
                    ] as const).map(r => (
                      <button key={r.value} onClick={() => update('riskProfile', r.value)}
                        className={clsx('py-3 px-2 rounded-xl border-2 text-center transition-all',
                          form.riskProfile === r.value ? 'border-green-500 bg-green-50' : 'border-slate-200 hover:border-slate-300')}>
                        <div className="text-2xl mb-1">{r.emoji}</div>
                        <div className="text-sm font-semibold text-slate-800">{r.label}</div>
                        <div className="text-xs text-slate-400">{r.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="label">Tax Regime (FY 2024-25)</label>
                  <div className="grid grid-cols-2 gap-3">
                    {([
                      { value: 'new', label: 'New Regime', desc: 'Standard ₹75K deduction' },
                      { value: 'old', label: 'Old Regime', desc: '80C, HRA & more' },
                    ] as const).map(r => (
                      <button key={r.value} onClick={() => update('taxRegime', r.value)}
                        className={clsx('py-3 px-4 rounded-xl border-2 text-left transition-all',
                          form.taxRegime === r.value ? 'border-green-500 bg-green-50' : 'border-slate-200 hover:border-slate-300')}>
                        <div className="text-sm font-semibold text-slate-800">{r.label}</div>
                        <div className="text-xs text-slate-400">{r.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Existing Savings (₹)</label>
                    <input className="input-field" type="number" placeholder="100000" value={form.existingSavings} onChange={e => update('existingSavings', e.target.value)} />
                  </div>
                  <div>
                    <label className="label">80C Investments This Year (₹)</label>
                    <input className="input-field" type="number" placeholder="50000" value={form.section80CInvestments} onChange={e => update('section80CInvestments', e.target.value)} />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="label">Safety Net Status</label>
                  {[
                    { key: 'hasEmergencyFund', label: 'I have an emergency fund (3-6 months expenses)' },
                    { key: 'hasLifeInsurance', label: 'I have life insurance (term plan)' },
                    { key: 'hasHealthInsurance', label: 'I have health insurance' },
                  ].map(item => (
                    <label key={item.key} className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
                      <input type="checkbox" className="w-4 h-4 accent-green-600 rounded"
                        checked={form[item.key as keyof typeof form] as boolean}
                        onChange={e => update(item.key, e.target.checked)} />
                      <span className="text-sm text-slate-700">{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-100">
              <button onClick={() => setStep(s => s - 1)} disabled={step === 1}
                className={clsx('flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all',
                  step === 1 ? 'opacity-30 cursor-not-allowed' : 'btn-secondary')}>
                <ChevronLeft size={16} /> Back
              </button>

              {step < STEPS.length ? (
                <button onClick={() => setStep(s => s + 1)} disabled={step === 1 && (!form.name || !form.age)}
                  className="btn-primary flex items-center gap-2">
                  Continue <ChevronRight size={16} />
                </button>
              ) : (
                <button onClick={handleFinish} disabled={!form.name || !form.monthlySalary}
                  className="btn-primary flex items-center gap-2">
                  <Sparkles size={16} /> Build My Plan
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
