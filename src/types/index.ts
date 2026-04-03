export interface UserProfile {
  name: string;
  age: number;
  city: string;
  country: string;           // ISO country code e.g. 'IN', 'US', 'GB'
  currencyCode: string;      // ISO 4217 e.g. 'INR', 'USD', 'GBP'
  locale: string;            // BCP 47 locale e.g. 'en-IN', 'en-US'
  monthlySalary: number;
  monthlyExpenses: ExpenseBreakdown;
  goals: FinancialGoal[];
  riskProfile: 'conservative' | 'moderate' | 'aggressive';
  existingSavings: number;
  hasEmergencyFund: boolean;
  hasLifeInsurance: boolean;
  hasHealthInsurance: boolean;
  employmentType: 'salaried' | 'self-employed';
  taxRegime: 'old' | 'new';
  section80CInvestments: number;
  homeLoanEMI: number;
  otherEMI: number;
}

export interface ExpenseBreakdown {
  rent: number;
  groceries: number;
  utilities: number;
  transport: number;
  dining: number;
  entertainment: number;
  clothing: number;
  healthcare: number;
  education: number;
  miscellaneous: number;
}

export interface FinancialGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentSaved: number;
  targetDate: string;
  priority: 'high' | 'medium' | 'low';
  category: 'emergency' | 'retirement' | 'home' | 'education' | 'travel' | 'vehicle' | 'wedding' | 'business' | 'other';
}

export interface InvestmentOption {
  id: string;
  name: string;
  type: 'fd' | 'rd' | 'ppf' | 'nps' | 'elss' | 'index_fund' | 'debt_fund' | 'bond' | 'sip' | 'nsс';
  expectedReturn: number;
  minInvestment: number;
  lockInPeriod: number;
  riskLevel: 'low' | 'medium' | 'high';
  taxBenefit: boolean;
  taxBenefitLimit?: number;
  description: string;
  suitableFor: string[];
  liquidity: 'high' | 'medium' | 'low';
  provider?: string;
}

export interface FinancialHealthScore {
  overall: number;
  savingsRate: number;
  emergencyFund: number;
  insurance: number;
  debtManagement: number;
  investmentDiversity: number;
  taxEfficiency: number;
}

export interface MonthlyPlan {
  totalIncome: number;
  totalExpenses: number;
  availableForSaving: number;
  recommendedSavings: number;
  allocations: AllocationItem[];
  warnings: string[];
  tips: string[];
}

export interface AllocationItem {
  category: string;
  amount: number;
  percentage: number;
  color: string;
  instrument?: string;
}

export interface TaxCalculation {
  grossIncome: number;
  standardDeduction: number;
  section80C: number;
  section80D: number;
  hraExemption: number;
  taxableIncome: number;
  taxPayable: number;
  effectiveTaxRate: number;
  potentialSavings: number;
  regime: 'old' | 'new';
}

export interface FDRate {
  bank: string;
  tenure: string;
  generalRate: number;
  seniorRate: number;
  minAmount: number;
}
