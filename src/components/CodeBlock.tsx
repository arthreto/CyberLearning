import { useState } from 'react';
import { Icon } from './Icon';

export function CodeBlock({
  code,
  lang,
  caption,
  tone,
}: {
  code: string;
  lang: string;
  caption?: string;
  tone?: 'bad' | 'good';
}) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* presse-papiers indisponible */
    }
  };
  return (
    <figure className={`code ${tone ? `code-${tone}` : ''}`}>
      <div className="code-bar">
        <span className="code-lang">{lang}</span>
        <button className="code-copy" onClick={copy}>
          {copied ? 'Copié' : 'Copier'}
        </button>
      </div>
      <pre>
        <code>{code.replace(/^\n+|\s+$/g, '')}</code>
      </pre>
      {caption && (
        <figcaption>
          <Icon name="info" size={14} /> {caption}
        </figcaption>
      )}
    </figure>
  );
}
