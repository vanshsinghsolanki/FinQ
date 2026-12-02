import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMarkdownBlocks, tokenizeInlineMarkdown } from './markdown';

test('parseMarkdownBlocks parses headings, lists, tables, and formulas', () => {
  const md = `## EMI Breakdown

Here is the summary:

- Monthly EMI: **₹10,379.18**
- Tenure: 60 months

| Component | Amount |
| --- | --- |
| Principal | ₹5,00,000 |
| Interest | ₹1,22,751 |`;

  const blocks = parseMarkdownBlocks(md);
  assert.equal(blocks[0].type, 'heading');
  assert.equal(blocks[1].type, 'paragraph');
  assert.equal(blocks[2].type, 'unordered-list');
  assert.equal(blocks[3].type, 'table');
  if (blocks[3].type === 'table') {
    assert.deepEqual(blocks[3].headers, ['Component', 'Amount']);
    assert.equal(blocks[3].rows.length, 2);
  }
});

test('tokenizeInlineMarkdown separates bold, italic, and code cleanly', () => {
  const tokens = tokenizeInlineMarkdown('Use **compound interest** with \`A = P(1+r)^t\` for *growth*.');
  assert.equal(tokens.some((t) => t.type === 'bold' && t.text === 'compound interest'), true);
  assert.equal(tokens.some((t) => t.type === 'code' && t.text === 'A = P(1+r)^t'), true);
  assert.equal(tokens.some((t) => t.type === 'italic' && t.text === 'growth'), true);
});
