/**
 * Modèle de contenu de CyberLearning.
 *
 * Dans toutes les chaînes de texte, deux mises en forme sont reconnues :
 *   **gras**   et   `code`
 * Aucune autre syntaxe (pas de HTML, pas de liens markdown).
 */

export type Level = 'Débutant' | 'Intermédiaire' | 'Avancé';

export type Category =
  | 'Fondamentaux'
  | 'Infrastructure'
  | 'Applications'
  | 'Systèmes embarqués'
  | 'Offensif'
  | 'Défensif'
  | 'Gouvernance';

export type IconName =
  | 'shield' | 'network' | 'key' | 'globe' | 'terminal' | 'windows' | 'cloud'
  | 'car' | 'chip' | 'factory' | 'phone' | 'user' | 'bug' | 'search'
  | 'radar' | 'target' | 'brain' | 'scale' | 'radio' | 'code' | 'lock' | 'fire';

/** Identifiants des composants interactifs disponibles (voir src/widgets). */
export type WidgetId =
  | 'vehicle3d'        // véhicule 3D avec surfaces d'attaque cliquables
  | 'can-bus'          // simulateur de bus CAN : trames, ID, injection, SecOC
  | 'keyless-relay'    // animation de l'attaque par relais sur clé mains libres
  | 'password-entropy' // calcul d'entropie et temps de cassage d'un mot de passe
  | 'hash-lab'         // SHA-256 / sel / effet avalanche en direct
  | 'cipher-lab'       // César, Vigenère, XOR : chiffrer et casser
  | 'sqli-lab'         // formulaire de connexion vulnérable puis corrigé (requête préparée)
  | 'xss-lab'          // rendu non échappé vs échappé + CSP
  | 'jwt-lab'          // décodage d'un JWT, alg=none, signature
  | 'phishing-lab'     // repérer les indices dans un e-mail de phishing
  | 'subnet-lab'       // calcul CIDR, masque, plage d'adresses
  | 'port-scan-lab';   // simulation de scan TCP : open / closed / filtered

export interface Question {
  q: string;
  options: string[];
  /** Index de la bonne réponse, ou tableau d'index si plusieurs réponses sont attendues. */
  answer: number | number[];
  /** Explication affichée après la réponse : pourquoi c'est juste, pourquoi les autres sont fausses. */
  explain: string;
}

export type Severity = 'Faible' | 'Moyenne' | 'Élevée' | 'Critique';

/** Fiche « faille → correctif ». Toutes les fiches sont aussi regroupées dans le catalogue global. */
export interface Vuln {
  /** Identifiant unique sur tout le site, en kebab-case, préfixé par l'id du module (ex. `web-sqli`). */
  id: string;
  name: string;
  severity: Severity;
  /** Une phrase : de quoi il s'agit. */
  summary: string;
  /** Cause profonde : pourquoi le système est vulnérable. */
  why: string;
  /** Comment un attaquant l'exploite (niveau conceptuel, pas de charge offensive prête à l'emploi). */
  exploit: string;
  impact: string;
  /** Correctifs concrets et actionnables, du plus important au moins important. */
  fixes: string[];
  /** Comment détecter une exploitation ou la présence de la faille. */
  detect?: string;
  /** Exemple de code vulnérable puis corrigé. */
  example?: { lang: string; bad: string; good: string };
  /** Références : CWE, CVE, technique MITRE ATT&CK, norme… (texte simple). */
  refs?: string[];
}

export type Block =
  | { type: 'p'; text: string }
  | { type: 'h'; text: string }
  | { type: 'list'; items: string[]; ordered?: boolean }
  | { type: 'code'; lang: string; code: string; caption?: string }
  | { type: 'callout'; variant: 'info' | 'tip' | 'warn' | 'danger' | 'case'; title: string; text: string }
  | { type: 'terms'; items: { term: string; def: string }[] }
  | { type: 'table'; head: string[]; rows: string[][] }
  | { type: 'steps'; title: string; items: { title: string; text: string }[] }
  | { type: 'vuln'; vuln: Vuln }
  | { type: 'widget'; id: WidgetId; caption?: string }
  | { type: 'check'; question: Question };

export interface Lesson {
  /** Unique dans le module, kebab-case. */
  id: string;
  title: string;
  minutes: number;
  objectives: string[];
  blocks: Block[];
  /** À retenir : 3 à 5 points, réutilisés dans la fiche de révision. */
  keyPoints: string[];
  quiz: Question[];
}

export interface Module {
  id: string;
  title: string;
  tagline: string;
  description: string;
  category: Category;
  level: Level;
  icon: IconName;
  /** Couleur d'accent (hex). */
  accent: string;
  /** Ordre d'affichage dans le parcours. */
  order: number;
  prerequisites?: string[];
  lessons: Lesson[];
  /** Examen final du module : 10 à 12 questions. */
  exam: Question[];
}
