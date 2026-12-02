import React from 'react';
import { parseMarkdownBlocks, tokenizeInlineMarkdown } from '../utils/markdown';

interface MarkdownMessageProps {
  content: string;
}

function renderInline(text: string): React.ReactNode[] {
  const tokens = tokenizeInlineMarkdown(text);
  return tokens.map((token, idx) => {
    if (token.type === 'bold') {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {token.text}
        </strong>
      );
    }
    if (token.type === 'italic') {
      return (
        <em key={idx} className="italic text-slate-700">
          {token.text}
        </em>
      );
    }
    if (token.type === 'code') {
      return (
        <code
          key={idx}
          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[13px] text-slate-800 border border-slate-200"
        >
          {token.text}
        </code>
      );
    }
    return <React.Fragment key={idx}>{token.text}</React.Fragment>;
  });
}

export const MarkdownMessage: React.FC<MarkdownMessageProps> = ({ content }) => {
  const blocks = parseMarkdownBlocks(content);

  return (
    <div className="space-y-3 text-[15px] leading-relaxed text-slate-700">
      {blocks.map((block, index) => {
        switch (block.type) {
          case 'heading': {
            const sizes: Record<1 | 2 | 3 | 4, string> = {
              1: 'text-lg font-bold text-slate-900 mt-1',
              2: 'text-base font-bold text-slate-900 mt-1',
              3: 'text-[15px] font-semibold text-slate-900',
              4: 'text-sm font-semibold text-slate-900',
            };
            return (
              <h3 key={index} className={`font-display ${sizes[block.level]}`}>
                {renderInline(block.text)}
              </h3>
            );
          }

          case 'paragraph':
            return <p key={index}>{renderInline(block.text)}</p>;

          case 'unordered-list':
            return (
              <ul key={index} className="list-disc space-y-1.5 pl-5 text-slate-700">
                {block.items.map((item, idx) => (
                  <li key={idx}>{renderInline(item)}</li>
                ))}
              </ul>
            );

          case 'ordered-list':
            return (
              <ol key={index} className="list-decimal space-y-1.5 pl-5 text-slate-700">
                {block.items.map((item, idx) => (
                  <li key={idx}>{renderInline(item)}</li>
                ))}
              </ol>
            );

          case 'blockquote':
            return (
              <blockquote
                key={index}
                className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700"
              >
                {block.lines.map((line, idx) => (
                  <p key={idx}>{renderInline(line)}</p>
                ))}
              </blockquote>
            );

          case 'code':
            return (
              <pre
                key={index}
                className="overflow-x-auto rounded-lg border border-slate-800 bg-[#0A1628] px-4 py-3 font-mono text-[13px] text-slate-100"
              >
                <code>{block.code}</code>
              </pre>
            );

          case 'table':
            return (
              <div key={index} className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold text-slate-700">
                    <tr>
                      {block.headers.map((header, idx) => (
                        <th key={idx} className="border-b border-slate-200 px-3 py-2.5">
                          {renderInline(header)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {block.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-slate-50/70">
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="px-3 py-2 text-slate-700 tabular-nums">
                            {renderInline(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          case 'hr':
            return <hr key={index} className="border-slate-200" />;

          default:
            return null;
        }
      })}
    </div>
  );
};
