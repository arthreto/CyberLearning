import { useMemo, useState, type ReactNode } from 'react';
import type { Question } from '../content/types';
import { recordAnswer } from '../lib/progress';
import { Icon } from './Icon';
import { Rich } from './Rich';

const LETTERS = 'ABCDEFGH';

function shuffled<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const answerSet = (q: Question) => new Set(Array.isArray(q.answer) ? q.answer : [q.answer]);

interface QuestionCardProps {
  question: Question;
  qkey: string;
  shuffle?: boolean;
  /** Afficher la correction immédiatement après validation (sinon : mode examen). */
  reveal?: boolean;
  onAnswered?: (correct: boolean) => void;
  header?: ReactNode;
}

export function QuestionCard({ question, qkey, shuffle, reveal = true, onAnswered, header }: QuestionCardProps) {
  const order = useMemo(
    () => (shuffle ? shuffled(question.options.map((_, i) => i)) : question.options.map((_, i) => i)),
    [question, shuffle],
  );
  const multi = Array.isArray(question.answer);
  const good = answerSet(question);
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [done, setDone] = useState(false);
  const correct = done && picked.size === good.size && [...picked].every((p) => good.has(p));

  const toggle = (i: number) => {
    if (done) return;
    setPicked((prev) => {
      if (!multi) return new Set([i]);
      const n = new Set(prev);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });
  };

  const submit = () => {
    if (!picked.size || done) return;
    const ok = picked.size === good.size && [...picked].every((p) => good.has(p));
    setDone(true);
    recordAnswer(qkey, ok);
    onAnswered?.(ok);
  };

  return (
    <div className={`question ${done && reveal ? (correct ? 'is-correct' : 'is-wrong') : ''}`}>
      {header}
      <p className="question-text">
        <Rich text={question.q} />
      </p>
      {multi && <p className="question-hint">Plusieurs réponses attendues.</p>}
      <div className="options" role={multi ? 'group' : 'radiogroup'}>
        {order.map((i, pos) => {
          const isPicked = picked.has(i);
          let state = '';
          if (done && reveal) {
            if (good.has(i)) state = 'opt-good';
            else if (isPicked) state = 'opt-bad';
          }
          return (
            <button
              type="button"
              key={i}
              className={`option ${isPicked ? 'picked' : ''} ${state}`}
              onClick={() => toggle(i)}
              disabled={done}
              role={multi ? 'checkbox' : 'radio'}
              aria-checked={isPicked}
            >
              <span className="option-letter">{LETTERS[pos]}</span>
              <span className="option-text">
                <Rich text={question.options[i]} />
              </span>
              {done && reveal && good.has(i) && <Icon name="check" className="option-mark" />}
              {done && reveal && isPicked && !good.has(i) && <Icon name="x" className="option-mark" />}
            </button>
          );
        })}
      </div>
      {!done && (
        <button className="btn btn-primary" onClick={submit} disabled={!picked.size}>
          Valider
        </button>
      )}
      {done && reveal && (
        <div className={`explain ${correct ? 'explain-good' : 'explain-bad'}`}>
          <strong>{correct ? 'Bonne réponse.' : 'Réponse incorrecte.'}</strong> <Rich text={question.explain} />
        </div>
      )}
    </div>
  );
}

export interface QuizItem {
  key: string;
  question: Question;
  /** Contexte affiché au-dessus de la question (ex. module d'origine en révision). */
  context?: ReactNode;
}

interface QuizProps {
  items: QuizItem[];
  title?: string;
  shuffle?: boolean;
  /** Mode examen : pas de correction avant la fin. */
  exam?: boolean;
  onFinish?: (score: number, total: number) => void;
  passRatio?: number;
  finishExtra?: ReactNode;
}

export function Quiz({ items, title, shuffle, exam, onFinish, passRatio, finishExtra }: QuizProps) {
  const [run, setRun] = useState(0);
  const order = useMemo(() => (shuffle ? shuffled(items) : items), [items, shuffle, run]);
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [answered, setAnswered] = useState(false);
  const finished = idx >= order.length;

  const restart = () => {
    setRun((r) => r + 1);
    setIdx(0);
    setResults([]);
    setAnswered(false);
  };

  const next = (res: boolean[] = results) => {
    const n = idx + 1;
    setIdx(n);
    setAnswered(false);
    if (n >= order.length) onFinish?.(res.filter(Boolean).length, order.length);
  };

  if (!order.length) return null;

  if (finished) {
    const score = results.filter(Boolean).length;
    const ratio = score / order.length;
    const passed = passRatio === undefined || ratio >= passRatio;
    return (
      <div className="quiz">
        <div className="quiz-result">
          <div className={`score-badge ${passed ? 'good' : 'bad'}`}>
            {score}/{order.length}
          </div>
          <div>
            <h3>
              {passRatio === undefined
                ? ratio === 1
                  ? 'Sans faute.'
                  : ratio >= 0.75
                    ? 'Bien maîtrisé.'
                    : 'À consolider.'
                : passed
                  ? 'Examen réussi.'
                  : `Examen non validé : ${Math.round(passRatio * 100)} % requis.`}
            </h3>
            <p className="muted">
              {score < order.length
                ? 'Les questions manquées sont ajoutées à votre file de révision.'
                : 'Aucune question à ajouter à la révision.'}
            </p>
          </div>
        </div>
        {exam && (
          <ol className="exam-review">
            {order.map((it, i) => (
              <li key={it.key} className={results[i] ? 'ok' : 'ko'}>
                <div className="exam-review-q">
                  <Icon name={results[i] ? 'check' : 'x'} />
                  <Rich text={it.question.q} />
                </div>
                {!results[i] && (
                  <div className="exam-review-a">
                    <span className="muted">Réponse attendue : </span>
                    {[...answerSet(it.question)].map((a) => (
                      <strong key={a}>
                        <Rich text={it.question.options[a]} />{' '}
                      </strong>
                    ))}
                    <p>
                      <Rich text={it.question.explain} />
                    </p>
                  </div>
                )}
              </li>
            ))}
          </ol>
        )}
        <div className="row gap">
          <button className="btn" onClick={restart}>
            <Icon name="reset" /> Recommencer
          </button>
          {finishExtra}
        </div>
      </div>
    );
  }

  const item = order[idx];
  return (
    <div className="quiz">
      <div className="quiz-head">
        {title && <span className="quiz-title">{title}</span>}
        <span className="quiz-count">
          Question {idx + 1} / {order.length}
        </span>
      </div>
      <div className="quiz-bar">
        {order.map((it, i) => (
          <span
            key={it.key}
            className={i < results.length ? (exam ? 'done' : results[i] ? 'ok' : 'ko') : i === idx ? 'cur' : ''}
          />
        ))}
      </div>
      <QuestionCard
        key={`${run}-${item.key}`}
        question={item.question}
        qkey={item.key}
        shuffle={shuffle}
        reveal={!exam}
        header={item.context}
        onAnswered={(ok) => {
          const res = [...results, ok];
          setResults(res);
          setAnswered(true);
          if (exam) setTimeout(() => next(res), 450);
        }}
      />
      {answered && !exam && (
        <button className="btn btn-primary next-btn" onClick={() => next()}>
          {idx + 1 < order.length ? 'Question suivante' : 'Voir le résultat'} <Icon name="arrow-right" />
        </button>
      )}
    </div>
  );
}
