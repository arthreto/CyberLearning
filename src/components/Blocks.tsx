import { Suspense } from 'react';
import { slugify } from '../content';
import type { Block } from '../content/types';
import { WidgetFrame, widgets } from '../widgets';
import { CodeBlock } from './CodeBlock';
import { Icon, type AnyIcon } from './Icon';
import { QuestionCard } from './Quiz';
import { Rich } from './Rich';
import { VulnCard } from './VulnCard';

const calloutIcon: Record<string, AnyIcon> = {
  info: 'info',
  tip: 'bulb',
  warn: 'alert',
  danger: 'fire',
  case: 'flag',
};

const calloutLabel: Record<string, string> = {
  info: 'À savoir',
  tip: 'Bon réflexe',
  warn: 'Attention',
  danger: 'Danger',
  case: 'Cas réel',
};

export function BlockView({ block, qkey }: { block: Block; qkey: string }) {
  switch (block.type) {
    case 'p':
      return (
        <p>
          <Rich text={block.text} />
        </p>
      );
    case 'h':
      return <h2 id={slugify(block.text)}>{block.text}</h2>;
    case 'list': {
      const items = block.items.map((it, i) => (
        <li key={i}>
          <Rich text={it} />
        </li>
      ));
      return block.ordered ? <ol className="list">{items}</ol> : <ul className="list">{items}</ul>;
    }
    case 'code':
      return <CodeBlock code={block.code} lang={block.lang} caption={block.caption} />;
    case 'callout':
      return (
        <aside className={`callout callout-${block.variant}`}>
          <div className="callout-icon">
            <Icon name={calloutIcon[block.variant]} />
          </div>
          <div>
            <div className="callout-kicker">{calloutLabel[block.variant]}</div>
            <div className="callout-title">{block.title}</div>
            <p>
              <Rich text={block.text} />
            </p>
          </div>
        </aside>
      );
    case 'terms':
      return (
        <dl className="terms">
          {block.items.map((t) => (
            <div key={t.term} className="term">
              <dt>{t.term}</dt>
              <dd>
                <Rich text={t.def} />
              </dd>
            </div>
          ))}
        </dl>
      );
    case 'table':
      return (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {block.head.map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) => (
                    <td key={j}>
                      <Rich text={c} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'steps':
      return (
        <div className="steps">
          <div className="steps-title">{block.title}</div>
          <ol>
            {block.items.map((s, i) => (
              <li key={i}>
                <span className="step-num">{i + 1}</span>
                <div>
                  <strong>{s.title}</strong>
                  <p>
                    <Rich text={s.text} />
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      );
    case 'vuln':
      return <VulnCard vuln={block.vuln} />;
    case 'widget': {
      const W = widgets[block.id];
      if (!W) return null;
      return (
        <WidgetFrame id={block.id} caption={block.caption}>
          <Suspense fallback={<div className="widget-loading">Chargement…</div>}>
            <W />
          </Suspense>
        </WidgetFrame>
      );
    }
    case 'check':
      return (
        <div className="check">
          <div className="check-kicker">
            <Icon name="zap" size={14} /> Vérifiez votre compréhension
          </div>
          <QuestionCard question={block.question} qkey={qkey} />
        </div>
      );
  }
}
