import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parsePaise, summarize, forMonth, spending, validDate, isTransaction, demoTransactions } from '../src/finance.ts';
const data = demoTransactions(new Date(2026, 11, 5));
test('money parser uses integer paise and rejects invalid amounts', () => {
  assert.equal(parsePaise('12.05'), 1205);
  assert.equal(parsePaise('0.01'), 1);
  assert.equal(parsePaise('12.5'), 1250);
  for (const value of ['0','-4','1e3','0.001','abc','1000000000']) assert.equal(parsePaise(value), null);
});
test('summary is internally consistent', () => {
  const result = summarize(data);
  assert.equal(result.income, 4850000);
  assert.equal(result.expense, 2059800);
  assert.equal(result.balance, 2790200);
  assert.equal(summarize([]).savingsRate, null);
});
test('monthly filters use full year and month', () => {
  assert.equal(forMonth(data, '2026-12').length, 8);
  assert.equal(forMonth(data, '2025-12').length, 0);
});
test('spending groups categories and excludes income', () => {
  const result = spending(data);
  assert.equal(result[0]?.category, 'Bills');
  assert.equal(result[0]?.paise, 1279900);
  assert.equal(result.reduce((s,x) => s+x.paise,0), summarize(data).expense);
});
test('date validation rejects impossible dates', () => {
  assert.equal(validDate('2024-02-29'), true);
  assert.equal(validDate('2026-02-29'), false);
  assert.equal(validDate('2026-12-32'), false);
});
test('seed records are valid, unique and never future-dated', () => {
  assert.ok(data.every(isTransaction));
  assert.equal(new Set(data.map(t=>t.id)).size, data.length);
  assert.ok(data.every(t=>t.date <= '2026-12-05'));
  assert.equal(isTransaction({...data[0],paise:-1}), false);
});
