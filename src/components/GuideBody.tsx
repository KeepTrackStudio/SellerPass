import Link from "next/link";
import type { ReactNode } from "react";

import type { Block } from "@/lib/markdown";
import { SITE_URL } from "@/lib/site";

const INLINE = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g;

const LINK_CLASS =
  "font-semibold text-indigo-200 underline decoration-indigo-400/40 underline-offset-2 transition hover:text-indigo-100 hover:decoration-indigo-200";

/** **굵게**, `코드`, [링크](주소) 를 살려서 그린다. 같은 사이트 주소는 내부 링크로 바꾼다. */
function renderInline(text: string, prefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let cursor = 0;
  let index = 0;

  for (const match of text.matchAll(INLINE)) {
    const start = match.index ?? 0;
    if (start > cursor) nodes.push(text.slice(cursor, start));
    const token = match[0];
    const key = `${prefix}-${index}`;
    index += 1;

    if (token.startsWith("**")) {
      nodes.push(
        <strong key={key} className="font-bold text-slate-100">
          {renderInline(token.slice(2, -2), key)}
        </strong>
      );
    } else if (token.startsWith("`")) {
      nodes.push(
        <code
          key={key}
          className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.9em] text-emerald-200"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else {
      const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(token);
      if (!link) {
        nodes.push(token);
      } else {
        const label = renderInline(link[1], key);
        let href = link[2];
        if (href.startsWith(SITE_URL)) href = href.slice(SITE_URL.length) || "/";
        if (href.startsWith("/") || href.startsWith("#")) {
          nodes.push(
            <Link key={key} href={href} className={LINK_CLASS}>
              {label}
            </Link>
          );
        } else {
          nodes.push(
            <a
              key={key}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={LINK_CLASS}
            >
              {label} <span aria-hidden>↗</span>
              <span className="sr-only">(새 창)</span>
            </a>
          );
        }
      }
    }

    cursor = start + token.length;
  }

  if (cursor < text.length) nodes.push(text.slice(cursor));
  return nodes;
}

export default function GuideBody({ blocks }: { blocks: Block[] }) {
  return (
    <div className="text-[13.5px] leading-[1.85] text-slate-300">
      {blocks.map((block, index) => {
        const key = `b-${index}`;

        switch (block.kind) {
          case "heading":
            if (block.level === 2) {
              return (
                <h2
                  key={key}
                  id={block.id}
                  className="mt-11 scroll-mt-24 border-t border-white/5 pt-8 text-lg font-black tracking-tight text-slate-50 sm:text-xl"
                >
                  {renderInline(block.text, key)}
                </h2>
              );
            }
            return (
              <h3
                key={key}
                id={block.id}
                className="mt-7 scroll-mt-24 text-[15px] font-bold text-slate-100"
              >
                {renderInline(block.text, key)}
              </h3>
            );

          case "paragraph":
            return (
              <p key={key} className="mt-4">
                {renderInline(block.text, key)}
              </p>
            );

          case "list":
            if (block.ordered) {
              return (
                <ol
                  key={key}
                  className="mt-4 list-decimal space-y-2 pl-5 marker:font-bold marker:text-indigo-300"
                >
                  {block.items.map((item, itemIndex) => (
                    <li key={`${key}-${itemIndex}`} className="pl-1">
                      {renderInline(item, `${key}-${itemIndex}`)}
                    </li>
                  ))}
                </ol>
              );
            }
            return (
              <ul key={key} className="mt-4 space-y-2">
                {block.items.map((item, itemIndex) => (
                  <li key={`${key}-${itemIndex}`} className="flex gap-2">
                    <span aria-hidden className="mt-[0.15em] text-indigo-300">
                      ·
                    </span>
                    <span>{renderInline(item, `${key}-${itemIndex}`)}</span>
                  </li>
                ))}
              </ul>
            );

          case "checklist":
            return (
              <ul key={key} className="mt-4 grid gap-2 sm:grid-cols-2">
                {block.items.map((item, itemIndex) => (
                  <li
                    key={`${key}-${itemIndex}`}
                    className="flex gap-2.5 rounded-lg border border-white/8 bg-white/[0.025] px-3 py-2"
                  >
                    <span
                      aria-hidden
                      className="mt-[0.35em] h-3.5 w-3.5 shrink-0 rounded border border-indigo-400/50 bg-indigo-500/10"
                    />
                    <span className="text-[12.5px] leading-relaxed text-slate-300">
                      {renderInline(item, `${key}-${itemIndex}`)}
                    </span>
                  </li>
                ))}
              </ul>
            );

          case "quote":
            return (
              <blockquote
                key={key}
                className="mt-5 rounded-xl border border-indigo-400/25 bg-indigo-500/10 px-4 py-3.5 text-[14px] font-semibold leading-relaxed text-indigo-100"
              >
                {renderInline(block.text, key)}
              </blockquote>
            );

          case "table":
            return (
              <div
                key={key}
                className="scroll-thin mt-5 overflow-x-auto rounded-xl border border-white/10"
              >
                <table className="w-full min-w-[34rem] border-collapse text-left text-[12.5px]">
                  <thead>
                    <tr className="bg-white/[0.05]">
                      {block.head.map((cell, cellIndex) => (
                        <th
                          key={`${key}-h-${cellIndex}`}
                          scope="col"
                          className="whitespace-nowrap border-b border-white/10 px-3 py-2.5 font-bold text-slate-100"
                        >
                          {renderInline(cell, `${key}-h-${cellIndex}`)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, rowIndex) => (
                      <tr
                        key={`${key}-r-${rowIndex}`}
                        className="border-b border-white/5 last:border-0 odd:bg-white/[0.015]"
                      >
                        {row.map((cell, cellIndex) => (
                          <td
                            key={`${key}-r-${rowIndex}-${cellIndex}`}
                            className={`px-3 py-2.5 align-top leading-relaxed ${
                              cellIndex === 0 ? "font-semibold text-slate-200" : "text-slate-400"
                            }`}
                          >
                            {renderInline(cell, `${key}-r-${rowIndex}-${cellIndex}`)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          default:
            return null;
        }
      })}
    </div>
  );
}
