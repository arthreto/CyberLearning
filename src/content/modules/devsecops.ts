import type { Module } from '../types';

const mod: Module = {
  id: 'devsecops',
  title: 'Développement sécurisé et DevSecOps',
  tagline: "Intégrer la sécurité de la conception au déploiement, sans freiner les équipes.",
  description:
    "Modélisation des menaces avec STRIDE, erreurs mémoire et protections du système, gestion des secrets, attaques de la chaîne d'approvisionnement logicielle (typosquatting, dependency confusion, xz-utils, SolarWinds) et défenses modernes (SBOM, SLSA, Sigstore), puis outillage CI/CD et sécurisation des pipelines GitHub Actions.",
  category: 'Applications',
  level: 'Intermédiaire',
  icon: 'code',
  accent: '#84cc16',
  order: 18,
  lessons: [
    // ------------------------------------------------------------------
    // Leçon 1
    // ------------------------------------------------------------------
    {
      id: 'sdlc-threat-modeling',
      title: 'Cycle de développement sécurisé et modélisation des menaces',
      minutes: 15,
      objectives: [
        "Placer les activités de sécurité à chaque phase du cycle de développement.",
        "Conduire une modélisation des menaces simple avec un diagramme de flux et STRIDE.",
        "Identifier les frontières de confiance et les contrôles qui doivent s'y trouver.",
      ],
      blocks: [
        {
          type: 'p',
          text: "Une faille de conception découverte en production coûte une refonte ; la même faille repérée sur un schéma coûte une discussion. Le **cycle de développement sécurisé** (secure SDLC) répartit les contrôles sur toutes les phases au lieu de tout concentrer dans un pentest final. Le **DevSecOps** automatise ces contrôles dans la chaîne d'intégration et de déploiement.",
        },
        {
          type: 'steps',
          title: 'Activités de sécurité par phase',
          items: [
            { title: 'Exigences', text: "Exigences de sécurité explicites (authentification, journalisation, conservation des données) et cas d'abus : « en tant qu'attaquant, je veux… »." },
            { title: 'Conception', text: "Modélisation des menaces, choix des mécanismes (chiffrement, autorisation centrale), revue d'architecture." },
            { title: 'Implémentation', text: "Standards de code, bibliothèques approuvées, revue de code par un pair, SAST et détection de secrets dans l'éditeur et en pre-commit." },
            { title: 'Vérification', text: "SAST, SCA et scan d'IaC à chaque pull request ; DAST et tests d'autorisation en préproduction ; pentest sur les changements majeurs." },
            { title: 'Déploiement', text: "Artefacts signés, SBOM, vérification de provenance, configuration durcie, secrets injectés à l'exécution." },
            { title: 'Exploitation', text: "Surveillance, gestion des vulnérabilités, programme de divulgation (security.txt, bug bounty), retour d'expérience vers les exigences." },
          ],
        },
        { type: 'h', text: 'Modéliser les menaces' },
        {
          type: 'p',
          text: "La modélisation des menaces répond à quatre questions : sur quoi travaillons-nous ? Qu'est-ce qui peut mal tourner ? Que faisons-nous contre ? Avons-nous fait du bon travail ? On commence par un **diagramme de flux de données** (DFD) : processus, stockages, entités externes, flux, et surtout **frontières de confiance**, ces lignes que franchit une donnée quand elle passe d'une zone à une autre (navigateur vers API, API vers base, service vers tiers).",
        },
        {
          type: 'table',
          head: ['STRIDE', 'Propriété violée', 'Exemple', 'Contre-mesure type'],
          rows: [
            ['**S**poofing (usurpation)', 'Authentification', "Appel à l'API interne sans authentification mutuelle", 'mTLS, jetons signés, MFA'],
            ['**T**ampering (altération)', 'Intégrité', 'Prix modifié dans la requête envoyée par le client', 'Recalcul côté serveur, signatures, contrôles d\'intégrité'],
            ['**R**epudiation (répudiation)', 'Non-répudiation', "Un administrateur nie avoir supprimé un compte", 'Journaux horodatés, centralisés, non modifiables'],
            ['**I**nformation disclosure (divulgation)', 'Confidentialité', 'Trace d\'erreur affichant la chaîne de connexion', 'Chiffrement, messages génériques, moindre privilège'],
            ['**D**enial of service (déni de service)', 'Disponibilité', 'Export CSV sans limite qui sature la base', 'Quotas, pagination, timeouts, limitation de débit'],
            ['**E**levation of privilege (élévation)', 'Autorisation', 'Un client appelle une route d\'administration', 'Contrôle d\'accès central, refus par défaut'],
          ],
        },
        {
          type: 'code',
          lang: 'yaml',
          caption: "Une menace documentée de façon exploitable : actionnable, liée à un ticket et à un test.",
          code: `- id: TM-017
  element: "Flux navigateur -> API /panier (frontière Internet)"
  stride: Tampering
  menace: "Le client modifie le prix unitaire envoyé dans la requête de commande"
  impact: "Achat à prix arbitraire"
  contre_mesure: "Le serveur ignore tout prix reçu et le relit dans le catalogue"
  statut: corrigé
  ticket: SEC-412
  verification: "Test d'intégration test_commande_prix_falsifie"`,
        },
        {
          type: 'vuln',
          vuln: {
            id: 'devsecops-trust-boundary',
            name: 'Contrôle placé du mauvais côté de la frontière de confiance',
            severity: 'Élevée',
            summary: "Une règle de sécurité ou métier n'est appliquée que côté client (navigateur, application mobile), donc par le code de l'attaquant.",
            why: "Tout ce qui s'exécute chez l'utilisateur est sous son contrôle : il peut modifier le JavaScript, rejouer les requêtes avec un proxy d'interception ou appeler l'API directement. Une validation côté client améliore l'ergonomie, elle ne protège rien.",
            exploit: "L'attaquant intercepte la requête (Burp, ZAP) et modifie les champs que l'interface verrouillait : prix, quantité négative, identifiant de compte, rôle, remise.",
            impact: "Fraude financière, contournement de règles métier, élévation de privilèges.",
            fixes: [
              "Considérer toute donnée qui franchit une frontière de confiance comme hostile : revalider type, plage et cohérence côté serveur.",
              "Ne jamais accepter du client une valeur que le serveur peut calculer (prix, total, droits, identité).",
              "Faire apparaître chaque frontière de confiance sur le DFD et y lister les contrôles attendus.",
              "Écrire des tests d'intégration qui envoient directement des requêtes falsifiées à l'API.",
            ],
            detect: "Comparer en base les montants facturés aux prix du catalogue ; alerter sur des valeurs hors plage (quantités négatives, remises supérieures au plafond).",
            example: {
              lang: 'javascript',
              bad: `// Le prix et le total viennent du navigateur
app.post("/api/commande", exigerConnexion, async (req, res) => {
  const { produitId, quantite, prixUnitaire } = req.body;
  await paiement.debiter(req.user, quantite * prixUnitaire);
  res.status(201).end();
});`,
              good: `app.post("/api/commande", exigerConnexion, async (req, res) => {
  const { produitId, quantite } = schemaCommande.parse(req.body); // entier, 1 à 99
  const produit = await catalogue.trouver(produitId);
  if (!produit || !produit.enVente) return res.status(404).end();
  // Le serveur est la seule source de vérité pour le prix
  await paiement.debiter(req.user, quantite * produit.prixCentimes);
  res.status(201).end();
});`,
            },
            refs: ['CWE-602', 'OWASP A04:2021 Insecure Design'],
          },
        },
        {
          type: 'callout',
          variant: 'tip',
          title: 'Cadres de référence',
          text: "OWASP SAMM mesure la maturité d'une organisation ; le NIST SSDF (SP 800-218) liste les pratiques attendues d'un éditeur ; le Microsoft SDL a popularisé STRIDE. En Europe, le Cyber Resilience Act, entré en vigueur fin 2024, impose progressivement aux fabricants de produits comportant des éléments numériques une conception sécurisée, la gestion des vulnérabilités et leur signalement.",
        },
        {
          type: 'terms',
          items: [
            { term: 'Secure SDLC', def: "Cycle de développement dans lequel chaque phase, des exigences à l'exploitation, comporte des activités de sécurité définies." },
            { term: 'DevSecOps', def: "Pratique qui automatise les contrôles de sécurité dans la chaîne CI/CD et rend les équipes de développement responsables de la sécurité de leur code." },
            { term: 'Threat modeling', def: "Modélisation des menaces : analyse structurée de ce qui peut mal tourner dans un système, menée de préférence dès la conception." },
            { term: 'Frontière de confiance', def: "Limite entre deux zones de niveaux de confiance différents ; toute donnée qui la franchit doit être revalidée." },
            { term: 'STRIDE', def: "Grille de menaces : Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege." },
            { term: 'Shift left', def: "Déplacer les contrôles de sécurité le plus tôt possible dans le cycle, là où les corrections coûtent le moins." },
          ],
        },
        {
          type: 'check',
          question: {
            q: "Lors d'un atelier STRIDE, l'équipe note : « un opérateur peut supprimer des factures et personne ne peut prouver qui l'a fait ». Quelle catégorie et quelle contre-mesure ?",
            options: [
              "Spoofing ; MFA obligatoire pour tous les comptes d'opérateur.",
              "Denial of service ; quotas de suppression par opérateur et par jour.",
              "Repudiation ; journaux d'audit horodatés, centralisés et inaltérables.",
              "Tampering ; chiffrement de la base et contrôle d'intégrité des lignes.",
            ],
            answer: 2,
            explain: "L'impossibilité de prouver l'auteur d'une action relève de la répudiation : il faut une trace fiable (journaux d'audit horodatés, centralisés, protégés contre la modification). La MFA renforce l'authentification sans garder de trace des actions, et le chiffrement ne dit pas qui a agi.",
          },
        },
      ],
      keyPoints: [
        "La sécurité se répartit sur toutes les phases : exigences, conception, code, vérification, déploiement, exploitation.",
        "La modélisation des menaces part d'un DFD avec ses frontières de confiance, puis applique STRIDE à chaque élément.",
        "Tout contrôle placé côté client est contournable : la validation qui compte est côté serveur.",
        "Une menace documentée doit être actionnable : contre-mesure, ticket, test de vérification.",
      ],
      quiz: [
        {
          q: "Quel élément d'un diagramme de flux de données est le plus important pour trouver des menaces ?",
          options: [
            "Les frontières de confiance que franchissent les flux de données.",
            "Le niveau de détail des processus, décomposés jusqu'aux fonctions.",
            "Les bases de données, qui concentrent les données sensibles.",
            "Les acteurs externes, seuls points d'entrée d'un attaquant.",
          ],
          answer: 0,
          explain: "C'est au franchissement d'une frontière de confiance que les données changent de niveau de confiance : les contrôles (authentification, validation, autorisation) doivent s'y trouver, et les menaces s'y concentrent. Un attaquant interne ou un composant compromis n'est pas un acteur externe.",
        },
        {
          q: "Une API interne entre deux microservices accepte toute requête provenant du réseau du cluster. Quelle menace STRIDE est la plus directement concernée ?",
          options: [
            "Repudiation : aucun appel entre services n'est journalisé.",
            "Spoofing : tout processus du cluster peut usurper l'appelant.",
            "Denial of service : l'API n'impose aucun quota par appelant.",
            "Elevation of privilege : l'API s'exécute avec les droits root.",
          ],
          answer: 1,
          explain: "Sans authentification du service appelant (mTLS, jetons de service), l'identité de l'appelant n'est pas vérifiée. La position réseau n'est pas une identité.",
        },
        {
          q: "Quand la modélisation des menaces apporte-t-elle le plus de valeur ?",
          options: [
            "Après le pentest, pour justifier et prioriser ses résultats.",
            "Lors de chaque audit de conformité, sur le périmètre audité.",
            "Une seule fois, au lancement, sur l'architecture complète.",
            "À la conception, puis à chaque changement d'architecture.",
          ],
          answer: 3,
          explain: "Corriger un défaut de conception sur un schéma est peu coûteux ; le modèle doit ensuite suivre l'évolution du système pour rester utile.",
        },
        {
          q: "Un formulaire désactive le champ « remise » en JavaScript pour les clients non premium. Est-ce un contrôle de sécurité ?",
          options: [
            "Oui, si le JavaScript est minifié et obscurci avant publication.",
            "Oui, car un champ `disabled` n'est pas envoyé avec le formulaire.",
            "Non : le serveur doit lui-même vérifier le droit à la remise.",
            "Oui, si le site impose HTTPS avec HSTS sur toutes les pages.",
          ],
          answer: 2,
          explain: "Le navigateur est sous le contrôle de l'utilisateur : la requête peut être modifiée ou envoyée directement à l'API. Minification, attribut `disabled` et HTTPS ne l'empêchent pas de modifier ce qu'il envoie.",
        },
      ],
    },

    // ------------------------------------------------------------------
    // Leçon 2
    // ------------------------------------------------------------------
    {
      id: 'erreurs-memoire',
      title: 'Erreurs mémoire et protections du système',
      minutes: 20,
      objectives: [
        "Expliquer le mécanisme d'un buffer overflow, d'un use-after-free et d'un débordement d'entier.",
        "Décrire ce que bloquent ASLR, DEP/NX, les stack canaries et CET, et leurs limites.",
        "Justifier le passage aux langages memory-safe et compiler un binaire durci.",
      ],
      blocks: [
        {
          type: 'p',
          text: "En C et C++, le programmeur gère lui-même la mémoire : rien n'empêche d'écrire au-delà d'un tableau ou d'utiliser un pointeur après sa libération. Microsoft (2019) et le projet Chromium ont chacun indiqué qu'environ **70 %** de leurs vulnérabilités graves étaient des erreurs de sécurité mémoire. Ces erreurs permettent souvent de corrompre des données de contrôle et de détourner l'exécution du programme.",
        },
        {
          type: 'terms',
          items: [
            { term: 'Buffer overflow', def: "Dépassement de tampon : écriture au-delà de la zone mémoire allouée, qui écrase les données voisines (variables, adresse de retour, métadonnées du tas)." },
            { term: 'Use-after-free', def: "Utilisation d'un pointeur vers une zone mémoire déjà libérée, qui a pu être réallouée et remplie par des données de l'attaquant." },
            { term: 'ASLR', def: "Address Space Layout Randomization : les adresses de la pile, du tas et des bibliothèques changent à chaque exécution, l'attaquant ne sait plus où viser." },
            { term: 'DEP / NX', def: "Data Execution Prevention / No-eXecute : les pages de données (pile, tas) ne sont pas exécutables, un code injecté dans un tampon ne peut pas s'exécuter directement." },
            { term: 'Stack canary', def: "Valeur aléatoire placée avant l'adresse de retour et vérifiée à la sortie de la fonction : un débordement linéaire la modifie et le programme s'arrête." },
            { term: 'ROP', def: "Return-Oriented Programming : enchaînement de courts fragments de code existant (gadgets) pour contourner DEP sans injecter de code." },
            { term: 'Memory-safe', def: "Se dit d'un langage qui empêche par construction les accès mémoire invalides (Rust, Go, Java, C#, Swift…)." },
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'devsecops-buffer-overflow',
            name: 'Dépassement de tampon (buffer overflow)',
            severity: 'Critique',
            summary: "Une copie sans contrôle de longueur écrit au-delà d'un tableau de taille fixe.",
            why: "Les fonctions comme `strcpy`, `strcat`, `sprintf` ou `gets` copient jusqu'au caractère nul sans connaître la taille de la destination. Sur la pile, l'adresse de retour de la fonction se trouve après les variables locales : un débordement peut la remplacer.",
            exploit: "L'attaquant fournit une entrée plus longue que le tampon pour écraser l'adresse de retour ou un pointeur de fonction. Les protections modernes l'obligent à combiner plusieurs failles : une fuite d'adresse pour vaincre l'ASLR, une technique ROP pour contourner DEP, et l'absence ou la fuite du canary.",
            impact: "Exécution de code arbitraire avec les privilèges du processus, ou au minimum plantage (déni de service).",
            fixes: [
              "Pour le code neuf exposé à des entrées non fiables (parseurs, protocoles réseau), choisir un langage memory-safe.",
              "En C : bannir `strcpy`, `strcat`, `sprintf`, `gets` ; utiliser des fonctions bornées (`snprintf`) et vérifier leur valeur de retour.",
              "Compiler avec les protections (`-fstack-protector-strong`, `-D_FORTIFY_SOURCE=3`, PIE, RELRO complet, `-fcf-protection`).",
              "Tester avec AddressSanitizer et du fuzzing (libFuzzer, AFL++) en intégration continue.",
            ],
            detect: "Plantages avec « stack smashing detected » ou erreurs de segmentation répétées sur un service exposé ; rapports AddressSanitizer en test ; analyse statique (CodeQL, clang-tidy) des fonctions dangereuses.",
            example: {
              lang: 'c',
              bad: `void saluer(const char *nom) {
    char tampon[32];
    strcpy(tampon, nom);              /* aucune vérification de longueur */
    printf("Bonjour %s\\n", tampon);
}`,
              good: `int saluer(const char *nom) {
    char tampon[32];
    int n = snprintf(tampon, sizeof tampon, "%s", nom);  /* au plus 31 octets + '\\0' */
    if (n < 0 || (size_t)n >= sizeof tampon)
        return -1;                    /* entrée trop longue : refuser plutôt que tronquer */
    printf("Bonjour %s\\n", tampon);
    return 0;
}`,
            },
            refs: ['CWE-121', 'CWE-787', 'CWE-120'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'devsecops-use-after-free',
            name: 'Use-after-free',
            severity: 'Critique',
            summary: "Le programme continue d'utiliser un pointeur vers une zone mémoire déjà libérée.",
            why: "Après `free()`, le pointeur garde son adresse (pointeur pendant). L'allocateur réutilise la zone pour la prochaine allocation de taille proche. Si l'attaquant contrôle cette nouvelle allocation, l'ancien code lit ou écrit dans ses données, par exemple un pointeur de fonction ou une table de méthodes virtuelles.",
            exploit: "L'attaquant provoque la libération de l'objet, remplit le tas avec des objets de même taille dont il contrôle le contenu (heap spraying, heap grooming), puis déclenche l'utilisation de l'ancien pointeur. C'est la classe de failles la plus exploitée dans les navigateurs.",
            impact: "Exécution de code arbitraire, souvent à distance via une page web dans le cas des navigateurs.",
            fixes: [
              "Clarifier la propriété de chaque objet : un seul propriétaire responsable de la libération (pointeurs intelligents `std::unique_ptr` en C++).",
              "Mettre le pointeur à `NULL` immédiatement après `free()` pour transformer une utilisation ultérieure en plantage non exploitable.",
              "Utiliser un langage dont le compilateur vérifie les durées de vie (Rust) pour les composants critiques.",
              "Tester avec AddressSanitizer et fuzzing ; en production, les allocateurs durcis (MiraclePtr dans Chrome, hardened_malloc) réduisent l'exploitabilité.",
            ],
            detect: "AddressSanitizer signale « heap-use-after-free » avec la pile d'allocation et de libération ; en production, plantages non reproductibles dans l'allocateur.",
            example: {
              lang: 'c',
              bad: `struct session *s = session_ouvrir(utilisateur);
/* ... */
session_fermer(s);                    /* free(s) */
if (erreur)
    journaliser(s->utilisateur);      /* lecture d'une zone libérée, peut-être réallouée */`,
              good: `struct session *s = session_ouvrir(utilisateur);
/* ... */
if (erreur)
    journaliser(s->utilisateur);      /* toutes les utilisations avant la libération */
session_fermer(s);
s = NULL;                             /* un accès ultérieur plante immédiatement */`,
            },
            refs: ['CWE-416'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'devsecops-integer-overflow',
            name: "Débordement d'entier menant à une allocation trop petite",
            severity: 'Élevée',
            summary: "Un calcul de taille dépasse la capacité du type entier et « revient » à une petite valeur, puis le programme écrit autant de données que prévu initialement.",
            why: "En C, l'arithmétique sur les entiers non signés est modulaire : `nombre * 16` sur 32 bits peut donner un résultat minuscule si `nombre` est grand. L'allocation réussit avec cette petite taille, mais la boucle de copie utilise toujours `nombre`.",
            exploit: "L'attaquant fournit, dans un fichier ou un message réseau, un compteur d'éléments choisi pour que la multiplication déborde. Le programme alloue un petit bloc puis écrit des milliers d'éléments sur le tas : c'est un heap overflow contrôlé.",
            impact: "Corruption du tas, exécution de code ; fréquent dans les parseurs d'images, de polices et de formats multimédias.",
            fixes: [
              "Borner les compteurs lus dans des données non fiables par une limite métier.",
              "Utiliser `calloc(n, taille)`, qui vérifie le débordement de la multiplication, ou les fonctions vérifiées (`__builtin_mul_overflow`).",
              "Activer `-fsanitize=integer` ou UBSan en test et fuzzer les parseurs.",
            ],
            detect: "Fuzzing des formats d'entrée avec UBSan et AddressSanitizer ; analyse statique sur les multiplications utilisées comme taille d'allocation.",
            example: {
              lang: 'c',
              bad: `struct element *charger(FILE *f, uint32_t nombre) {
    uint32_t taille = nombre * sizeof(struct element);  /* peut déborder et devenir petit */
    struct element *tab = malloc(taille);
    for (uint32_t i = 0; i < nombre; i++)
        fread(&tab[i], sizeof(struct element), 1, f);   /* écrit au-delà du bloc */
    return tab;
}`,
              good: `struct element *charger(FILE *f, uint32_t nombre) {
    if (nombre == 0 || nombre > MAX_ELEMENTS)           /* borne métier */
        return NULL;
    struct element *tab = calloc(nombre, sizeof(struct element));  /* multiplication vérifiée */
    if (tab == NULL)
        return NULL;
    if (fread(tab, sizeof(struct element), nombre, f) != nombre) {
        free(tab);
        return NULL;
    }
    return tab;
}`,
            },
            refs: ['CWE-190', 'CWE-680'],
          },
        },
        {
          type: 'table',
          head: ['Protection', 'Ce qu\'elle bloque', 'Contournement classique'],
          rows: [
            ['Stack canary', 'Écrasement linéaire de l\'adresse de retour', 'Fuite de la valeur du canary, écriture non linéaire, cible autre que la pile'],
            ['DEP / NX', 'Exécution de code injecté dans la pile ou le tas', 'ROP : réutilisation de code existant'],
            ['ASLR + PIE', 'Connaissance des adresses du binaire et des bibliothèques', "Fuite d'adresse (format string, lecture hors limites), entropie faible en 32 bits"],
            ['RELRO complet', 'Écrasement de la table GOT', 'Cibler d\'autres pointeurs de fonction'],
            ['CET (shadow stack, IBT)', 'ROP et sauts indirects vers des adresses arbitraires (support matériel Intel et AMD récents)', 'Techniques orientées données (corrompre des données plutôt que le flux)'],
          ],
        },
        {
          type: 'code',
          lang: 'bash',
          caption: 'Compiler un binaire durci, puis vérifier les protections présentes.',
          code: `gcc -O2 -fstack-protector-strong -D_FORTIFY_SOURCE=3 \\
    -fPIE -pie -Wl,-z,relro,-z,now -Wl,-z,noexecstack \\
    -fcf-protection=full -o service service.c

checksec --file=./service

# En test : détecter les erreurs mémoire à l'exécution
clang -g -fsanitize=address,undefined -o service-asan service.c`,
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Heartbleed, 2014',
          text: "CVE-2014-0160 : l'extension heartbeat d'OpenSSL renvoie autant d'octets que le demande le client, sans vérifier la longueur réelle du message. Un client distant lit ainsi jusqu'à 64 Ko de mémoire du serveur par requête : clés privées TLS, cookies de session, mots de passe. Une partie importante des serveurs HTTPS d'Internet était concernée ; il a fallu corriger, puis révoquer et remplacer massivement les certificats.",
        },
        {
          type: 'p',
          text: "Les protections rendent l'exploitation plus coûteuse, pas impossible. La réponse de fond est le passage aux **langages memory-safe** : Google indique que la part des vulnérabilités mémoire dans Android est passée d'environ 76 % en 2019 à 24 % en 2024, en écrivant le code neuf en Rust, Kotlin ou Java plutôt qu'en réécrivant l'existant. La CISA et la NSA recommandent également cette transition.",
        },
        {
          type: 'callout',
          variant: 'warn',
          title: 'Memory-safe ne veut pas dire sans faille',
          text: "Les blocs `unsafe` de Rust, les appels FFI vers du C et les bibliothèques natives réintroduisent le risque : ils doivent être minimes, isolés et relus. Et un langage memory-safe n'empêche ni les injections, ni les erreurs de logique, ni les failles d'autorisation.",
        },
      ],
      keyPoints: [
        "Environ 70 % des vulnérabilités graves des grands projets C/C++ sont des erreurs mémoire.",
        "Buffer overflow, use-after-free et débordement d'entier corrompent la mémoire et peuvent mener à l'exécution de code.",
        "ASLR, DEP/NX, canaries, RELRO et CET se complètent ; un exploit moderne doit les vaincre ensemble, souvent grâce à une fuite d'adresse.",
        "Fuzzing + sanitizers en CI, flags de durcissement, et code neuf en langage memory-safe.",
      ],
      quiz: [
        {
          q: "Un binaire est compilé avec NX et canaries mais sans PIE, et l'ASLR système est actif. Quelle partie reste à une adresse prévisible ?",
          options: [
            "La pile du thread principal, allouée au chargement du binaire.",
            "Le code du binaire principal, utilisable pour une chaîne ROP.",
            "Le tas, car les zones de `malloc` échappent à l'ASLR système.",
            "Les bibliothèques partagées comme la libc, chargées sans PIE.",
          ],
          answer: 1,
          explain: "Sans PIE, le binaire est chargé à une adresse fixe : ses gadgets sont connus d'avance. La pile, le tas et les bibliothèques restent randomisés par l'ASLR.",
        },
        {
          q: "Pourquoi mettre un pointeur à NULL après `free()` réduit-il le risque ?",
          options: [
            "Cela rend immédiatement la mémoire au système d'exploitation.",
            "Cela empêche l'allocateur de réutiliser la zone libérée.",
            "Un accès ultérieur plante au lieu de lire des données réallouées.",
            "Cela efface le contenu de la zone pour éviter les fuites.",
          ],
          answer: 2,
          explain: "Un accès ultérieur provoque un déréférencement de NULL au lieu de lire des données réallouées contrôlables par l'attaquant. Le plantage reste un bug, mais il n'est généralement plus exploitable. La zone libérée reste réutilisable par l'allocateur et n'est pas effacée : c'est l'ancien pointeur qui devient inoffensif.",
        },
        {
          q: "Quelle combinaison détecte le plus efficacement les erreurs mémoire avant la mise en production ?",
          options: [
            "Fuzzing des entrées avec AddressSanitizer et UBSan en CI.",
            "Scan de ports et de versions sur l'environnement de préproduction.",
            "Pentest annuel en boîte noire avec rapport de remédiation.",
            "Analyse SCA des dépendances à chaque fusion sur la branche principale.",
          ],
          answer: 0,
          explain: "Le fuzzing génère des entrées inattendues, les sanitizers transforment les corruptions silencieuses en erreurs détaillées. Un pentest ponctuel couvre une fraction infime des chemins, et une SCA ne signale que les vulnérabilités déjà connues des dépendances.",
        },
        {
          q: "Une équipe propose de réécrire un parseur de fichiers C exposé à Internet en Rust. Quel argument est exact ?",
          options: [
            "Rust supprime toutes les vulnérabilités, y compris logiques.",
            "Rust est plus rapide que C dans tous les cas, ce qui limite le DoS.",
            "Rust rend inutile la validation des entrées reçues d'Internet.",
            "Hors `unsafe`, Rust empêche dépassements de tampon et use-after-free.",
          ],
          answer: 3,
          explain: "La garantie porte sur la sécurité mémoire, classe de failles dominante dans ce type de code. Les erreurs de logique et la validation métier restent à la charge du développeur.",
        },
      ],
    },

    // ------------------------------------------------------------------
    // Leçon 3
    // ------------------------------------------------------------------
    {
      id: 'secrets-configuration',
      title: 'Secrets et configuration',
      minutes: 15,
      objectives: [
        "Expliquer pourquoi un secret poussé dans Git doit être considéré comme compromis.",
        "Réagir correctement à une fuite de secret : révoquer d'abord, nettoyer ensuite.",
        "Choisir une solution de gestion de secrets et mettre en place la rotation.",
      ],
      blocks: [
        {
          type: 'p',
          text: "Un **secret** est toute donnée qui donne un accès : clé d'API, mot de passe de base, clé privée, token de CI, chaîne de connexion. Un secret écrit dans le code se retrouve dans l'historique Git, dans chaque clone, dans les forks, dans les artefacts de build et dans les images de conteneur. Des robots parcourent en continu les dépôts publics et exploitent une clé cloud fuitée en quelques minutes.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'devsecops-hardcoded-secret',
            name: 'Secret codé en dur ou versionné',
            severity: 'Critique',
            summary: "Une clé ou un mot de passe est écrit dans le code source, un fichier de configuration versionné ou une image de conteneur.",
            why: "C'est la solution la plus rapide pendant le développement. Supprimer le secret dans un commit suivant ne l'efface pas : il reste dans l'historique Git et dans toutes les copies déjà faites.",
            exploit: "L'attaquant cherche des motifs connus (préfixes de clés cloud, en-têtes de clés privées) dans les dépôts publics, les dépôts privés d'un compte compromis, les images publiées sur un registre ou les applications mobiles décompilées, puis utilise directement le secret.",
            impact: "Accès aux comptes cloud (minage de cryptomonnaie, vol de données), aux bases de données, aux services de paiement ou d'e-mail.",
            fixes: [
              "Injecter les secrets à l'exécution depuis un gestionnaire de secrets ; le code ne contient que le nom du secret.",
              "Préférer les identités de charge de travail (rôle IAM, workload identity, fédération OIDC) aux secrets statiques : il n'y a alors plus rien à fuiter.",
              "Détecter avant le commit (hook pre-commit avec gitleaks) et à la réception (push protection de la plateforme Git).",
              "Mettre `.env` et les fichiers de clés dans `.gitignore`, et fournir un `.env.example` sans valeurs.",
            ],
            detect: "Scan de l'historique complet des dépôts (gitleaks, trufflehog), secret scanning de la plateforme ; côté fournisseur, alertes sur l'usage d'une clé depuis une IP ou un pays inhabituel.",
            example: {
              lang: 'python',
              bad: `# config.py, versionné dans le dépôt
DB_URL = "postgresql://app:Pr0d-P4ssw0rd@db.interne:5432/app"
PAYMENT_API_KEY = "cle_de_production_en_clair"`,
              good: `import os

# Valeurs injectées au démarrage par la plateforme (gestionnaire de secrets),
# jamais présentes dans le dépôt ni dans l'image
DB_URL = os.environ["DB_URL"]
PAYMENT_API_KEY = os.environ["PAYMENT_API_KEY"]`,
            },
            refs: ['CWE-798', 'CWE-540', 'MITRE ATT&CK T1552.001'],
          },
        },
        {
          type: 'steps',
          title: 'Réagir à un secret poussé dans un dépôt',
          items: [
            { title: '1. Révoquer', text: "Désactiver ou faire tourner le secret immédiatement chez le fournisseur. Tant que ce n'est pas fait, toute autre action est inutile." },
            { title: '2. Enquêter', text: "Consulter les journaux du fournisseur (CloudTrail, journaux d'accès de l'API) depuis la date du commit : le secret a-t-il été utilisé par un tiers ?" },
            { title: '3. Corriger le code', text: "Remplacer le secret par une lecture depuis le gestionnaire de secrets et déployer." },
            { title: '4. Nettoyer', text: "Réécrire l'historique (`git filter-repo`) si nécessaire, en sachant que les clones et forks existants gardent la valeur : ce nettoyage ne remplace jamais la révocation." },
            { title: '5. Prévenir', text: "Activer le hook pre-commit et la push protection, et analyser la cause (manque d'outillage, procédure inconnue)." },
          ],
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Uber, 2016',
          text: "Des attaquants trouvent des identifiants AWS dans un dépôt GitHub privé utilisé par des ingénieurs d'Uber. Ils accèdent à un stockage S3 contenant les données de 57 millions d'utilisateurs et de chauffeurs. Uber paie 100 000 dollars aux attaquants pour qu'ils suppriment les données et dissimule l'incident pendant un an ; son responsable sécurité de l'époque est reconnu coupable en 2022 aux États-Unis pour cette dissimulation.",
        },
        { type: 'h', text: 'Gestionnaires de secrets et rotation' },
        {
          type: 'table',
          head: ['Solution', 'Principe', 'Point d\'attention'],
          rows: [
            ['HashiCorp Vault / OpenBao', 'Coffre centralisé, secrets dynamiques à durée limitée, audit', "Haute disponibilité et procédure de descellement (unseal) à maîtriser"],
            ['AWS Secrets Manager, Azure Key Vault, Google Secret Manager', 'Service managé intégré aux identités du cloud', 'Politiques d\'accès par secret, pas un accès global'],
            ['SOPS, Sealed Secrets', 'Secrets chiffrés versionnés avec le code (GitOps)', 'La clé de déchiffrement devient le secret à protéger'],
            ['Secrets Kubernetes', 'Objet natif monté en fichier ou variable', "Encodés en Base64, pas chiffrés : activer le chiffrement au repos d'etcd et restreindre le RBAC"],
          ],
        },
        {
          type: 'list',
          items: [
            "**Secrets dynamiques** : le coffre crée un identifiant de base de données valable une heure pour chaque instance ; une fuite a une durée de vie limitée et une origine traçable.",
            "**Rotation** planifiée et automatisée, testée régulièrement : une rotation jamais exercée échoue le jour de l'incident.",
            "**Moindre privilège** : un secret par service et par environnement, avec les seuls droits nécessaires.",
            "**Pas de secret dans les journaux** : masquer les valeurs dans les traces, les messages d'erreur et les sorties de CI.",
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'devsecops-exposed-config',
            name: 'Fichiers de configuration exposés (.env, .git)',
            severity: 'Élevée',
            summary: "Le serveur web publie des fichiers qui n'auraient jamais dû être accessibles : `.env`, répertoire `.git`, sauvegardes, fichiers de débogage.",
            why: "La racine du serveur web pointe sur le répertoire du projet entier au lieu du seul dossier public, ou un déploiement copie le dépôt complet. Le répertoire `.git` permet de reconstruire tout le code source et son historique, secrets compris.",
            exploit: "Des scanners automatisés demandent en permanence `/.env`, `/.git/config` ou `/backup.zip` sur toutes les adresses d'Internet. Un fichier trouvé fournit directement des identifiants ou le code source à analyser.",
            impact: "Fuite de secrets, de code source et de la structure interne, préalable à une compromission plus profonde.",
            fixes: [
              "Faire pointer la racine web sur un répertoire `public/` qui ne contient que les ressources statiques.",
              "Refuser explicitement les fichiers et dossiers cachés au niveau du serveur web.",
              "Construire les images à partir d'artefacts de build (build multi-étapes), jamais par copie du dépôt, avec un `.dockerignore` strict.",
              "Désactiver les modes débogage et les pages d'erreur détaillées en production.",
            ],
            detect: "Inclure ces chemins dans les tests DAST ; surveiller les journaux d'accès pour les requêtes vers `/.env` ou `/.git/` ayant reçu un code 200.",
            example: {
              lang: 'nginx',
              bad: `server {
    root /var/www/app;                    # le dépôt entier, .git et .env compris
    location / { try_files $uri $uri/ =404; }
}`,
              good: `server {
    root /var/www/app/public;             # seul le dossier public est servi
    location ~ /\\. { deny all; }          # refuse tout fichier ou dossier caché
    location / { try_files $uri $uri/ =404; }
}`,
            },
            refs: ['CWE-538', 'CWE-527'],
          },
        },
        {
          type: 'code',
          lang: 'yaml',
          caption: "Hook pre-commit qui bloque le commit si un secret est détecté (fichier .pre-commit-config.yaml).",
          code: `repos:
  - repo: https://github.com/gitleaks/gitleaks
    rev: v8.24.0
    hooks:
      - id: gitleaks`,
        },
        {
          type: 'terms',
          items: [
            { term: 'Secret', def: "Donnée qui donne un accès à un système : clé d'API, mot de passe, clé privée, token." },
            { term: 'Gestionnaire de secrets', def: "Service qui stocke les secrets chiffrés, contrôle et journalise leur accès, et peut les faire tourner automatiquement." },
            { term: 'Secret dynamique', def: "Identifiant créé à la demande pour un consommateur, avec une durée de vie courte, puis révoqué automatiquement." },
            { term: 'Rotation', def: "Remplacement régulier d'un secret par une nouvelle valeur, l'ancienne étant révoquée." },
            { term: 'Push protection', def: "Contrôle de la plateforme Git qui refuse un push contenant un secret reconnu." },
          ],
        },
      ],
      keyPoints: [
        "Un secret poussé dans Git est compromis : révoquer d'abord, réécrire l'historique ensuite.",
        "Le code contient le nom du secret, jamais sa valeur ; mieux encore, une identité de charge de travail sans secret statique.",
        "Gestionnaire de secrets + rotation automatisée et testée + un secret par service et par environnement.",
        "Les secrets Kubernetes sont encodés, pas chiffrés ; la racine web ne doit jamais contenir `.git` ni `.env`.",
      ],
      quiz: [
        {
          q: "Un développeur a poussé une clé d'API de production sur un dépôt public il y a 10 minutes. Il propose de faire un commit qui la supprime. Que faites-vous en premier ?",
          options: [
            "Rendre le dépôt privé avant que la clé ne soit indexée.",
            "Réécrire l'historique avec `git filter-repo` puis forcer le push.",
            "Révoquer la clé, en émettre une nouvelle, puis lire les journaux.",
            "Accepter le commit de suppression et activer le secret scanning.",
          ],
          answer: 2,
          explain: "Des robots exploitent les clés publiées en quelques minutes ; la clé est déjà potentiellement copiée. Rendre le dépôt privé ou nettoyer l'historique n'invalide pas la clé.",
        },
        {
          q: "Que contient réellement un objet `Secret` Kubernetes par défaut ?",
          options: [
            "Les valeurs en Base64, en clair dans etcd sans chiffrement au repos.",
            "Les valeurs chiffrées en AES-256 avec une clé gérée par le control plane.",
            "Une référence vers un coffre externe, résolue au démarrage du pod.",
            "Une empreinte SHA-256 des valeurs, comparée lors du montage.",
          ],
          answer: 0,
          explain: "Base64 est un encodage, pas un chiffrement : les valeurs sont lisibles par quiconque a le droit de lire l'objet. Il faut activer le chiffrement d'etcd, restreindre le RBAC, ou s'appuyer sur un gestionnaire externe.",
        },
        {
          q: "Quel est l'avantage principal des secrets dynamiques ?",
          options: [
            "Ils sont plus longs, donc résistants à la force brute.",
            "Ils évitent de déployer et d'exploiter un coffre de secrets.",
            "Ils ne transitent jamais sur le réseau entre coffre et client.",
            "Chaque consommateur reçoit un identifiant propre et éphémère.",
          ],
          answer: 3,
          explain: "La durée de vie courte et l'unicité par consommateur limitent une fuite dans le temps et la rendent attribuable. Ils dépendent justement d'un coffre, qui les transmet au client.",
        },
        {
          q: "Un scanner trouve `https://exemple.fr/.git/config` accessible. Quel est le risque ?",
          options: [
            "Aucun : ce fichier ne contient que l'URL du dépôt distant.",
            "Le dépôt complet, historique et anciens secrets, se reconstitue.",
            "Une fuite limitée au nom des branches et des remotes configurés.",
            "Une XSS stockée via le champ `url` affiché par le serveur web.",
          ],
          answer: 1,
          explain: "Le répertoire `.git` est probablement servi en entier : ses objets permettent de reconstituer le code et tout l'historique, secrets passés compris. La correction est de servir uniquement un dossier public et de bloquer les fichiers cachés.",
        },
      ],
    },

    // ------------------------------------------------------------------
    // Leçon 4
    // ------------------------------------------------------------------
    {
      id: 'supply-chain',
      title: "Chaîne d'approvisionnement logicielle",
      minutes: 20,
      objectives: [
        "Décrire les principales attaques de la supply chain : typosquatting, dependency confusion, compromission de mainteneur et de build.",
        "Analyser les cas xz-utils (2024) et SolarWinds (2020).",
        "Mettre en œuvre SBOM, provenance SLSA et signature Sigstore.",
      ],
      blocks: [
        {
          type: 'p',
          text: "Une application moderne contient souvent bien plus de code tiers que de code écrit par l'équipe : des centaines de dépendances directes et transitives, des images de base, des actions de CI, des outils de build. Chacun de ces éléments s'exécute avec les privilèges de l'application ou du pipeline. Compromettre un seul maillon permet d'atteindre tous ceux qui en dépendent.",
        },
        {
          type: 'table',
          head: ['Attaque', 'Mécanisme', 'Défense principale'],
          rows: [
            ['Typosquatting', 'Paquet malveillant au nom proche d\'un paquet populaire (`reqeusts`, `lodahs`)', 'Lockfile relu, liste de paquets approuvés, proxy de registre'],
            ['Dependency confusion', "Paquet public portant le nom d'un paquet interne, avec un numéro de version plus élevé", 'Scopes/namespaces réservés, registre unique qui ne résout pas les noms internes en public'],
            ['Compromission de mainteneur', "Vol du compte ou du token de publication d'un mainteneur légitime", 'MFA obligatoire, publication par provenance de confiance, délai avant adoption des nouvelles versions'],
            ['Mainteneur malveillant', "Contributeur qui gagne la confiance pendant des années puis insère une porte dérobée", 'Revue des changements de build, builds reproductibles, soutien aux projets critiques'],
            ['Compromission du build', "Le code source est sain mais le système de build injecte du code dans l'artefact", 'Builds isolés et éphémères, provenance signée (SLSA), comparaison de builds reproductibles'],
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'devsecops-dependency-confusion',
            name: 'Dependency confusion',
            severity: 'Critique',
            summary: "Le gestionnaire de paquets installe un paquet public malveillant à la place d'un paquet interne du même nom.",
            why: "Quand un outil interroge plusieurs registres (privé et public) pour un même nom non scopé, il retient souvent la version la plus élevée. Un nom interne non réservé sur le registre public peut donc être enregistré par n'importe qui.",
            exploit: "L'attaquant découvre des noms de paquets internes (fichiers `package.json` publiés, messages d'erreur, applications décompilées), publie sur le registre public un paquet du même nom avec une version très élevée et un script d'installation qui exfiltre l'environnement. Les postes et les CI qui résolvent le nom l'installent automatiquement.",
            impact: "Exécution de code sur les postes des développeurs et dans la CI, vol de tokens et de secrets, porte d'entrée dans le réseau interne.",
            fixes: [
              "Utiliser des noms scopés (`@entreprise/...`) liés au registre privé, et réserver ce scope sur le registre public.",
              "Passer par un registre unique (proxy) qui sert les paquets internes et ne va jamais chercher en public un nom interne.",
              "Versionner le lockfile et installer avec `npm ci` (versions et empreintes exactes).",
              "Désactiver les scripts d'installation en CI quand c'est possible (`--ignore-scripts`).",
            ],
            detect: "Comparer les paquets installés au lockfile ; alerter sur l'apparition dans les dépendances d'un paquet public portant un nom interne ; surveiller les connexions sortantes inattendues des runners de CI.",
            example: {
              lang: 'ini',
              bad: `# .npmrc : un seul registre public pour tout
registry=https://registry.npmjs.org/
# package.json : "auth-client": "^2.1.0"   (nom interne non scopé, non réservé en public)`,
              good: `# .npmrc : le scope interne est servi uniquement par le registre privé
@acme:registry=https://npm.acme.internal/
# Tout le reste passe par le proxy interne, qui filtre et met en cache le registre public
registry=https://npm.acme.internal/
# package.json : "@acme/auth-client": "2.1.0"  + package-lock.json versionné, installation par npm ci`,
            },
            refs: ['CWE-427', 'CWE-829', 'MITRE ATT&CK T1195.001'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'devsecops-malicious-package',
            name: 'Paquet malveillant (typosquatting ou mainteneur compromis)',
            severity: 'Critique',
            summary: "Une dépendance installée contient du code malveillant, exécuté à l'installation ou à l'utilisation.",
            why: "Les registres publics acceptent les publications de n'importe qui, et les gestionnaires de paquets exécutent des scripts d'installation (`postinstall`, `setup.py`) avec les droits de l'utilisateur. Les plages de versions (`^1.2.0`) font adopter automatiquement une version compromise dès sa publication.",
            exploit: "L'attaquant publie un paquet au nom trompeur, ou prend le contrôle du compte d'un mainteneur légitime (phishing, token volé) et publie une nouvelle version. Le code vole des tokens, des clés SSH, des portefeuilles de cryptomonnaie, ou se propage en republiant d'autres paquets avec les tokens volés.",
            impact: "Vol de secrets de développeurs et de CI, compromission en cascade de projets en aval.",
            fixes: [
              "Installer en CI avec le lockfile (`npm ci`, `pip install --require-hashes`) et sans scripts d'installation.",
              "Ne pas adopter une nouvelle version le jour de sa publication : délai de quelques jours via la configuration des mises à jour automatiques.",
              "Vérifier les signatures et attestations de provenance (`npm audit signatures`).",
              "Pour les mainteneurs : MFA résistante au phishing, publication depuis la CI par provenance de confiance (trusted publishing) plutôt qu'avec un token longue durée.",
            ],
            detect: "Outils SCA avec flux de détection de paquets malveillants ; surveillance des connexions réseau et des accès aux fichiers de secrets pendant l'installation.",
            example: {
              lang: 'bash',
              bad: `# Résout de nouvelles versions et exécute tous les scripts postinstall
npm install`,
              good: `# Versions et empreintes exactes du lockfile, aucun script d'installation
npm ci --ignore-scripts
# Vérifie les signatures du registre et les attestations de provenance
npm audit signatures`,
            },
            refs: ['CWE-506', 'MITRE ATT&CK T1195.001'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'xz-utils, 2024',
          text: "Le 29 mars 2024, Andres Freund, ingénieur chez Microsoft, remarque que les connexions SSH sur une Debian de test consomment trop de CPU (environ 500 ms de latence). Il découvre une porte dérobée (CVE-2024-3094) dans liblzma 5.6.0 et 5.6.1, insérée par « Jia Tan », un contributeur devenu co-mainteneur après environ deux ans d'efforts et de pression sociale sur le mainteneur principal. Le code malveillant était caché dans des fichiers de test binaires et dans le script de build de l'archive publiée, absent du dépôt Git. Via le patch systemd de certaines distributions, il visait sshd. Il est découvert avant d'atteindre les versions stables des grandes distributions.",
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'SolarWinds Orion, 2020',
          text: "Des attaquants attribués au renseignement extérieur russe (SVR) compromettent le système de build de SolarWinds. Un implant (SUNSPOT) remplace un fichier source pendant la compilation, et la porte dérobée SUNBURST est intégrée aux mises à jour officielles, signées, d'Orion. Environ 18 000 clients installent la mise à jour ; une sélection d'entre eux, dont plusieurs agences fédérales américaines, est exploitée. FireEye découvre l'attaque en décembre 2020.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'devsecops-build-compromise',
            name: 'Compromission du système de build',
            severity: 'Critique',
            summary: "Le code source est sain, mais l'environnement qui le compile ou le publie injecte du code dans l'artefact distribué.",
            why: "Les serveurs de build sont persistants, partagés, accessibles par de nombreux comptes et rarement surveillés comme la production. Personne ne vérifie que l'artefact signé correspond au code source relu.",
            exploit: "L'attaquant obtient un accès au serveur de build ou au pipeline, puis modifie les sources au moment de la compilation ou remplace l'artefact avant signature. Les clients font confiance à la signature, qui est authentique.",
            impact: "Distribution d'un logiciel piégé et légitimement signé à toute la base clients.",
            fixes: [
              "Builds sur des environnements éphémères et isolés, définis en code, sans accès interactif.",
              "Générer une attestation de provenance signée (SLSA) qui lie l'artefact au commit source, au workflow et à la plateforme de build.",
              "Vérifier la provenance au déploiement (politique d'admission) et refuser tout artefact sans attestation valide.",
              "Viser des builds reproductibles : deux builds indépendants du même commit doivent donner le même binaire.",
            ],
            detect: "Comparer des builds indépendants ; journaliser et surveiller les accès au système de build ; alerter sur un artefact dont l'empreinte ne correspond à aucune attestation.",
            refs: ['MITRE ATT&CK T1195.002', 'SLSA v1.0', 'NIST SP 800-218 (SSDF)'],
          },
        },
        { type: 'h', text: 'SBOM, SLSA et Sigstore' },
        {
          type: 'table',
          head: ['Niveau SLSA (Build)', 'Exigence', 'Ce que cela empêche'],
          rows: [
            ['L1', "Une provenance décrit comment l'artefact a été construit", 'Les erreurs et l\'opacité : on sait ce qui a été construit'],
            ['L2', 'Build sur une plateforme hébergée, provenance signée par celle-ci', 'La falsification de la provenance après le build'],
            ['L3', 'Plateforme durcie : builds isolés entre eux, secrets de signature inaccessibles au code du build', 'La falsification par un build compromis ou un autre projet'],
          ],
        },
        {
          type: 'code',
          lang: 'bash',
          caption: "Générer un SBOM, rechercher les vulnérabilités connues, signer et vérifier une image sans clé longue durée (Sigstore keyless).",
          code: `# SBOM au format CycloneDX
syft ghcr.io/acme/api:1.4.2 -o cyclonedx-json > sbom.json
grype sbom:./sbom.json

# Signature keyless depuis la CI : certificat éphémère lié à l'identité OIDC du workflow,
# signature consignée dans le journal de transparence Rekor
cosign sign ghcr.io/acme/api@sha256:<empreinte>

# Vérification : on exige une identité de signataire précise, pas seulement « une signature »
cosign verify ghcr.io/acme/api@sha256:<empreinte> \\
  --certificate-identity "https://github.com/acme/api/.github/workflows/release.yml@refs/heads/main" \\
  --certificate-oidc-issuer "https://token.actions.githubusercontent.com"`,
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'npm, septembre 2025',
          text: "Le compte npm d'un mainteneur de paquets parmi les plus téléchargés (dont chalk et debug) est compromis par un e-mail de phishing imitant le support npm. Des versions qui détournent des transactions de cryptomonnaie dans le navigateur sont publiées, puis retirées en quelques heures. Le même mois, le ver Shai-Hulud vole les tokens npm des développeurs infectés et s'en sert pour republier automatiquement d'autres paquets piégés.",
        },
        {
          type: 'terms',
          items: [
            { term: 'Supply chain logicielle', def: "Ensemble des composants, outils, services et personnes qui interviennent entre le code source et le logiciel exécuté par l'utilisateur." },
            { term: 'Typosquatting', def: "Publication d'un paquet dont le nom imite celui d'un paquet populaire pour profiter des fautes de frappe." },
            { term: 'Dependency confusion', def: "Attaque où un paquet public prend la place d'un paquet interne de même nom lors de la résolution des dépendances." },
            { term: 'SBOM', def: "Software Bill of Materials : inventaire structuré (SPDX, CycloneDX) des composants et versions d'un logiciel." },
            { term: 'SLSA', def: "Supply-chain Levels for Software Artifacts : cadre de niveaux d'exigences sur l'intégrité du build et sa provenance." },
            { term: 'Provenance', def: "Attestation signée qui décrit comment, où et à partir de quelles sources un artefact a été construit." },
            { term: 'Sigstore', def: "Projet de signature (cosign, autorité Fulcio, journal de transparence Rekor) qui permet de signer avec une identité OIDC et un certificat éphémère." },
          ],
        },
      ],
      keyPoints: [
        "Chaque dépendance, action de CI et image de base exécute du code avec vos privilèges.",
        "Dependency confusion : noms scopés, registre unique, lockfile ; typosquatting et comptes compromis : `npm ci --ignore-scripts`, délai d'adoption, vérification de provenance.",
        "xz-utils montre une attaque sociale sur plusieurs années ; SolarWinds une compromission du build avec signature authentique.",
        "SBOM pour savoir ce qu'on exécute, SLSA pour prouver comment c'est construit, Sigstore pour vérifier qui l'a signé.",
      ],
      quiz: [
        {
          q: "Votre entreprise utilise le paquet interne `billing-utils`, non scopé. Un paquet public `billing-utils` en version 99.0.0 apparaît. Quel est le risque immédiat ?",
          options: [
            "Aucun : le registre privé est toujours prioritaire sur le public.",
            "Une dependency confusion : la CI peut installer la version publique.",
            "Un typosquatting : le nom imite celui du paquet interne.",
            "Une simple collision de noms, sans effet tant que le code est inchangé.",
          ],
          answer: 1,
          explain: "La version la plus élevée l'emporte souvent quand plusieurs registres sont consultés, et son script d'installation s'exécute sur les postes et la CI. Ce n'est pas du typosquatting puisque le nom est identique, pas approchant.",
        },
        {
          q: "Dans l'affaire SolarWinds, pourquoi la signature de code n'a-t-elle pas protégé les clients ?",
          options: [
            "La porte dérobée a été insérée pendant le build, avant la signature.",
            "La clé de signature avait été volée et utilisée par les attaquants.",
            "Les clients avaient désactivé la vérification des signatures.",
            "Le certificat de signature avait expiré sans être renouvelé.",
          ],
          answer: 0,
          explain: "Une signature prouve qui a publié, pas que l'artefact correspond au code source relu : authentique, elle garantissait un artefact déjà compromis. La clé n'a pas été volée. D'où la provenance SLSA et les builds reproductibles.",
        },
        {
          q: "Dans le cas xz-utils, pourquoi la porte dérobée était-elle difficile à repérer par une revue du dépôt Git ?",
          options: [
            "Elle était écrite en Rust, langage peu relu par les mainteneurs.",
            "Elle était chiffrée par GitHub dans les fichiers du dépôt.",
            "Elle était dans l'archive publiée et des fichiers de test binaires.",
            "Elle n'était active que sous Windows, plateforme peu testée.",
          ],
          answer: 2,
          explain: "Le script de build modifié n'était présent que dans l'archive publiée, et la charge était cachée dans des fichiers binaires de test. Comparer l'archive au dépôt et viser des builds reproductibles aide à repérer ce type d'écart.",
        },
        {
          q: "Lors de `cosign verify`, pourquoi préciser `--certificate-identity` et `--certificate-oidc-issuer` ?",
          options: [
            "Pour éviter d'interroger le journal de transparence Rekor.",
            "Parce que Rekor exige ces champs pour enregistrer la signature.",
            "Pour que cosign déchiffre l'image avec la clé de l'émetteur.",
            "Car tout le monde peut obtenir un certificat Sigstore à son nom.",
          ],
          answer: 3,
          explain: "En mode keyless, une signature valide prouve seulement qu'une identité OIDC a signé. La sécurité vient de la vérification de **quelle** identité : celle du workflow de release attendu.",
        },
      ],
    },

    // ------------------------------------------------------------------
    // Leçon 5
    // ------------------------------------------------------------------
    {
      id: 'ci-cd-securite',
      title: 'Outillage CI/CD et sécurité des pipelines',
      minutes: 20,
      objectives: [
        "Positionner SAST, DAST, SCA, scan d'IaC et détection de secrets dans un pipeline.",
        "Sécuriser un workflow GitHub Actions : déclencheurs, permissions du GITHUB_TOKEN, épinglage des actions.",
        "Reconnaître une pwn request et une injection de script dans un workflow.",
      ],
      blocks: [
        {
          type: 'p',
          text: "Le pipeline CI/CD est souvent le composant le plus privilégié de l'entreprise : il lit tout le code, détient les secrets de déploiement et pousse en production. Il porte les contrôles de sécurité automatisés, mais il est aussi une cible prioritaire : un attaquant qui contrôle une étape du pipeline contrôle ce qui est livré.",
        },
        {
          type: 'table',
          head: ['Outil', 'Ce qu\'il analyse', 'Trouve', 'Limites', 'Exemples'],
          rows: [
            ['SAST', 'Le code source, sans l\'exécuter', 'Injections, fonctions dangereuses, flux de données non validés', 'Faux positifs, ne voit pas la configuration réelle ni la logique métier', 'Semgrep, CodeQL, SonarQube'],
            ['SCA', 'Les dépendances déclarées et verrouillées', 'CVE connues, licences, paquets malveillants connus', "Ne dit pas si la fonction vulnérable est réellement appelée (sauf analyse d'atteignabilité)", 'Dependabot, Renovate, Trivy, Grype, OSV-Scanner'],
            ['Secret scanning', 'Code, historique, journaux de CI', 'Clés, tokens, mots de passe', 'Secrets au format non reconnu', 'gitleaks, trufflehog, secret scanning GitHub'],
            ['IaC scanning', 'Terraform, Kubernetes, Dockerfile, CloudFormation', 'Bucket public, conteneur privilégié, port d\'administration ouvert', "Ne voit pas les changements faits hors du code (dérive)", 'Checkov, Trivy, KICS'],
            ['DAST', "L'application en fonctionnement, de l'extérieur", 'XSS, en-têtes manquants, injections, mauvaises configurations', "Couverture limitée aux pages découvertes, lent, peu efficace sur l'autorisation", 'OWASP ZAP, Burp Suite, Nuclei'],
          ],
        },
        {
          type: 'steps',
          title: 'Un pipeline type',
          items: [
            { title: 'Poste du développeur', text: "Hook pre-commit : détection de secrets, linter de sécurité dans l'éditeur." },
            { title: 'Pull request', text: "SAST, SCA, scan d'IaC et de secrets ; résultats en commentaires ; blocage sur les sévérités critiques nouvellement introduites." },
            { title: 'Build', text: "Build isolé, SBOM, scan de l'image, signature et attestation de provenance." },
            { title: 'Préproduction', text: "DAST authentifié, tests d'autorisation automatisés." },
            { title: 'Déploiement', text: "Vérification de la signature et de la provenance par une politique d'admission ; approbation humaine pour la production." },
          ],
        },
        {
          type: 'callout',
          variant: 'tip',
          title: 'Bloquer sans paralyser',
          text: "Bloquer la fusion sur **les nouvelles** failles critiques introduites par la pull request, et traiter l'existant dans un backlog avec des délais par sévérité. Un outil qui bloque tout sur des centaines d'alertes historiques finit désactivé.",
        },
        { type: 'h', text: 'GitHub Actions : les erreurs qui coûtent cher' },
        {
          type: 'vuln',
          vuln: {
            id: 'devsecops-pull-request-target',
            name: 'Pwn request (pull_request_target avec checkout du code de la PR)',
            severity: 'Critique',
            summary: "Un workflow déclenché par `pull_request_target` récupère et exécute le code d'une pull request externe, avec les secrets et un token en écriture.",
            why: "`pull_request_target` s'exécute dans le contexte de la branche cible : il a accès aux secrets du dépôt et à un `GITHUB_TOKEN` potentiellement en écriture, même pour une PR venant d'un fork. Il a été conçu pour des tâches qui ne touchent pas au code de la PR (étiquetage, commentaire). Faire un checkout de la tête de la PR puis lancer un build exécute le code de l'attaquant dans ce contexte privilégié.",
            exploit: "L'attaquant ouvre une pull request depuis un fork en modifiant un script exécuté par le build (script de test, `package.json`, Makefile). Le workflow l'exécute automatiquement avec les secrets, que le script exfiltre, ou utilise le token pour pousser dans le dépôt.",
            impact: "Vol des secrets de publication, empoisonnement du dépôt et des releases, attaque de la supply chain des utilisateurs du projet.",
            fixes: [
              "Utiliser `pull_request` pour construire et tester le code des PR : pas de secrets pour les forks, token en lecture seule.",
              "Réserver `pull_request_target` aux tâches qui n'exécutent jamais le code de la PR ; ne jamais y faire de checkout de `head.sha` suivi d'un build.",
              "Si un traitement privilégié des résultats est nécessaire : workflow non privilégié qui produit un artefact, puis workflow `workflow_run` séparé qui le traite comme une donnée non fiable.",
              "Exiger une approbation des workflows pour les contributeurs externes.",
            ],
            detect: "Rechercher dans `.github/workflows` la combinaison `pull_request_target` + `actions/checkout` avec une référence à la PR ; des outils comme zizmor ou les requêtes CodeQL pour Actions la signalent.",
            example: {
              lang: 'yaml',
              bad: `on: pull_request_target
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          ref: \${{ github.event.pull_request.head.sha }}   # code non relu de la PR
      - run: npm ci && npm test                           # exécuté avec les secrets
        env:
          NPM_TOKEN: \${{ secrets.NPM_TOKEN }}`,
              good: `on: pull_request                                    # pas de secrets pour les forks
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683  # v4.2.2, épinglé par SHA
        with:
          persist-credentials: false
      - run: npm ci --ignore-scripts && npm test`,
            },
            refs: ['CWE-829', 'MITRE ATT&CK T1195.002'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'devsecops-actions-script-injection',
            name: 'Injection de script dans un workflow',
            severity: 'Élevée',
            summary: "Une expression `${{ }}` contenant une donnée contrôlée par un tiers (titre de ticket, nom de branche, corps de PR) est insérée directement dans un script `run:`.",
            why: "Les expressions `${{ }}` sont remplacées **avant** l'exécution du shell : la valeur devient du code shell. Un titre de ticket contenant `$(...)` ou des guillemets est interprété comme une commande.",
            exploit: "L'attaquant ouvre un ticket ou une PR dont le titre ou le nom de branche contient une commande shell. Le workflow, déclenché automatiquement, l'exécute avec ses permissions et ses secrets.",
            impact: "Exécution de commandes dans le runner, vol du token et des secrets du workflow.",
            fixes: [
              "Passer les valeurs non fiables par une variable d'environnement (`env:`) et les référencer comme variable shell entre guillemets.",
              "Considérer comme non fiables : `github.event.issue.title`, `.body`, `github.head_ref`, `pull_request.title`, messages de commit, noms d'auteur.",
              "Réduire les permissions du job au strict nécessaire pour limiter l'impact.",
            ],
            detect: "Analyse statique des workflows (zizmor, actionlint, CodeQL) ; revue obligatoire des changements de `.github/workflows` via CODEOWNERS.",
            example: {
              lang: 'yaml',
              bad: `on: issues
jobs:
  trier:
    runs-on: ubuntu-latest
    steps:
      - run: echo "Nouveau ticket : \${{ github.event.issue.title }}"`,
              good: `on: issues
permissions:
  issues: write
jobs:
  trier:
    runs-on: ubuntu-latest
    steps:
      - env:
          TITRE: \${{ github.event.issue.title }}
        run: echo "Nouveau ticket : $TITRE"   # valeur traitée comme une donnée, pas comme du code`,
            },
            refs: ['CWE-78', 'CWE-94'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'devsecops-actions-permissions',
            name: 'GITHUB_TOKEN trop permissif et actions non épinglées',
            severity: 'Élevée',
            summary: "Les jobs disposent d'un token en écriture dont ils n'ont pas besoin, et utilisent des actions tierces référencées par une étiquette modifiable.",
            why: "Une étiquette comme `@v3` ou une branche `@main` peut être déplacée vers un autre commit par quiconque contrôle le dépôt de l'action. Chaque action s'exécute avec le token et les secrets du job : une action compromise hérite de tous ces droits.",
            exploit: "L'attaquant compromet le dépôt d'une action populaire et déplace ses étiquettes vers un commit malveillant. Tous les workflows qui l'utilisent exécutent son code au prochain lancement, qui lit les secrets en mémoire ou pousse du code avec le token.",
            impact: "Fuite massive de secrets de CI, modification de dépôts et de releases.",
            fixes: [
              "Déclarer `permissions:` au niveau du workflow avec `contents: read`, et n'accorder l'écriture qu'au job qui en a besoin ; régler la valeur par défaut de l'organisation en lecture seule.",
              "Épingler chaque action tierce par SHA de commit complet (40 caractères), avec la version en commentaire, et laisser Dependabot ou Renovate proposer les mises à jour.",
              "Remplacer les secrets cloud longue durée par la fédération OIDC (`id-token: write`), limitée au dépôt, à la branche et à l'environnement.",
              "Protéger les déploiements par des environnements avec relecteurs obligatoires.",
            ],
            detect: "Inventorier les actions utilisées et leur mode de référence ; alerter sur les workflows sans bloc `permissions` ; surveiller les journaux d'audit de l'organisation.",
            example: {
              lang: 'yaml',
              bad: `permissions: write-all
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: un-editeur/action-utile@main          # référence mobile
      - run: ./deploy.sh
        env:
          AWS_SECRET_ACCESS_KEY: \${{ secrets.AWS_KEY }}   # secret statique longue durée`,
              good: `permissions:
  contents: read
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production              # approbation requise
    permissions:
      contents: read
      id-token: write                    # fédération OIDC vers le cloud, sans secret statique
    steps:
      - uses: un-editeur/action-utile@<SHA complet de 40 caractères>  # v2.3.1
      - run: ./deploy.sh`,
            },
            refs: ['CVE-2025-30066 (tj-actions/changed-files)', 'CWE-250'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'tj-actions/changed-files, mars 2025',
          text: "Les étiquettes de l'action GitHub tj-actions/changed-files, utilisée par plus de 23 000 dépôts, sont déplacées vers un commit malveillant (CVE-2025-30066). Le code injecté lit la mémoire du runner et écrit les secrets dans les journaux du workflow, publics pour les dépôts publics. Les dépôts qui épinglaient l'action par SHA n'étaient pas touchés.",
        },
        {
          type: 'callout',
          variant: 'info',
          title: 'DAST et cadre légal',
          text: "Un DAST envoie de vraies charges d'attaque. Ne le lancez que contre vos propres environnements de test ou avec une autorisation écrite : en France, l'accès ou le maintien frauduleux dans un système et l'entrave à son fonctionnement sont punis par les articles 323-1 et suivants du Code pénal, et un scan agressif peut aussi dégrader un service partagé.",
        },
        {
          type: 'terms',
          items: [
            { term: 'SAST', def: "Static Application Security Testing : analyse du code source sans exécution." },
            { term: 'DAST', def: "Dynamic Application Security Testing : test de l'application en fonctionnement, de l'extérieur, en lui envoyant des requêtes malveillantes." },
            { term: 'SCA', def: "Software Composition Analysis : inventaire des dépendances et comparaison aux bases de vulnérabilités connues." },
            { term: 'IaC', def: "Infrastructure as Code : description de l'infrastructure dans des fichiers versionnés (Terraform, manifestes Kubernetes)." },
            { term: 'GITHUB_TOKEN', def: "Jeton éphémère créé pour chaque exécution de workflow GitHub Actions, dont les permissions sont définies par le bloc `permissions`." },
            { term: 'Pwn request', def: "Exploitation d'un workflow privilégié qui exécute le code d'une pull request externe." },
          ],
        },
        {
          type: 'check',
          question: {
            q: "Un workflow utilise `actions/setup-node@v4`. Quel risque reste-t-il par rapport à un épinglage par SHA ?",
            options: [
              "Aucun : GitHub rend immuables toutes les étiquettes de version des actions.",
              "L'étiquette `v4` peut être déplacée vers un commit malveillant.",
              "Le workflow perd l'accès aux secrets du dépôt sans SHA.",
              "L'action s'exécute sans `GITHUB_TOKEN` faute d'épinglage.",
            ],
            answer: 1,
            explain: "Les étiquettes Git sont des références modifiables : si le dépôt de l'action est compromis, `v4` peut pointer vers un commit malveillant. Seul le SHA de commit désigne un contenu figé. C'est exactement le mécanisme de l'incident tj-actions en 2025.",
          },
        },
      ],
      keyPoints: [
        "SAST, SCA, secrets et IaC à chaque PR ; DAST en préproduction ; aucun outil ne remplace les tests d'autorisation.",
        "`pull_request_target` + checkout du code de la PR = exécution de code externe avec les secrets.",
        "Jamais d'expression `${{ }}` non fiable directement dans `run:` : passer par `env:`.",
        "`permissions: contents: read` par défaut, actions épinglées par SHA, fédération OIDC plutôt que secrets statiques, environnements avec approbation.",
      ],
      quiz: [
        {
          q: "Un SAST remonte 400 alertes sur un projet historique. Quelle politique de blocage adopter ?",
          options: [
            "Bloquer toutes les fusions jusqu'à correction des 400 alertes.",
            "Désactiver l'outil le temps de trier les faux positifs.",
            "Ignorer définitivement toutes les alertes non critiques.",
            "Bloquer les nouvelles alertes critiques et traiter l'existant.",
          ],
          answer: 3,
          explain: "On arrête l'aggravation sans paralyser l'équipe, puis on résorbe l'existant par priorité, avec des délais par sévérité. Tout bloquer mène à la désactivation de l'outil.",
        },
        {
          q: "Quelle faille un DAST détecte-t-il mal, par nature ?",
          options: [
            "Un en-tête `Content-Security-Policy` absent des réponses.",
            "Une XSS réfléchie dans un paramètre de recherche GET.",
            "Une IDOR, faute de savoir à qui appartient chaque objet.",
            "Un cookie de session émis sans les attributs `Secure` et `HttpOnly`.",
          ],
          answer: 2,
          explain: "Les failles d'autorisation demandent de connaître les règles métier et plusieurs comptes ; elles se testent par des tests d'autorisation dédiés.",
        },
        {
          q: "Comment passer en sécurité le nom de la branche d'une PR (`github.head_ref`) à un script ?",
          options: [
            "Via une variable définie dans `env:`, citée entre guillemets.",
            "Directement dans `run:` avec `\"${{ github.head_ref }}\"` entre guillemets.",
            "En l'encodant en Base64 dans le YAML avant de l'utiliser.",
            "En déclenchant le workflow sur `pull_request_target`.",
          ],
          answer: 0,
          explain: "La variable d'environnement est une donnée pour le shell, pas du code. L'expression `${{ }}` est substituée dans le script avant l'exécution, guillemets compris, et peut injecter des commandes.",
        },
        {
          q: "Quel est l'intérêt de la fédération OIDC entre GitHub Actions et un fournisseur cloud ?",
          options: [
            "Elle chiffre les journaux et les artefacts produits par le workflow.",
            "Elle fournit des identifiants cloud éphémères, sans secret stocké.",
            "Elle remplace la revue de code par une vérification d'identité.",
            "Elle garantit que les actions tierces utilisées sont sûres.",
          ],
          answer: 1,
          explain: "Le workflow obtient des identifiants temporaires liés à son dépôt, sa branche ou son environnement : il n'y a plus de clé longue durée à voler, et les conditions de confiance côté cloud limitent qui peut les obtenir.",
        },
      ],
    },
  ],

  // --------------------------------------------------------------------
  // Examen
  // --------------------------------------------------------------------
  exam: [
    {
      q: "Une équipe prépare une nouvelle API de paiement. Laquelle de ces actions a le meilleur rapport coût/bénéfice à ce stade ?",
      options: [
        "Un pentest complet de l'architecture avant d'écrire le code.",
        "Une modélisation des menaces STRIDE sur le DFD de l'API.",
        "Un WAF configuré dès la mise en ligne de la première version.",
        "Un DAST authentifié lancé en préproduction avant l'ouverture.",
      ],
      answer: 1,
      explain: "La conception est le moment où corriger coûte le moins : STRIDE appliqué à chaque frontière de confiance, avec un ticket par contre-mesure. Un pentest ou un DAST n'a rien à tester avant le code, et un WAF ne corrige pas un défaut de conception.",
    },
    {
      q: "Un binaire réseau en C plante avec « stack smashing detected ». Qu'indique ce message ?",
      options: [
        "Un use-after-free détecté par l'allocateur de la glibc.",
        "Une collision entre la pile et le tas, signalée par l'ASLR.",
        "Un dépassement de tampon sur la pile, arrêté par le canary.",
        "Une récursion trop profonde ayant épuisé la taille de la pile.",
      ],
      answer: 2,
      explain: "C'est le message de la protection `-fstack-protector` : le canary a été modifié et le programme s'est arrêté avant d'utiliser l'adresse de retour corrompue. La protection a fonctionné, mais la faille existe et doit être corrigée ; des tentatives répétées peuvent indiquer une exploitation en cours.",
    },
    {
      q: "Un exploit contre votre service doit d'abord obtenir une adresse mémoire du processus. Quelle protection cherche-t-il à contourner ainsi ?",
      options: [
        "L'ASLR, associé au PIE, qui rend les adresses imprévisibles.",
        "DEP/NX, qui interdit l'exécution des pages de données.",
        "Les stack canaries, qui détectent l'écrasement de la pile.",
        "Full RELRO, qui rend la GOT en lecture seule au démarrage.",
      ],
      answer: 0,
      explain: "Une fuite d'adresse révèle où sont chargés le binaire ou les bibliothèques, ce qui annule la randomisation. DEP est contourné par ROP, une fois les adresses connues.",
    },
    {
      q: "Un audit trouve une clé de service cloud dans un commit d'il y a deux ans, supprimée depuis. Quelle est la bonne séquence ?",
      options: [
        "Rien : la clé n'est plus présente dans le code actuel.",
        "Réécrire l'historique, puis vérifier si la clé est encore valide.",
        "Rendre le dépôt privé, puis surveiller l'usage de la clé.",
        "Vérifier et révoquer la clé, lire ses journaux, puis nettoyer.",
      ],
      answer: 3,
      explain: "Un secret présent dans l'historique a pu être copié pendant deux ans. Révocation et examen des journaux sur toute la période priment ; le nettoyage d'historique, puis une détection en pre-commit, viennent ensuite et ne protègent pas des copies existantes.",
    },
    {
      q: "Un runner de CI installe un paquet interne non scopé et exécute un script qui envoie les variables d'environnement vers un domaine inconnu. Quel type d'attaque et quelle correction structurelle ?",
      options: [
        "Typosquatting ; corriger l'orthographe du nom dans `package.json`.",
        "Compromission du mainteneur ; épingler la version actuelle du paquet.",
        "Dependency confusion ; noms scopés, registre unique et lockfile.",
        "Injection de commandes en CI ; passer les variables par `env:`.",
      ],
      answer: 2,
      explain: "Le nom identique à un paquet interne, résolu depuis le registre public, est la signature de la dependency confusion. Correction : noms scopés liés au registre privé, registre unique, réservation du scope en public, installation par lockfile. Le typosquatting repose sur un nom approchant.",
    },
    {
      q: "Pourquoi l'affaire xz-utils est-elle considérée comme un tournant pour l'open source ?",
      options: [
        "Parce qu'elle a été causée par un bug du compilateur GCC.",
        "Parce qu'un attaquant est devenu mainteneur par ingénierie sociale.",
        "Parce qu'elle visait uniquement les serveurs Windows exposés à Internet.",
        "Parce qu'elle a été découverte par un scanner SCA automatisé.",
      ],
      answer: 1,
      explain: "L'attaquant a obtenu des droits de mainteneur par une ingénierie sociale patiente sur plusieurs années, en exploitant l'épuisement d'un mainteneur bénévole d'un composant critique. La découverte est due à un ingénieur qui a remarqué une anomalie de performance, pas à un outil automatisé.",
    },
    {
      q: "Un workflow `pull_request_target` fait `actions/checkout` avec `ref: head.sha` puis `npm test`. Un contributeur externe ouvre une PR. Que peut-il obtenir ?",
      options: [
        "Rien : les PR issues de forks n'ont jamais accès aux secrets.",
        "Uniquement l'exécution des tests existants, sans les modifier.",
        "Les secrets du dépôt et un token potentiellement en écriture.",
        "Un accès en lecture au code de la branche cible, qu'il a déjà.",
      ],
      answer: 2,
      explain: "Avec `pull_request`, les forks n'ont pas de secrets ; `pull_request_target` s'exécute dans le contexte privilégié de la branche cible et les fournit, et le checkout de la PR y fait exécuter du code non relu (`npm test` lance ses scripts).",
    },
    {
      q: "Votre politique d'admission Kubernetes vérifie que les images sont signées avec cosign, sans contrainte d'identité. Quelle faiblesse ?",
      options: [
        "Aucune : une signature cosign valide prouve l'origine de l'image.",
        "Cosign ne vérifie pas les images multi-architectures dans Kubernetes.",
        "La vérification ralentit chaque déploiement et le rend non fiable.",
        "N'importe qui peut signer en keyless avec sa propre identité OIDC.",
      ],
      answer: 3,
      explain: "La vérification doit porter sur le signataire (identité du workflow de release et émetteur attendu), pas sur l'existence d'une signature. Sinon un attaquant signe son image malveillante avec son propre compte.",
    },
    {
      q: "Quel SBOM est utile lors d'une nouvelle vulnérabilité critique comme Log4Shell (2021) ?",
      options: [
        "Un SBOM généré à chaque build et conservé par version déployée.",
        "Un SBOM produit une fois par an pour l'audit de conformité.",
        "Un SBOM limité aux dépendances directes déclarées par le projet.",
        "Un SBOM fourni par l'éditeur au moment de l'achat du logiciel.",
      ],
      answer: 0,
      explain: "La valeur d'un SBOM vient de sa fraîcheur et de son exhaustivité : interrogeable par version déployée, il dit en quelques minutes quels services embarquent la bibliothèque, dépendances transitives incluses (Log4j était souvent transitive). Un SBOM annuel ou figé à l'achat ne reflète pas ce qui tourne.",
    },
    {
      q: "Le titre d'un ticket GitHub contient `$(curl ...)` et un workflow de tri l'affiche avec `run: echo \"${{ github.event.issue.title }}\"`. Que se passe-t-il ?",
      options: [
        "Rien : les guillemets doubles protègent la valeur du shell.",
        "La commande s'exécute : la valeur est insérée avant le shell.",
        "GitHub rejette à la création les titres contenant `$(`.",
        "La commande s'exécute seulement si le workflow a les droits d'écriture.",
      ],
      answer: 1,
      explain: "L'expression est substituée dans le script avant l'exécution, et les guillemets doubles n'empêchent pas la substitution `$( )` dans le shell. La correction est de passer la valeur par `env:`.",
    },
    {
      q: "Un nouveau composant doit analyser des fichiers multimédias reçus d'Internet. Quelle décision technique réduit le plus le risque à long terme ?",
      options: [
        "Le développer en C avec des revues de code renforcées par un expert.",
        "Le développer en C derrière un WAF filtrant les fichiers.",
        "Le développer dans un langage memory-safe, isolé et fuzzé en continu.",
        "Le développer en C et désactiver l'ASLR pour faciliter le débogage.",
      ],
      answer: 2,
      explain: "Les parseurs de formats complexes sont la cible classique des erreurs mémoire ; un langage memory-safe élimine la classe, l'isolation dans un processus à privilèges minimaux limite l'impact, le fuzzing trouve le reste.",
    },
    {
      q: "Après l'incident tj-actions, quelle mesure aurait empêché la fuite de secrets dans un dépôt utilisateur de l'action ?",
      options: [
        "Épingler l'action par SHA de commit complet.",
        "Utiliser `@main` au lieu d'une étiquette.",
        "Rendre les journaux de CI plus verbeux.",
        "Activer la protection de la branche principale.",
      ],
      answer: 0,
      explain: "L'attaque reposait sur le déplacement des étiquettes ; un SHA désigne un contenu figé. `@main` est encore plus mobile qu'une étiquette, et la protection de votre propre branche ne fige pas le code de l'action.",
    },
  ],
};

export default mod;
