import type { Module } from '../types';

const mod: Module = {
  id: 'web',
  title: 'Sécurité des applications web',
  tagline: "Comprendre, exploiter et corriger les failles qui touchent chaque site et chaque API.",
  description:
    "HTTP, sessions et politique de même origine, puis les grandes familles de failles web : injections, XSS, CSRF, contrôle d'accès, JWT et OAuth, SSRF, désérialisation, upload et path traversal. Chaque faille est décortiquée de la cause profonde au correctif, avec du code vulnérable et corrigé, puis replacée dans l'OWASP Top 10.",
  category: 'Applications',
  level: 'Intermédiaire',
  icon: 'globe',
  accent: '#f97316',
  order: 4,
  lessons: [
    // ------------------------------------------------------------------
    // Leçon 1
    // ------------------------------------------------------------------
    {
      id: 'http-sessions-origine',
      title: 'HTTP, sessions, cookies et politique de même origine',
      minutes: 16,
      objectives: [
        "Expliquer comment une application web reconstruit l'état d'un utilisateur au-dessus d'un protocole sans état.",
        "Choisir les bons attributs de cookie (Secure, HttpOnly, SameSite, préfixe __Host-).",
        "Distinguer ce que la same-origin policy bloque réellement et ce que CORS autorise.",
      ],
      blocks: [
        {
          type: 'p',
          text: "HTTP est **sans état** : chaque requête est indépendante et le serveur ne sait pas, par lui-même, qu'elle vient du même utilisateur que la précédente. L'application reconstruit donc l'état à chaque requête à partir d'un secret présenté par le navigateur : un **identifiant de session** dans un cookie, ou un **token** dans l'en-tête `Authorization`. Quiconque possède ce secret est, pour le serveur, l'utilisateur.",
        },
        {
          type: 'code',
          lang: 'http',
          caption: "Connexion réussie : le serveur crée une session et la confie au navigateur.",
          code: `POST /connexion HTTP/1.1
Host: banque.exemple.fr
Content-Type: application/x-www-form-urlencoded

email=alice%40exemple.fr&mot_de_passe=********

HTTP/1.1 303 See Other
Location: /comptes
Set-Cookie: __Host-sid=k9Qe2v...Zt; Path=/; Secure; HttpOnly; SameSite=Lax
Cache-Control: no-store`,
        },
        {
          type: 'terms',
          items: [
            { term: 'Session', def: "État conservé côté serveur et associé à un identifiant aléatoire remis au client. L'identifiant ne doit rien révéler et doit être imprévisible (au moins 128 bits d'entropie)." },
            { term: 'Cookie', def: "Paire nom/valeur que le navigateur stocke et renvoie automatiquement au domaine qui l'a posée, selon ses attributs (Domain, Path, Secure, SameSite…)." },
            { term: 'Origin', def: "Triplet schéma + hôte + port (ex. `https://app.exemple.fr:443`). C'est l'unité d'isolation du navigateur." },
            { term: 'Same-origin policy (SOP)', def: "Règle du navigateur qui empêche un script d'une origine de lire les réponses et le DOM d'une autre origine." },
            { term: 'CORS', def: "Cross-Origin Resource Sharing : mécanisme par lequel un serveur autorise explicitement certaines origines à lire ses réponses, via des en-têtes `Access-Control-Allow-*`." },
          ],
        },
        { type: 'h', text: 'Attributs de cookie : chaque attribut ferme une attaque' },
        {
          type: 'table',
          head: ['Attribut', 'Effet', 'Attaque limitée'],
          rows: [
            ['`Secure`', "Le cookie n'est envoyé que sur HTTPS.", "Vol du cookie par écoute réseau (Wi-Fi public, proxy malveillant)."],
            ['`HttpOnly`', "Le cookie est invisible pour JavaScript (`document.cookie`).", "Vol direct du cookie par une XSS (la XSS reste exploitable autrement)."],
            ['`SameSite=Lax`', "Pas d'envoi sur les sous-requêtes intersites (POST, iframe, fetch) ; envoi conservé sur la navigation de premier niveau en GET.", 'CSRF par formulaire POST ou requête cachée.'],
            ['`SameSite=Strict`', "Aucun envoi depuis un autre site, même en suivant un lien.", 'CSRF, y compris par lien GET ; au prix d\'une ergonomie dégradée.'],
            ['Préfixe `__Host-`', "Le navigateur exige `Secure`, `Path=/` et l'absence de `Domain`.", "Écrasement du cookie depuis un sous-domaine compromis (cookie tossing)."],
            ['`Max-Age` court', "Limite la durée de vie côté navigateur.", "Réutilisation d'une session volée longtemps après."],
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'web-session-fixation',
            name: 'Fixation et gestion faible de session',
            severity: 'Élevée',
            summary: "L'application conserve le même identifiant de session avant et après l'authentification, ou ne l'invalide jamais.",
            why: "La session est créée dès la première visite (anonyme) puis simplement « promue » à la connexion. Si un attaquant peut imposer cet identifiant au navigateur de la victime (paramètre d'URL accepté, cookie posé depuis un sous-domaine), il connaît d'avance la session qui deviendra authentifiée.",
            exploit: "L'attaquant obtient un identifiant de session valide, le fait adopter par la victime (lien contenant l'identifiant, cookie injecté via un sous-domaine qu'il contrôle), attend qu'elle se connecte, puis réutilise le même identifiant : il est connecté avec ses droits.",
            impact: "Prise de contrôle de compte sans connaître le mot de passe ni contourner la MFA, puisque c'est la victime qui s'authentifie.",
            fixes: [
              "Régénérer l'identifiant de session à chaque changement de niveau de privilège : connexion, élévation (sudo, mode admin), changement de mot de passe.",
              "N'accepter l'identifiant que depuis un cookie, jamais depuis l'URL ; utiliser le préfixe `__Host-` pour empêcher l'injection depuis un sous-domaine.",
              "Invalider la session côté serveur à la déconnexion et imposer une expiration d'inactivité (ex. 15 à 30 min pour une application sensible) et une durée absolue.",
              "Proposer à l'utilisateur la liste de ses sessions actives et la révocation à distance.",
            ],
            detect: "Comparer l'identifiant de session avant et après connexion lors d'un test (il doit changer). En production, journaliser l'IP et l'empreinte du client par session et alerter quand une même session change brutalement de pays ou d'User-Agent.",
            example: {
              lang: 'javascript',
              bad: `app.post("/connexion", async (req, res) => {
  const user = await verifierIdentifiants(req.body);
  if (!user) return res.status(401).end();
  req.session.userId = user.id; // même identifiant qu'avant la connexion
  res.redirect("/comptes");
});`,
              good: `app.post("/connexion", async (req, res) => {
  const user = await verifierIdentifiants(req.body);
  if (!user) return res.status(401).end();
  // Nouvel identifiant : l'ancien, éventuellement imposé par un attaquant, devient inutile
  req.session.regenerate((err) => {
    if (err) return res.status(500).end();
    req.session.userId = user.id;
    res.redirect("/comptes");
  });
});`,
            },
            refs: ['CWE-384', 'OWASP A07:2021 Identification and Authentication Failures'],
          },
        },
        { type: 'h', text: 'Same-origin policy : ce qui est bloqué, ce qui ne l\'est pas' },
        {
          type: 'p',
          text: "La SOP empêche un script de `https://attaquant.fr` de **lire** la réponse d'une requête vers `https://banque.exemple.fr`. Elle n'empêche pas **l'envoi** de la requête : un formulaire, une image ou un `fetch` partent bien, cookies compris selon SameSite. C'est exactement ce qui rend le CSRF possible.",
        },
        {
          type: 'table',
          head: ['URL comparée à https://app.exemple.fr', 'Même origine ?', 'Raison'],
          rows: [
            ['`https://app.exemple.fr/admin`', 'Oui', 'Seul le chemin change.'],
            ['`http://app.exemple.fr`', 'Non', 'Schéma différent.'],
            ['`https://api.exemple.fr`', 'Non', "Hôte différent (mais même site : SameSite le considère « same-site »)."],
            ['`https://app.exemple.fr:8443`', 'Non', 'Port différent.'],
          ],
        },
        {
          type: 'p',
          text: "CORS **assouplit** la SOP : le serveur déclare quelles origines ont le droit de lire ses réponses. Pour les requêtes « non simples » (méthode `PUT`/`DELETE`, en-tête `Authorization`, `Content-Type: application/json`), le navigateur envoie d'abord une requête de **preflight** `OPTIONS`. CORS n'est jamais un contrôle d'accès côté serveur : `curl` l'ignore totalement.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'web-cors-misconfig',
            name: 'CORS permissif avec identifiants',
            severity: 'Élevée',
            summary: "Le serveur renvoie l'origine de la requête dans `Access-Control-Allow-Origin` et ajoute `Access-Control-Allow-Credentials: true`.",
            why: "Le développeur veut « faire marcher » le front sur plusieurs domaines et reflète l'en-tête `Origin` sans le comparer à une liste. Le navigateur interdit `*` avec les identifiants, d'où la tentation de refléter n'importe quelle origine, ce qui est pire.",
            exploit: "La victime, connectée à l'API, visite une page de l'attaquant. Le script de cette page appelle l'API avec `credentials: \"include\"` ; le navigateur joint les cookies, le serveur reflète l'origine malveillante et autorise la lecture : le script récupère les données de la victime et les exfiltre.",
            impact: "Lecture de toutes les données accessibles à la victime (profil, documents, tokens anti-CSRF), ce qui annule l'isolation de la SOP.",
            fixes: [
              "Comparer `Origin` à une liste blanche exacte (schéma + hôte + port) ; jamais de correspondance par sous-chaîne ou par suffixe (`exemple.fr.attaquant.com` passe un test `endsWith(\"exemple.fr\")` mal écrit).",
              "N'ajouter `Access-Control-Allow-Credentials: true` que pour les origines de cette liste ; refuser l'origine `null` (iframes sandboxées, fichiers locaux).",
              "Ajouter `Vary: Origin` pour éviter qu'un cache partagé serve une réponse CORS destinée à une autre origine.",
              "Pour une API publique sans cookies, `Access-Control-Allow-Origin: *` sans identifiants est acceptable.",
            ],
            detect: "Envoyer une requête avec `Origin: https://evil.test` et vérifier que la réponse ne la reflète pas. Les scanners DAST (OWASP ZAP, Burp) testent automatiquement les variantes (null, suffixe, sous-domaine).",
            example: {
              lang: 'javascript',
              bad: `app.use((req, res, next) => {
  res.set("Access-Control-Allow-Origin", req.headers.origin); // reflète tout
  res.set("Access-Control-Allow-Credentials", "true");
  next();
});`,
              good: `const ORIGINES = new Set(["https://app.exemple.fr", "https://admin.exemple.fr"]);
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && ORIGINES.has(origin)) {
    res.set("Access-Control-Allow-Origin", origin);
    res.set("Access-Control-Allow-Credentials", "true");
  }
  res.set("Vary", "Origin");
  next();
});`,
            },
            refs: ['CWE-942', 'OWASP A05:2021 Security Misconfiguration'],
          },
        },
        {
          type: 'callout',
          variant: 'warn',
          title: 'Stocker un token dans localStorage',
          text: "Un token dans `localStorage` est lisible par n'importe quel script de la page : une seule XSS suffit à l'exfiltrer et à l'utiliser depuis n'importe où. Un cookie `HttpOnly` ne protège pas d'une XSS (le script peut agir dans la page), mais il empêche le vol durable du secret.",
        },
        {
          type: 'check',
          question: {
            q: "Une API renvoie `Access-Control-Allow-Origin: *` sans `Allow-Credentials`, et s'authentifie uniquement par cookie de session. Une page malveillante peut-elle lire les données privées d'un utilisateur connecté ?",
            options: [
              "Oui : `*` autorise toute origine à lire la réponse, cookie de session compris.",
              "Non : avec `*`, une réponse à une requête avec cookie n'est pas exposée au script.",
              "Oui : avec `mode: \"no-cors\"`, la page lit la réponse sans contrôle CORS.",
              "Non : la SOP empêche le navigateur d'envoyer la requête vers une autre origine.",
            ],
            answer: 1,
            explain: "La spécification CORS interdit de combiner le joker `*` avec des requêtes à identifiants : la réponse n'est pas exposée au script. La SOP ne bloque pas l'envoi, seulement la lecture ; et `no-cors` donne une réponse opaque, illisible.",
          },
        },
      ],
      keyPoints: [
        "HTTP est sans état : l'identifiant de session ou le token **est** l'identité de l'utilisateur, il doit être imprévisible et protégé.",
        "Cookie de session : `Secure`, `HttpOnly`, `SameSite=Lax` ou `Strict`, préfixe `__Host-`, régénération à la connexion.",
        "La SOP bloque la lecture intersite, pas l'envoi : c'est la racine du CSRF.",
        "CORS assouplit la SOP ; refléter l'`Origin` avec `Allow-Credentials: true` revient à la supprimer.",
      ],
      quiz: [
        {
          q: "Pourquoi régénérer l'identifiant de session au moment de la connexion ?",
          options: [
            "Pour invalider un identifiant imposé à la victime avant sa connexion.",
            "Pour lier la session à l'adresse IP utilisée lors de la connexion.",
            "Pour que le nouveau cookie de session reçoive l'attribut `HttpOnly`.",
            "Pour pouvoir appliquer `SameSite=Strict` au cookie après connexion.",
          ],
          answer: 0,
          explain: "C'est la défense contre la fixation de session : l'identifiant connu de l'attaquant devient invalide. `HttpOnly` et `SameSite` se posent sur n'importe quel cookie, sans régénération ; lier la session à l'IP casse les utilisateurs mobiles sans traiter la fixation.",
        },
        {
          q: "Quelle paire d'URL a la même origine ?",
          options: [
            "`https://exemple.fr` et `https://www.exemple.fr`",
            "`https://exemple.fr` et `http://exemple.fr`",
            "`https://exemple.fr/a` et `https://exemple.fr:443/b`",
            "`https://exemple.fr/a` et `https://exemple.fr:8443/b`",
          ],
          answer: 2,
          explain: "443 est le port par défaut de HTTPS : schéma, hôte et port sont identiques, seul le chemin change. `www.` change l'hôte, ce qui donne une autre origine.",
        },
        {
          q: "Une XSS est présente sur un site dont le cookie de session est `HttpOnly`. Quelle affirmation est exacte ?",
          options: [
            "La XSS reste exploitable, mais seulement pour modifier l'affichage de la page.",
            "Le script ne lit pas le cookie, mais il agit au nom de la victime depuis sa page.",
            "Le script lit quand même le cookie via `document.cookie` si la page est en HTTPS.",
            "HttpOnly bloque aussi les requêtes `fetch` authentifiées émises par le script.",
          ],
          answer: 1,
          explain: "HttpOnly protège le secret, pas la session : le script s'exécute dans l'origine du site, envoie des requêtes authentifiées et lit leurs réponses au nom de la victime. HttpOnly ne masque le cookie qu'à `document.cookie`, quel que soit le schéma.",
        },
        {
          q: "Un développeur valide l'en-tête Origin avec `origin.endsWith(\"exemple.fr\")`. Quel est le problème ?",
          options: [
            "Aucun : la comparaison par suffixe est la méthode recommandée par CORS.",
            "Il refuse des sous-domaines légitimes comme `https://api.exemple.fr`.",
            "Il refuse les origines HTTPS, car la valeur de l'en-tête inclut le schéma.",
            "Il accepte `https://attaquant-exemple.fr`, enregistrable par un tiers.",
          ],
          answer: 3,
          explain: "Une comparaison par suffixe sans point ni schéma accepte des domaines tiers. La seule méthode sûre est la comparaison exacte à une liste blanche d'origines complètes.",
        },
      ],
    },

    // ------------------------------------------------------------------
    // Leçon 2
    // ------------------------------------------------------------------
    {
      id: 'injections',
      title: 'Injections : SQL, commandes système, NoSQL et SSTI',
      minutes: 20,
      objectives: [
        "Identifier la cause commune de toutes les injections : une donnée qui devient du code dans un interpréteur.",
        "Corriger une injection SQL avec des requêtes préparées et savoir quand elles ne suffisent pas.",
        "Reconnaître les variantes commande OS, NoSQL et injection de template côté serveur (SSTI).",
      ],
      blocks: [
        {
          type: 'p',
          text: "Une **injection** survient dès qu'une donnée contrôlée par l'utilisateur est concaténée dans un texte ensuite interprété : requête SQL, ligne de commande shell, filtre MongoDB, template, requête LDAP ou XPath. L'interpréteur ne distingue plus la donnée du code. La correction est toujours la même idée : **séparer structurellement le code des données**, plutôt que de tenter de filtrer les caractères dangereux.",
        },
        {
          type: 'widget',
          id: 'sqli-lab',
          caption: "Testez le formulaire vulnérable, observez la requête SQL générée, puis basculez sur la version à requête préparée.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'web-sqli',
            name: 'Injection SQL',
            severity: 'Critique',
            summary: "Une entrée utilisateur concaténée dans une requête SQL en modifie la structure.",
            why: "La requête est construite comme une chaîne de caractères. Une apostrophe dans l'entrée ferme la chaîne SQL et tout ce qui suit est interprété comme du SQL : conditions, `UNION`, sous-requêtes, voire procédures stockées.",
            exploit: "Contournement d'authentification en rendant la condition toujours vraie ; extraction de données via `UNION SELECT` ; en aveugle (blind), déduction bit à bit à partir d'une différence de réponse ou d'un délai (`SLEEP`) ; selon le SGBD et les droits du compte, lecture de fichiers ou exécution de commandes. Des outils comme sqlmap automatisent ces étapes.",
            impact: "Vol de la base complète (identifiants, données personnelles), modification ou suppression de données, parfois compromission du serveur de base de données.",
            fixes: [
              "Requêtes préparées (paramétrées) partout : la structure SQL est envoyée séparément des valeurs, qui ne peuvent jamais devenir du code.",
              "Pour ce qui ne se paramètre pas (nom de colonne dans `ORDER BY`, nom de table, sens du tri) : liste blanche de valeurs autorisées côté serveur.",
              "Utiliser un ORM sans fonctions « raw » alimentées par l'utilisateur ; auditer chaque appel à `raw()`, `query()` ou `$queryRawUnsafe`.",
              "Compte de base de données à moindre privilège : pas de `DROP`, pas d'accès aux tables système ni aux fonctions de lecture de fichiers.",
              "Masquer les erreurs SQL côté client (message générique) et les journaliser côté serveur.",
            ],
            detect: "SAST avec analyse de flux (taint analysis) : source HTTP vers fonction d'exécution SQL. En production : pics d'erreurs de syntaxe SQL dans les journaux, requêtes contenant `UNION`, `information_schema`, `SLEEP(`, temps de réponse anormaux, alertes WAF.",
            example: {
              lang: 'python',
              bad: `def connexion(db, email, mot_de_passe):
    sql = "SELECT id FROM users WHERE email = '" + email + \\
          "' AND password = '" + mot_de_passe + "'"
    return db.execute(sql).fetchone()`,
              good: `from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError

ph = PasswordHasher()

def connexion(db, email, mot_de_passe):
    # Requête préparée : la valeur est transmise à part, jamais interprétée comme du SQL
    row = db.execute(
        "SELECT id, password_hash FROM users WHERE email = %s",
        (email,),
    ).fetchone()
    if row is None:
        return None
    try:
        ph.verify(row["password_hash"], mot_de_passe)  # mot de passe haché (Argon2id)
    except VerifyMismatchError:
        return None
    return row["id"]`,
            },
            refs: ['CWE-89', 'CVE-2023-34362 (MOVEit Transfer)', 'OWASP A03:2021 Injection'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'MOVEit Transfer, 2023',
          text: "En mai 2023, le groupe de ransomware Cl0p exploite une injection SQL (CVE-2023-34362) dans le logiciel de transfert de fichiers MOVEit Transfer, exposé sur Internet. Elle permet de déposer un web shell puis de voler les fichiers stockés. Plusieurs milliers d'organisations sont touchées en quelques semaines, sans chiffrement des données : l'extorsion repose uniquement sur la menace de publication.",
        },
        { type: 'h', text: 'Injection de commandes système' },
        {
          type: 'vuln',
          vuln: {
            id: 'web-os-command-injection',
            name: 'Injection de commandes OS',
            severity: 'Critique',
            summary: "Une entrée utilisateur est insérée dans une ligne de commande interprétée par un shell.",
            why: "L'application appelle un programme externe (ping, convert, ffmpeg, git) via un shell (`system()`, `exec()`, `shell=True`). Le shell interprète les métacaractères `;`, `&&`, `|`, `$( )` et les retours à la ligne, ce qui permet d'enchaîner d'autres commandes.",
            exploit: "L'attaquant ajoute un séparateur de commande à la valeur attendue (adresse IP, nom de fichier). Même sans shell, il peut parfois injecter des **arguments** (une valeur commençant par `-`) qui changent le comportement du programme appelé : c'est l'argument injection.",
            impact: "Exécution de code arbitraire avec les droits du processus web, souvent première étape vers une compromission complète du serveur.",
            fixes: [
              "Ne pas appeler de programme externe quand une bibliothèque native fait le travail (ex. bibliothèque d'images plutôt que `convert`).",
              "Sinon, passer les arguments sous forme de liste sans shell (`subprocess.run([...])`, `execFile`) : aucun métacaractère n'est interprété.",
              "Valider strictement la valeur (type IP, liste blanche, expression régulière ancrée) et placer `--` avant les arguments utilisateur pour bloquer l'argument injection.",
              "Exécuter le service avec un compte sans privilège, dans un conteneur au système de fichiers en lecture seule, sans accès réseau sortant inutile.",
            ],
            detect: "Rechercher `shell=True`, `os.system`, `child_process.exec`, `Runtime.exec` avec concaténation. En production, l'EDR signale un processus web (`node`, `php-fpm`, `java`) qui lance `sh`, `bash`, `curl` ou `wget` : c'est un signal fort.",
            example: {
              lang: 'python',
              bad: `import subprocess

def ping(hote):
    return subprocess.run(f"ping -c 1 {hote}", shell=True, capture_output=True)`,
              good: `import ipaddress, subprocess

def ping(hote):
    ip = ipaddress.ip_address(hote)  # ValueError si ce n'est pas une adresse IP
    # Liste d'arguments, pas de shell : aucun métacaractère n'est interprété
    return subprocess.run(["ping", "-c", "1", str(ip)], capture_output=True, timeout=5)`,
            },
            refs: ['CWE-78', 'CWE-88', 'CVE-2014-6271 (Shellshock)'],
          },
        },
        { type: 'h', text: 'Injection NoSQL' },
        {
          type: 'vuln',
          vuln: {
            id: 'web-nosql-injection',
            name: 'Injection NoSQL (opérateurs MongoDB)',
            severity: 'Élevée',
            summary: "Un objet JSON fourni par le client est placé tel quel dans un filtre de requête et y injecte des opérateurs.",
            why: "Avec un corps JSON, `req.body.password` n'est pas forcément une chaîne : ce peut être un objet comme `{\"$ne\": null}`. Le pilote MongoDB l'interprète comme l'opérateur « différent de », et la condition devient vraie pour n'importe quel document.",
            exploit: "L'attaquant envoie un objet opérateur à la place d'une valeur pour contourner une authentification, ou utilise `$regex` pour deviner une valeur caractère par caractère. L'opérateur `$where`, qui évalue du JavaScript côté serveur, aggrave le cas.",
            impact: "Contournement d'authentification, extraction de données, déni de service par expressions régulières coûteuses.",
            fixes: [
              "Valider le type et la forme de chaque entrée avec un schéma (zod, Joi, JSON Schema) : un e-mail est une chaîne, pas un objet.",
              "Utiliser explicitement `$eq` pour les comparaisons d'égalité et activer l'option `sanitizeFilter` de Mongoose, qui neutralise les clés commençant par `$`.",
              "Désactiver l'exécution JavaScript côté serveur (`security.javascriptEnabled: false`) et ne jamais utiliser `$where` avec des données utilisateur.",
              "Ne jamais comparer un mot de passe dans la requête : récupérer l'empreinte et la vérifier avec Argon2 ou bcrypt.",
            ],
            detect: "Journaliser et alerter sur les corps de requête contenant des clés commençant par `$` sur des champs censés être scalaires. Tests DAST dédiés (Burp, ZAP) avec des valeurs objets.",
            example: {
              lang: 'javascript',
              bad: `app.post("/connexion", async (req, res) => {
  // Si password vaut {"$ne": null}, la condition est vraie pour tout utilisateur
  const user = await users.findOne({ email: req.body.email, password: req.body.password });
  if (!user) return res.status(401).end();
  ouvrirSession(req, user);
});`,
              good: `const schema = z.object({
  email: z.string().email().max(254),
  password: z.string().min(1).max(256),
});

app.post("/connexion", async (req, res) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).end();
  const { email, password } = parsed.data;
  const user = await users.findOne({ email: { $eq: email } });
  if (!user || !(await argon2.verify(user.passwordHash, password))) {
    return res.status(401).json({ erreur: "Identifiants invalides" });
  }
  ouvrirSession(req, user);
});`,
            },
            refs: ['CWE-943', 'OWASP A03:2021 Injection'],
          },
        },
        { type: 'h', text: 'Injection de template côté serveur (SSTI)' },
        {
          type: 'vuln',
          vuln: {
            id: 'web-ssti',
            name: 'Server-Side Template Injection (SSTI)',
            severity: 'Critique',
            summary: "L'entrée utilisateur est insérée dans le **texte** d'un template avant son rendu, au lieu d'être passée comme variable.",
            why: "Les moteurs de templates (Jinja2, Twig, Freemarker, Velocity…) sont de petits langages de programmation. Si l'utilisateur écrit une partie du template, il écrit du code exécuté par le serveur. Le signe typique : une expression comme `{{7*7}}` renvoie `49`.",
            exploit: "Après avoir identifié le moteur par des expressions de test, l'attaquant remonte le graphe d'objets accessible depuis le template (classes, modules chargés) jusqu'à atteindre une fonction d'exécution de commandes. Le mécanisme exact dépend du moteur et de son bac à sable.",
            impact: "Exécution de code à distance sur le serveur dans la majorité des moteurs ; au minimum, lecture de la configuration et des secrets exposés au template.",
            fixes: [
              "Ne jamais construire un template à partir d'une entrée : le template est fixe, les données sont passées en variables de contexte.",
              "Si les utilisateurs doivent personnaliser des modèles (e-mails, factures), utiliser un langage sans logique (Mustache, Liquid en mode strict) ou un moteur en bac à sable (`SandboxedEnvironment` de Jinja2), et considérer ce bac à sable comme contournable.",
              "Exécuter le rendu avec un compte et un conteneur sans privilège.",
            ],
            detect: "Rechercher `render_template_string`, `Template(...)`, `new Function`, `eval` construits avec des f-strings ou des concaténations. En test, injecter des expressions arithmétiques propres à chaque moteur et observer si elles sont évaluées.",
            example: {
              lang: 'python',
              bad: `@app.route("/bonjour")
def bonjour():
    nom = request.args.get("nom", "")
    # Le nom devient une partie du template : {{ ... }} sera évalué
    return render_template_string(f"<h1>Bonjour {nom}</h1>")`,
              good: `@app.route("/bonjour")
def bonjour():
    nom = request.args.get("nom", "")
    # Template constant, nom passé comme donnée (et échappé automatiquement)
    return render_template_string("<h1>Bonjour {{ nom }}</h1>", nom=nom)`,
            },
            refs: ['CWE-1336', 'CWE-94'],
          },
        },
        {
          type: 'table',
          head: ['Interpréteur', 'Mauvais réflexe', 'Défense structurelle'],
          rows: [
            ['SQL', "Échapper les apostrophes à la main", 'Requêtes préparées + liste blanche pour les identifiants'],
            ['Shell', 'Supprimer `;` et `|`', "Liste d'arguments sans shell, ou bibliothèque native"],
            ['MongoDB', 'Retirer les `$` par regex', 'Validation de schéma + `$eq` + sanitizeFilter'],
            ['Template', 'Filtrer `{{`', 'Template constant, données en contexte'],
            ['LDAP', 'Concaténer le filtre', "Encodage RFC 4515 des valeurs via l'API de la bibliothèque"],
          ],
        },
        {
          type: 'terms',
          items: [
            { term: 'Requête préparée', def: "Requête dont la structure est compilée par le SGBD avant de recevoir les valeurs, transmises séparément. Les valeurs ne peuvent pas modifier la structure." },
            { term: 'Blind SQL injection', def: "Injection SQL dont le résultat n'est pas affiché : l'attaquant déduit l'information d'une différence de réponse (booléenne) ou d'un délai (temporelle)." },
            { term: 'Taint analysis', def: "Analyse de flux qui suit une donnée non fiable (source) jusqu'à une fonction sensible (sink) pour détecter l'absence de traitement entre les deux." },
            { term: 'Web shell', def: "Script déposé sur un serveur web compromis qui permet à l'attaquant d'exécuter des commandes à distance via des requêtes HTTP." },
          ],
        },
        {
          type: 'callout',
          variant: 'info',
          title: 'Cadre légal',
          text: "Tester une injection sur un site sans autorisation est une infraction en France (articles 323-1 et suivants du Code pénal : accès ou maintien frauduleux, atteinte à un système de traitement automatisé de données). Entraînez-vous sur vos propres applications, sur des environnements prévus pour (OWASP Juice Shop, DVWA, PortSwigger Web Security Academy) ou avec une autorisation écrite délimitant le périmètre.",
        },
      ],
      keyPoints: [
        "Toute injection est une donnée qui devient du code : la correction est structurelle (séparation code/données), pas un filtrage de caractères.",
        "SQL : requêtes préparées partout, liste blanche pour ce qui ne se paramètre pas (colonnes, tri).",
        "Commandes : pas de shell, liste d'arguments, `--` contre l'argument injection.",
        "NoSQL : valider le type des entrées, sinon un objet `{\"$ne\": null}` remplace une valeur.",
        "SSTI : le template est constant, l'entrée n'est qu'une variable de contexte.",
      ],
      quiz: [
        {
          q: "Une recherche permet de trier par colonne via `?tri=prix`. Le développeur utilise déjà des requêtes préparées pour les valeurs. Comment sécuriser le tri ?",
          options: [
            "Passer `tri` comme paramètre lié de la requête préparée.",
            "Échapper les apostrophes et les guillemets présents dans `tri`.",
            "Comparer `tri` à une liste blanche de colonnes autorisées.",
            "Encoder `tri` en Base64 avant de l'insérer dans `ORDER BY`.",
          ],
          answer: 2,
          explain: "Un nom de colonne est un identifiant SQL, pas une valeur : il ne peut pas être paramétré (le SGBD le traiterait comme une chaîne constante). Seule la liste blanche est sûre ; l'échappement des apostrophes n'empêche pas d'injecter une expression sans apostrophe.",
        },
        {
          q: "Un SOC voit le processus `php-fpm` lancer `/bin/sh -c curl ...` sur un serveur web. Quelle hypothèse privilégier ?",
          options: [
            "Une mise à jour automatique de PHP lancée par le gestionnaire FPM.",
            "Une injection de commandes ou un web shell dans l'application.",
            "Une injection SQL aveugle temporelle exploitée via `SLEEP()`.",
            "Une tâche cron légitime exécutée sous l'identité de `www-data`.",
          ],
          answer: 1,
          explain: "Un processus applicatif qui lance un shell puis un outil de téléchargement est l'indicateur classique d'une exécution de commandes obtenue par l'attaquant. Une injection SQL aveugle ne crée pas de processus shell, et une tâche cron aurait `cron` pour parent, pas `php-fpm`.",
        },
        {
          q: "Une page affiche `Bonjour 49` quand on lui passe `nom={{7*7}}`. Qu'en concluez-vous ?",
          options: [
            "Une SSTI : un moteur de templates côté serveur évalue l'entrée.",
            "Une XSS réfléchie : l'entrée est renvoyée puis exécutée par la page.",
            "Une injection SQL : le SGBD a calculé l'expression arithmétique.",
            "Une injection de commandes : le shell a interprété l'expression.",
          ],
          answer: 0,
          explain: "L'évaluation de la syntaxe `{{ }}` montre que l'entrée fait partie du template rendu côté serveur : SSTI probable, potentiellement critique. Une XSS renverrait le texte brut ou exécuterait du JavaScript dans le navigateur, sans évaluer de syntaxe de template.",
        },
        {
          q: "Pourquoi « supprimer les caractères dangereux » est-il une mauvaise défense contre les injections ?",
          options: [
            "Parce que le filtrage dégrade trop les performances du SGBD.",
            "Parce que les SGBD modernes rejettent les entrées déjà filtrées.",
            "Parce que le filtrage empêche ensuite l'utilisation d'un ORM.",
            "Parce que la liste dépend du contexte et n'est jamais exhaustive.",
          ],
          answer: 3,
          explain: "Les contournements (encodages, jeux de caractères, syntaxes alternatives) rendent les listes noires fragiles. La séparation structurelle (requête préparée, liste d'arguments) rend l'injection impossible par construction.",
        },
      ],
    },

    // ------------------------------------------------------------------
    // Leçon 3
    // ------------------------------------------------------------------
    {
      id: 'xss-csp-csrf',
      title: 'XSS, Content Security Policy et CSRF',
      minutes: 20,
      objectives: [
        'Distinguer XSS réfléchie, stockée et basée sur le DOM, et leurs points de correction.',
        "Rédiger une CSP stricte à base de nonces et connaître ses pièges.",
        "Expliquer le CSRF et le combiner correctement avec SameSite et les jetons anti-CSRF.",
      ],
      blocks: [
        {
          type: 'p',
          text: "Le **cross-site scripting (XSS)** est une injection dans le contexte HTML ou JavaScript d'une page. Le script injecté s'exécute dans l'origine du site vulnérable : il lit le DOM, appelle l'API avec la session de la victime, modifie la page ou capture ce qu'elle saisit. La SOP ne protège plus rien, puisque l'attaquant est « à l'intérieur ».",
        },
        {
          type: 'table',
          head: ['Type', 'Où vit la charge', 'Exemple de point d\'entrée', 'Où corriger'],
          rows: [
            ['Réfléchie', "Dans la requête (URL, formulaire), renvoyée immédiatement", 'Page de résultats affichant `?q=`', 'Encodage en sortie côté serveur'],
            ['Stockée', "En base, servie à tous les visiteurs", 'Commentaire, pseudo, nom de fichier', 'Encodage en sortie + assainissement du HTML riche'],
            ['DOM', "Jamais vue par le serveur : traitée par le JavaScript client", '`location.hash` écrit dans `innerHTML`', 'Code client : `textContent`, Trusted Types'],
          ],
        },
        {
          type: 'widget',
          id: 'xss-lab',
          caption: "Comparez le rendu non échappé, le rendu échappé, puis l'effet d'une CSP sur le même contenu.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'web-xss-stored',
            name: 'XSS stockée',
            severity: 'Élevée',
            summary: "Un contenu enregistré par un utilisateur est inséré sans encodage dans les pages vues par les autres.",
            why: "La page est construite par concaténation de chaînes HTML. Les caractères `<`, `>`, `\"` et `'` de la donnée sont interprétés comme du balisage : la donnée sort de son rôle de texte.",
            exploit: "L'attaquant publie un contenu contenant du balisage actif (élément avec gestionnaire d'événement, par exemple). Chaque visiteur l'exécute : vol de données affichées, actions au nom de la victime (changement d'e-mail, création d'un administrateur si la victime l'est), faux formulaire de connexion, ver qui se propage de profil en profil.",
            impact: "Compromission des comptes de tous les visiteurs, y compris administrateurs ; défiguration ; propagation automatique.",
            fixes: [
              "Encoder en sortie selon le contexte (corps HTML, attribut, URL, JavaScript) en s'appuyant sur un moteur de templates à échappement automatique (React, Angular, Jinja2, Twig, EJS `<%= %>`).",
              "Pour le HTML riche (éditeur de texte), assainir avec une bibliothèque éprouvée (DOMPurify) par liste blanche de balises et d'attributs, jamais par liste noire.",
              "Bannir les échappatoires : `dangerouslySetInnerHTML`, `v-html`, `|safe`, `innerHTML` avec des données non assainies.",
              "Déployer une CSP stricte en défense en profondeur et un cookie de session `HttpOnly`.",
            ],
            detect: "Revue de code ciblée sur les échappatoires d'échappement ; DAST ; en production, rapports de violation CSP (`report-to`) qui signalent des scripts inline inattendus.",
            example: {
              lang: 'javascript',
              bad: `app.get("/produit/:id", async (req, res) => {
  const avis = await db.avisDuProduit(req.params.id);
  // Le texte de l'avis devient du HTML
  res.send(avis.map((a) => "<p>" + a.texte + "</p>").join(""));
});`,
              good: `// Moteur de templates à échappement automatique : <%= %> encode < > " ' &
app.get("/produit/:id", async (req, res) => {
  const avis = await db.avisDuProduit(req.params.id);
  res.render("produit", { avis });
});

// produit.ejs
// <% avis.forEach((a) => { %><p><%= a.texte %></p><% }) %>`,
            },
            refs: ['CWE-79', 'OWASP A03:2021 Injection'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'web-xss-dom',
            name: 'XSS basée sur le DOM',
            severity: 'Élevée',
            summary: "Le JavaScript client lit une source contrôlable (URL, `postMessage`, stockage) et l'écrit dans un sink qui interprète du HTML ou du code.",
            why: "Le serveur peut être irréprochable : la faille est entièrement dans le code client. Les sinks dangereux sont `innerHTML`, `outerHTML`, `document.write`, `insertAdjacentHTML`, `eval`, `setTimeout` avec une chaîne, ou un attribut `href` recevant une URL `javascript:`.",
            exploit: "L'attaquant envoie un lien dont le fragment (`#...`) ou un paramètre contient du balisage. Le fragment n'est jamais transmis au serveur, ce qui rend l'attaque invisible dans ses journaux et dans un WAF.",
            impact: "Identique à une XSS classique : exécution de script dans l'origine de la victime.",
            fixes: [
              "Écrire du texte avec `textContent` ou `append()`, jamais avec `innerHTML`.",
              "Valider le schéma des URL avant de les placer dans `href` ou `src` (`https:` uniquement).",
              "Vérifier `event.origin` dans tout gestionnaire `message` avant d'utiliser `event.data`.",
              "Activer Trusted Types via la CSP (`require-trusted-types-for 'script'`) là où le navigateur le prend en charge : les sinks n'acceptent plus de chaînes brutes.",
            ],
            detect: "SAST orienté JavaScript (Semgrep, CodeQL) sur les couples source/sink ; DOM Invader (Burp) en test ; violations Trusted Types remontées par `report-to`.",
            example: {
              lang: 'javascript',
              bad: `const q = new URLSearchParams(location.search).get("q");
document.getElementById("titre").innerHTML = "Résultats pour " + q;`,
              good: `const q = new URLSearchParams(location.search).get("q") ?? "";
// textContent : la valeur est toujours traitée comme du texte
document.getElementById("titre").textContent = "Résultats pour " + q;`,
            },
            refs: ['CWE-79'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Ver Samy sur MySpace, 2005',
          text: "En octobre 2005, une XSS stockée dans le profil MySpace de Samy Kamkar ajoute automatiquement l'auteur aux amis de chaque visiteur et recopie le code dans le profil de la victime. Le ver touche plus d'un million de comptes en une vingtaine d'heures et force MySpace à fermer temporairement le site. L'auteur est condamné en 2007.",
        },
        { type: 'h', text: 'Content Security Policy : limiter ce qu\'une XSS peut exécuter' },
        {
          type: 'p',
          text: "La **CSP** est un en-tête qui indique au navigateur quels scripts il a le droit d'exécuter. Une politique « stricte » ne repose pas sur une liste de domaines (souvent contournable via un CDN ou un endpoint JSONP autorisé) mais sur un **nonce** aléatoire, différent à chaque réponse, porté par chaque balise `<script>` légitime.",
        },
        {
          type: 'code',
          lang: 'http',
          caption: "CSP stricte (affichée sur plusieurs lignes pour la lisibilité ; c'est un seul en-tête).",
          code: `Content-Security-Policy:
  script-src 'nonce-8IBTHwOdqNKAWeKl7plt8g' 'strict-dynamic';
  object-src 'none';
  base-uri 'none';
  frame-ancestors 'none';
  form-action 'self';
  report-to csp-endpoint`,
        },
        {
          type: 'list',
          items: [
            "`'unsafe-inline'` dans `script-src` annule l'essentiel de la protection contre les XSS : à proscrire (il est ignoré si un nonce est présent, d'où l'intérêt des nonces).",
            "Le nonce doit être généré aléatoirement à chaque réponse ; un nonce fixe ou mis en cache équivaut à aucun nonce.",
            "`'strict-dynamic'` autorise les scripts chargés par un script déjà approuvé, ce qui évite de maintenir une liste de domaines.",
            "`base-uri 'none'` empêche une balise `<base>` injectée de détourner les scripts relatifs ; `object-src 'none'` bloque les plugins.",
            "Déployer d'abord en `Content-Security-Policy-Report-Only` pour mesurer l'impact, puis basculer en mode bloquant.",
          ],
        },
        { type: 'h', text: 'Cross-Site Request Forgery (CSRF)' },
        {
          type: 'vuln',
          vuln: {
            id: 'web-csrf',
            name: 'Cross-Site Request Forgery (CSRF)',
            severity: 'Moyenne',
            summary: "Un site tiers fait envoyer par le navigateur de la victime une requête qui modifie l'état, avec ses cookies de session.",
            why: "Le navigateur joint automatiquement les cookies à toute requête vers le domaine, quelle que soit la page d'origine (selon SameSite). Si le serveur ne vérifie que la présence du cookie, il ne peut pas distinguer une action voulue d'une action provoquée par un autre site.",
            exploit: "La victime connectée visite une page de l'attaquant contenant un formulaire caché soumis automatiquement vers l'application (changement d'e-mail, virement, ajout d'une clé SSH). L'attaquant ne lit pas la réponse, mais l'action est réalisée. Changer l'e-mail du compte suffit souvent à le prendre via « mot de passe oublié ».",
            impact: "Actions non voulues au nom de la victime, prise de contrôle de compte par changement d'e-mail ou de mot de passe.",
            fixes: [
              "Cookie de session `SameSite=Lax` (ou `Strict`) : bloque les requêtes POST intersites.",
              "Jeton anti-CSRF aléatoire, lié à la session, exigé sur toute requête qui modifie l'état (synchronizer token), ou double-submit cookie signé.",
              "Vérifier les en-têtes `Origin` ou `Sec-Fetch-Site` sur les requêtes modifiantes et rejeter les valeurs `cross-site`.",
              "Ne jamais modifier l'état avec une requête GET, que SameSite=Lax laisse passer lors d'une navigation.",
              "Redemander le mot de passe ou un facteur MFA pour les actions critiques (changement d'e-mail, de mot de passe, virement).",
            ],
            detect: "Vérifier en test qu'une requête modifiante sans jeton, ou avec `Origin` étranger, est rejetée. En production, journaliser les rejets de jeton CSRF : une hausse soudaine signale une campagne.",
            example: {
              lang: 'javascript',
              bad: `app.use(session({ secret: process.env.SESSION_SECRET, cookie: { httpOnly: true } }));

app.post("/compte/email", exigerConnexion, async (req, res) => {
  await db.majEmail(req.session.userId, req.body.email);
  res.redirect("/compte");
});`,
              good: `app.use(session({
  secret: process.env.SESSION_SECRET,
  cookie: { httpOnly: true, secure: true, sameSite: "lax" },
}));

function verifierOrigine(req, res, next) {
  const site = req.get("Sec-Fetch-Site");
  if (site && site !== "same-origin" && site !== "none") return res.status(403).end();
  next();
}

app.post("/compte/email", exigerConnexion, verifierOrigine, verifierJetonCsrf, async (req, res) => {
  await db.majEmail(req.session.userId, req.body.email);
  res.redirect("/compte");
});`,
            },
            refs: ['CWE-352', 'OWASP A01:2021 Broken Access Control'],
          },
        },
        {
          type: 'terms',
          items: [
            { term: 'XSS', def: "Cross-site scripting : injection de code exécuté par le navigateur dans l'origine du site vulnérable." },
            { term: 'Encodage en sortie', def: "Transformation des caractères spéciaux selon le contexte d'affichage (`<` devient `&lt;` en HTML) pour qu'une donnée reste du texte." },
            { term: 'CSP', def: "Content Security Policy : en-tête HTTP qui restreint les sources de scripts, de styles, de cadres et de formulaires qu'une page peut utiliser." },
            { term: 'Nonce', def: "Valeur aléatoire à usage unique. Dans une CSP, seuls les scripts portant le nonce de la réponse courante s'exécutent." },
            { term: 'CSRF', def: "Cross-Site Request Forgery : requête modifiante envoyée par le navigateur de la victime à l'initiative d'un site tiers." },
            { term: 'Trusted Types', def: "API du navigateur qui oblige à passer par des fonctions de politique déclarées avant d'écrire dans un sink dangereux comme `innerHTML`." },
          ],
        },
      ],
      keyPoints: [
        "XSS = donnée interprétée comme du balisage : encoder selon le contexte de sortie, assainir le HTML riche par liste blanche.",
        "La XSS DOM ne passe pas par le serveur : `textContent` au lieu d'`innerHTML`, Trusted Types.",
        "CSP stricte : nonce par réponse + `'strict-dynamic'`, `object-src 'none'`, `base-uri 'none'`, jamais `'unsafe-inline'` seul.",
        "CSRF : SameSite, jeton anti-CSRF, vérification de `Origin`/`Sec-Fetch-Site`, aucune modification d'état en GET.",
      ],
      quiz: [
        {
          q: "Une XSS est déclenchée par `https://site.fr/#<payload>`. Le WAF ne voit rien dans ses journaux. Pourquoi ?",
          options: [
            "Le WAF n'inspecte que le corps des requêtes POST, pas l'URL.",
            "C'est une XSS stockée, chargée depuis la base par l'application.",
            "Le fragment après `#` n'est pas envoyé au serveur : XSS DOM.",
            "Le navigateur chiffre le fragment, que le WAF ne peut pas lire.",
          ],
          answer: 2,
          explain: "Le fragment d'URL reste dans le navigateur : c'est une XSS DOM traitée entièrement par le JavaScript client. La correction se fait dans le code client ; un WAF ou une protection côté serveur ne peut pas la voir.",
        },
        {
          q: "Quelle CSP protège le mieux contre une XSS sur un site moderne ?",
          options: [
            "`script-src 'self' 'unsafe-inline' https:; object-src 'none'; base-uri 'none'`",
            "`script-src 'nonce-<aléatoire>' 'strict-dynamic'; object-src 'none'; base-uri 'none'`",
            "`default-src 'self'; script-src 'self' https://cdn.jsdelivr.net 'unsafe-eval'`",
            "`script-src *; object-src 'none'; base-uri 'none'; frame-ancestors 'none'`",
          ],
          answer: 1,
          explain: "La politique à base de nonce n'autorise que les scripts émis par le serveur pour cette réponse. `'unsafe-inline'` autoriserait précisément les scripts injectés, un CDN public ou `*` autorisent du code de tiers, et `'unsafe-eval'` rouvre `eval()`.",
        },
        {
          q: "Un cookie de session est en `SameSite=Lax`. L'application change le mot de passe via `GET /compte/mdp?nouveau=...`. Le CSRF est-il possible ?",
          options: [
            "Oui : Lax envoie le cookie lors d'une navigation GET de premier niveau.",
            "Non : Lax bloque l'envoi du cookie pour toute requête intersite.",
            "Non : un paramètre placé dans l'URL ne peut pas être forgé par un tiers.",
            "Oui, mais uniquement depuis un sous-domaine du même site.",
          ],
          answer: 0,
          explain: "Lax laisse passer les navigations GET de premier niveau pour ne pas casser les liens entrants : un simple lien suffit, depuis n'importe quel site. Une action modifiante ne doit donc jamais être en GET (et un mot de passe ne doit jamais être dans une URL).",
        },
        {
          q: "Un éditeur de texte riche doit autoriser gras, italique et liens. Quelle approche est correcte ?",
          options: [
            "Supprimer côté serveur les balises `<script>` par expression régulière.",
            "Encoder tout le HTML à l'affichage, y compris les balises autorisées.",
            "Valider côté client avec un éditeur qui n'émet que les balises permises.",
            "Assainir côté serveur avec une bibliothèque à liste blanche, plus une CSP.",
          ],
          answer: 3,
          explain: "Les listes noires ratent les gestionnaires d'événements, les URL `javascript:` et les encodages ; une validation côté client se contourne en appelant l'API directement. La liste blanche (balises, attributs, URL en `https:`) ne laisse passer que ce qui est explicitement autorisé.",
        },
      ],
    },

    // ------------------------------------------------------------------
    // Leçon 4
    // ------------------------------------------------------------------
    {
      id: 'controle-acces-authentification',
      title: "Contrôle d'accès, JWT et OAuth/OIDC",
      minutes: 20,
      objectives: [
        "Détecter et corriger les failles IDOR/BOLA et les élévations de privilèges horizontales et verticales.",
        "Valider correctement un JWT et connaître ses pièges (alg none, confusion d'algorithme, révocation).",
        "Reconnaître les erreurs d'implémentation OAuth 2.0 / OpenID Connect les plus exploitées.",
      ],
      blocks: [
        {
          type: 'p',
          text: "L'**authentification** établit qui fait la requête ; l'**autorisation** (contrôle d'accès) décide si cette identité a le droit d'agir sur cette ressource précise. Le contrôle d'accès défaillant est la première catégorie de l'OWASP Top 10 2021 : les scanners automatiques le détectent mal, car ils ne savent pas à qui appartient chaque objet.",
        },
        {
          type: 'table',
          head: ['Type de faille', 'Description', 'Exemple'],
          rows: [
            ['IDOR / BOLA', "Accès à l'objet d'un autre utilisateur en changeant son identifiant", '`GET /api/factures/1043` au lieu de `1042`'],
            ['Élévation horizontale', "Agir au nom d'un autre utilisateur de même niveau", 'Modifier le profil d\'un autre client'],
            ['Élévation verticale (BFLA)', "Appeler une fonction réservée à un rôle supérieur", "Un client appelle `DELETE /api/admin/utilisateurs/7`"],
            ['Mass assignment', "Le serveur accepte des champs qu'il n'aurait pas dû", 'Envoyer `\"role\": \"admin\"` dans la mise à jour du profil'],
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'web-idor',
            name: 'IDOR / BOLA (référence directe non contrôlée)',
            severity: 'Élevée',
            summary: "L'API renvoie ou modifie un objet désigné par son identifiant sans vérifier qu'il appartient à l'utilisateur.",
            why: "Le développeur vérifie que l'utilisateur est connecté (authentification) mais pas qu'il a le droit d'accéder à **cet** objet (autorisation). Masquer le lien dans l'interface ne protège rien : l'API reste appelable directement.",
            exploit: "L'attaquant observe un identifiant dans ses propres requêtes, puis le fait varier (incrémentation, énumération, identifiants fuités ailleurs). Les UUID compliquent la devinette mais ne remplacent jamais le contrôle : ils fuient dans les URL, les journaux, les e-mails.",
            impact: "Fuite massive de données personnelles, modification ou suppression des ressources d'autres utilisateurs.",
            fixes: [
              "Intégrer l'autorisation dans la requête de données (`WHERE id = ? AND owner_id = ?`) ou passer par une fonction centrale d'autorisation appelée sur chaque accès.",
              "Refuser par défaut : toute nouvelle route doit déclarer explicitement sa politique d'accès (middleware obligatoire, test qui échoue sinon).",
              "Répondre 404 plutôt que 403 pour ne pas confirmer l'existence de l'objet.",
              "Écrire des tests d'autorisation automatisés avec deux comptes : l'utilisateur B ne doit jamais lire ni modifier les objets de A.",
              "Contre le mass assignment : liste blanche des champs modifiables (DTO), jamais `Object.assign(user, req.body)`.",
            ],
            detect: "Journaliser les refus d'autorisation et alerter sur un utilisateur qui accède à de nombreux identifiants distincts en peu de temps (énumération). En test : rejouer chaque requête avec la session d'un autre utilisateur (extension Autorize de Burp).",
            example: {
              lang: 'javascript',
              bad: `app.get("/api/factures/:id", exigerConnexion, async (req, res) => {
  const facture = await db.factures.findById(req.params.id); // aucune vérification de propriétaire
  if (!facture) return res.status(404).end();
  res.json(facture);
});`,
              good: `app.get("/api/factures/:id", exigerConnexion, async (req, res) => {
  // L'autorisation fait partie de la requête : seules les factures de l'utilisateur existent pour lui
  const facture = await db.factures.findOne({ id: req.params.id, ownerId: req.user.id });
  if (!facture) return res.status(404).end(); // 404 : ne pas confirmer l'existence
  res.json(facture);
});`,
            },
            refs: ['CWE-639', 'CWE-862', 'OWASP API1:2023 Broken Object Level Authorization', 'OWASP A01:2021 Broken Access Control'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'First American Financial, 2019 et Optus, 2022',
          text: "En 2019, environ 885 millions de documents immobiliers (relevés bancaires, numéros de sécurité sociale) de First American Financial étaient accessibles en modifiant un numéro séquentiel dans l'URL, sans authentification. En 2022, l'opérateur australien Optus expose les données d'environ 10 millions de clients via une API accessible sans authentification et à identifiants énumérables. Dans les deux cas : aucune vérification d'accès côté serveur.",
        },
        { type: 'h', text: 'JSON Web Token : un format, pas une sécurité' },
        {
          type: 'code',
          lang: 'json',
          caption: "Un JWT est `en-tête.charge_utile.signature`, chaque partie encodée en Base64URL. Il est signé, pas chiffré : tout le monde peut le lire.",
          code: `// En-tête
{ "alg": "RS256", "typ": "JWT", "kid": "2026-01" }

// Charge utile (claims)
{ "sub": "u_8421", "role": "client", "iss": "https://auth.exemple.fr",
  "aud": "api-factures", "iat": 1797000000, "exp": 1797000900 }

// Signature
RS256( base64url(en-tête) + "." + base64url(charge utile), clé privée de l'émetteur )`,
        },
        {
          type: 'widget',
          id: 'jwt-lab',
          caption: "Décodez un JWT, modifiez une claim, puis observez pourquoi la vérification échoue, sauf si le serveur accepte alg=none.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'web-jwt-validation',
            name: 'Validation défaillante des JWT',
            severity: 'Critique',
            summary: "Le serveur accepte des JWT non signés, signés avec un algorithme choisi par l'attaquant, ou ne vérifie pas leurs claims.",
            why: "L'en-tête du JWT, contrôlé par le client, annonce l'algorithme. Une bibliothèque qui s'y fie peut accepter `alg: none` (aucune signature) ou, pour un serveur configuré en RS256, accepter un jeton HS256 dont la « clé secrète » HMAC est… la clé publique RSA, connue de tous (confusion d'algorithme). D'autres applications appellent `decode()` au lieu de `verify()`.",
            exploit: "L'attaquant modifie la charge utile (`role: admin`, `sub` d'une autre personne), puis soit supprime la signature avec `alg: none`, soit la recalcule en HS256 avec la clé publique, soit attaque hors ligne un secret HMAC faible par force brute. Les en-têtes `kid`, `jku` ou `x5u` mal validés permettent aussi de désigner une clé qu'il contrôle.",
            impact: "Usurpation de n'importe quel utilisateur, y compris administrateur, sans aucun identifiant.",
            fixes: [
              "Imposer côté serveur la liste des algorithmes acceptés (`algorithms: [\"RS256\"]` ou `[\"EdDSA\"]`) ; ne jamais lire l'algorithme depuis le jeton.",
              "Vérifier systématiquement `exp`, `nbf`, `iss` et `aud` ; une API ne doit pas accepter un jeton émis pour une autre audience.",
              "Ignorer `jku`/`x5u` ou les restreindre à une URL fixe ; traiter `kid` comme un simple index dans un jeu de clés local (JWKS) ; pour HMAC, un secret d'au moins 256 bits aléatoires.",
              "Durée de vie courte (5 à 15 min) + refresh token rotatif stocké côté serveur, pour permettre la révocation.",
              "Utiliser une bibliothèque maintenue et à jour ; ne pas réimplémenter la vérification.",
            ],
            detect: "Rejeter et journaliser les jetons avec `alg` inattendu ; alerter sur des jetons valides dont le `sub` ou le `role` ne correspond à aucune émission connue (corrélation avec les journaux du serveur d'autorisation).",
            example: {
              lang: 'javascript',
              bad: `function utilisateurCourant(req) {
  const jeton = req.headers.authorization?.split(" ")[1];
  return jwt.decode(jeton); // décode sans vérifier la signature : tout jeton forgé passe
}`,
              good: `const CLE_PUBLIQUE = fs.readFileSync("auth-public.pem");

function utilisateurCourant(req) {
  const jeton = req.headers.authorization?.split(" ")[1];
  if (!jeton) throw new NonAuthentifie();
  return jwt.verify(jeton, CLE_PUBLIQUE, {
    algorithms: ["RS256"],              // liste fixée par le serveur : ni "none", ni HS256
    issuer: "https://auth.exemple.fr",
    audience: "api-factures",
    clockTolerance: 30,                 // exp et nbf vérifiés avec 30 s de tolérance
  });
}`,
            },
            refs: ['CWE-347', 'CVE-2015-9235 (jsonwebtoken)', 'CVE-2022-21449 (Psychic Signatures, Java ECDSA)', 'RFC 8725 (JWT Best Current Practices)'],
          },
        },
        { type: 'h', text: 'OAuth 2.0 et OpenID Connect' },
        {
          type: 'p',
          text: "**OAuth 2.0** délègue une **autorisation** (une application accède à une API au nom de l'utilisateur) ; **OpenID Connect (OIDC)** ajoute par-dessus l'**authentification** avec un `id_token`. Le flux recommandé pour toute application, y compris les SPA et les applications mobiles, est l'authorization code avec **PKCE** ; le flux implicit est déconseillé.",
        },
        {
          type: 'steps',
          title: 'Authorization code + PKCE',
          items: [
            { title: 'Préparation', text: "Le client génère un `code_verifier` aléatoire, en dérive `code_challenge = SHA-256(code_verifier)`, et génère un `state` (et un `nonce` en OIDC) liés à la session du navigateur." },
            { title: 'Redirection', text: "Le navigateur part vers le serveur d'autorisation avec `client_id`, `redirect_uri`, `scope`, `state` et `code_challenge`." },
            { title: 'Consentement', text: "L'utilisateur s'authentifie et consent ; le serveur redirige vers le `redirect_uri` **enregistré** avec un `code` à usage unique et le `state`." },
            { title: 'Vérification', text: "Le client vérifie que `state` correspond à celui de la session (anti-CSRF), puis échange le `code` contre des jetons en envoyant le `code_verifier`." },
            { title: 'Validation', text: "Le client valide l'`id_token` : signature, `iss`, `aud` égal à son `client_id`, `exp`, `nonce`." },
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'web-oauth-misconfig',
            name: 'Erreurs d\'implémentation OAuth 2.0 / OIDC',
            severity: 'Élevée',
            summary: "Validation laxiste du `redirect_uri`, absence de `state` ou de PKCE, ou acceptation d'un jeton émis pour une autre application.",
            why: "OAuth est un cadre avec de nombreuses options. Les implémentations comparent le `redirect_uri` par préfixe ou par expression régulière, oublient de lier `state` à la session, ou utilisent un `access_token` comme preuve d'identité sans vérifier son audience.",
            exploit: "Avec un `redirect_uri` mal validé, l'attaquant fait envoyer le code d'autorisation vers un domaine ou une page qu'il contrôle (open redirect en chaîne) et l'échange. Sans `state`, il lie le compte de la victime à son propre compte fournisseur (login CSRF). Sans contrôle d'audience, un jeton obtenu par une application malveillante permet de se connecter à une autre.",
            impact: "Prise de contrôle de compte via le fournisseur d'identité, accès aux API au nom de la victime.",
            fixes: [
              "Côté serveur d'autorisation : comparaison **exacte** du `redirect_uri` avec les valeurs enregistrées.",
              "Côté client : `state` aléatoire lié à la session et vérifié, PKCE (méthode `S256`) pour tous les clients, `nonce` vérifié dans l'`id_token`.",
              "Authentifier l'utilisateur avec l'`id_token` validé (`aud` = son `client_id`), jamais avec un simple `access_token`.",
              "Demander les scopes minimaux ; stocker les refresh tokens côté serveur et les faire tourner à chaque usage.",
            ],
            detect: "Tests de conformité (OpenID Foundation conformance suite) ; journaliser les rejets de `state` et de `redirect_uri`, et les échanges de codes déjà utilisés (signe de vol de code).",
            refs: ['CWE-601', 'RFC 9700 (OAuth 2.0 Security Best Current Practice)', 'RFC 7636 (PKCE)'],
          },
        },
        {
          type: 'list',
          items: [
            "**Mots de passe** : hachage Argon2id (ou bcrypt), jamais un hash rapide (SHA-256 seul), comparaison aux listes de mots de passe compromis.",
            "**Credential stuffing** (réutilisation de mots de passe volés ailleurs) : MFA, limitation de débit par compte et par IP, détection d'automatisation.",
            "**MFA** : préférer FIDO2/passkeys, résistants au phishing, aux codes SMS ou TOTP.",
            "**Messages d'erreur** : identiques pour « compte inconnu » et « mot de passe faux », temps de réponse comparable, pour empêcher l'énumération de comptes.",
          ],
        },
        {
          type: 'terms',
          items: [
            { term: 'IDOR', def: "Insecure Direct Object Reference : accès à un objet par son identifiant sans contrôle d'appartenance." },
            { term: 'BOLA', def: "Broken Object Level Authorization : nom de l'IDOR dans l'OWASP API Security Top 10." },
            { term: 'JWT', def: "JSON Web Token : jeton composé d'un en-tête, d'une charge utile (claims) et d'une signature, encodés en Base64URL." },
            { term: 'PKCE', def: "Proof Key for Code Exchange : extension OAuth qui lie le code d'autorisation au client qui l'a demandé, ce qui rend un code intercepté inutilisable." },
            { term: 'Mass assignment', def: "Faille où le serveur copie tous les champs reçus dans un objet, y compris des champs sensibles (rôle, solde) que l'utilisateur ne devrait pas pouvoir modifier." },
          ],
        },
      ],
      keyPoints: [
        "Authentifié ne veut pas dire autorisé : chaque accès à un objet vérifie son appartenance, côté serveur, refus par défaut.",
        "Testez l'autorisation avec deux comptes : c'est la seule façon fiable de trouver les IDOR.",
        "JWT : algorithme imposé par le serveur, `verify()` jamais `decode()`, claims `exp`/`iss`/`aud` vérifiées, durée de vie courte.",
        "OAuth/OIDC : authorization code + PKCE, `redirect_uri` exact, `state` et `nonce` vérifiés, `aud` de l'`id_token` contrôlé.",
      ],
      quiz: [
        {
          q: "Une API utilise des UUID v4 pour ses factures et ne vérifie pas le propriétaire. Un auditeur signale une IDOR. Le développeur répond que les UUID sont indevinables. Qui a raison ?",
          options: [
            "Le développeur : un UUID v4 offre 122 bits d'aléa, impossible à deviner.",
            "Personne : une IDOR suppose des identifiants séquentiels énumérables.",
            "L'auditeur : les UUID fuient et le contrôle du propriétaire manque.",
            "Le développeur, à condition que l'API soit servie uniquement en HTTPS.",
          ],
          answer: 2,
          explain: "L'imprévisibilité réduit l'énumération mais n'est pas une autorisation. Les UUID fuient (URL partagées, journaux, e-mails, autres API) : dès qu'un identifiant fuite, n'importe quel compte peut accéder à l'objet.",
        },
        {
          q: "Un serveur vérifie les JWT avec `jwt.verify(token, clePubliqueRSA)` sans préciser d'algorithme, avec une bibliothèque ancienne. Quelle attaque redouter ?",
          options: [
            "Une confusion d'algorithme : un jeton HS256 signé avec la clé publique.",
            "Une injection SQL via la claim `sub` lue par le serveur sans validation.",
            "Le rejeu d'un jeton expiré, car la claim `exp` n'est jamais vérifiée.",
            "Une factorisation de la clé RSA à partir de plusieurs jetons signés.",
          ],
          answer: 0,
          explain: "Si l'algorithme vient de l'en-tête du jeton, la clé publique (connue de tous) sert de secret HMAC. D'où l'obligation de fixer `algorithms` côté serveur.",
        },
        {
          q: "Dans un flux OAuth, à quoi sert le paramètre `state` ?",
          options: [
            "À chiffrer le code d'autorisation renvoyé dans l'URL de redirection.",
            "À indiquer au client la durée de vie du jeton d'accès délivré.",
            "À lier l'échange du code au client, contre l'interception du code.",
            "À lier la réponse à la session qui a lancé le flux, contre le CSRF.",
          ],
          answer: 3,
          explain: "Sans `state` vérifié, un attaquant peut injecter son propre code d'autorisation dans la session de la victime. PKCE protège, lui, contre l'interception du code.",
        },
        {
          q: "Un client modifie son profil avec `PUT /api/moi` et le corps `{\"nom\": \"Alice\", \"role\": \"admin\"}`. Il devient administrateur. Quelle est la faille ?",
          options: [
            "Une IDOR : il modifie un objet qui ne lui appartient pas.",
            "Un mass assignment : le serveur accepte tous les champs reçus.",
            "Un CSRF : la requête `PUT` est forgée depuis un autre site.",
            "Une falsification de JWT : la claim `role` du jeton est modifiée.",
          ],
          answer: 1,
          explain: "Il modifie son propre objet (pas celui d'un autre, donc pas d'IDOR), mais un champ qu'il ne devrait pas contrôler. La correction est une liste blanche (DTO) des champs acceptés.",
        },
      ],
    },

    // ------------------------------------------------------------------
    // Leçon 5
    // ------------------------------------------------------------------
    {
      id: 'ssrf-fichiers-owasp',
      title: 'SSRF, désérialisation, fichiers et OWASP Top 10',
      minutes: 20,
      objectives: [
        "Comprendre pourquoi la SSRF est critique dans le cloud et la corriger en profondeur.",
        "Expliquer le danger de la désérialisation d'objets non fiables.",
        "Sécuriser l'upload de fichiers et l'accès aux fichiers par chemin.",
        "Situer chaque faille du module dans l'OWASP Top 10 2021.",
      ],
      blocks: [
        {
          type: 'p',
          text: "Une **Server-Side Request Forgery (SSRF)** survient quand le serveur effectue une requête vers une URL fournie par l'utilisateur : aperçu de lien, import par URL, webhook, conversion de document. L'attaquant utilise le serveur comme relais pour atteindre ce que lui ne voit pas : réseau interne, services d'administration, et surtout le **service de métadonnées du cloud**.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'web-ssrf',
            name: 'Server-Side Request Forgery (SSRF)',
            severity: 'Critique',
            summary: "Le serveur effectue une requête vers une destination choisie par l'attaquant, depuis sa position privilégiée dans le réseau.",
            why: "Le serveur est à l'intérieur du périmètre : il joint `127.0.0.1`, les plages privées et l'adresse de métadonnées `169.254.169.254`, qui, sur AWS avec IMDSv1, délivre sans authentification les identifiants temporaires du rôle IAM de l'instance. Les filtres par liste noire échouent face aux redirections, aux encodages d'IP (décimal, IPv6) et au DNS rebinding.",
            exploit: "L'attaquant soumet une URL vers une ressource interne ou vers le service de métadonnées, et récupère la réponse (SSRF classique) ou en déduit des informations par les délais et codes d'erreur (SSRF aveugle). Avec des identifiants cloud volés, il agit ensuite directement sur les API du fournisseur.",
            impact: "Vol d'identifiants cloud, accès aux bases et consoles internes, cartographie du réseau, parfois exécution de code via des services internes non authentifiés.",
            fixes: [
              "Liste blanche des destinations (domaines ou préfixes d'URL) quand le besoin métier le permet ; sinon, schéma `https` uniquement.",
              "Résoudre le nom une fois, refuser toute adresse non publique (boucle locale, privées, link-local, IPv6 ULA), puis se connecter à **cette** adresse validée (contre le DNS rebinding) sans suivre les redirections.",
              "Faire sortir ces requêtes par un proxy d'egress dédié qui applique la politique, depuis un segment réseau sans accès interne.",
              "Côté cloud : imposer IMDSv2 (jeton de session obligatoire, limite de saut) et donner au rôle de l'instance le strict minimum de permissions.",
              "Ne pas renvoyer la réponse brute ni les messages d'erreur détaillés au client.",
            ],
            detect: "Alerter sur toute requête sortante d'un serveur applicatif vers `169.254.169.254` ou des plages internes ; dans le cloud, détecter l'usage d'identifiants d'instance depuis une IP extérieure au fournisseur (finding GuardDuty dédié sur AWS).",
            example: {
              lang: 'python',
              bad: `@app.post("/apercu")
def apercu():
    url = request.json["url"]
    r = requests.get(url, timeout=5)  # suit les redirections, toute destination acceptée
    return {"titre": extraire_titre(r.text)}`,
              good: `import ipaddress, socket
from urllib.parse import urlparse

@app.post("/apercu")
def apercu():
    url = urlparse(request.json["url"])
    if url.scheme != "https" or not url.hostname:
        abort(400)
    # Résolution unique, toute adresse non publique est refusée (127/8, 10/8, 169.254/16, ::1, fc00::/7...)
    ips = {ipaddress.ip_address(ai[4][0]) for ai in socket.getaddrinfo(url.hostname, 443)}
    if not ips or any(not ip.is_global for ip in ips):
        abort(400)
    # Connexion à l'adresse validée (pas de seconde résolution), sans redirection, taille bornée,
    # via le proxy d'egress de l'application
    r = requete_epinglee(url, ip=next(iter(ips)), allow_redirects=False, timeout=5, max_octets=1_000_000)
    return {"titre": extraire_titre(r.text)}`,
            },
            refs: ['CWE-918', 'OWASP A10:2021 Server-Side Request Forgery'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Capital One, 2019',
          text: "Une ancienne employée d'AWS exploite une SSRF dans un pare-feu applicatif (WAF) mal configuré de Capital One. La requête atteint le service de métadonnées (IMDSv1) et récupère les identifiants du rôle IAM de l'instance, qui donnaient accès à des buckets S3. Les données d'environ 100 millions de personnes aux États-Unis et 6 millions au Canada sont volées. AWS publie IMDSv2 quelques mois plus tard.",
        },
        { type: 'h', text: 'Désérialisation non sûre' },
        {
          type: 'vuln',
          vuln: {
            id: 'web-insecure-deserialization',
            name: 'Désérialisation de données non fiables',
            severity: 'Critique',
            summary: "L'application reconstruit des objets du langage à partir de données contrôlées par l'utilisateur avec un format qui instancie des classes arbitraires.",
            why: "Les formats natifs (`pickle` en Python, sérialisation Java, `unserialize` en PHP, `BinaryFormatter` en .NET, YAML non sûr) ne transportent pas seulement des données : ils décrivent quelles classes instancier et quelles méthodes appeler pendant la reconstruction. Une **gadget chain** enchaîne des classes présentes dans l'application ou ses dépendances jusqu'à une exécution de commande.",
            exploit: "L'attaquant repère un flux sérialisé (cookie, paramètre caché, message de file, en-tête) à sa signature (`rO0` en Base64 pour Java, préfixe `O:` en PHP), puis le remplace par un objet construit avec une chaîne de gadgets connue pour les bibliothèques présentes (outils comme ysoserial).",
            impact: "Exécution de code à distance avant même toute logique métier, élévation de privilèges en modifiant des objets d'état.",
            fixes: [
              "Ne jamais désérialiser de format natif depuis une source non fiable : utiliser JSON ou Protocol Buffers avec validation de schéma.",
              "Garder l'état sensible côté serveur (session) plutôt que dans un objet sérialisé confié au client.",
              "Si un format natif est inévitable : signature HMAC vérifiée **avant** désérialisation et liste blanche de classes (`ObjectInputFilter` en Java, `yaml.safe_load` en Python).",
              "Mettre à jour les bibliothèques contenant des gadgets connus et isoler le composant qui désérialise.",
            ],
            detect: "SAST sur `pickle.loads`, `ObjectInputStream.readObject`, `unserialize`, `BinaryFormatter.Deserialize`, `yaml.load`. En trafic : signatures de flux sérialisés dans les paramètres et cookies.",
            example: {
              lang: 'python',
              bad: `import base64, pickle

@app.get("/panier")
def panier():
    donnees = base64.b64decode(request.cookies["panier"])
    return afficher(pickle.loads(donnees))  # pickle peut exécuter du code pendant le chargement`,
              good: `import json

@app.get("/panier")
def panier():
    # Format de données pur + validation de schéma (pydantic) ; aucune classe instanciée librement
    articles = json.loads(request.cookies.get("panier", "[]"))
    panier = Panier.model_validate({"articles": articles})
    return afficher(panier)`,
            },
            refs: ['CWE-502', 'OWASP A08:2021 Software and Data Integrity Failures'],
          },
        },
        { type: 'h', text: 'Upload de fichiers et path traversal' },
        {
          type: 'vuln',
          vuln: {
            id: 'web-file-upload',
            name: 'Upload de fichiers non restreint',
            severity: 'Critique',
            summary: "Le serveur accepte un fichier dont il ne contrôle ni le type réel, ni le nom, ni l'emplacement de stockage.",
            why: "L'application se fie au nom et au `Content-Type` envoyés par le client, et stocke le fichier dans un répertoire servi par le serveur web. Un fichier `.php` ou `.jsp` y devient exécutable ; un `.html` ou `.svg` devient une XSS stockée sur le domaine.",
            exploit: "L'attaquant dépose un script serveur déguisé (double extension, type MIME falsifié, fichier polyglotte valide à la fois comme image et comme script), puis l'appelle par son URL. Un nom de fichier contenant `../` peut aussi écrire hors du répertoire prévu.",
            impact: "Exécution de code à distance (web shell), XSS stockée, écrasement de fichiers, déni de service par fichiers volumineux ou archives piégées.",
            fixes: [
              "Générer le nom de fichier côté serveur (UUID) et choisir l'extension d'après le type détecté, jamais d'après le nom fourni.",
              "Stocker hors de la racine web, idéalement dans un stockage objet, et servir les fichiers depuis un domaine séparé avec `Content-Disposition: attachment` et `X-Content-Type-Options: nosniff`.",
              "Vérifier le type réel (signature binaire), limiter la taille, et ré-encoder les images (ce qui élimine les polyglottes et les métadonnées).",
              "Analyser les fichiers par antivirus et désactiver toute exécution de scripts dans le répertoire de stockage.",
            ],
            detect: "Surveiller la création de fichiers exécutables dans les répertoires d'upload et les requêtes HTTP vers ces fichiers ; alerter sur un processus web qui exécute un fichier récemment déposé.",
            example: {
              lang: 'python',
              bad: `@app.post("/avatar")
def avatar():
    f = request.files["avatar"]
    f.save(os.path.join("static/uploads", f.filename))  # nom, extension et emplacement choisis par le client`,
              good: `TYPES = {"image/png": "PNG", "image/jpeg": "JPEG"}

@app.post("/avatar")
def avatar():
    donnees = request.files["avatar"].read(2_000_001)
    if len(donnees) > 2_000_000:
        abort(413)
    if magic.from_buffer(donnees, mime=True) not in TYPES:  # type réel, pas l'en-tête du client
        abort(415)
    image = Image.open(io.BytesIO(donnees)).convert("RGB")
    sortie = io.BytesIO()
    image.save(sortie, "PNG")              # ré-encodage : polyglottes et métadonnées éliminés
    nom = uuid.uuid4().hex + ".png"        # nom généré par le serveur
    stockage_objet.put(f"avatars/{nom}", sortie.getvalue(), content_type="image/png")`,
            },
            refs: ['CWE-434', 'CWE-646'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'web-path-traversal',
            name: 'Path traversal (traversée de répertoires)',
            severity: 'Élevée',
            summary: "Un nom de fichier fourni par l'utilisateur, contenant `../`, permet de lire ou d'écrire en dehors du répertoire prévu.",
            why: "Le chemin est construit par concaténation et jamais comparé, une fois **canonisé**, au répertoire autorisé. Les filtres naïfs qui suppriment `../` échouent face aux encodages (`%2e%2e%2f`), aux séquences imbriquées et aux chemins absolus.",
            exploit: "L'attaquant remonte l'arborescence pour lire des fichiers de configuration, des clés privées, le code source ou des fichiers de session ; en écriture, il remplace un fichier exécuté par le serveur.",
            impact: "Fuite de secrets et de code, contournement d'authentification via des fichiers de session, exécution de code en écriture.",
            fixes: [
              "Ne pas utiliser de nom fourni : associer un identifiant à un fichier côté serveur (table de correspondance).",
              "Sinon, canoniser le chemin (`realpath`, `path.resolve`) puis vérifier qu'il commence par le répertoire de base suivi d'un séparateur.",
              "Exécuter le service avec un compte qui n'a accès qu'à ce répertoire (conteneur, chroot, permissions).",
            ],
            detect: "Rechercher `../`, `..%2f`, `%2e%2e` et les chemins absolus dans les journaux d'accès ; alerter sur la lecture de fichiers système par le processus web.",
            example: {
              lang: 'javascript',
              bad: `app.get("/telecharger", (req, res) => {
  res.sendFile(path.join(__dirname, "documents", req.query.nom));
});`,
              good: `const BASE = path.resolve(__dirname, "documents");

app.get("/telecharger", (req, res) => {
  const cible = path.resolve(BASE, String(req.query.nom ?? ""));
  // Le chemin canonique doit rester sous le répertoire autorisé
  if (!cible.startsWith(BASE + path.sep)) return res.status(400).end();
  res.sendFile(cible);
});`,
            },
            refs: ['CWE-22', 'CVE-2018-13379 (Fortinet FortiOS)', 'CVE-2019-19781 (Citrix ADC)'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Fortinet FortiOS, CVE-2018-13379',
          text: "Une traversée de répertoires dans le portail SSL VPN de FortiOS permet, sans authentification, de lire le fichier de session contenant les identifiants des utilisateurs VPN en clair. Corrigée en 2019, elle reste massivement exploitée les années suivantes : en 2020 puis en 2021, des listes d'identifiants de dizaines de milliers d'équipements non mis à jour sont publiées sur des forums.",
        },
        { type: 'h', text: 'Correspondance avec l\'OWASP Top 10 2021' },
        {
          type: 'table',
          head: ['Rang', 'Catégorie', 'Failles de ce module'],
          rows: [
            ['A01', 'Broken Access Control', 'IDOR/BOLA, élévation horizontale et verticale, mass assignment, CSRF, path traversal'],
            ['A02', 'Cryptographic Failures', 'Cookie sans `Secure`, secret JWT faible, données sensibles en clair'],
            ['A03', 'Injection', 'SQL, NoSQL, commandes OS, SSTI, XSS (rattachée aux injections depuis 2021)'],
            ['A04', 'Insecure Design', 'Absence de limite de débit, logique métier contournable, aucune modélisation des menaces'],
            ['A05', 'Security Misconfiguration', 'CORS permissif, messages d\'erreur détaillés, absence de CSP'],
            ['A06', 'Vulnerable and Outdated Components', 'Bibliothèque JWT ou de désérialisation vulnérable non mise à jour'],
            ['A07', 'Identification and Authentication Failures', 'Fixation de session, credential stuffing, absence de MFA'],
            ['A08', 'Software and Data Integrity Failures', 'Désérialisation non sûre, mises à jour non signées'],
            ['A09', 'Security Logging and Monitoring Failures', "Pas de journalisation des refus d'accès ni d'alertes"],
            ['A10', 'Server-Side Request Forgery', 'SSRF'],
          ],
        },
        {
          type: 'callout',
          variant: 'info',
          title: 'Édition 2025',
          text: "L'OWASP a publié une édition 2025 du Top 10. Le contrôle d'accès défaillant reste en tête et absorbe la SSRF ; deux catégories apparaissent : les défaillances de la chaîne d'approvisionnement logicielle (Software Supply Chain Failures) et la mauvaise gestion des conditions exceptionnelles (Mishandling of Exceptional Conditions). Les failles de ce module restent les mêmes : seul leur classement change.",
        },
        {
          type: 'terms',
          items: [
            { term: 'SSRF', def: "Server-Side Request Forgery : le serveur est amené à envoyer une requête vers une destination choisie par l'attaquant." },
            { term: 'IMDS', def: "Instance Metadata Service : service HTTP local (169.254.169.254) qui fournit à une machine virtuelle cloud sa configuration et ses identifiants temporaires." },
            { term: 'DNS rebinding', def: "Technique où un nom de domaine résout d'abord vers une adresse publique (validée), puis vers une adresse interne au moment de la connexion." },
            { term: 'Gadget chain', def: "Enchaînement de classes existantes dont les méthodes, appelées automatiquement pendant la désérialisation, aboutissent à une action dangereuse." },
            { term: 'Path traversal', def: "Utilisation de séquences `../` ou de chemins absolus pour accéder à des fichiers hors du répertoire prévu." },
          ],
        },
        {
          type: 'check',
          question: {
            q: "Une fonction d'aperçu de lien vérifie que l'URL ne contient pas « 127.0.0.1 » ni « 169.254.169.254 ». Pourquoi est-ce insuffisant ?",
            options: [
              "Parce que HTTPS chiffre l'URL et masque l'adresse IP au filtre applicatif.",
              "Parce qu'un encodage, un nom DNS ou une redirection contourne le filtre.",
              "Parce que le service de métadonnées écoute aussi sur le port 22.",
              "Parce que la vérification devrait être insensible à la casse.",
            ],
            answer: 1,
            explain: "L'IP peut s'écrire autrement (décimal, IPv6), un domaine peut résoudre vers une adresse interne et une redirection peut mener ailleurs après la vérification. Il faut valider l'adresse IP **résolue**, s'y connecter directement et ne pas suivre les redirections.",
          },
        },
      ],
      keyPoints: [
        "SSRF : valider l'IP résolue, s'y connecter sans redirection, proxy d'egress, IMDSv2 et rôle cloud minimal.",
        "Ne jamais désérialiser un format natif (pickle, Java, PHP) depuis une source non fiable : JSON + schéma.",
        "Upload : nom généré par le serveur, type réel vérifié, ré-encodage, stockage hors racine web sur un domaine séparé.",
        "Path traversal : canoniser puis vérifier le préfixe, ou mieux, ne jamais utiliser de nom fourni.",
        "L'OWASP Top 10 2021 place le contrôle d'accès en tête : c'est la faille la plus répandue et la moins détectée automatiquement.",
      ],
      quiz: [
        {
          q: "Sur AWS, quelle mesure réduit le plus directement le vol d'identifiants via une SSRF vers le service de métadonnées ?",
          options: [
            "Désactiver HTTPS sur l'instance pour inspecter le trafic sortant.",
            "Chiffrer les volumes EBS avec une clé KMS gérée par le client.",
            "Placer l'instance dans un sous-réseau privé sans IP publique.",
            "Imposer IMDSv2, qui exige un jeton obtenu par une requête PUT.",
          ],
          answer: 3,
          explain: "IMDSv2 exige une requête PUT préalable avec un en-tête spécifique, ce qu'une SSRF simple ne sait généralement pas faire, et limite le nombre de sauts réseau. Le chiffrement des volumes ne protège pas les identifiants servis par l'IMDS, et un sous-réseau privé n'empêche pas l'instance de joindre sa propre IMDS.",
        },
        {
          q: "Un cookie contient une valeur Base64 qui commence par `rO0`. Que suspectez-vous ?",
          options: [
            "Un objet Java sérialisé : désérialisation non sûre possible.",
            "Un JWT dont l'en-tête JSON est encodé en Base64URL.",
            "Un hash bcrypt encodé avec l'alphabet Base64 modifié.",
            "Un identifiant de session aléatoire classique généré par Tomcat.",
          ],
          answer: 0,
          explain: "`rO0` est l'encodage Base64 de l'en-tête de flux de sérialisation Java (`AC ED 00 05`). Un JWT commence généralement par `eyJ` (début de `{\"` en Base64).",
        },
        {
          q: "Un développeur vérifie un chemin avec `cible.startsWith(BASE)` (sans séparateur), BASE valant `/srv/docs`. Quel chemin passe à tort ?",
          options: [
            "`/srv/docs/2026/rapport-annuel.pdf`",
            "`/srv/archives/docs/rapport.pdf`",
            "`/srv/docs-prives/salaires.xlsx`",
            "`/srv/docs/../docs/clients.xlsx`",
          ],
          answer: 2,
          explain: "`/srv/docs-prives` commence bien par `/srv/docs`. Il faut comparer avec `BASE + séparateur`. `/srv/archives/...` ne commence pas par `/srv/docs`, et le dernier chemin, une fois canonisé, reste légitimement sous `/srv/docs`.",
        },
        {
          q: "Pourquoi servir les fichiers déposés par les utilisateurs depuis un domaine séparé (ex. `exemple-usercontent.fr`) ?",
          options: [
            "Pour servir les fichiers via un CDN et accélérer leur chargement.",
            "Pour qu'un HTML ou SVG piégé s'exécute dans une origine sans session.",
            "Pour que les cookies de session accompagnent chaque fichier servi.",
            "Pour que l'antivirus du navigateur analyse les fichiers à part.",
          ],
          answer: 1,
          explain: "L'isolation par origine transforme une XSS potentielle sur le domaine principal en script inoffensif sur un domaine sans session. Elle ne dispense pas des autres contrôles.",
        },
      ],
    },
  ],

  // --------------------------------------------------------------------
  // Examen
  // --------------------------------------------------------------------
  exam: [
    {
      q: "Lors d'un audit, vous constatez que `GET /api/commandes/:id` vérifie le JWT mais pas le propriétaire de la commande, et que `PUT /api/moi` accepte un champ `role`. Quelle correction traite les deux problèmes à la racine ?",
      options: [
        "Remplacer les identifiants par des UUID et ajouter un WAF devant l'API.",
        "Réduire la durée de vie des JWT et journaliser chaque requête.",
        "Une autorisation centrale par objet et des DTO de champs modifiables.",
        "Vérifier la signature des JWT avec un algorithme fixé côté serveur.",
      ],
      answer: 2,
      explain: "Les deux failles relèvent du contrôle d'accès (A01) : appartenance d'objet et champs modifiables. Une couche d'autorisation centrale, refus par défaut, et des DTO les traitent à la racine. Les UUID, un WAF ou un JWT mieux vérifié ne disent pas qui a le droit de quoi.",
    },
    {
      q: "Un formulaire de recherche est vulnérable à l'injection SQL. L'équipe propose un WAF en urgence. Quelle est la bonne position ?",
      options: [
        "Le WAF suffit : il corrige définitivement l'injection SQL.",
        "Le WAF en palliatif, puis requête préparée et analyse des journaux.",
        "Désactiver la recherche jusqu'à sa réécriture complète avec un ORM.",
        "Échapper les apostrophes dans le code puis retirer le WAF.",
      ],
      answer: 1,
      explain: "Un WAF est une mesure compensatoire contournable. La correction structurelle est la requête préparée, et une faille exposée impose de rechercher une exploitation antérieure.",
    },
    {
      q: "Une SPA stocke son access token dans `localStorage`. Une XSS stockée est découverte. Quel impact spécifique ce choix de stockage ajoute-t-il ?",
      options: [
        "Aucun : la XSS a exactement le même impact quel que soit le stockage.",
        "Le token devient lisible par les autres origines ouvertes dans le navigateur.",
        "Aucun : le navigateur chiffre le `localStorage` avec la clé de session.",
        "Le token peut être exfiltré et réutilisé hors de la page de la victime.",
      ],
      answer: 3,
      explain: "Avec un cookie HttpOnly, l'attaquant doit agir depuis la page de la victime pendant qu'elle est ouverte ; un token lisible lui donne un accès autonome jusqu'à son expiration. Le `localStorage` reste propre à l'origine et n'est pas chiffré.",
    },
    {
      q: "Une API de génération de PDF récupère des images depuis des URL fournies par les clients. Elle tourne sur une VM cloud avec IMDSv1 et un rôle IAM disposant de `s3:*`. Quelle combinaison de mesures est la plus complète ?",
      options: [
        "IP résolue validée sans redirection, proxy d'egress, IMDSv2, rôle IAM réduit.",
        "Liste noire de « 169.254 » et « localhost », HTTPS, taille d'image limitée.",
        "WAF devant l'API, chiffrement des buckets S3 et rotation des clés IAM.",
        "IMDSv2 seul, l'IMDS étant la seule cible interne exploitable par SSRF.",
      ],
      answer: 0,
      explain: "La défense en profondeur traite la SSRF elle-même, le service de métadonnées et l'impact en cas de vol d'identifiants. Une liste noire de chaînes est contournable, et l'IMDS n'est pas la seule cible : tous les services internes sont exposés.",
    },
    {
      q: "Un JWT reçu a l'en-tête `{\"alg\":\"none\"}` et une signature vide. Le serveur l'accepte. Quelle ligne de configuration manquait le plus probablement ?",
      options: [
        "`expiresIn: \"15m\"` lors de la signature",
        "`algorithms: [\"RS256\"]` lors de la vérification",
        "`httpOnly: true` sur le cookie du jeton",
        "`audience: \"api.exemple.fr\"` lors de la vérification",
      ],
      answer: 1,
      explain: "Le serveur doit fixer lui-même les algorithmes acceptés. La durée de vie, l'audience ou les options de cookie n'empêchent pas l'acceptation d'un jeton non signé.",
    },
    {
      q: "Vous déployez une CSP `script-src 'self' cdn.exemple-public.com`. Un pentester parvient malgré tout à faire exécuter un script hébergé sur ce CDN public. Pourquoi ?",
      options: [
        "La CSP ne s'applique pas aux scripts chargés depuis un autre domaine.",
        "La CSP n'est respectée que si elle est déclarée dans une balise `meta`.",
        "Le CDN public héberge du code de tiers (JSONP, vieilles bibliothèques).",
        "Il manque `'unsafe-eval'`, sans lequel la liste de domaines est ignorée.",
      ],
      answer: 2,
      explain: "Autoriser le domaine d'un CDN public autorise tout le code qu'il héberge (bibliothèques anciennes, endpoints JSONP). Une CSP à nonce avec `'strict-dynamic'` évite ce piège ; ajouter `'unsafe-eval'` affaiblirait encore la politique.",
    },
    {
      q: "Une application change l'e-mail du compte en `POST /compte/email` avec un cookie `SameSite=None; Secure` (nécessaire à une intégration tierce) et sans jeton anti-CSRF. Quelle mesure ajouter en priorité ?",
      options: [
        "Un jeton anti-CSRF, la vérification d'`Origin` et une reconfirmation.",
        "Passer la requête en GET et ajouter `SameSite=Lax` sur un second cookie.",
        "Ajouter `HttpOnly` au cookie et raccourcir la durée de la session.",
        "Activer CORS avec une liste blanche d'origines pour cette route.",
      ],
      answer: 0,
      explain: "Avec `SameSite=None`, le navigateur envoie le cookie depuis n'importe quel site : la protection doit venir d'un jeton lié à la session, d'un contrôle d'`Origin`/`Sec-Fetch-Site` et d'une reconfirmation du mot de passe. CORS ne bloque pas l'envoi d'un formulaire.",
    },
    {
      q: "Un service Java reçoit des messages d'une file interne contenant des objets sérialisés. Un attaquant a obtenu l'accès en écriture à la file. Quel est le risque principal ?",
      options: [
        "Une XSS stockée dans l'interface d'administration de la file.",
        "Un déni de service limité à la file, sans impact sur le service.",
        "Une fuite de la clé TLS utilisée entre le service et la file.",
        "Une exécution de code via une gadget chain à la désérialisation.",
      ],
      answer: 3,
      explain: "La désérialisation Java d'objets non fiables peut aboutir à une exécution de code avant tout traitement métier. « Interne » ne veut pas dire « fiable » : il faut un format de données pur ou un filtre de classes.",
    },
    {
      q: "Lors d'un test, `nom={{7*7}}` renvoie `49` dans une page générée par Flask. Quelle correction appliquer ?",
      options: [
        "Encoder en HTML la sortie du template avant de l'envoyer.",
        "Passer `nom` en variable de contexte d'un template constant.",
        "Ajouter une CSP stricte avec nonce sur toutes les pages Flask.",
        "Filtrer les caractères `{` et `}` dans le paramètre `nom`.",
      ],
      answer: 1,
      explain: "C'est une SSTI : le serveur évalue l'entrée comme du code de template. La CSP et l'encodage HTML agissent dans le navigateur, trop tard ; le filtrage est contournable.",
    },
    {
      q: "Une application OAuth compare le `redirect_uri` avec `startsWith(\"https://app.exemple.fr\")`. Quelle URL un attaquant peut-il exploiter ?",
      options: [
        "`https://app-exemple.fr.attaquant.net/vol`",
        "`http://app.exemple.fr.attaquant.net/vol`",
        "`https://app.exemple.fr.attaquant.net/vol`",
        "`https://attaquant.net/?r=https://app.exemple.fr`",
      ],
      answer: 2,
      explain: "Le préfixe est respecté, mais l'hôte est un sous-domaine de `attaquant.net` : le code d'autorisation y est envoyé. Les autres URL ne commencent pas par la chaîne exacte (tiret, `http:`, autre hôte). Seule une comparaison exacte avec les URI enregistrées est sûre.",
    },
    {
      q: "Après la découverte d'une injection de commandes exploitée sur un serveur web, quelle action vient en premier dans la réponse à incident ?",
      options: [
        "Corriger le code et redéployer immédiatement sur le même serveur.",
        "Restaurer la dernière sauvegarde du serveur puis le remettre en ligne.",
        "Prévenir tous les clients et la CNIL avant toute analyse technique.",
        "Isoler le serveur en préservant les preuves, puis mesurer la portée.",
      ],
      answer: 3,
      explain: "Une exécution de code implique une compromission possible au-delà de la faille : il faut isoler en préservant mémoire, disque et journaux, puis déterminer la portée. Corriger ou restaurer sans investiguer laisse la persistance et les secrets volés en place.",
    },
    {
      q: "Quelle combinaison d'attributs convient au cookie de session d'une application bancaire sans intégration tierce ?",
      options: [
        "`__Host-sid=...; Path=/; Secure; HttpOnly; SameSite=Strict`",
        "`sid=...; Domain=exemple.fr; Secure; HttpOnly; SameSite=None`",
        "`sid=...; Path=/; HttpOnly; SameSite=Strict; Max-Age=31536000`",
        "`__Secure-sid=...; Domain=exemple.fr; Secure; SameSite=Lax`",
      ],
      answer: 0,
      explain: "Le préfixe `__Host-` verrouille le cookie sur l'hôte exact, `Secure` et `HttpOnly` protègent le secret, `Strict` bloque tout envoi intersite. `SameSite=None` réactiverait le CSRF ; sans `Secure` ou sans `HttpOnly`, le cookie peut fuiter.",
    },
  ],
};

export default mod;
