import type { InvestmentOption, FDRate } from '../types';

export const fdRates: FDRate[] = [
  { bank: 'SBI', tenure: '1-2 years', generalRate: 6.80, seniorRate: 7.30, minAmount: 1000 },
  { bank: 'SBI', tenure: '2-3 years', generalRate: 7.00, seniorRate: 7.50, minAmount: 1000 },
  { bank: 'HDFC Bank', tenure: '1-2 years', generalRate: 7.10, seniorRate: 7.60, minAmount: 5000 },
  { bank: 'HDFC Bank', tenure: '2-3 years', generalRate: 7.25, seniorRate: 7.75, minAmount: 5000 },
  { bank: 'ICICI Bank', tenure: '1-2 years', generalRate: 7.10, seniorRate: 7.60, minAmount: 10000 },
  { bank: 'ICICI Bank', tenure: '2-3 years', generalRate: 7.20, seniorRate: 7.70, minAmount: 10000 },
  { bank: 'Axis Bank', tenure: '1-2 years', generalRate: 7.10, seniorRate: 7.75, minAmount: 5000 },
  { bank: 'Axis Bank', tenure: '2-3 years', generalRate: 7.25, seniorRate: 7.85, minAmount: 5000 },
  { bank: 'Kotak Mahindra', tenure: '1-2 years', generalRate: 7.10, seniorRate: 7.60, minAmount: 5000 },
  { bank: 'YES Bank', tenure: '1-2 years', generalRate: 7.75, seniorRate: 8.25, minAmount: 10000 },
  { bank: 'IDFC First Bank', tenure: '1-2 years', generalRate: 7.75, seniorRate: 8.25, minAmount: 10000 },
  { bank: 'Small Finance Banks', tenure: '1-2 years', generalRate: 8.50, seniorRate: 9.00, minAmount: 1000 },
];

export const investmentOptions: InvestmentOption[] = [
  {
    id: 'ppf',
    name: 'Public Provident Fund (PPF)',
    type: 'ppf',
    expectedReturn: 7.1,
    minInvestment: 500,
    lockInPeriod: 15,
    riskLevel: 'low',
    taxBenefit: true,
    taxBenefitLimit: 150000,
    description: 'Government-backed long-term savings scheme. Returns are tax-free. Perfect for retirement corpus.',
    suitableFor: ['retirement', 'long-term', 'tax-saving'],
    liquidity: 'low',
    provider: 'Post Office / Major Banks',
  },
  {
    id: 'elss',
    name: 'ELSS Mutual Funds',
    type: 'elss',
    expectedReturn: 12,
    minInvestment: 500,
    lockInPeriod: 3,
    riskLevel: 'high',
    taxBenefit: true,
    taxBenefitLimit: 150000,
    description: 'Equity-linked savings scheme with shortest lock-in (3 years) among 80C instruments. High return potential.',
    suitableFor: ['tax-saving', 'wealth-creation', 'long-term'],
    liquidity: 'medium',
    provider: 'Mirae, Axis, Quant, Parag Parikh',
  },
  {
    id: 'nps',
    name: 'National Pension System (NPS)',
    type: 'nps',
    expectedReturn: 9.5,
    minInvestment: 500,
    lockInPeriod: 0,
    riskLevel: 'medium',
    taxBenefit: true,
    taxBenefitLimit: 200000,
    description: 'Retirement-focused investment with extra ₹50,000 deduction under 80CCD(1B) over 80C limit.',
    suitableFor: ['retirement', 'tax-saving', 'long-term'],
    liquidity: 'low',
    provider: 'NSDL / KFINTECH',
  },
  {
    id: 'index_nifty50',
    name: 'Nifty 50 Index Fund SIP',
    type: 'index_fund',
    expectedReturn: 12,
    minInvestment: 100,
    lockInPeriod: 0,
    riskLevel: 'medium',
    taxBenefit: false,
    description: 'Low-cost index fund tracking Nifty 50. Ideal for long-term wealth creation with minimal effort.',
    suitableFor: ['wealth-creation', 'long-term', 'beginners'],
    liquidity: 'high',
    provider: 'UTI, Nippon, HDFC AMC',
  },
  {
    id: 'liquid_fund',
    name: 'Liquid Mutual Fund',
    type: 'debt_fund',
    expectedReturn: 6.5,
    minInvestment: 1000,
    lockInPeriod: 0,
    riskLevel: 'low',
    taxBenefit: false,
    description: 'Safe, highly liquid fund for emergency corpus. Better returns than savings account.',
    suitableFor: ['emergency-fund', 'short-term', 'parking'],
    liquidity: 'high',
    provider: 'Parag Parikh, HDFC, Mirae',
  },
  {
    id: 'fd_hdfc',
    name: 'Bank Fixed Deposit (1-3 yr)',
    type: 'fd',
    expectedReturn: 7.25,
    minInvestment: 5000,
    lockInPeriod: 1,
    riskLevel: 'low',
    taxBenefit: false,
    description: 'Guaranteed returns FD from top private banks. Ideal for capital preservation and medium-term goals.',
    suitableFor: ['capital-protection', 'medium-term', 'regular-income'],
    liquidity: 'medium',
    provider: 'HDFC / ICICI / Axis Bank',
  },
  {
    id: 'rd',
    name: 'Recurring Deposit (RD)',
    type: 'rd',
    expectedReturn: 7.0,
    minInvestment: 500,
    lockInPeriod: 1,
    riskLevel: 'low',
    taxBenefit: false,
    description: 'Monthly savings with guaranteed returns. Great for disciplined savers with short-term goals.',
    suitableFor: ['short-term', 'capital-protection', 'beginners'],
    liquidity: 'medium',
    provider: 'Any Scheduled Bank / Post Office',
  },
  {
    id: 'sgb',
    name: 'Sovereign Gold Bond (SGB)',
    type: 'bond',
    expectedReturn: 8.5,
    minInvestment: 4800,
    lockInPeriod: 8,
    riskLevel: 'medium',
    taxBenefit: false,
    description: 'Government-backed gold investment with 2.5% p.a. interest + gold price appreciation. Capital gains tax-free on maturity.',
    suitableFor: ['diversification', 'long-term', 'inflation-hedge'],
    liquidity: 'low',
    provider: 'RBI via Banks/Post Office',
  },
  {
    id: 'debt_fund',
    name: 'Debt Mutual Fund (3-5 yr)',
    type: 'debt_fund',
    expectedReturn: 7.5,
    minInvestment: 1000,
    lockInPeriod: 0,
    riskLevel: 'low',
    taxBenefit: false,
    description: 'Medium-term debt fund with better post-tax returns than FDs for investors in 30% bracket.',
    suitableFor: ['medium-term', 'tax-efficient', 'conservative'],
    liquidity: 'high',
    provider: 'HDFC, Kotak, Axis AMC',
  },
  {
    id: 'flexi_cap',
    name: 'Flexi-Cap Equity Fund',
    type: 'sip',
    expectedReturn: 14,
    minInvestment: 500,
    lockInPeriod: 0,
    riskLevel: 'high',
    taxBenefit: false,
    description: 'Equity fund investing across market caps. High growth potential for 5+ year horizon.',
    suitableFor: ['wealth-creation', 'long-term', 'aggressive'],
    liquidity: 'high',
    provider: 'Parag Parikh, Mirae, Quant',
  },
  {
    id: 'nsc',
    name: 'National Savings Certificate (NSC)',
    type: 'nsс',
    expectedReturn: 7.7,
    minInvestment: 1000,
    lockInPeriod: 5,
    riskLevel: 'low',
    taxBenefit: true,
    taxBenefitLimit: 150000,
    description: 'Post office backed 5-year investment with 80C benefit. Compounded but taxable at maturity.',
    suitableFor: ['tax-saving', 'medium-term', 'capital-protection'],
    liquidity: 'low',
    provider: 'India Post',
  },
];

export const getRecommendedInvestments = (
  riskProfile: 'conservative' | 'moderate' | 'aggressive',
  goals: string[],
  has80CRoom: boolean
): InvestmentOption[] => {
  const scored = investmentOptions.map(opt => {
    let score = 0;

    // Risk alignment
    if (riskProfile === 'conservative' && opt.riskLevel === 'low') score += 3;
    if (riskProfile === 'moderate' && opt.riskLevel === 'medium') score += 3;
    if (riskProfile === 'aggressive' && opt.riskLevel === 'high') score += 3;
    if (riskProfile === 'moderate' && opt.riskLevel === 'low') score += 1;
    if (riskProfile === 'aggressive' && opt.riskLevel === 'medium') score += 1;

    // Tax benefit bonus
    if (has80CRoom && opt.taxBenefit) score += 2;

    // Goal alignment
    goals.forEach(g => {
      if (opt.suitableFor.some(s => s.includes(g))) score += 1;
    });

    return { ...opt, score };
  });

  return scored
    .sort((a, b) => (b as any).score - (a as any).score)
    .slice(0, 6);
};
