import React, { useState } from 'react';
import { Calculator, MessageSquare, RotateCcw, AlertCircle } from 'lucide-react';
import {
  calculateCompoundInterest,
  calculateEmi,
  calculatePercentage,
  calculateProfitLoss,
  calculateSavingsGoal,
  calculateSimpleInterest,
  calculateSip,
  type CalculationOutcome,
  type CalculatorId,
  type PercentageMode,
} from '../utils/calculators';

interface CalculatorsViewProps {
  onAskFinQ: (prompt: string) => void;
}

const CALCULATOR_TABS: { id: CalculatorId; label: string; shortDesc: string }[] = [
  { id: 'emi', label: 'EMI Calculator', shortDesc: 'Monthly loan installment & total interest' },
  { id: 'compound-interest', label: 'Compound Interest', shortDesc: 'Compounded growth over time' },
  { id: 'simple-interest', label: 'Simple Interest', shortDesc: 'Linear interest on principal' },
  { id: 'sip', label: 'SIP Calculator', shortDesc: 'Monthly mutual fund wealth projection' },
  { id: 'savings-goal', label: 'Savings Goal', shortDesc: 'Monthly saving needed for a target' },
  { id: 'profit-loss', label: 'Profit & Loss', shortDesc: 'Net margin, markup & break-even' },
  { id: 'percentage', label: 'Percentage', shortDesc: 'Share, percent-of & % change' },
];

export const CalculatorsView: React.FC<CalculatorsViewProps> = ({ onAskFinQ }) => {
  const [activeCalc, setActiveCalc] = useState<CalculatorId>('emi');
  const [currency, setCurrency] = useState<'₹' | '$' | '€' | '£'>('₹');

  // Simple Interest
  const [siPrincipal, setSiPrincipal] = useState('100000');
  const [siRate, setSiRate] = useState('7.5');
  const [siYears, setSiYears] = useState('3');

  // Compound Interest
  const [ciPrincipal, setCiPrincipal] = useState('100000');
  const [ciRate, setCiRate] = useState('8');
  const [ciYears, setCiYears] = useState('5');
  const [ciFreq, setCiFreq] = useState('4');

  // EMI
  const [emiPrincipal, setEmiPrincipal] = useState('500000');
  const [emiRate, setEmiRate] = useState('9');
  const [emiMonths, setEmiMonths] = useState('60');

  // Percentage
  const [pctMode, setPctMode] = useState<PercentageMode>('percent-of');
  const [pctA, setPctA] = useState('18');
  const [pctB, setPctB] = useState('25000');

  // Profit & Loss
  const [plCost, setPlCost] = useState('1200');
  const [plSell, setPlSell] = useState('1500');
  const [plQty, setPlQty] = useState('10');

  // SIP
  const [sipMonthly, setSipMonthly] = useState('10000');
  const [sipReturn, setSipReturn] = useState('12');
  const [sipYears, setSipYears] = useState('10');

  // Savings Goal
  const [goalTarget, setGoalTarget] = useState('1000000');
  const [goalCurrent, setGoalCurrent] = useState('150000');
  const [goalRate, setGoalRate] = useState('7');
  const [goalYears, setGoalYears] = useState('4');

  const [outcome, setOutcome] = useState<CalculationOutcome>(() =>
    calculateEmi({ principal: 500000, annualRate: 9, months: 60, currency: '₹' })
  );

  const runCalculation = (
    calcId: CalculatorId = activeCalc,
    curr: '₹' | '$' | '€' | '£' = currency
  ) => {
    const num = (val: string) => (val.trim() === '' ? Number.NaN : Number(val));
    let result: CalculationOutcome;

    switch (calcId) {
      case 'simple-interest':
        result = calculateSimpleInterest({
          principal: num(siPrincipal),
          annualRate: num(siRate),
          years: num(siYears),
          currency: curr,
        });
        break;
      case 'compound-interest':
        result = calculateCompoundInterest({
          principal: num(ciPrincipal),
          annualRate: num(ciRate),
          years: num(ciYears),
          compoundingPerYear: num(ciFreq),
          currency: curr,
        });
        break;
      case 'emi':
        result = calculateEmi({
          principal: num(emiPrincipal),
          annualRate: num(emiRate),
          months: num(emiMonths),
          currency: curr,
        });
        break;
      case 'percentage':
        result = calculatePercentage({
          mode: pctMode,
          valueA: num(pctA),
          valueB: num(pctB),
        });
        break;
      case 'profit-loss':
        result = calculateProfitLoss({
          costPrice: num(plCost),
          sellingPrice: num(plSell),
          quantity: num(plQty),
          currency: curr,
        });
        break;
      case 'sip':
        result = calculateSip({
          monthlyInvestment: num(sipMonthly),
          expectedAnnualReturn: num(sipReturn),
          years: num(sipYears),
          currency: curr,
        });
        break;
      case 'savings-goal':
        result = calculateSavingsGoal({
          targetAmount: num(goalTarget),
          currentSavings: num(goalCurrent),
          annualReturn: num(goalRate),
          years: num(goalYears),
          currency: curr,
        });
        break;
    }

    setOutcome(result);
  };

  const handleSelectCalculator = (calcId: CalculatorId) => {
    setActiveCalc(calcId);
    runCalculation(calcId, currency);
  };

  const handleReset = () => {
    switch (activeCalc) {
      case 'simple-interest':
        setSiPrincipal('100000');
        setSiRate('7.5');
        setSiYears('3');
        setOutcome(
          calculateSimpleInterest({ principal: 100000, annualRate: 7.5, years: 3, currency })
        );
        break;
      case 'compound-interest':
        setCiPrincipal('100000');
        setCiRate('8');
        setCiYears('5');
        setCiFreq('4');
        setOutcome(
          calculateCompoundInterest({
            principal: 100000,
            annualRate: 8,
            years: 5,
            compoundingPerYear: 4,
            currency,
          })
        );
        break;
      case 'emi':
        setEmiPrincipal('500000');
        setEmiRate('9');
        setEmiMonths('60');
        setOutcome(calculateEmi({ principal: 500000, annualRate: 9, months: 60, currency }));
        break;
      case 'percentage':
        setPctMode('percent-of');
        setPctA('18');
        setPctB('25000');
        setOutcome(calculatePercentage({ mode: 'percent-of', valueA: 18, valueB: 25000 }));
        break;
      case 'profit-loss':
        setPlCost('1200');
        setPlSell('1500');
        setPlQty('10');
        setOutcome(
          calculateProfitLoss({ costPrice: 1200, sellingPrice: 1500, quantity: 10, currency })
        );
        break;
      case 'sip':
        setSipMonthly('10000');
        setSipReturn('12');
        setSipYears('10');
        setOutcome(
          calculateSip({ monthlyInvestment: 10000, expectedAnnualReturn: 12, years: 10, currency })
        );
        break;
      case 'savings-goal':
        setGoalTarget('1000000');
        setGoalCurrent('150000');
        setGoalRate('7');
        setGoalYears('4');
        setOutcome(
          calculateSavingsGoal({
            targetAmount: 1000000,
            currentSavings: 150000,
            annualReturn: 7,
            years: 4,
            currency,
          })
        );
        break;
    }
  };

  const activeMeta = CALCULATOR_TABS.find((t) => t.id === activeCalc)!;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCalculation(activeCalc, currency);
  };

  const handleAskAboutResult = () => {
    if (!outcome.ok || !outcome.result) return;
    const summary = outcome.result.metrics.map((m) => `${m.label}: ${m.value}`).join(', ');
    onAskFinQ(
      `I just ran the ${activeMeta.label} and got: ${summary}. Can you explain these numbers, key risks or assumptions, and how I can optimize this financially?`
    );
  };

  const splitTotal = outcome.result?.splitBar
    ? outcome.result.splitBar.primaryAmount + outcome.result.splitBar.secondaryAmount
    : 0;
  const primaryPct =
    outcome.result?.splitBar && splitTotal > 0
      ? Math.round((outcome.result.splitBar.primaryAmount / splitTotal) * 100)
      : 50;

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-slate-50 px-4 py-6 sm:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Header & Currency Selector */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-wide text-emerald-700">
              Financial Mathematics Suite
            </p>
            <h1 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#0A1628] sm:text-3xl">
              Finance Calculators
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Instant validated calculations with formulas and step-by-step breakdowns.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="calc-currency" className="text-xs font-medium text-slate-600">
              Currency
            </label>
            <select
              id="calc-currency"
              value={currency}
              onChange={(e) => {
                const nextCurr = e.target.value as '₹' | '$' | '€' | '£';
                setCurrency(nextCurr);
                runCalculation(activeCalc, nextCurr);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 focus:border-emerald-600 focus:outline-none"
            >
              <option value="₹">INR (₹)</option>
              <option value="$">USD ($)</option>
              <option value="€">EUR (€)</option>
              <option value="£">GBP (£)</option>
            </select>
          </div>
        </div>

        {/* Calculator Selector Tabs */}
        <div
          role="tablist"
          aria-label="Select financial calculator"
          className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1.5"
        >
          {CALCULATOR_TABS.map((tab) => {
            const isSelected = tab.id === activeCalc;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isSelected}
                onClick={() => handleSelectCalculator(tab.id)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'bg-[#0A1628] text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Two-column Workspace: Inputs (Left) + Results & Formula (Right) */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Form Card */}
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5"
          >
            <div className="mb-5 border-b border-slate-100 pb-4">
              <h2 className="font-display text-lg font-bold text-[#0A1628]">
                {activeMeta.label}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">{activeMeta.shortDesc}</p>
            </div>

            <div className="space-y-4">
              {activeCalc === 'simple-interest' && (
                <>
                  <div>
                    <label htmlFor="si-principal" className="block text-sm font-medium text-slate-700">
                      Principal Amount ({currency})
                    </label>
                    <input
                      id="si-principal"
                      type="number"
                      step="any"
                      value={siPrincipal}
                      onChange={(e) => setSiPrincipal(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="si-rate" className="block text-sm font-medium text-slate-700">
                      Annual Interest Rate (% p.a.)
                    </label>
                    <input
                      id="si-rate"
                      type="number"
                      step="any"
                      value={siRate}
                      onChange={(e) => setSiRate(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="si-years" className="block text-sm font-medium text-slate-700">
                      Time Period (Years)
                    </label>
                    <input
                      id="si-years"
                      type="number"
                      step="any"
                      value={siYears}
                      onChange={(e) => setSiYears(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                </>
              )}

              {activeCalc === 'compound-interest' && (
                <>
                  <div>
                    <label htmlFor="ci-principal" className="block text-sm font-medium text-slate-700">
                      Principal Amount ({currency})
                    </label>
                    <input
                      id="ci-principal"
                      type="number"
                      step="any"
                      value={ciPrincipal}
                      onChange={(e) => setCiPrincipal(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="ci-rate" className="block text-sm font-medium text-slate-700">
                      Annual Interest Rate (% p.a.)
                    </label>
                    <input
                      id="ci-rate"
                      type="number"
                      step="any"
                      value={ciRate}
                      onChange={(e) => setCiRate(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="ci-years" className="block text-sm font-medium text-slate-700">
                        Years
                      </label>
                      <input
                        id="ci-years"
                        type="number"
                        step="any"
                        value={ciYears}
                        onChange={(e) => setCiYears(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="ci-freq" className="block text-sm font-medium text-slate-700">
                        Compounding
                      </label>
                      <select
                        id="ci-freq"
                        value={ciFreq}
                        onChange={(e) => setCiFreq(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                      >
                        <option value="1">Annually (1x)</option>
                        <option value="2">Semi-Annually (2x)</option>
                        <option value="4">Quarterly (4x)</option>
                        <option value="12">Monthly (12x)</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              {activeCalc === 'emi' && (
                <>
                  <div>
                    <label htmlFor="emi-principal" className="block text-sm font-medium text-slate-700">
                      Loan Amount ({currency})
                    </label>
                    <input
                      id="emi-principal"
                      type="number"
                      step="any"
                      value={emiPrincipal}
                      onChange={(e) => setEmiPrincipal(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="emi-rate" className="block text-sm font-medium text-slate-700">
                      Annual Interest Rate (% p.a.)
                    </label>
                    <input
                      id="emi-rate"
                      type="number"
                      step="any"
                      value={emiRate}
                      onChange={(e) => setEmiRate(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="emi-months" className="block text-sm font-medium text-slate-700">
                      Loan Tenure (Months)
                    </label>
                    <input
                      id="emi-months"
                      type="number"
                      step="1"
                      value={emiMonths}
                      onChange={(e) => setEmiMonths(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                </>
              )}

              {activeCalc === 'percentage' && (
                <>
                  <div>
                    <label htmlFor="pct-mode" className="block text-sm font-medium text-slate-700">
                      Calculation Mode
                    </label>
                    <select
                      id="pct-mode"
                      value={pctMode}
                      onChange={(e) => setPctMode(e.target.value as PercentageMode)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                    >
                      <option value="percent-of">What is X% of Y?</option>
                      <option value="what-percent">X is what % of Y?</option>
                      <option value="percent-change">% Change from Old to New</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="pct-a" className="block text-sm font-medium text-slate-700">
                      {pctMode === 'percent-of'
                        ? 'Percentage (%)'
                        : pctMode === 'what-percent'
                          ? 'Part Value'
                          : 'Old / Initial Value'}
                    </label>
                    <input
                      id="pct-a"
                      type="number"
                      step="any"
                      value={pctA}
                      onChange={(e) => setPctA(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="pct-b" className="block text-sm font-medium text-slate-700">
                      {pctMode === 'percent-of'
                        ? 'Base Value'
                        : pctMode === 'what-percent'
                          ? 'Total / Whole Value'
                          : 'New / Final Value'}
                    </label>
                    <input
                      id="pct-b"
                      type="number"
                      step="any"
                      value={pctB}
                      onChange={(e) => setPctB(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                </>
              )}

              {activeCalc === 'profit-loss' && (
                <>
                  <div>
                    <label htmlFor="pl-cost" className="block text-sm font-medium text-slate-700">
                      Cost Price per Unit ({currency})
                    </label>
                    <input
                      id="pl-cost"
                      type="number"
                      step="any"
                      value={plCost}
                      onChange={(e) => setPlCost(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="pl-sell" className="block text-sm font-medium text-slate-700">
                      Selling Price per Unit ({currency})
                    </label>
                    <input
                      id="pl-sell"
                      type="number"
                      step="any"
                      value={plSell}
                      onChange={(e) => setPlSell(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="pl-qty" className="block text-sm font-medium text-slate-700">
                      Quantity (Units)
                    </label>
                    <input
                      id="pl-qty"
                      type="number"
                      step="1"
                      value={plQty}
                      onChange={(e) => setPlQty(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                </>
              )}

              {activeCalc === 'sip' && (
                <>
                  <div>
                    <label htmlFor="sip-monthly" className="block text-sm font-medium text-slate-700">
                      Monthly SIP Investment ({currency})
                    </label>
                    <input
                      id="sip-monthly"
                      type="number"
                      step="any"
                      value={sipMonthly}
                      onChange={(e) => setSipMonthly(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="sip-return" className="block text-sm font-medium text-slate-700">
                      Expected Annual Return (% p.a.)
                    </label>
                    <input
                      id="sip-return"
                      type="number"
                      step="any"
                      value={sipReturn}
                      onChange={(e) => setSipReturn(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="sip-years" className="block text-sm font-medium text-slate-700">
                      Investment Duration (Years)
                    </label>
                    <input
                      id="sip-years"
                      type="number"
                      step="any"
                      value={sipYears}
                      onChange={(e) => setSipYears(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                </>
              )}

              {activeCalc === 'savings-goal' && (
                <>
                  <div>
                    <label htmlFor="goal-target" className="block text-sm font-medium text-slate-700">
                      Target Goal Amount ({currency})
                    </label>
                    <input
                      id="goal-target"
                      type="number"
                      step="any"
                      value={goalTarget}
                      onChange={(e) => setGoalTarget(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="goal-current" className="block text-sm font-medium text-slate-700">
                      Current Savings ({currency})
                    </label>
                    <input
                      id="goal-current"
                      type="number"
                      step="any"
                      value={goalCurrent}
                      onChange={(e) => setGoalCurrent(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="goal-rate" className="block text-sm font-medium text-slate-700">
                        Annual Return (%)
                      </label>
                      <input
                        id="goal-rate"
                        type="number"
                        step="any"
                        value={goalRate}
                        onChange={(e) => setGoalRate(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="goal-years" className="block text-sm font-medium text-slate-700">
                        Years
                      </label>
                      <input
                        id="goal-years"
                        type="number"
                        step="any"
                        value={goalYears}
                        onChange={(e) => setGoalYears(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 focus:border-emerald-600 focus:outline-none"
                      />
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="submit"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 whitespace-nowrap"
              >
                <Calculator className="h-4 w-4" aria-hidden="true" />
                <span>Calculate</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset calculator inputs"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </form>

          {/* Results Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
            {!outcome.ok || !outcome.result ? (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Invalid Calculation Input</p>
                  <p className="mt-0.5">{outcome.error}</p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Key Output Metrics */}
                <div className="grid grid-cols-1 divide-y divide-slate-200 border-b border-slate-200 pb-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  {outcome.result.metrics.map((metric, idx) => {
                    const valueColor =
                      metric.highlight === 'positive'
                        ? 'text-emerald-700'
                        : metric.highlight === 'negative'
                          ? 'text-rose-700'
                          : 'text-[#0A1628]';
                    return (
                      <div
                        key={metric.label}
                        className={`${idx === 0 ? 'pb-4 sm:pb-0 sm:pr-4' : idx === outcome.result!.metrics.length - 1 ? 'pt-4 sm:pt-0 sm:pl-4' : 'py-4 sm:py-0 sm:px-4'}`}
                      >
                        <p className="text-xs font-medium text-slate-500">{metric.label}</p>
                        <p
                          className={`mt-1.5 font-mono text-xl font-bold tracking-tight tabular-nums ${valueColor}`}
                        >
                          {metric.value}
                        </p>
                      </div>
                    );
                  })}
                </div>

                {/* Principal / Interest Ratio Bar */}
                {outcome.result.splitBar && splitTotal > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums">
                      <span>
                        {outcome.result.splitBar.primaryLabel}: {primaryPct}%
                      </span>
                      <span>
                        {outcome.result.splitBar.secondaryLabel}: {100 - primaryPct}%
                      </span>
                    </div>
                    <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="bg-[#0A1628] transition-all"
                        style={{ width: `${primaryPct}%` }}
                      />
                      <div
                        className="bg-emerald-600 transition-all"
                        style={{ width: `${100 - primaryPct}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Formula */}
                <div>
                  <h3 className="text-xs font-semibold tracking-wide text-slate-500">
                    Mathematical Formula
                  </h3>
                  <div className="mt-2 rounded-lg border border-slate-800 bg-[#0A1628] px-4 py-3 font-mono text-xs text-emerald-300 sm:text-sm">
                    {outcome.result.formula}
                  </div>
                </div>

                {/* Step-by-step calculation */}
                <div>
                  <h3 className="text-xs font-semibold tracking-wide text-slate-500">
                    Step-by-Step Breakdown
                  </h3>
                  <ol className="mt-2 space-y-2 text-sm text-slate-700">
                    {outcome.result.steps.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 font-mono text-xs font-semibold text-[#0A1628]">
                          {idx + 1}
                        </span>
                        <span className="font-mono text-[13px] leading-relaxed tabular-nums">
                          {step}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Financial Explanation */}
                <div className="border-t border-slate-100 pt-4">
                  <p className="text-sm leading-relaxed text-slate-600">
                    {outcome.result.explanation}
                  </p>
                  <button
                    type="button"
                    onClick={handleAskAboutResult}
                    className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0A1628] transition-colors hover:border-emerald-600 hover:text-emerald-700 whitespace-nowrap"
                  >
                    <MessageSquare className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    <span>Ask FinQ about this result</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
