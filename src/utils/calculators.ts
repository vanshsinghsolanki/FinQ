export type CalculatorId =
  | 'simple-interest'
  | 'compound-interest'
  | 'emi'
  | 'percentage'
  | 'profit-loss'
  | 'sip'
  | 'savings-goal';

export interface CalculatorMetric {
  label: string;
  value: string;
  highlight?: 'primary' | 'positive' | 'negative' | 'neutral';
}

export interface CalculatorResult {
  metrics: CalculatorMetric[];
  formula: string;
  steps: string[];
  explanation: string;
  splitBar?: {
    primaryLabel: string;
    primaryAmount: number;
    secondaryLabel: string;
    secondaryAmount: number;
  };
}

export interface CalculationOutcome {
  ok: boolean;
  error?: string;
  result?: CalculatorResult;
}

export function formatCurrency(amount: number, currencySymbol = '₹'): string {
  const abs = Math.abs(amount);
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(abs);
  return amount < 0 ? `-${currencySymbol}${formatted}` : `${currencySymbol}${formatted}`;
}

export function formatNumber(value: number, decimals = 2): string {
  return new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

function parseFinitePositive(raw: number, fieldName: string, allowZero = false): number | string {
  if (!Number.isFinite(raw)) {
    return `${fieldName} must be a valid number.`;
  }
  if (allowZero ? raw < 0 : raw <= 0) {
    return allowZero
      ? `${fieldName} cannot be negative.`
      : `${fieldName} must be greater than zero.`;
  }
  return raw;
}

export function calculateSimpleInterest(params: {
  principal: number;
  annualRate: number;
  years: number;
  currency?: string;
}): CalculationOutcome {
  const sym = params.currency ?? '₹';
  const p = parseFinitePositive(params.principal, 'Principal amount');
  if (typeof p === 'string') return { ok: false, error: p };
  const r = parseFinitePositive(params.annualRate, 'Annual interest rate', true);
  if (typeof r === 'string') return { ok: false, error: r };
  const t = parseFinitePositive(params.years, 'Time period (years)');
  if (typeof t === 'string') return { ok: false, error: t };

  const interest = (p * r * t) / 100;
  const totalAmount = p + interest;

  return {
    ok: true,
    result: {
      metrics: [
        { label: 'Simple Interest', value: formatCurrency(interest, sym), highlight: 'positive' },
        { label: 'Total Maturity Value', value: formatCurrency(totalAmount, sym), highlight: 'primary' },
        { label: 'Principal Amount', value: formatCurrency(p, sym), highlight: 'neutral' },
      ],
      formula: 'SI = (P × R × T) / 100   |   Total Amount = P + SI',
      steps: [
        `Principal (P) = ${formatCurrency(p, sym)}, Rate (R) = ${formatNumber(r)}% p.a., Time (T) = ${formatNumber(t)} years`,
        `SI = (${formatNumber(p)} × ${formatNumber(r)} × ${formatNumber(t)}) / 100 = ${formatCurrency(interest, sym)}`,
        `Total Amount = ${formatCurrency(p, sym)} + ${formatCurrency(interest, sym)} = ${formatCurrency(totalAmount, sym)}`,
      ],
      explanation:
        'Simple interest is calculated strictly on the original principal each year, without adding previously earned interest to the base.',
      splitBar: {
        primaryLabel: 'Principal',
        primaryAmount: p,
        secondaryLabel: 'Interest Earned',
        secondaryAmount: interest,
      },
    },
  };
}

export function calculateCompoundInterest(params: {
  principal: number;
  annualRate: number;
  years: number;
  compoundingPerYear: number;
  currency?: string;
}): CalculationOutcome {
  const sym = params.currency ?? '₹';
  const p = parseFinitePositive(params.principal, 'Principal amount');
  if (typeof p === 'string') return { ok: false, error: p };
  const r = parseFinitePositive(params.annualRate, 'Annual interest rate', true);
  if (typeof r === 'string') return { ok: false, error: r };
  const t = parseFinitePositive(params.years, 'Time period (years)');
  if (typeof t === 'string') return { ok: false, error: t };
  const n = parseFinitePositive(params.compoundingPerYear, 'Compounding frequency');
  if (typeof n === 'string') return { ok: false, error: n };

  const rateDecimal = r / 100;
  const amount = p * Math.pow(1 + rateDecimal / n, n * t);
  const interest = amount - p;
  const effectiveAnnualYield = (Math.pow(1 + rateDecimal / n, n) - 1) * 100;

  return {
    ok: true,
    result: {
      metrics: [
        { label: 'Final Amount', value: formatCurrency(amount, sym), highlight: 'primary' },
        { label: 'Compound Interest', value: formatCurrency(interest, sym), highlight: 'positive' },
        { label: 'Effective Annual Yield', value: `${formatNumber(effectiveAnnualYield)}%`, highlight: 'neutral' },
      ],
      formula: 'A = P × (1 + r / n)^(n × t)   |   CI = A − P',
      steps: [
        `P = ${formatCurrency(p, sym)}, r = ${formatNumber(r)}% (${(rateDecimal).toFixed(4)}), n = ${n} times/year, t = ${formatNumber(t)} years`,
        `Growth factor = (1 + ${rateDecimal.toFixed(4)} / ${n})^(${n} × ${formatNumber(t)}) = ${Math.pow(1 + rateDecimal / n, n * t).toFixed(6)}`,
        `Final Amount (A) = ${formatCurrency(amount, sym)}`,
        `Compound Interest (CI) = ${formatCurrency(amount, sym)} − ${formatCurrency(p, sym)} = ${formatCurrency(interest, sym)}`,
      ],
      explanation:
        'Compound interest earns returns on both your initial principal and previously accumulated interest, accelerating growth over longer durations.',
      splitBar: {
        primaryLabel: 'Principal',
        primaryAmount: p,
        secondaryLabel: 'Compound Interest',
        secondaryAmount: interest,
      },
    },
  };
}

export function calculateEmi(params: {
  principal: number;
  annualRate: number;
  months: number;
  currency?: string;
}): CalculationOutcome {
  const sym = params.currency ?? '₹';
  const p = parseFinitePositive(params.principal, 'Loan amount');
  if (typeof p === 'string') return { ok: false, error: p };
  const annualRate = parseFinitePositive(params.annualRate, 'Annual interest rate', true);
  if (typeof annualRate === 'string') return { ok: false, error: annualRate };
  const n = parseFinitePositive(params.months, 'Loan tenure (months)');
  if (typeof n === 'string') return { ok: false, error: n };

  const monthlyRate = annualRate / 12 / 100;
  let emi: number;
  if (monthlyRate === 0) {
    emi = p / n;
  } else {
    const factor = Math.pow(1 + monthlyRate, n);
    emi = (p * monthlyRate * factor) / (factor - 1);
  }
  const totalPayment = emi * n;
  const totalInterest = totalPayment - p;

  return {
    ok: true,
    result: {
      metrics: [
        { label: 'Monthly EMI', value: formatCurrency(emi, sym), highlight: 'primary' },
        { label: 'Total Interest Payable', value: formatCurrency(totalInterest, sym), highlight: 'negative' },
        { label: 'Total Payment (P + I)', value: formatCurrency(totalPayment, sym), highlight: 'neutral' },
      ],
      formula: 'EMI = [P × r × (1 + r)^n] / [(1 + r)^n − 1]',
      steps: [
        `Loan Principal (P) = ${formatCurrency(p, sym)}, Tenure (n) = ${n} months`,
        `Monthly Interest Rate (r) = ${formatNumber(annualRate)}% / 12 / 100 = ${monthlyRate.toFixed(6)}`,
        monthlyRate === 0
          ? `At 0% interest, EMI = ${formatCurrency(p, sym)} / ${n} = ${formatCurrency(emi, sym)}`
          : `EMI = (${formatNumber(p)} × ${monthlyRate.toFixed(6)} × (1 + ${monthlyRate.toFixed(6)})^${n}) / ((1 + ${monthlyRate.toFixed(6)})^${n} − 1) = ${formatCurrency(emi, sym)}`,
        `Total Payment = ${formatCurrency(emi, sym)} × ${n} = ${formatCurrency(totalPayment, sym)} (Interest: ${formatCurrency(totalInterest, sym)})`,
      ],
      explanation:
        'An Equated Monthly Installment (EMI) keeps your monthly outflow fixed across the loan tenure. Early payments go mostly toward interest; later payments reduce principal faster.',
      splitBar: {
        primaryLabel: 'Loan Principal',
        primaryAmount: p,
        secondaryLabel: 'Total Interest',
        secondaryAmount: totalInterest,
      },
    },
  };
}

export type PercentageMode = 'percent-of' | 'what-percent' | 'percent-change';

export function calculatePercentage(params: {
  mode: PercentageMode;
  valueA: number;
  valueB: number;
}): CalculationOutcome {
  if (!Number.isFinite(params.valueA) || !Number.isFinite(params.valueB)) {
    return { ok: false, error: 'Both numeric inputs are required.' };
  }

  const { mode, valueA, valueB } = params;

  if (mode === 'percent-of') {
    const result = (valueA / 100) * valueB;
    return {
      ok: true,
      result: {
        metrics: [
          { label: `${formatNumber(valueA)}% of ${formatNumber(valueB)}`, value: formatNumber(result), highlight: 'primary' },
          { label: 'Remaining Portion', value: formatNumber(valueB - result), highlight: 'neutral' },
        ],
        formula: 'Result = (Percentage / 100) × Base Value',
        steps: [
          `Divide ${formatNumber(valueA)} by 100 = ${(valueA / 100).toFixed(4)}`,
          `Multiply by ${formatNumber(valueB)} = ${formatNumber(result)}`,
        ],
        explanation:
          'Useful for calculating tax deductions, discounts, brokerage fees, or portfolio allocation targets.',
      },
    };
  }

  if (mode === 'what-percent') {
    if (valueB === 0) {
      return { ok: false, error: 'Total / base value cannot be zero.' };
    }
    const pct = (valueA / valueB) * 100;
    return {
      ok: true,
      result: {
        metrics: [
          { label: 'Share Percentage', value: `${formatNumber(pct)}%`, highlight: 'primary' },
          { label: 'Ratio (Part / Whole)', value: (valueA / valueB).toFixed(4), highlight: 'neutral' },
        ],
        formula: 'Percentage = (Part / Whole) × 100',
        steps: [
          `Divide Part (${formatNumber(valueA)}) by Whole (${formatNumber(valueB)}) = ${(valueA / valueB).toFixed(6)}`,
          `Multiply by 100 = ${formatNumber(pct)}%`,
        ],
        explanation:
          'Shows what proportion a specific expense, holding, or savings contribution represents relative to your total.',
      },
    };
  }

  // percent-change
  if (valueA === 0) {
    return { ok: false, error: 'Initial value cannot be zero when computing percentage change.' };
  }
  const diff = valueB - valueA;
  const pctChange = (diff / Math.abs(valueA)) * 100;
  const direction = diff >= 0 ? 'Increase' : 'Decrease';

  return {
    ok: true,
    result: {
      metrics: [
        {
          label: `Percentage ${direction}`,
          value: `${pctChange >= 0 ? '+' : ''}${formatNumber(pctChange)}%`,
          highlight: diff >= 0 ? 'positive' : 'negative',
        },
        {
          label: 'Absolute Difference',
          value: `${diff >= 0 ? '+' : ''}${formatNumber(diff)}`,
          highlight: 'neutral',
        },
      ],
      formula: '% Change = [(New Value − Old Value) / |Old Value|] × 100',
      steps: [
        `Difference = ${formatNumber(valueB)} − ${formatNumber(valueA)} = ${formatNumber(diff)}`,
        `Divide by |${formatNumber(valueA)}| and multiply by 100 = ${formatNumber(pctChange)}%`,
      ],
      explanation:
        'Measures growth or decline between two financial periods, such as revenue growth, expense inflation, or stock price change.',
    },
  };
}

export function calculateProfitLoss(params: {
  costPrice: number;
  sellingPrice: number;
  quantity?: number;
  currency?: string;
}): CalculationOutcome {
  const sym = params.currency ?? '₹';
  const cp = parseFinitePositive(params.costPrice, 'Cost price');
  if (typeof cp === 'string') return { ok: false, error: cp };
  const sp = parseFinitePositive(params.sellingPrice, 'Selling price', true);
  if (typeof sp === 'string') return { ok: false, error: sp };
  const qty = parseFinitePositive(params.quantity ?? 1, 'Quantity');
  if (typeof qty === 'string') return { ok: false, error: qty };

  const totalCost = cp * qty;
  const totalRevenue = sp * qty;
  const diff = totalRevenue - totalCost;
  const pct = (diff / totalCost) * 100;
  const marginPct = totalRevenue > 0 ? (diff / totalRevenue) * 100 : 0;
  const isProfit = diff >= 0;

  return {
    ok: true,
    result: {
      metrics: [
        {
          label: isProfit ? 'Net Profit' : 'Net Loss',
          value: formatCurrency(Math.abs(diff), sym),
          highlight: isProfit ? 'positive' : 'negative',
        },
        {
          label: isProfit ? 'Return on Cost (Markup %)' : 'Loss %',
          value: `${formatNumber(Math.abs(pct))}%`,
          highlight: isProfit ? 'positive' : 'negative',
        },
        {
          label: 'Gross Profit Margin',
          value: `${formatNumber(marginPct)}%`,
          highlight: 'neutral',
        },
      ],
      formula: isProfit
        ? 'Profit = SP − CP   |   Profit % = (Profit / CP) × 100'
        : 'Loss = CP − SP   |   Loss % = (Loss / CP) × 100',
      steps: [
        `Total Cost = ${formatCurrency(cp, sym)} × ${qty} = ${formatCurrency(totalCost, sym)}`,
        `Total Revenue = ${formatCurrency(sp, sym)} × ${qty} = ${formatCurrency(totalRevenue, sym)}`,
        `${isProfit ? 'Profit' : 'Loss'} = ${formatCurrency(Math.abs(diff), sym)} (${formatNumber(Math.abs(pct))}% of cost)`,
      ],
      explanation:
        'Profit or loss compares total revenue against total cost. Markup percentage divides by cost price, while gross profit margin divides by selling price.',
    },
  };
}

export function calculateSip(params: {
  monthlyInvestment: number;
  expectedAnnualReturn: number;
  years: number;
  currency?: string;
}): CalculationOutcome {
  const sym = params.currency ?? '₹';
  const p = parseFinitePositive(params.monthlyInvestment, 'Monthly SIP amount');
  if (typeof p === 'string') return { ok: false, error: p };
  const rate = parseFinitePositive(params.expectedAnnualReturn, 'Expected annual return', true);
  if (typeof rate === 'string') return { ok: false, error: rate };
  const years = parseFinitePositive(params.years, 'Investment duration (years)');
  if (typeof years === 'string') return { ok: false, error: years };

  const months = Math.round(years * 12);
  if (months <= 0) {
    return { ok: false, error: 'Investment duration must be at least 1 month.' };
  }

  const monthlyRate = rate / 12 / 100;
  const totalInvested = p * months;
  let futureValue: number;

  if (monthlyRate === 0) {
    futureValue = totalInvested;
  } else {
    futureValue =
      p * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate);
  }
  const estimatedReturns = futureValue - totalInvested;

  return {
    ok: true,
    result: {
      metrics: [
        { label: 'Estimated Future Value', value: formatCurrency(futureValue, sym), highlight: 'primary' },
        { label: 'Estimated Wealth Gain', value: formatCurrency(estimatedReturns, sym), highlight: 'positive' },
        { label: 'Total Amount Invested', value: formatCurrency(totalInvested, sym), highlight: 'neutral' },
      ],
      formula: 'FV = P × [((1 + i)^n − 1) / i] × (1 + i)',
      steps: [
        `Monthly SIP (P) = ${formatCurrency(p, sym)}, Months (n) = ${months}, Monthly Rate (i) = ${formatNumber(rate)}% / 12 = ${(monthlyRate * 100).toFixed(4)}%`,
        `Total Invested = ${formatCurrency(p, sym)} × ${months} = ${formatCurrency(totalInvested, sym)}`,
        `Projected Corpus = ${formatCurrency(futureValue, sym)} (Assumes steady compounding; actual market returns vary)`,
      ],
      explanation:
        'A Systematic Investment Plan (SIP) invests a fixed sum every month, benefiting from rupee-cost averaging and compounding. Note: mutual fund returns are market-linked and never guaranteed.',
      splitBar: {
        primaryLabel: 'Total Invested',
        primaryAmount: totalInvested,
        secondaryLabel: 'Estimated Returns',
        secondaryAmount: estimatedReturns,
      },
    },
  };
}

export function calculateSavingsGoal(params: {
  targetAmount: number;
  currentSavings: number;
  annualReturn: number;
  years: number;
  currency?: string;
}): CalculationOutcome {
  const sym = params.currency ?? '₹';
  const target = parseFinitePositive(params.targetAmount, 'Target savings goal');
  if (typeof target === 'string') return { ok: false, error: target };
  const initial = parseFinitePositive(params.currentSavings, 'Current savings', true);
  if (typeof initial === 'string') return { ok: false, error: initial };
  const annualRate = parseFinitePositive(params.annualReturn, 'Expected annual return', true);
  if (typeof annualRate === 'string') return { ok: false, error: annualRate };
  const years = parseFinitePositive(params.years, 'Time horizon (years)');
  if (typeof years === 'string') return { ok: false, error: years };

  const months = Math.round(years * 12);
  if (months <= 0) {
    return { ok: false, error: 'Time horizon must be at least 1 month.' };
  }

  const r = annualRate / 12 / 100;
  const futureCurrentSavings = initial * Math.pow(1 + r, months);
  const remainingGoal = Math.max(0, target - futureCurrentSavings);

  let requiredMonthly = 0;
  if (remainingGoal > 0) {
    if (r === 0) {
      requiredMonthly = remainingGoal / months;
    } else {
      requiredMonthly = remainingGoal / (((Math.pow(1 + r, months) - 1) / r) * (1 + r));
    }
  }

  const totalOutOfPocket = initial + requiredMonthly * months;
  const projectedInterest = Math.max(0, target - totalOutOfPocket);

  return {
    ok: true,
    result: {
      metrics: [
        { label: 'Required Monthly Saving', value: formatCurrency(requiredMonthly, sym), highlight: 'primary' },
        { label: 'Total Personal Contributions', value: formatCurrency(totalOutOfPocket, sym), highlight: 'neutral' },
        { label: 'Projected Growth / Interest', value: formatCurrency(projectedInterest, sym), highlight: 'positive' },
      ],
      formula: 'PMT = (Goal − P₀(1 + i)^n) / [((1 + i)^n − 1) / i × (1 + i)]',
      steps: [
        `Target Goal = ${formatCurrency(target, sym)}, Existing Savings (P₀) = ${formatCurrency(initial, sym)}, Horizon = ${months} months`,
        `Existing savings grow to ${formatCurrency(futureCurrentSavings, sym)} at ${formatNumber(annualRate)}% p.a.`,
        remainingGoal === 0
          ? 'Your existing savings already cover your target goal within this timeframe.'
          : `Remaining shortfall (${formatCurrency(remainingGoal, sym)}) requires ${formatCurrency(requiredMonthly, sym)} per month.`,
      ],
      explanation:
        'Calculates the exact monthly deposit needed to hit a target milestone (like an emergency fund, down payment, or education corpus) accounting for compound growth.',
      splitBar: {
        primaryLabel: 'Your Contributions',
        primaryAmount: Math.min(totalOutOfPocket, target),
        secondaryLabel: 'Projected Growth',
        secondaryAmount: projectedInterest,
      },
    },
  };
}
