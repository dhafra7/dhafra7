import { Fragment, type ReactNode } from "react";

/**
 * Renders a translated sentence that wraps some words in elements, so each language keeps its own word order.
 * "Open the <0>leaderboard</0> on this screen." with [(s) => <a href="/table">{s}</a>].
 */
export function rich(text: string, parts: ((chunk: string) => ReactNode)[]): ReactNode {
  const out: ReactNode[] = [];
  const re = /<(\d+)>(.*?)<\/\1>/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const render = parts[Number(m[1])];
    out.push(<Fragment key={m.index}>{render ? render(m[2]) : m[2]}</Fragment>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
