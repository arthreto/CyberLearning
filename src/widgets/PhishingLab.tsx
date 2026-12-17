import { useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { Icon } from '../components/Icon';
import './phishing.css';

interface Clue {
  id: string;
  label: string;
  explain: string;
}

interface Helpers {
  hot: (clue: string, children: ReactNode) => ReactNode;
  link: (clue: string, text: string, url: string) => ReactNode;
}

interface MailParts {
  fromName: string;
  fromAddr: ReactNode;
  replyTo?: ReactNode;
  to: string;
  date: string;
  subject: ReactNode;
  body: ReactNode;
  attachment?: ReactNode;
}

interface Mail {
  id: string;
  tab: string;
  context: string;
  clues: Clue[];
  render: (h: Helpers) => MailParts;
}

function Attachment({ name, size }: { name: string; size: string }) {
  return (
    <span className="ph-attach">
      <Icon name="layers" size={15} />
      <span className="ph-attach-name">{name}</span>
      <span className="muted">{size}</span>
    </span>
  );
}

const mails: Mail[] = [
  {
    id: 'banque',
    tab: 'Banque Horizon',
    context: 'Le domaine officiel de la banque est banque-horizon.fr.',
    clues: [
      {
        id: 'domain',
        label: 'Domaine de l\'expéditeur',
        explain:
          'Le nom affiché indique « Banque Horizon », mais l\'adresse provient de horizon-banque-securite.com et non de banque-horizon.fr. Le nom affiché se choisit librement ; seul le domaine compte, et un domaine ressemblant s\'achète en quelques minutes.',
      },
      {
        id: 'greeting',
        label: 'Formule impersonnelle',
        explain: 'Votre banque connaît votre nom. Une formule générique trahit un envoi de masse.',
      },
      {
        id: 'urgency',
        label: 'Urgence et menace',
        explain:
          'Le délai de 24 h et la menace de blocage visent à vous faire agir avant de réfléchir. C\'est le levier principal de l\'ingénierie sociale.',
      },
      {
        id: 'data',
        label: 'Demande de données sensibles',
        explain:
          'Aucune banque ne demande le cryptogramme ou un code SMS par e-mail. Le code SMS valide une opération : le transmettre revient à autoriser vous-même le paiement du fraudeur.',
      },
      {
        id: 'link',
        label: 'Lien trompeur',
        explain:
          'Le texte affiché imite l\'adresse officielle, mais la destination réelle est horizon-banque-securite.com, en HTTP. Le domaine est la partie située avant le premier « / » : banque-horizon.fr n\'apparaît ici que dans le chemin.',
      },
      {
        id: 'attachment',
        label: 'Pièce jointe HTML',
        explain:
          'Un fichier .html s\'ouvre en local dans le navigateur et peut afficher un faux formulaire de connexion sans aucune adresse à vérifier, ce qui contourne souvent le filtrage d\'URL.',
      },
    ],
    render: (h) => ({
      fromName: 'Banque Horizon – Service sécurité',
      fromAddr: h.hot('domain', '<alerte@horizon-banque-securite.com>'),
      to: 'claire.martin@exemple.fr',
      date: 'mar. 15 déc., 07:42',
      subject: h.hot('urgency', 'URGENT : votre compte sera suspendu sous 24 h'),
      body: (
        <>
          <p>{h.hot('greeting', 'Cher(e) client(e),')}</p>
          <p>
            Nous avons détecté une connexion inhabituelle à votre espace client depuis un appareil inconnu.{' '}
            {h.hot('urgency', 'Sans action de votre part, votre accès sera définitivement bloqué sous 24 heures.')}
          </p>
          <p>
            Pour lever cette restriction, connectez-vous et{' '}
            {h.hot('data', 'confirmez votre numéro de carte, son cryptogramme et le code reçu par SMS')}.
          </p>
          <p className="ph-cta">
            {h.link('link', 'https://www.banque-horizon.fr/espace-client', 'http://horizon-banque-securite.com/www.banque-horizon.fr/login.php')}
          </p>
          <p>
            Nous vous remercions de votre confiance.
            <br />
            Le service sécurité de Banque Horizon
          </p>
        </>
      ),
      attachment: h.hot('attachment', <Attachment name="Formulaire_securite.html" size="14 Ko" />),
    }),
  },
  {
    id: 'colis',
    tab: 'ColisExpress',
    context: 'Le domaine officiel du transporteur est colisexpress.fr.',
    clues: [
      {
        id: 'domain',
        label: 'Domaine de l\'expéditeur',
        explain:
          'colisexpress-livraison.info n\'est pas le domaine du transporteur (colisexpress.fr). Les extensions peu coûteuses comme .info, .top ou .xyz sont fréquentes dans ces campagnes.',
      },
      {
        id: 'fee',
        label: 'Petit paiement demandé',
        explain:
          'Un montant dérisoire désarme la méfiance. Le but réel est de récupérer votre numéro de carte complet, réutilisé ensuite pour des achats bien plus importants.',
      },
      {
        id: 'urgency',
        label: 'Délai court',
        explain: 'Le compte à rebours de 48 h pousse à payer sans vérifier.',
      },
      {
        id: 'link',
        label: 'Bouton vers un domaine tiers',
        explain:
          'Le bouton mène à colisexpress-livraison.info et non à colisexpress.fr. Pour suivre un colis, saisissez vous-même le numéro de suivi sur le site officiel.',
      },
      {
        id: 'spelling',
        label: 'Fautes d\'orthographe',
        explain:
          '« vôtre », « a bientôt », « nos service » : trois fautes en une phrase. Attention, l\'inverse ne prouve rien : de nombreuses campagnes sont désormais parfaitement rédigées.',
      },
      {
        id: 'attachment',
        label: 'Archive .zip',
        explain:
          'Une archive sert à faire passer un exécutable ou un script (.exe, .js, .lnk) à travers les filtres de messagerie. Un avis de passage n\'a besoin d\'aucune pièce jointe.',
      },
    ],
    render: (h) => ({
      fromName: 'ColisExpress',
      fromAddr: h.hot('domain', '<suivi@colisexpress-livraison.info>'),
      to: 'claire.martin@exemple.fr',
      date: 'lun. 14 déc., 18:05',
      subject: 'Avis de passage : votre colis n° CX-48213-FR est en attente',
      body: (
        <>
          <p>Bonjour,</p>
          <p>
            Votre colis n'a pas pu être livré :{' '}
            {h.hot('fee', 'des frais de réexpédition de 1,99 € restent à régler')}.
          </p>
          <p>{h.hot('urgency', 'Passé un délai de 48 h, le colis sera retourné à l\'expéditeur.')}</p>
          <p className="ph-cta">
            {h.link('link', 'Programmer une nouvelle livraison', 'https://colisexpress-livraison.info/paiement/?ref=CX48213')}
          </p>
          <p>{h.hot('spelling', 'Merci de vôtre confiance et a bientôt sur nos service.')}</p>
        </>
      ),
      attachment: h.hot('attachment', <Attachment name="Avis_de_passage.zip" size="212 Ko" />),
    }),
  },
  {
    id: 'president',
    tab: 'Directeur financier',
    context: 'Vous êtes Julie, comptable chez Nordaltis, dont le domaine est nordaltis.fr.',
    clues: [
      {
        id: 'domain',
        label: 'Domaine sosie',
        explain:
          'nordaltis-groupe.com imite nordaltis.fr. La plupart des messageries affichent un bandeau « expéditeur externe » : sur un message censé venir de votre directeur financier, il doit alerter.',
      },
      {
        id: 'replyto',
        label: 'Adresse de réponse différente',
        explain:
          'Le champ Reply-To redirige votre réponse vers une messagerie personnelle contrôlée par le fraudeur. Vérifiez toujours à qui vous répondez réellement.',
      },
      {
        id: 'unreachable',
        label: 'Vérification rendue impossible',
        explain:
          'Se déclarer injoignable par téléphone est la signature de la fraude au président : l\'escroc empêche tout contrôle hors bande.',
      },
      {
        id: 'bank',
        label: 'Changement de RIB',
        explain:
          'Toute modification de coordonnées bancaires se confirme en appelant le fournisseur à un numéro déjà connu, jamais à celui fourni dans le message. Cette seule procédure bloque l\'essentiel de ces fraudes.',
      },
      {
        id: 'urgency',
        label: 'Montant élevé et échéance',
        explain:
          'Un virement important à effectuer avant 16 h laisse trop peu de temps pour appliquer les contrôles habituels (double validation, rappel du fournisseur).',
      },
      {
        id: 'secrecy',
        label: 'Demande de secret',
        explain:
          'Écarter les collègues contourne la séparation des tâches. Une demande légitime ne vous demande jamais de court-circuiter la comptabilité.',
      },
    ],
    render: (h) => ({
      fromName: 'Marc Delaunay (Directeur financier)',
      fromAddr: h.hot('domain', '<m.delaunay@nordaltis-groupe.com>'),
      replyTo: h.hot('replyto', 'marc.delaunay.daf@messagerie-perso.example'),
      to: 'julie.bernard@nordaltis.fr',
      date: 'jeu. 17 déc., 13:58',
      subject: 'Confidentiel – paiement fournisseur',
      body: (
        <>
          <p>Bonjour Julie,</p>
          <p>
            {h.hot(
              'unreachable',
              'Je suis en réunion avec nos avocats tout l\'après-midi et injoignable par téléphone : répondez-moi uniquement par e-mail.',
            )}
          </p>
          <p>
            Notre fournisseur Atelier Brévin{' '}
            {h.hot('bank', 'vient de changer de banque : mettez à jour son RIB avec celui joint à ce message')}{' '}
            {h.hot('urgency', 'et réglez la facture F-2026-118 de 48 750 € avant 16 h aujourd\'hui')}.
          </p>
          <p>
            {h.hot(
              'secrecy',
              'Ce dossier est strictement confidentiel : n\'en parlez à personne, y compris au service comptable, avant mon retour.',
            )}
          </p>
          <p>
            Merci de votre réactivité,
            <br />
            Marc Delaunay
            <br />
            Directeur administratif et financier
          </p>
        </>
      ),
      attachment: h.hot('bank', <Attachment name="RIB_Atelier_Brevin_nouveau.pdf" size="88 Ko" />),
    }),
  },
];

type Feedback = { ok: boolean; text: string } | null;

export default function PhishingLab() {
  const [active, setActive] = useState(0);
  const [found, setFound] = useState<Record<string, string[]>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [misses, setMisses] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);

  const mail = mails[active];
  const got = found[mail.id] ?? [];
  const isRevealed = revealed[mail.id] ?? false;
  const total = mail.clues.length;
  const complete = got.length === total;

  const switchMail = (i: number) => {
    setActive(i);
    setFeedback(null);
    setStatus(null);
    setPinned(null);
  };

  const flag = (clueId: string) => {
    const clue = mail.clues.find((c) => c.id === clueId);
    if (!clue) return;
    setFound((prev) => {
      const list = prev[mail.id] ?? [];
      return list.includes(clueId) ? prev : { ...prev, [mail.id]: [...list, clueId] };
    });
    setFeedback({ ok: true, text: `${clue.label} : bien vu.` });
  };

  const miss = () => {
    setMisses((prev) => ({ ...prev, [mail.id]: (prev[mail.id] ?? 0) + 1 }));
    setFeedback({ ok: false, text: 'Rien de suspect à cet endroit.' });
  };

  const stateOf = (clueId: string) => (got.includes(clueId) ? 'found' : isRevealed ? 'missed' : '');
  const numberOf = (clueId: string) => mail.clues.findIndex((c) => c.id === clueId) + 1;

  const helpers: Helpers = {
    hot: (clueId, children) => {
      const st = stateOf(clueId);
      return (
        <span
          role="button"
          tabIndex={0}
          className={`ph-hot ${st}`}
          data-n={st ? numberOf(clueId) : undefined}
          onClick={(e: MouseEvent) => {
            e.stopPropagation();
            flag(clueId);
          }}
          onKeyDown={(e: KeyboardEvent) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              flag(clueId);
            }
          }}
        >
          {children}
        </span>
      );
    },
    link: (clueId, text, url) => {
      const st = stateOf(clueId);
      return (
        <button
          type="button"
          className={`ph-hot ph-link ${st}`}
          data-n={st ? numberOf(clueId) : undefined}
          onMouseEnter={() => setStatus(url)}
          onMouseLeave={() => setStatus(null)}
          onFocus={() => setStatus(url)}
          onBlur={() => setStatus(null)}
          onClick={(e: MouseEvent) => {
            e.stopPropagation();
            setPinned(url);
            flag(clueId);
          }}
        >
          {text}
        </button>
      );
    },
  };

  const parts = mail.render(helpers);
  const shownUrl = status ?? pinned;

  return (
    <div className="lab ph">
      <div className="ph-tabs" role="tablist" aria-label="E-mails à analyser">
        {mails.map((m, i) => {
          const n = (found[m.id] ?? []).length;
          return (
            <button
              key={m.id}
              role="tab"
              aria-selected={i === active}
              className={`ph-tab ${i === active ? 'active' : ''}`}
              onClick={() => switchMail(i)}
            >
              <span>{m.tab}</span>
              <span className={`ph-tab-count ${n === m.clues.length ? 'done' : ''}`}>
                {n}/{m.clues.length}
              </span>
            </button>
          );
        })}
      </div>

      <p className="lab-note">
        <Icon name="search" size={14} /> {mail.context} Cliquez sur chaque élément suspect : expéditeur, objet, phrases, lien,
        pièce jointe. Survolez le lien pour lire sa destination réelle.
      </p>

      <article className="ph-mail" onClick={miss}>
        <header className="ph-head">
          <div className="ph-subject">{parts.subject}</div>
          <dl className="ph-meta">
            <dt>De</dt>
            <dd>
              <strong>{parts.fromName}</strong> <span className="ph-addr">{parts.fromAddr}</span>
            </dd>
            {parts.replyTo && (
              <>
                <dt>Répondre à</dt>
                <dd className="ph-addr">{parts.replyTo}</dd>
              </>
            )}
            <dt>À</dt>
            <dd className="ph-addr">{parts.to}</dd>
            <dt>Date</dt>
            <dd>{parts.date}</dd>
          </dl>
        </header>
        <div className="ph-body">{parts.body}</div>
        {parts.attachment && (
          <div className="ph-attachments">
            <span className="muted small">1 pièce jointe</span>
            {parts.attachment}
          </div>
        )}
        <footer className={`ph-status ${shownUrl ? 'on' : ''}`} onClick={(e) => e.stopPropagation()}>
          {shownUrl ? (
            <>
              <span className="muted">Destination réelle :</span> <span className="mono">{shownUrl}</span>
            </>
          ) : (
            <span className="muted">Barre d'état : survolez un lien pour afficher son adresse réelle.</span>
          )}
        </footer>
      </article>

      <div className="lab-row ph-score">
        <span className={`tag ${complete ? 'tag-good' : 'tag-info'}`}>
          <Icon name={complete ? 'check' : 'flag'} size={13} /> {got.length} / {total} indices trouvés
        </span>
        {(misses[mail.id] ?? 0) > 0 && <span className="tag tag-warn">{misses[mail.id]} clic(s) hors indice</span>}
        {feedback && (
          <span className={`ph-feedback ${feedback.ok ? 'ok' : 'ko'}`} role="status">
            {feedback.text}
          </span>
        )}
        <span className="ph-spacer" />
        <button className="btn" onClick={() => setRevealed({ ...revealed, [mail.id]: true })} disabled={isRevealed || complete}>
          <Icon name="eye" size={15} /> Révéler les indices
        </button>
        <button
          className="btn btn-ghost"
          onClick={() => {
            setFound({ ...found, [mail.id]: [] });
            setRevealed({ ...revealed, [mail.id]: false });
            setMisses({ ...misses, [mail.id]: 0 });
            setFeedback(null);
            setPinned(null);
          }}
        >
          <Icon name="reset" size={15} /> Recommencer
        </button>
      </div>

      <ol className="ph-clues">
        {mail.clues.map((c, i) => {
          const st = stateOf(c.id);
          return (
            <li key={c.id} className={st}>
              <span className="ph-clue-num">{i + 1}</span>
              {st ? (
                <div>
                  <div className="ph-clue-title">
                    <strong>{c.label}</strong>
                    <span className={`tag ${st === 'found' ? 'tag-good' : 'tag-warn'}`}>{st === 'found' ? 'Trouvé' : 'Manqué'}</span>
                  </div>
                  <p>{c.explain}</p>
                </div>
              ) : (
                <div className="muted">Indice à trouver</div>
              )}
            </li>
          );
        })}
      </ol>

      <div className="ph-tips">
        <h4>
          <Icon name="shield" size={16} /> Face à un message suspect
        </h4>
        <ul>
          <li>
            <strong>Ne cliquez pas</strong> sur les liens, n'ouvrez pas les pièces jointes et ne répondez pas.
          </li>
          <li>
            <strong>Vérifiez hors bande</strong> : appelez l'organisme ou la personne à un numéro que vous connaissez déjà, ou
            tapez vous-même l'adresse officielle dans le navigateur.
          </li>
          <li>
            <strong>Signalez</strong> le message avec le bouton de signalement de votre messagerie ou à votre équipe sécurité
            (en France : Signal Spam pour les e-mails, le 33700 pour les SMS), puis supprimez-le.
          </li>
          <li>
            <strong>Si vous avez cliqué ou saisi des données</strong> : changez immédiatement le mot de passe concerné, faites
            opposition sur la carte, prévenez votre équipe sécurité. Agir vite limite les dégâts.
          </li>
        </ul>
      </div>
    </div>
  );
}
