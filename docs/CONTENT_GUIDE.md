# Guide de rédaction des modules

Chaque module est un fichier `src/content/modules/<id>.ts` qui exporte par défaut un objet `Module` (voir `src/content/types.ts`).

```ts
import type { Module } from '../types';

const mod: Module = {
  id: 'reseau',
  title: 'Réseaux et protocoles',
  // …
};

export default mod;
```

## Langue : la règle la plus importante

- Le site est **entièrement en français**, avec un français correct : accents, accords, ponctuation française (espace avant `:` `;` `?` `!` non obligatoire mais cohérente — on n'en met pas).
- **Vouvoiement** partout (« vous »), ton professionnel et direct.
- Les **termes techniques restent en anglais quand c'est l'usage dans le métier** (payload, buffer overflow, phishing, token, hash, exploit, pentest, firewall, ransomware, privilege escalation…). À la première apparition dans une leçon, le terme est expliqué en français (dans la phrase ou dans un bloc `terms`).
- **Pas de franglais dans la phrase** : jamais « checker », « le process », « on va scanner les ports pour voir ce qui est up », « bypasser ». On écrit « vérifier », « le processus », « contourner ». Le verbe est français, le nom technique peut être anglais.
- Vocabulaire imposé : **chiffrement / chiffrer / déchiffrer** (jamais « cryptage », « crypter »), « mot de passe », « pare-feu (firewall) » à la première occurrence, « logiciel malveillant (malware) », « attaque par force brute ».
- **Aucun texte inutile** : pas d'introduction du type « Dans cette leçon, nous allons voir… », pas de conclusion qui répète, pas de « Il est important de noter que ». Chaque phrase apporte une information.
- Paragraphes courts (2 à 4 phrases). Préférer une liste, un tableau ou des étapes quand l'information s'y prête.

## Exactitude

- Contenu technique exact et à jour (fin 2026). En cas de doute sur un chiffre ou une date, ne pas l'écrire.
- Les cas réels cités (bloc `callout` variante `case`) donnent l'année et ce qui s'est réellement passé : Jeep Cherokee 2015, Mirai 2016, WannaCry 2017, NotPetya 2017, SolarWinds 2020, Log4Shell 2021, etc.
- Références dans les fiches `vuln` : CWE, CVE réelles, techniques MITRE ATT&CK (ex. `T1558.003`), normes (ISO/SAE 21434, IEC 62443…).

## Éthique

- Le point de vue est celui du défenseur qui comprend l'attaque. L'exploitation est décrite au niveau du mécanisme ; pas de charge offensive prête à l'emploi contre des systèmes réels.
- Les commandes d'outils standard (nmap, openssl, tcpdump, Wireshark, cansniffer…) et les extraits de code vulnérable / corrigé sont bienvenus.
- Rappeler une fois par module, là où c'est pertinent, le cadre légal (France : articles 323-1 et suivants du Code pénal ; toujours une autorisation écrite pour un test).

## Structure attendue

- **Module** : 5 leçons (6 pour `automobile`), `exam` de 10 à 12 questions qui couvrent tout le module, plus difficiles que les quiz de leçon.
- **Leçon** : 8 à 16 blocs, 2 à 4 `objectives`, 3 à 5 `keyPoints`, `quiz` de 4 questions. `minutes` réaliste (8 à 20).
- **Au moins une fiche `vuln` par leçon** quand le sujet s'y prête (presque toujours). C'est le cœur du site : pourquoi c'est vulnérable, comment c'est exploité, comment corriger, comment détecter. Les `fixes` sont concrets (paramètre, configuration, pratique précise), pas « appliquer les bonnes pratiques ».
- Un bloc `check` (question de contrôle en cours de leçon) dans environ une leçon sur deux.
- Un bloc `terms` dans la plupart des leçons : il alimente le glossaire global. Définitions d'une à deux phrases.
- Les blocs `widget` ne peuvent utiliser que les identifiants listés dans `WidgetId`. Ne pas inventer de widget.

## Questions (quiz et examen)

- 4 options en général, une seule bonne réponse sauf exception (alors `answer` est un tableau et l'énoncé le dit : « (plusieurs réponses) »).
- Varier la position de la bonne réponse.
- Les mauvaises options sont plausibles. Pas de « Toutes les réponses ci-dessus ».
- **La bonne réponse ne doit pas se repérer sans connaître le sujet.** Les quatre options ont la même forme, le même niveau de détail et une longueur proche : chaque bonne réponse mesure entre 0,75 et 1,25 fois la longueur moyenne des mauvaises, et elle n'est la plus longue que dans 35 % des questions d'un module au maximum. La justification va dans `explain`, pas dans l'option.
- Pas d'autre indice : la bonne option n'est pas la seule nuancée (« généralement ») face à des pièges absolus (« toujours », « jamais ») ; elle n'est pas la seule à reprendre les mots de l'énoncé.
- `explain` dit pourquoi la bonne réponse est juste et, en une phrase, pourquoi le piège principal est faux.
- Questions de compréhension et de mise en situation (« Un SOC observe… que faites-vous en premier ? »), pas seulement de la définition.

## Mise en forme dans les chaînes

Seuls `**gras**` et `` `code` `` sont interprétés. Pas de HTML, pas de liens. Dans les blocs `code`, utiliser des template literals TypeScript ; échapper les backticks et `${` si besoin.

## Identifiants

- `id` du module : imposé dans la mission.
- `id` des leçons : kebab-case, unique dans le module.
- `id` des fiches `vuln` : `<idModule>-<slug>`, unique sur tout le site.

## Vérification

Avant de rendre la main, vérifier chaque fichier écrit avec :

```
npx tsc --noEmit --strict --skipLibCheck --target ES2022 --module ESNext --moduleResolution bundler src/content/modules/<id>.ts
```

La commande ne doit afficher aucune erreur.
