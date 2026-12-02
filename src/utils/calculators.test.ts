import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSimpleInterest,
  calculateCompoundInterest,
  calculateEmi,
  calculatePercentage,
  calculateProfitLoss,
  calculateSip,
  calculateSavingsGoal,
} from './calculators';

test('Simple Interest calculates accurately and rejects invalid inputs', () => {
  const res = calculateSimpleInterest({ principal: 10000, annualRate: 8, years: 2 });
  assert.equal(res.ok, true);
  assert.equal(res.result?.metrics[0].value, '₹1,600.00');
  assert.equal(res.result?.metrics[1].value, '₹11,600.00');

  const invalid = calculateSimpleInterest({ principal: -500, annualRate: 8, years: 2 });
  assert.equal(invalid.ok, false);
  assert.ok(invalid.error);
});

test('Compound Interest computes quarterly compounding accurately', () => {
  const res = calculateCompoundInterest({
    principal: 100000,
    annualRate: 8,
    years: 5,
    compoundingPerYear: 4,
  });
  assert.equal(res.ok, true);
  // 100000 * (1.02)^20 = 148594.74
  assert.equal(res.result?.metrics[0].value, '₹1,48,594.74');
});

test('EMI Calculator matches standard amortization math for ₹5 lakh loan', () => {
  const res = calculateEmi({ principal: 500000, annualRate: 9, months: 60 });
  assert.equal(res.ok, true);
  // Monthly EMI for 500000 at 9% for 60 months = 10,379.18
  assert.equal(res.result?.metrics[0].value, '₹10,379.18');
  assert.ok(res.result?.formula.includes('EMI ='));
});

test('Percentage Calculator handles all three modes and guards division by zero', () => {
  const m1 = calculatePercentage({ mode: 'percent-of', valueA: 15, valueB: 2000 });
  assert.equal(m1.ok, true);
  assert.equal(m1.result?.metrics[0].value, '300.00');

  const m2 = calculatePercentage({ mode: 'what-percent', valueA: 250, valueB: 1000 });
  assert.equal(m2.ok, true);
  assert.equal(m2.result?.metrics[0].value, '25.00%');

  const m3 = calculatePercentage({ mode: 'percent-change', valueA: 100, valueB: 125 });
  assert.equal(m3.ok, true);
  assert.equal(m3.result?.metrics[0].value, '+25.00%');

  const zero = calculatePercentage({ mode: 'what-percent', valueA: 10, valueB: 0 });
  assert.equal(zero.ok, false);
});

test('Profit & Loss Calculator distinguishes profit and loss correctly', () => {
  const profit = calculateProfitLoss({ costPrice: 800, sellingPrice: 1000, quantity: 5 });
  assert.equal(profit.ok, true);
  assert.equal(profit.result?.metrics[0].label, 'Net Profit');
  assert.equal(profit.result?.metrics[0].value, '₹1,000.00');

  const loss = calculateProfitLoss({ costPrice: 1000, sellingPrice: 850, quantity: 1 });
  assert.equal(loss.ok, true);
  assert.equal(loss.result?.metrics[0].label, 'Net Loss');
  assert.equal(loss.result?.metrics[0].value, '₹150.00');
});

test('SIP Calculator computes monthly compounding future value', () => {
  const sip = calculateSip({ monthlyInvestment: 5000, expectedAnnualReturn: 12, years: 10 });
  assert.equal(sip.ok, true);
  // 5000/mo for 10y at 12% p.a. (annuity due) = 11,61,695.38
  assert.equal(sip.result?.metrics[0].value, '₹11,61,695.38');
  assert.equal(sip.result?.metrics[2].value, '₹6,00,000.00');
});

test('Savings Goal Calculator computes required monthly savings', () => {
  const goal = calculateSavingsGoal({
    targetAmount: 1000000,
    currentSavings: 100000,
    annualReturn: 8,
    years: 5,
  });
  assert.equal(goal.ok, true);
  assert.ok(goal.result?.metrics[0].value.startsWith('₹'));
});
