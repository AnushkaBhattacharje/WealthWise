import type { UserProfile, FinancialHealthScore, MonthlyPlan, TaxCalculation, AllocationItem } from '../types';

export const formatCurrency = (amount: number): string => {
  if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(2)}Cr`;
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(2)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
  return `₹${amount.toLocaleString('en-IN')}`;
};

export const formatCurrencyFull = (amount: number): string => {
  return `₹${amount.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
};

export const getTotalExpenses = (profile: UserProfile): number => {
  const e = profile.monthlyExpenses;
  return Object.values(e).reduce((sum, val) => sum + val, 0);
};

export const calculateFinancialHealth = (profile: UserProfile): FinancialHealthScore => {
  const totalExpenses = getTotalExpenses(profile);
  const disposableIncome = profile.monthlySalary - totalExpenses - profile.homeLoanEMI - profile.otherEMI;
  const savingsRate = disposableIncome / profile.monthlySalary;

  // Savings Rate Score (target: 20-30%)
  let savingsRateScore = 0;
  if (savingsRate >= 0.3) savingsRateScore = 100;
  else if (savingsRate >= 0.2) savingsRateScore = 80;
  else if (savingsRate >= 0.1) savingsRateScore = 60;
  else if (savingsRate >= 0.05) savingsRateScore = 40;
  else savingsRateScore = 20;

  // Emergency Fund Score (target: 6 months expenses)
  const targetEmergencyFund = totalExpenses * 6;
  const emergencyFundScore = profile.hasEmergencyFund
    ? Math.min(100, (profile.existingSavings / targetEmergencyFund) * 100)
    : 10;

  // Insurance Score
  let insuranceScore = 0;
  if (profile.hasLifeInsurance) insuranceScore += 50;
  if (profile.hasHealthInsurance) insuranceScore += 50;

  // Debt Management (target: EMI < 40% of income)
  const totalEMI = profile.homeLoanEMI + profile.otherEMI;
  const debtRatio = totalEMI / profile.monthlySalary;
  let debtScore = 0;
  if (debtRatio === 0) debtScore = 100;
  else if (debtRatio <= 0.2) debtScore = 90;
  else if (debtRatio <= 0.3) debtScore = 70;
  else if (debtRatio <= 0.4) debtScore = 50;
  else debtScore = 20;

  // Investment Diversity
  const annualIncome = profile.monthlySalary * 12;
  const invest80CRatio = profile.section80CInvestments / 150000;
  let investScore = Math.min(100, invest80CRatio * 60 + (profile.existingSavings / (annualIncome * 0.5)) * 40);

  // Tax Efficiency
  const taxCalc = calculateTax(profile, 'old');
  const taxEfficiencyScore = Math.max(0, 100 - taxCalc.effectiveTaxRate * 2);

  const overall = Math.round(
    savingsRateScore * 0.25 +
    emergencyFundScore * 0.20 +
    insuranceScore * 0.15 +
    debtScore * 0.20 +
    investScore * 0.10 +
    taxEfficiencyScore * 0.10
  );

  return {
    overall,
    savingsRate: Math.round(savingsRateScore),
    emergencyFund: Math.round(emergencyFundScore),
    insurance: Math.round(insuranceScore),
    debtManagement: Math.round(debtScore),
    investmentDiversity: Math.round(investScore),
    taxEfficiency: Math.round(taxEfficiencyScore),
  };
};

export const calculateMonthlyPlan = (profile: UserProfile): MonthlyPlan => {
  const totalExpenses = getTotalExpenses(profile);
  const totalEMI = profile.homeLoanEMI + profile.otherEMI;
  const availableForSaving = profile.monthlySalary - totalExpenses - totalEMI;
  const recommendedSavings = Math.max(0, availableForSaving);

  const warnings: string[] = [];
  const tips: string[] = [];

  if (availableForSaving < profile.monthlySalary * 0.1) {
    warnings.push('Your savings rate is below 10%. Consider reducing discretionary expenses.');
  }
  if (!profile.hasEmergencyFund) {
    warnings.push('You lack an emergency fund. Prioritize building 6 months of expenses first.');
  }
  if (!profile.hasHealthInsurance) {
    warnings.push('No health insurance detected. A medical emergency could wipe out savings.');
  }
  if (profile.otherEMI > profile.monthlySalary * 0.3) {
    warnings.push('Your loan EMIs exceed 30% of income — high debt burden detected.');
  }
  if (profile.monthlyExpenses.dining > profile.monthlySalary * 0.1) {
    tips.push(`Dining expenses are high (${formatCurrency(profile.monthlyExpenses.dining)}). Meal prepping could save ₹2,000-5,000/month.`);
  }
  if (profile.monthlyExpenses.entertainment > profile.monthlySalary * 0.05) {
    tips.push('Consider reviewing subscriptions and entertainment spend.');
  }
  if (profile.section80CInvestments < 150000) {
    tips.push(`Invest ₹${formatCurrency(150000 - profile.section80CInvestments)} more under 80C to maximize tax savings.`);
  }

  // Build smart allocation
  const allocations: AllocationItem[] = buildAllocations(profile, recommendedSavings);

  return {
    totalIncome: profile.monthlySalary,
    totalExpenses: totalExpenses + totalEMI,
    availableForSaving,
    recommendedSavings,
    allocations,
    warnings,
    tips,
  };
};

const buildAllocations = (profile: UserProfile, savingsAmount: number): AllocationItem[] => {
  if (savingsAmount <= 0) return [];
  const allocations: AllocationItem[] = [];
  let remaining = savingsAmount;

  // 1. Emergency fund first (if missing)
  if (!profile.hasEmergencyFund) {
    const emergencyAlloc = Math.min(remaining * 0.4, savingsAmount * 0.4);
    allocations.push({
      category: 'Emergency Fund',
      amount: Math.round(emergencyAlloc),
      percentage: (emergencyAlloc / savingsAmount) * 100,
      color: '#f59e0b',
      instrument: 'Liquid Fund or High-yield Savings Account',
    });
    remaining -= emergencyAlloc;
  }

  // 2. 80C tax saving (if not maxed)
  const monthly80CNeeded = Math.max(0, (150000 - profile.section80CInvestments) / 12);
  if (monthly80CNeeded > 0 && remaining > 0) {
    const alloc = Math.min(remaining * 0.35, monthly80CNeeded);
    allocations.push({
      category: 'Tax Saving (80C)',
      amount: Math.round(alloc),
      percentage: (alloc / savingsAmount) * 100,
      color: '#8b5cf6',
      instrument: profile.riskProfile === 'aggressive' ? 'ELSS Mutual Fund' : 'PPF / NSC',
    });
    remaining -= alloc;
  }

  // 3. Long-term investments
  if (remaining > 0) {
    const investAlloc = remaining * (profile.riskProfile === 'aggressive' ? 0.6 : profile.riskProfile === 'moderate' ? 0.5 : 0.3);
    allocations.push({
      category: 'Long-term Investment',
      amount: Math.round(investAlloc),
      percentage: (investAlloc / savingsAmount) * 100,
      color: '#22c55e',
      instrument: profile.riskProfile === 'conservative' ? 'FD / RD' : profile.riskProfile === 'moderate' ? 'Index Fund SIP' : 'Equity Mutual Fund SIP',
    });
    remaining -= investAlloc;
  }

  // 4. Short/medium term goals
  if (remaining > 0 && profile.goals.length > 0) {
    const goalAlloc = remaining * 0.7;
    allocations.push({
      category: 'Goal-based Savings',
      amount: Math.round(goalAlloc),
      percentage: (goalAlloc / savingsAmount) * 100,
      color: '#3b82f6',
      instrument: 'Debt Fund / RD based on timeline',
    });
    remaining -= goalAlloc;
  }

  // 5. Remainder as buffer
  if (remaining > 500) {
    allocations.push({
      category: 'Savings Buffer',
      amount: Math.round(remaining),
      percentage: (remaining / savingsAmount) * 100,
      color: '#6b7280',
      instrument: 'Savings Account / Sweep FD',
    });
  }

  return allocations;
};

export const calculateTax = (profile: UserProfile, regime: 'old' | 'new'): TaxCalculation => {
  const annualIncome = profile.monthlySalary * 12;
  const standardDeduction = 75000; // FY2024-25

  let section80C = 0;
  let section80D = 0;
  let hraExemption = 0;
  let taxableIncome = 0;
  let taxPayable = 0;

  if (regime === 'old') {
    section80C = Math.min(profile.section80CInvestments, 150000);
    section80D = profile.hasHealthInsurance ? 25000 : 0;
    hraExemption = profile.monthlyExpenses.rent > 0
      ? Math.min(profile.monthlyExpenses.rent * 12, annualIncome * 0.1)
      : 0;
    taxableIncome = annualIncome - standardDeduction - section80C - section80D - hraExemption;
    taxPayable = calculateOldRegimeTax(Math.max(0, taxableIncome));
  } else {
    taxableIncome = annualIncome - standardDeduction;
    taxPayable = calculateNewRegimeTax(Math.max(0, taxableIncome));
  }

  const effectiveTaxRate = annualIncome > 0 ? (taxPayable / annualIncome) * 100 : 0;
  const betterRegimeTax = regime === 'old'
    ? calculateNewRegimeTax(Math.max(0, annualIncome - standardDeduction))
    : calculateOldRegimeTax(Math.max(0, annualIncome - standardDeduction - Math.min(profile.section80CInvestments, 150000)));
  const potentialSavings = Math.max(0, betterRegimeTax - taxPayable);

  return {
    grossIncome: annualIncome,
    standardDeduction,
    section80C,
    section80D,
    hraExemption,
    taxableIncome,
    taxPayable,
    effectiveTaxRate,
    potentialSavings,
    regime,
  };
};

const calculateOldRegimeTax = (income: number): number => {
  if (income <= 250000) return 0;
  if (income <= 500000) return (income - 250000) * 0.05;
  if (income <= 1000000) return 12500 + (income - 500000) * 0.2;
  return 112500 + (income - 1000000) * 0.3;
};

const calculateNewRegimeTax = (income: number): number => {
  if (income <= 300000) return 0;
  if (income <= 700000) return (income - 300000) * 0.05;
  if (income <= 1000000) return 20000 + (income - 700000) * 0.1;
  if (income <= 1200000) return 50000 + (income - 1000000) * 0.15;
  if (income <= 1500000) return 80000 + (income - 1200000) * 0.2;
  return 140000 + (income - 1500000) * 0.3;
};

export const calculateSIPReturns = (
  monthlyInvestment: number,
  annualReturn: number,
  years: number
): number => {
  const monthlyRate = annualReturn / 100 / 12;
  const months = years * 12;
  if (monthlyRate === 0) return monthlyInvestment * months;
  return monthlyInvestment * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate);
};

export const calculateFDMaturity = (
  principal: number,
  annualRate: number,
  years: number,
  compoundingFrequency: number = 4
): number => {
  return principal * Math.pow(1 + annualRate / 100 / compoundingFrequency, compoundingFrequency * years);
};

export const calculateGoalSIP = (
  targetAmount: number,
  currentSaved: number,
  annualReturn: number,
  months: number
): number => {
  const remaining = targetAmount - currentSaved * Math.pow(1 + annualReturn / 100 / 12, months);
  const monthlyRate = annualReturn / 100 / 12;
  if (monthlyRate === 0) return remaining / months;
  return remaining * monthlyRate / (Math.pow(1 + monthlyRate, months) - 1);
};

export const getScoreLabel = (score: number): { label: string; color: string } => {
  if (score >= 80) return { label: 'Excellent', color: '#22c55e' };
  if (score >= 60) return { label: 'Good', color: '#3b82f6' };
  if (score >= 40) return { label: 'Fair', color: '#f59e0b' };
  return { label: 'Needs Work', color: '#ef4444' };
};

export const yearsMonthsFromNow = (targetDate: string): { years: number; months: number; totalMonths: number } => {
  const now = new Date();
  const target = new Date(targetDate);
  const totalMonths = Math.max(1,
    (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth())
  );
  return {
    years: Math.floor(totalMonths / 12),
    months: totalMonths % 12,
    totalMonths,
  };
};
