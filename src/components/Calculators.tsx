import React, { useState } from 'react';
import { calculateSIPReturns, calculateFDMaturity } from '../utils/calculations';
import { useCurrency } from '../hooks/useCurrency';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import clsx from 'clsx';

type CalcTab = 'sip' | 'fd' | 'emi' | 'retirement' | 'inflation';

const Calculators: React.FC = () => {
  const { fmt, fmtC } = useCurrency();
  const [activeCalc, setActiveCalc] = useState<CalcTab>('sip');

  // SIP
  const [sip, setSip] = useState({ monthly: 5000, rate: 12, years: 10 });
  const sipValue = calculateSIPReturns(sip.monthly, sip.rate, sip.years);
  const sipInvested = sip.monthly * sip.years * 12;
  const sipData = Array.from({ length: sip.years + 1 }, (_, y) => ({
    year: y,
    invested: sip.monthly * 12 * y,
    value: Math.round(y === 0 ? 0 : calculateSIPReturns(sip.monthly, sip.rate, y)),
  }));

  // FD
  const [fd, setFd] = useState({ principal: 100000, rate: 7.25, years: 3 });
  const fdMaturity = calculateFDMaturity(fd.principal, fd.rate, fd.years);
  const fdData = Array.from({ length: fd.years + 1 }, (_, y) => ({
    year: y,
    value: Math.round(calculateFDMaturity(fd.principal, fd.rate, y)),
  }));

  // EMI
  const [emi, setEmi] = useState({ principal: 1000000, rate: 8.5, years: 20 });
  const monthlyRate = emi.rate / 100 / 12;
  const months = emi.years * 12;
  const emiAmount = emi.principal * monthlyRate * Math.pow(1 + monthlyRate, months) / (Math.pow(1 + monthlyRate, months) - 1);
  const totalPayment = emiAmount * months;
  const totalInterest = totalPayment - emi.principal;
  const emiData = Array.from({ length: emi.years + 1 }, (_, y) => {
    const paidPrincipal = Math.min(emi.principal, emiAmount * y * 12 * (1 - (monthlyRate / (Math.pow(1 + monthlyRate, y * 12) - 1)) || 0));
    return { year: y, principal: Math.round(emi.principal - Math.max(0, emi.principal * Math.pow(1 + monthlyRate, -y * 12))), interest: Math.round(y * 12 * emiAmount - (emi.principal - emi.principal * Math.pow(1 + monthlyRate, -y * 12))) };
  });

  // Retirement
  const [ret, setRet] = useState({ currentAge: 28, retirementAge: 60, monthlyExpense: 50000, inflation: 6, returnRate: 10 });
  const yearsToRetire = ret.retirementAge - ret.currentAge;
  const futureMonthlyExpense = ret.monthlyExpense * Math.pow(1 + ret.inflation / 100, yearsToRetire);
  const retirementCorpus = futureMonthlyExpense * 12 * 25; // 25x annual expense rule
  const requiredSIP = calculateSIPReturns(1, ret.returnRate, yearsToRetire) > 0
    ? retirementCorpus / ((Math.pow(1 + ret.returnRate / 100 / 12, yearsToRetire * 12) - 1) / (ret.returnRate / 100 / 12))
    : retirementCorpus / (yearsToRetire * 12);

  // Inflation
  const [inf, setInf] = useState({ amount: 100000, inflation: 6, years: 10 });
  const futureValue = inf.amount * Math.pow(1 + inf.inflation / 100, inf.years);
  const purchasingPowerLoss = inf.amount - (inf.amount / Math.pow(1 + inf.inflation / 100, inf.years));
  const infData = Array.from({ length: inf.years + 1 }, (_, y) => ({
    year: y,
    realValue: Math.round(inf.amount / Math.pow(1 + inf.inflation / 100, y)),
    nominalNeeded: Math.round(inf.amount * Math.pow(1 + inf.inflation / 100, y)),
  }));

  const tabs: { id: CalcTab; label: string; emoji: string }[] = [
    { id: 'sip', label: 'SIP Calculator', emoji: '📈' },
    { id: 'fd', label: 'FD Calculator', emoji: '🏦' },
    { id: 'emi', label: 'EMI Calculator', emoji: '🏠' },
    { id: 'retirement', label: 'Retirement', emoji: '🏖️' },
    { id: 'inflation', label: 'Inflation Impact', emoji: '💸' },
  ];

  const SliderInput: React.FC<{
    label: string; value: number; min: number; max: number; step?: number;
    onChange: (v: number) => void; format?: (v: number) => string; suffix?: string;
  }> = ({ label, value, min, max, step = 1, onChange, format, suffix }) => (
    <div>
      <div className="flex justify-between mb-1.5">
        <label className="label mb-0">{label}</label>
        <span className="text-sm font-bold text-green-600">{format ? format(value) : value}{suffix}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="w-full cursor-pointer" />
      <div className="flex justify-between text-xs text-slate-300 mt-0.5">
        <span>{format ? format(min) : min}{suffix}</span>
        <span>{format ? format(max) : max}{suffix}</span>
      </div>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="animate-fade-in-up">
        <h1 className="section-title">Financial Calculators</h1>
        <p className="section-subtitle">Plan smarter with these powerful calculators</p>
      </div>

      {/* Tab Nav */}
      <div className="flex gap-2 flex-wrap animate-fade-in-up stagger-1">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveCalc(t.id)}
            className={clsx('flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all',
              activeCalc === t.id ? 'bg-green-600 text-white shadow-md' : 'bg-white border border-slate-200 text-slate-600 hover:border-green-300')}>
            <span>{t.emoji}</span> {t.label}
          </button>
        ))}
      </div>

      {/* SIP Calculator */}
      {activeCalc === 'sip' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in-up">
          <div className="card space-y-5">
            <h2 className="text-lg font-bold text-slate-800">SIP Calculator</h2>
            <SliderInput label="Monthly Investment" value={sip.monthly} min={500} max={100000} step={500}
              onChange={v => setSip(s => ({ ...s, monthly: v }))} format={fmt} />
            <SliderInput label="Expected Return Rate" value={sip.rate} min={4} max={20} step={0.5}
              onChange={v => setSip(s => ({ ...s, rate: v }))} suffix="% p.a." />
            <SliderInput label="Investment Duration" value={sip.years} min={1} max={30}
              onChange={v => setSip(s => ({ ...s, years: v }))} suffix=" years" />

            <div className="grid grid-cols-3 gap-3 pt-3 border-t border-slate-100">
              <div className="text-center bg-slate-50 rounded-xl p-3">
                <p className="text-xs text-slate-400">Total Invested</p>
                <p className="font-bold text-slate-800">{fmtC(sipInvested)}</p>
              </div>
              <div className="text-center bg-green-50 rounded-xl p-3">
                <p className="text-xs text-green-600">Wealth Gained</p>
                <p className="font-bold text-green-700">{fmtC(sipValue - sipInvested)}</p>
              </div>
              <div className="text-center bg-blue-50 rounded-xl p-3">
                <p className="text-xs text-blue-600">Maturity Value</p>
                <p className="font-bold text-blue-700">{fmtC(sipValue)}</p>
              </div>
            </div>
            <div className="p-3 bg-amber-50 rounded-xl text-center">
              <p className="text-xs text-amber-600">Wealth Multiplier</p>
              <p className="text-3xl font-bold text-amber-700">{(sipValue / sipInvested).toFixed(1)}x</p>
            </div>
          </div>
          <div className="card">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Growth Projection</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sipData}>
                  <defs>
                    <linearGradient id="sipGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                  <YAxis tickFormatter={v => fmtC(v)} tick={{ fontSize: 10 }} width={70} />
                  <Tooltip formatter={(v: number) => fmt(v)} />
                  <Legend />
                  <Area type="monotone" dataKey="invested" name="Invested" stroke="#94a3b8" strokeWidth={1.5} fill="none" strokeDasharray="4 2" />
                  <Area type="monotone" dataKey="value" name="Portfolio Value" stroke="#22c55e" strokeWidth={2.5} fill="url(#sipGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* FD Calculator */}
      {activeCalc === 'fd' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in-up">
          <div className="card space-y-5">
            <h2 className="text-lg font-bold text-slate-800">FD Calculator</h2>
            <SliderInput label="Principal Amount" value={fd.principal} min={1000} max={1000000} step={1000}
              onChange={v => setFd(f => ({ ...f, principal: v }))} format={fmt} />
            <SliderInput label="Interest Rate" value={fd.rate} min={4} max={10} step={0.05}
              onChange={v => setFd(f => ({ ...f, rate: v }))} suffix="% p.a." />
            <SliderInput label="Duration" value={fd.years} min={1} max={10}
              onChange={v => setFd(f => ({ ...f, years: v }))} suffix=" years" />

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
              <div className="text-center bg-slate-50 rounded-xl p-3">
                <p className="text-xs text-slate-400">Principal</p>
                <p className="font-bold text-slate-800">{fmt(fd.principal)}</p>
              </div>
              <div className="text-center bg-green-50 rounded-xl p-3">
                <p className="text-xs text-green-600">Interest Earned</p>
                <p className="font-bold text-green-700">{fmt(Math.round(fdMaturity - fd.principal))}</p>
              </div>
              <div className="col-span-2 text-center bg-blue-50 rounded-xl p-3">
                <p className="text-xs text-blue-600">Maturity Amount</p>
                <p className="text-2xl font-bold text-blue-700">{fmt(Math.round(fdMaturity))}</p>
              </div>
            </div>
          </div>
          <div className="card">
            <h2 className="text-lg font-bold text-slate-800 mb-4">FD Growth</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={fdData}>
                  <defs>
                    <linearGradient id="fdGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                  <YAxis tickFormatter={v => fmtC(v)} tick={{ fontSize: 10 }} width={70} />
                  <Tooltip formatter={(v: number) => fmt(v)} />
                  <Area type="monotone" dataKey="value" name="FD Value" stroke="#3b82f6" strokeWidth={2.5} fill="url(#fdGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* EMI Calculator */}
      {activeCalc === 'emi' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in-up">
          <div className="card space-y-5">
            <h2 className="text-lg font-bold text-slate-800">EMI / Loan Calculator</h2>
            <SliderInput label="Loan Amount" value={emi.principal} min={100000} max={10000000} step={50000}
              onChange={v => setEmi(e => ({ ...e, principal: v }))} format={fmt} />
            <SliderInput label="Interest Rate" value={emi.rate} min={5} max={20} step={0.1}
              onChange={v => setEmi(e => ({ ...e, rate: v }))} suffix="% p.a." />
            <SliderInput label="Loan Tenure" value={emi.years} min={1} max={30}
              onChange={v => setEmi(e => ({ ...e, years: v }))} suffix=" years" />

            <div className="grid grid-cols-3 gap-3 pt-3 border-t border-slate-100">
              <div className="text-center bg-blue-50 rounded-xl p-3">
                <p className="text-xs text-blue-600">Monthly EMI</p>
                <p className="font-bold text-blue-700 text-lg">{fmt(Math.round(emiAmount))}</p>
              </div>
              <div className="text-center bg-green-50 rounded-xl p-3">
                <p className="text-xs text-green-600">Principal</p>
                <p className="font-bold text-green-700">{fmt(emi.principal)}</p>
              </div>
              <div className="text-center bg-red-50 rounded-xl p-3">
                <p className="text-xs text-red-500">Total Interest</p>
                <p className="font-bold text-red-600">{fmt(Math.round(totalInterest))}</p>
              </div>
              <div className="col-span-3 text-center bg-slate-50 rounded-xl p-3">
                <p className="text-xs text-slate-500">Total Amount Payable</p>
                <p className="text-xl font-bold text-slate-800">{fmt(Math.round(totalPayment))}</p>
                <p className="text-xs text-red-400">You pay {((totalInterest / emi.principal) * 100).toFixed(0)}% extra as interest!</p>
              </div>
            </div>
          </div>
          <div className="card">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Principal vs Interest Breakdown</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={emiData}>
                  <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                  <YAxis tickFormatter={v => fmtC(v)} tick={{ fontSize: 10 }} width={70} />
                  <Tooltip formatter={(v: number) => fmt(v)} />
                  <Legend />
                  <Area type="monotone" dataKey="principal" name="Principal Repaid" stroke="#22c55e" strokeWidth={2} fill="#dcfce7" stackId="1" />
                  <Area type="monotone" dataKey="interest" name="Interest Paid" stroke="#f87171" strokeWidth={2} fill="#fee2e2" stackId="1" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Retirement Planner */}
      {activeCalc === 'retirement' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in-up">
          <div className="card space-y-5">
            <h2 className="text-lg font-bold text-slate-800">Retirement Planner</h2>
            <SliderInput label="Current Age" value={ret.currentAge} min={20} max={55}
              onChange={v => setRet(r => ({ ...r, currentAge: v }))} suffix=" years" />
            <SliderInput label="Retirement Age" value={ret.retirementAge} min={ret.currentAge + 5} max={70}
              onChange={v => setRet(r => ({ ...r, retirementAge: v }))} suffix=" years" />
            <SliderInput label="Monthly Expenses Today" value={ret.monthlyExpense} min={10000} max={200000} step={1000}
              onChange={v => setRet(r => ({ ...r, monthlyExpense: v }))} format={fmt} />
            <SliderInput label="Expected Inflation" value={ret.inflation} min={3} max={10} step={0.5}
              onChange={v => setRet(r => ({ ...r, inflation: v }))} suffix="% p.a." />
            <SliderInput label="Expected Portfolio Return" value={ret.returnRate} min={6} max={15} step={0.5}
              onChange={v => setRet(r => ({ ...r, returnRate: v }))} suffix="% p.a." />

            <div className="space-y-3 pt-3 border-t border-slate-100">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Years to Retire</span>
                <span className="font-bold">{yearsToRetire} years</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Monthly Expense at Retirement</span>
                <span className="font-bold text-orange-600">{fmt(Math.round(futureMonthlyExpense))}</span>
              </div>
              <div className="p-4 bg-purple-50 rounded-xl text-center">
                <p className="text-sm text-purple-600 font-medium">Retirement Corpus Needed</p>
                <p className="text-3xl font-bold text-purple-700">{fmtC(Math.round(retirementCorpus))}</p>
                <p className="text-xs text-purple-400 mt-1">Based on 25x annual expense rule</p>
              </div>
              <div className="p-4 bg-green-50 rounded-xl text-center">
                <p className="text-sm text-green-600 font-medium">Monthly SIP Required</p>
                <p className="text-3xl font-bold text-green-700">{fmt(Math.round(requiredSIP))}</p>
                <p className="text-xs text-green-400 mt-1">Start investing today!</p>
              </div>
            </div>
          </div>
          <div className="card">
            <h2 className="text-lg font-bold text-slate-800 mb-2">Why Retire at {ret.retirementAge}?</h2>
            <p className="text-xs text-slate-400 mb-4">Power of compounding: starting early dramatically reduces required SIP</p>
            <div className="space-y-3">
              {[ret.currentAge, ret.currentAge + 3, ret.currentAge + 5, ret.currentAge + 10].map(startAge => {
                const yrs = ret.retirementAge - startAge;
                if (yrs <= 0) return null;
                const sip = retirementCorpus / ((Math.pow(1 + ret.returnRate / 100 / 12, yrs * 12) - 1) / (ret.returnRate / 100 / 12));
                return (
                  <div key={startAge} className={clsx('flex items-center justify-between p-3 rounded-xl',
                    startAge === ret.currentAge ? 'bg-green-50 border-2 border-green-300' : 'bg-slate-50 border border-slate-200')}>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">Start at age {startAge}</p>
                      <p className="text-xs text-slate-400">{yrs} years to invest</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-sm text-slate-800">{fmt(Math.round(sip))}/mo</p>
                      {startAge > ret.currentAge && (
                        <p className="text-xs text-red-400">+{fmt(Math.round(sip - requiredSIP))}/mo more</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Inflation Calculator */}
      {activeCalc === 'inflation' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in-up">
          <div className="card space-y-5">
            <h2 className="text-lg font-bold text-slate-800">Inflation Impact Calculator</h2>
            <SliderInput label="Current Amount" value={inf.amount} min={1000} max={1000000} step={1000}
              onChange={v => setInf(i => ({ ...i, amount: v }))} format={fmt} />
            <SliderInput label="Inflation Rate" value={inf.inflation} min={2} max={12} step={0.5}
              onChange={v => setInf(i => ({ ...i, inflation: v }))} suffix="% p.a." />
            <SliderInput label="Years" value={inf.years} min={1} max={30}
              onChange={v => setInf(i => ({ ...i, years: v }))} suffix=" years" />

            <div className="space-y-3 pt-3 border-t border-slate-100">
              <div className="p-4 bg-red-50 rounded-xl">
                <p className="text-sm text-red-600 font-medium">Future cost of {fmtC(inf.amount)} today</p>
                <p className="text-3xl font-bold text-red-600">{fmt(Math.round(futureValue))}</p>
                <p className="text-xs text-red-400 mt-1">in {inf.years} years at {inf.inflation}% inflation</p>
              </div>
              <div className="p-4 bg-orange-50 rounded-xl">
                <p className="text-sm text-orange-600 font-medium">Purchasing power loss</p>
                <p className="text-2xl font-bold text-orange-600">{fmt(Math.round(purchasingPowerLoss))}</p>
                <p className="text-xs text-orange-400 mt-1">Your {fmt(inf.amount)} will feel like {fmt(Math.round(inf.amount / Math.pow(1 + inf.inflation / 100, inf.years)))}</p>
              </div>
              <div className="p-4 bg-green-50 rounded-xl">
                <p className="text-sm text-green-600 font-medium">You need to earn at least</p>
                <p className="text-2xl font-bold text-green-700">{inf.inflation}%+ returns</p>
                <p className="text-xs text-green-400">to just maintain purchasing power</p>
              </div>
            </div>
          </div>
          <div className="card">
            <h2 className="text-lg font-bold text-slate-800 mb-4">Real vs Nominal Value Over Time</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={infData}>
                  <defs>
                    <linearGradient id="infGrad1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f87171" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#f87171" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="infGrad2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="year" tick={{ fontSize: 11 }} />
                  <YAxis tickFormatter={v => fmtC(v)} tick={{ fontSize: 10 }} width={70} />
                  <Tooltip formatter={(v: number) => fmt(v)} />
                  <Legend />
                  <Area type="monotone" dataKey="nominalNeeded" name="Nominal Cost" stroke="#f87171" strokeWidth={2} fill="url(#infGrad1)" />
                  <Area type="monotone" dataKey="realValue" name="Real Purchasing Power" stroke="#22c55e" strokeWidth={2} fill="url(#infGrad2)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calculators;
