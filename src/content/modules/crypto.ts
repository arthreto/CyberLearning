import type { Module } from '../types';

const mod: Module = {
  id: 'crypto',
  title: 'Cryptographie appliquée',
  tagline: "Les algorithmes sont solides ; ce sont leurs usages qui cèdent.",
  description:
    "Ce module ne demande pas de mathématiques avancées : il explique ce que chaque primitive garantit, ce qu'elle ne garantit pas, et comment les erreurs de mise en œuvre la rendent inutile. Chiffrement symétrique et modes opératoires, hachage et stockage des mots de passe, cryptographie asymétrique et signatures, PKI et TLS 1.3, puis les erreurs classiques et la transition post-quantique.",
  category: 'Fondamentaux',
  level: 'Intermédiaire',
  icon: 'key',
  accent: '#a78bfa',
  order: 3,
  prerequisites: ['fondamentaux', 'reseau'],
  lessons: [
    // ─────────────────────────────────────────────────────────────
    {
      id: 'chiffrement-symetrique',
      title: 'Chiffrement symétrique : AES et modes opératoires',
      minutes: 18,
      objectives: [
        'Expliquer le principe du chiffrement symétrique et le principe de Kerckhoffs',
        'Choisir un mode opératoire et comprendre pourquoi ECB et la réutilisation de nonce sont fatales',
        'Protéger les clés de chiffrement',
      ],
      blocks: [
        {
          type: 'p',
          text: "En chiffrement symétrique, la même clé sert à chiffrer et à déchiffrer. Le standard est **AES** (FIPS 197, 2001) : il chiffre des blocs de 128 bits avec une clé de 128, 192 ou 256 bits. Son alternative courante est **ChaCha20-Poly1305**, rapide sur les processeurs sans accélération matérielle AES (mobiles, objets connectés).",
        },
        {
          type: 'callout',
          variant: 'info',
          title: 'Principe de Kerckhoffs (1883)',
          text: "La sécurité d'un système de chiffrement doit reposer uniquement sur le secret de la clé, pas sur le secret de l'algorithme. Un algorithme « maison » gardé secret n'a jamais été analysé par la communauté : il est presque toujours cassable.",
        },
        {
          type: 'widget',
          id: 'cipher-lab',
          caption: "Chiffrez puis cassez César, Vigenère et XOR : observez pourquoi un petit espace de clés ou une clé réutilisée suffisent à tout révéler.",
        },
        {
          type: 'terms',
          items: [
            { term: 'Chiffrement par bloc', def: "Algorithme qui transforme un bloc de taille fixe (128 bits pour AES) ; un mode opératoire est nécessaire pour traiter un message plus long." },
            { term: 'Mode opératoire', def: "Méthode d'enchaînement des blocs (ECB, CBC, CTR, GCM) qui détermine en grande partie la sécurité réelle du chiffrement." },
            { term: 'IV / nonce', def: "Valeur d'initialisation, non secrète, qui rend chaque chiffrement unique. Un nonce (number used once) ne doit jamais être réutilisé avec la même clé." },
            { term: 'AEAD', def: "Authenticated Encryption with Associated Data : chiffrement qui garantit à la fois confidentialité et intégrité (AES-GCM, ChaCha20-Poly1305)." },
            { term: "Tag d'authentification", def: "Valeur calculée sur le message chiffré ; toute modification la rend invalide et le déchiffrement est refusé." },
          ],
        },
        {
          type: 'table',
          head: ['Mode', 'Fonctionnement', 'Intégrité', 'Verdict'],
          rows: [
            ['ECB', 'Chaque bloc chiffré indépendamment', 'Non', 'À proscrire : deux blocs clairs identiques donnent deux blocs chiffrés identiques'],
            ['CBC', 'Chaque bloc est combiné (XOR) au chiffré précédent ; IV aléatoire', 'Non', 'Acceptable seulement avec un MAC (encrypt-then-MAC) ; sinon exposé aux padding oracles'],
            ['CTR', 'Chiffre un compteur pour produire un flux XORé au message', 'Non', 'Rapide, mais réutiliser un nonce est catastrophique'],
            ['GCM', 'CTR + authentification (GHASH)', 'Oui (AEAD)', 'Recommandé, à condition de ne jamais réutiliser un nonce'],
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'crypto-mode-ecb',
            name: 'Chiffrement en mode ECB',
            severity: 'Élevée',
            summary: "Les données sont chiffrées bloc par bloc de façon indépendante, ce qui laisse apparaître les répétitions du message clair.",
            why: "En ECB, un même bloc clair produit toujours le même bloc chiffré avec la même clé. La structure du message reste visible, et rien n'empêche de réordonner ou remplacer des blocs.",
            exploit: "L'attaquant compare les blocs chiffrés : il repère les valeurs identiques (mêmes mots de passe, mêmes champs), reconstitue des motifs (l'image du « pingouin ECB » reste reconnaissable) ou assemble des blocs issus de messages différents.",
            impact: "Fuite d'information sur le contenu sans connaître la clé, et falsification de messages par découpage et recollage de blocs.",
            fixes: [
              "Utiliser un mode AEAD : AES-GCM ou ChaCha20-Poly1305, via une bibliothèque de haut niveau.",
              "Ne jamais choisir le mode par défaut d'une API bas niveau sans le vérifier (certaines utilisent ECB si aucun mode n'est précisé).",
              "Pour les mots de passe, ne pas chiffrer du tout : utiliser une fonction de hachage dédiée (Argon2id).",
            ],
            detect: "Revue de code et analyse statique (recherche de `AES/ECB`, `MODE_ECB`, `Cipher.getInstance(\"AES\")` en Java, qui choisit ECB par défaut) ; blocs de 16 octets répétés dans des données chiffrées.",
            example: {
              lang: 'python',
              bad: `from Crypto.Cipher import AES
cipher = AES.new(key, AES.MODE_ECB)
ct = cipher.encrypt(pad(data, 16))   # motifs visibles, aucune intégrité`,
              good: `import os
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

aesgcm = AESGCM(key)                 # clé de 256 bits issue d'un KMS
nonce = os.urandom(12)               # 96 bits, unique pour chaque message
ct = aesgcm.encrypt(nonce, data, b"facture:v1")   # données associées authentifiées
stocke(nonce + ct)`,
            },
            refs: ['CWE-327 : Use of a Broken or Risky Cryptographic Algorithm'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Adobe, 2013 : des mots de passe chiffrés en ECB',
          text: "La fuite d'Adobe a exposé environ 150 millions de comptes. Les mots de passe n'étaient pas hachés mais chiffrés en **3DES-ECB** avec une seule clé. Les mots de passe identiques produisaient des chiffrés identiques, et les indices de mot de passe stockés en clair à côté ont permis de deviner les plus courants sans jamais casser la clé.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'crypto-reutilisation-nonce',
            name: 'Réutilisation de nonce (AES-GCM, AES-CTR, ChaCha20)',
            severity: 'Critique',
            summary: "Le même couple clé/nonce sert à chiffrer deux messages différents dans un mode à flux.",
            why: "Ces modes produisent un flux pseudo-aléatoire qui dépend uniquement de la clé et du nonce, puis le combinent au message par XOR. Même clé et même nonce donnent le même flux.",
            exploit: "En combinant par XOR les deux chiffrés, l'attaquant élimine le flux et obtient le XOR des deux messages clairs ; avec une partie connue de l'un, il retrouve l'autre. En GCM, la réutilisation permet en plus de retrouver la clé d'authentification interne et de forger des messages acceptés comme authentiques.",
            impact: "Perte de confidentialité des messages concernés et, en GCM, perte totale d'intégrité pour la clé.",
            fixes: [
              "Générer un nonce de 96 bits aléatoire par message avec un générateur cryptographique, et changer de clé bien avant 2^32 messages chiffrés avec la même clé (recommandation du NIST SP 800-38D).",
              "Ou utiliser un compteur strictement croissant et persistant, jamais réinitialisé après un redémarrage.",
              "Préférer un mode résistant à la réutilisation (AES-GCM-SIV) ou XChaCha20-Poly1305 (nonce de 192 bits, aléatoire sans risque pratique de collision) quand l'unicité est difficile à garantir.",
            ],
            detect: "Revue de code : nonce constant, dérivé d'un horodatage à la seconde ou d'un compteur non persistant ; contrôle en production de l'unicité des nonces stockés avec les chiffrés.",
            example: {
              lang: 'python',
              bad: `NONCE = b"\\x00" * 12            # constant : catastrophique dès le 2e message
ct = AESGCM(key).encrypt(NONCE, data, None)`,
              good: `nonce = os.urandom(12)             # nouveau nonce aléatoire à chaque appel
ct = AESGCM(key).encrypt(nonce, data, None)
# ou, si l'unicité ne peut pas être garantie :
# from cryptography.hazmat.primitives.ciphers.aead import AESGCMSIV`,
            },
            refs: ['CWE-323 : Reusing a Nonce, Key Pair in Encryption', 'NIST SP 800-38D (GCM)', 'RFC 8452 (AES-GCM-SIV)'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'KRACK, 2017 : forcer la réutilisation de nonce dans WPA2',
          text: "Le chercheur Mathy Vanhoef a montré qu'en rejouant un message de la poignée de main WPA2, un attaquant à portée radio pouvait forcer un client à réinstaller une clé déjà utilisée, remettant ses compteurs de nonce à zéro. Le protocole était prouvé sûr sur le papier ; c'est la réutilisation de nonce induite par la machine à états qui le cassait.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'crypto-cle-en-dur',
            name: 'Clé de chiffrement codée en dur',
            severity: 'Critique',
            summary: "La clé est écrite dans le code source, un fichier de configuration versionné ou une image de conteneur.",
            why: "C'est la solution la plus simple pour faire fonctionner le chiffrement. Mais le code est copié, versionné, partagé, décompilé : la clé devient connue de tous ceux qui y ont accès.",
            exploit: "L'attaquant récupère la clé dans un dépôt Git (y compris dans l'historique), un binaire décompilé ou une image publiée, puis déchiffre toutes les données protégées par cette clé.",
            impact: "Tout le chiffrement devient inutile, souvent pour toutes les installations du produit qui partagent la même clé.",
            fixes: [
              "Stocker les clés dans un KMS ou un HSM et utiliser le chiffrement d'enveloppe : une clé de données par objet, elle-même chiffrée par une clé maîtresse qui ne quitte jamais le KMS.",
              "Injecter les secrets à l'exécution via un gestionnaire de secrets (Vault, gestionnaires des fournisseurs cloud).",
              "Prévoir la rotation des clés dès la conception (identifiant de version de clé stocké avec chaque chiffré).",
              "Si une clé a été publiée, la considérer compromise : la révoquer et rechiffrer, la supprimer de l'historique ne suffit pas.",
            ],
            detect: "Analyse des dépôts et de l'historique avec un outil de recherche de secrets (gitleaks, trufflehog) en CI ; protection en amont par crochet de pré-validation (pre-commit).",
            refs: ['CWE-321 : Use of Hard-coded Cryptographic Key', 'CWE-798 : Use of Hard-coded Credentials'],
          },
        },
        {
          type: 'check',
          question: {
            q: "Deux messages ont été chiffrés en AES-CTR avec la même clé et le même nonce. Vous connaissez le contenu du premier. Que pouvez-vous obtenir ?",
            options: ['Rien sans la clé', 'Le second message en clair', 'La clé AES', 'Seulement la longueur du second message'],
            answer: 1,
            explain: "C1 XOR C2 = P1 XOR P2 ; connaissant P1, on obtient P2. La clé AES elle-même n'est pas révélée, mais elle n'est plus nécessaire.",
          },
        },
      ],
      keyPoints: [
        "AES et ChaCha20 sont sûrs ; la sécurité réelle dépend du mode et de la gestion des clés et nonces.",
        "ECB est à proscrire ; utilisez un mode AEAD (AES-GCM, ChaCha20-Poly1305).",
        "Un nonce ne doit jamais être réutilisé avec la même clé : en GCM, cela casse aussi l'intégrité.",
        "Les clés vivent dans un KMS ou un HSM, jamais dans le code.",
      ],
      quiz: [
        {
          q: "Quel mode garantit à la fois confidentialité et intégrité ?",
          options: ['ECB', 'CBC', 'CTR', 'GCM'],
          answer: 3,
          explain: "GCM est un mode AEAD : il produit un tag d'authentification. CBC et CTR n'assurent que la confidentialité et doivent être complétés par un MAC.",
        },
        {
          q: "Selon le principe de Kerckhoffs, où doit résider la sécurité d'un système de chiffrement ?",
          options: ["Dans le secret de l'algorithme", 'Uniquement dans le secret de la clé', 'Dans la longueur du message', 'Dans le nombre de tours de chiffrement'],
          answer: 1,
          explain: "L'algorithme est supposé connu de l'attaquant. Un algorithme secret n'a pas été éprouvé et donne une fausse assurance.",
        },
        {
          q: "Une image chiffrée laisse encore deviner la silhouette du sujet. Quel mode a probablement été utilisé ?",
          options: ['ECB', 'GCM', 'ChaCha20-Poly1305', 'CBC avec IV aléatoire'],
          answer: 0,
          explain: "En ECB, les zones de couleur uniforme produisent des blocs chiffrés identiques, ce qui conserve les contours. Les autres modes rendent le chiffré indiscernable du hasard.",
        },
        {
          q: "Une clé AES a été poussée par erreur dans un dépôt Git public, puis supprimée par un nouveau commit une heure plus tard. Que faites-vous ?",
          options: [
            "Rien, elle a été supprimée",
            "Réécrire l'historique Git et considérer l'incident clos",
            "Considérer la clé compromise : la révoquer, en générer une nouvelle et rechiffrer les données",
            "Rendre le dépôt privé",
          ],
          answer: 2,
          explain: "Des robots surveillent en continu les dépôts publics : une heure suffit pour qu'elle soit copiée. Nettoyer l'historique est utile mais ne rend pas la clé à nouveau secrète.",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      id: 'hachage-mots-de-passe',
      title: 'Fonctions de hachage et stockage des mots de passe',
      minutes: 18,
      objectives: [
        "Connaître les propriétés d'une fonction de hachage cryptographique",
        'Comprendre pourquoi SHA-256 ne convient pas aux mots de passe et choisir Argon2id, scrypt ou bcrypt',
        'Utiliser correctement sel, poivre et comparaison en temps constant',
      ],
      blocks: [
        {
          type: 'p',
          text: "Une fonction de hachage transforme une entrée de taille quelconque en une empreinte de taille fixe (256 bits pour SHA-256). Elle est déterministe, et la moindre modification de l'entrée change environ la moitié des bits de sortie : c'est l'**effet avalanche**. Un hachage n'est pas un chiffrement : il n'existe pas de clé pour revenir en arrière.",
        },
        {
          type: 'list',
          items: [
            "**Résistance à la préimage** : à partir d'une empreinte, impossible de retrouver une entrée qui la produit.",
            "**Résistance à la seconde préimage** : à partir d'une entrée, impossible d'en trouver une autre de même empreinte.",
            "**Résistance aux collisions** : impossible de trouver deux entrées quelconques de même empreinte.",
          ],
        },
        {
          type: 'widget',
          id: 'hash-lab',
          caption: "Modifiez un seul caractère et observez l'effet avalanche ; ajoutez un sel et constatez que deux mots de passe identiques ne donnent plus la même empreinte.",
        },
        {
          type: 'table',
          head: ['Fonction', 'Statut', 'Usage'],
          rows: [
            ['MD5', 'Collisions triviales depuis 2004', 'Aucun usage de sécurité'],
            ['SHA-1', 'Collision pratique publiée en 2017 (SHAttered)', 'À retirer des signatures et certificats'],
            ['SHA-256, SHA-3', 'Sûres', "Intégrité, signatures, HMAC ; trop rapides pour les mots de passe"],
            ['bcrypt', 'Sûre, lente et paramétrable', 'Mots de passe (limite de 72 octets en entrée)'],
            ['scrypt', 'Sûre, coûteuse en mémoire', 'Mots de passe, dérivation de clés'],
            ['Argon2id', 'Lauréate de la Password Hashing Competition (2015), RFC 9106', 'Premier choix pour les mots de passe'],
          ],
        },
        {
          type: 'h',
          text: 'Pourquoi un hachage rapide est un défaut pour les mots de passe',
        },
        {
          type: 'p',
          text: "Après une fuite de base, l'attaquant teste hors ligne des milliards de candidats (dictionnaires, mots de passe déjà fuités, variantes) en calculant leur empreinte. Une carte graphique calcule des milliards de SHA-256 par seconde. Une fonction **délibérément lente et gourmande en mémoire** comme Argon2id ramène ce rythme à quelques milliers d'essais par seconde, tout en restant imperceptible pour un utilisateur qui se connecte.",
        },
        {
          type: 'terms',
          items: [
            { term: 'Sel (salt)', def: "Valeur aléatoire unique par mot de passe, stockée avec l'empreinte, qui empêche les tables précalculées et rend identiques mots de passe indiscernables." },
            { term: 'Poivre (pepper)', def: "Secret global ajouté au calcul (souvent via un HMAC), stocké hors de la base de données, par exemple dans un HSM ou un gestionnaire de secrets." },
            { term: 'Rainbow table', def: "Table précalculée d'empreintes permettant d'inverser rapidement des hachages non salés." },
            { term: 'HMAC', def: "Code d'authentification de message construit sur une fonction de hachage et une clé secrète : prouve l'intégrité et l'origine." },
            { term: 'Credential stuffing', def: "Réutilisation automatisée de couples identifiant/mot de passe fuités sur d'autres services." },
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'crypto-mdp-hachage-rapide',
            name: 'Mots de passe hachés avec une fonction rapide ou sans sel',
            severity: 'Critique',
            summary: "Les mots de passe sont stockés sous forme de MD5, SHA-1 ou SHA-256, parfois sans sel.",
            why: "Ces fonctions sont conçues pour être rapides. Sans sel, des mots de passe identiques ont la même empreinte et des tables précalculées s'appliquent directement.",
            exploit: "Après le vol de la base, l'attaquant lance une attaque hors ligne sur GPU avec des listes de mots de passe déjà fuités et des règles de transformation. La majorité des mots de passe humains tombent en quelques heures.",
            impact: "Récupération des mots de passe en clair, réutilisés ensuite sur d'autres services (credential stuffing) : la fuite déborde largement du site d'origine.",
            fixes: [
              "Utiliser **Argon2id** (repère OWASP : 19 Mio de mémoire, 2 itérations, parallélisme 1, à augmenter selon le matériel) ; à défaut scrypt ou bcrypt avec un facteur de coût d'au moins 10.",
              "Laisser la bibliothèque générer un sel aléatoire unique et l'encoder dans l'empreinte.",
              "Ajouter un poivre stocké hors de la base pour qu'une fuite de la seule base ne suffise pas.",
              "Migrer les anciennes empreintes : rehacher à la prochaine connexion réussie, ou envelopper immédiatement l'ancienne empreinte dans Argon2id.",
            ],
            detect: "Revue du schéma de base (colonnes de 32 ou 64 caractères hexadécimaux = MD5 ou SHA-256 brut) et du code d'inscription ; tests de conformité sur les empreintes produites.",
            example: {
              lang: 'python',
              bad: `import hashlib
empreinte = hashlib.sha256(mot_de_passe.encode()).hexdigest()   # rapide, sans sel`,
              good: `from argon2 import PasswordHasher

ph = PasswordHasher(time_cost=2, memory_cost=19456, parallelism=1)  # Argon2id
empreinte = ph.hash(mot_de_passe)        # sel aléatoire inclus dans le résultat

# Vérification à la connexion
ph.verify(empreinte, saisie)             # lève une exception si incorrect
if ph.check_needs_rehash(empreinte):     # paramètres renforcés depuis le stockage
    empreinte = ph.hash(saisie)`,
            },
            refs: ['CWE-916 : Use of Password Hash With Insufficient Computational Effort', 'CWE-759 : Use of a One-Way Hash without a Salt', 'RFC 9106 : Argon2'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'LinkedIn, 2012 : SHA-1 sans sel',
          text: "En 2012, environ 6,5 millions d'empreintes de mots de passe LinkedIn ont été publiées ; elles étaient en SHA-1 sans sel, et une grande partie a été retrouvée en quelques jours. En 2016, il est apparu que la fuite concernait en réalité plus de 117 millions de comptes. Ces mots de passe ont alimenté pendant des années des attaques par credential stuffing.",
        },
        {
          type: 'widget',
          id: 'password-entropy',
          caption: "Mesurez l'entropie d'un mot de passe et le temps de cassage estimé selon la fonction de stockage utilisée.",
        },
        {
          type: 'p',
          text: "Côté politique de mots de passe, la révision 4 du NIST SP 800-63B (2025) privilégie la longueur aux règles de composition : 15 caractères minimum pour un mot de passe utilisé comme facteur unique, pas de renouvellement périodique imposé sans raison, et vérification systématique contre les listes de mots de passe compromis.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'crypto-comparaison-temps-variable',
            name: 'Comparaison de secrets en temps variable',
            severity: 'Moyenne',
            summary: "Un HMAC, un jeton ou une signature est comparé avec l'opérateur d'égalité standard, qui s'arrête au premier octet différent.",
            why: "Le temps de réponse dépend du nombre d'octets corrects en tête : il révèle une information sur la valeur attendue.",
            exploit: "En mesurant statistiquement le temps de réponse sur de nombreuses requêtes, l'attaquant devine la valeur attendue octet par octet, au lieu de tout l'espace de recherche d'un coup.",
            impact: "Forgeage d'un HMAC ou d'un jeton valide sans connaître la clé.",
            fixes: [
              "Comparer les secrets avec une fonction à temps constant (`hmac.compare_digest` en Python, `crypto.timingSafeEqual` en Node.js, `MessageDigest.isEqual` en Java).",
              "Utiliser les fonctions de vérification fournies par les bibliothèques (elles le font déjà) plutôt que recalculer et comparer soi-même.",
              "Limiter le nombre de tentatives par client pour rendre les mesures statistiques impraticables.",
            ],
            detect: "Revue de code et règles d'analyse statique signalant les comparaisons `==` sur des variables nommées signature, hmac, token ou digest.",
            example: {
              lang: 'python',
              bad: `attendu = hmac.new(cle, message, hashlib.sha256).hexdigest()
if attendu == signature_recue:          # s'arrête au premier octet différent
    accepter()`,
              good: `attendu = hmac.new(cle, message, hashlib.sha256).hexdigest()
if hmac.compare_digest(attendu, signature_recue):   # temps constant
    accepter()`,
            },
            refs: ['CWE-208 : Observable Timing Discrepancy'],
          },
        },
        {
          type: 'check',
          question: {
            q: "Deux utilisateurs choisissent le même mot de passe. Avec Argon2id et un sel aléatoire par utilisateur, que contiendra la base ?",
            options: ['Deux empreintes identiques', 'Deux empreintes différentes', 'Une seule empreinte partagée', 'Le mot de passe chiffré'],
            answer: 1,
            explain: "Le sel unique rend chaque calcul différent : un attaquant ne peut ni repérer les doublons ni attaquer tous les comptes en une seule passe.",
          },
        },
      ],
      keyPoints: [
        "Un hachage n'est pas réversible ; MD5 et SHA-1 sont cassés pour les collisions.",
        "SHA-256 convient à l'intégrité, pas aux mots de passe : il est trop rapide.",
        "Mots de passe : Argon2id (ou scrypt, bcrypt), sel unique, poivre hors base.",
        "Comparer les secrets en temps constant.",
        "Politique moderne : longueur, vérification contre les fuites, pas de rotation arbitraire.",
      ],
      quiz: [
        {
          q: "À quoi sert principalement le sel dans le stockage des mots de passe ?",
          options: [
            "À rendre le calcul plus lent",
            "À chiffrer le mot de passe",
            "À empêcher les tables précalculées et rendre uniques les empreintes de mots de passe identiques",
            "À remplacer la MFA",
          ],
          answer: 2,
          explain: "Le sel rend chaque empreinte unique et invalide les tables précalculées. La lenteur, elle, vient du coût paramétré de la fonction (Argon2id, bcrypt).",
        },
        {
          q: "Où doit être stocké le poivre ?",
          options: [
            "Dans une colonne à côté de l'empreinte",
            "Hors de la base de données, par exemple dans un HSM ou un gestionnaire de secrets",
            "Dans le cookie de session",
            "Dans le code JavaScript du client",
          ],
          answer: 1,
          explain: "Le poivre n'a d'intérêt que s'il n'est pas volé avec la base. Stocké à côté de l'empreinte, il serait aussi exposé que le sel.",
        },
        {
          q: "Pourquoi bcrypt est-il problématique pour une phrase de passe de 100 caractères ?",
          options: [
            "Il refuse les espaces",
            "Il est trop rapide",
            "Il n'utilise pas de sel",
            "Il ne prend en compte que les 72 premiers octets",
          ],
          answer: 3,
          explain: "bcrypt tronque silencieusement l'entrée à 72 octets : la fin de la phrase de passe n'a aucun effet. Argon2id n'a pas cette limite.",
        },
        {
          q: "Une équipe veut migrer 2 millions d'empreintes SHA-1 sans attendre que tous les utilisateurs se reconnectent. Quelle méthode ?",
          options: [
            "Envelopper immédiatement chaque empreinte : stocker Argon2id(SHA-1(mot de passe)) et adapter la vérification",
            "Déchiffrer les empreintes SHA-1 puis les rehacher",
            "Garder SHA-1 en ajoutant un sel",
            "Supprimer tous les comptes",
          ],
          answer: 0,
          explain: "On applique Argon2id sur l'ancienne empreinte, sans connaître les mots de passe ; on passe ensuite à Argon2id direct à la prochaine connexion. Une empreinte ne se « déchiffre » pas.",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      id: 'asymetrique-signatures',
      title: 'Cryptographie asymétrique, échange de clés et signatures',
      minutes: 17,
      objectives: [
        'Distinguer chiffrement, échange de clés et signature asymétriques',
        "Expliquer Diffie-Hellman et la confidentialité persistante (forward secrecy)",
        'Reconnaître les erreurs de vérification de signature',
      ],
      blocks: [
        {
          type: 'p',
          text: "Chaque participant possède une **paire de clés** : une clé publique, diffusée librement, et une clé privée, gardée secrète. Ce qui est chiffré avec la clé publique ne se déchiffre qu'avec la clé privée ; ce qui est signé avec la clé privée se vérifie avec la clé publique. L'asymétrique est lent : en pratique, il sert à établir une clé symétrique et à signer, pas à chiffrer de gros volumes.",
        },
        {
          type: 'table',
          head: ['Usage', 'Algorithmes actuels', 'Taille pour environ 128 bits de sécurité'],
          rows: [
            ['Échange de clés', 'ECDHE (X25519, P-256), ML-KEM en hybride', 'Courbe de 256 bits'],
            ['Signature', 'Ed25519, ECDSA P-256, RSA-PSS', 'RSA 3072 bits ou courbe de 256 bits'],
            ['Chiffrement', 'RSA-OAEP (rare en pratique)', 'RSA 3072 bits'],
          ],
        },
        {
          type: 'steps',
          title: 'Diffie-Hellman en quatre étapes',
          items: [
            { title: 'Paramètres publics', text: "Alice et Bob s'accordent sur un groupe et un générateur g (ou une courbe elliptique), connus de tous." },
            { title: 'Secrets éphémères', text: "Alice tire un secret a et envoie g^a ; Bob tire b et envoie g^b. Un observateur voit g^a et g^b." },
            { title: 'Secret partagé', text: "Alice calcule (g^b)^a, Bob calcule (g^a)^b : ils obtiennent la même valeur g^ab, que l'observateur ne peut pas calculer à partir de g^a et g^b." },
            { title: 'Authentification', text: "DH seul ne dit pas à qui l'on parle : sans signature ou certificat, un attaquant au milieu ferait un échange avec chacun. En TLS, le serveur signe l'échange avec la clé de son certificat." },
          ],
        },
        {
          type: 'terms',
          items: [
            { term: 'Clé privée', def: "Moitié secrète d'une paire de clés ; sa compromission permet de déchiffrer ou de signer au nom de son propriétaire." },
            { term: 'Signature numérique', def: "Valeur calculée avec la clé privée sur l'empreinte d'un message, vérifiable par tous avec la clé publique : prouve l'origine et l'intégrité." },
            { term: 'ECDHE', def: "Diffie-Hellman éphémère sur courbe elliptique : une nouvelle paire de clés est générée pour chaque session." },
            { term: 'Forward secrecy', def: "Confidentialité persistante : la compromission future de la clé à long terme ne permet pas de déchiffrer les sessions passées." },
            { term: 'Padding (asymétrique)', def: "Mise en forme du message avant l'opération RSA (OAEP pour le chiffrement, PSS pour la signature), indispensable à la sécurité." },
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'crypto-absence-forward-secrecy',
            name: 'Échange de clés RSA statique (absence de forward secrecy)',
            severity: 'Élevée',
            summary: "Le serveur TLS accepte des suites où la clé de session est chiffrée avec la clé RSA du certificat (suites `TLS_RSA_WITH_*`), sans échange éphémère.",
            why: "La même clé privée protège toutes les sessions : quiconque l'obtient un jour peut déchiffrer tout le trafic enregistré par le passé.",
            exploit: "Un attaquant enregistre le trafic chiffré pendant des mois, puis obtient la clé privée (vol de serveur, fuite mémoire comme Heartbleed, saisie). Il déchiffre alors l'ensemble des sessions archivées. Ces suites exposent aussi aux attaques de type Bleichenbacher (ROBOT, 2017).",
            impact: "Perte rétroactive de confidentialité de tout le trafic passé.",
            fixes: [
              "Activer TLS 1.3, où l'échange éphémère (ECDHE ou hybride post-quantique) est obligatoire.",
              "En TLS 1.2, n'autoriser que des suites ECDHE avec AEAD et retirer toutes les suites `TLS_RSA_*`.",
              "Renouveler régulièrement les clés de certificat et les protéger (HSM pour les services critiques).",
            ],
            detect: "Analyse de la configuration TLS exposée (testssl.sh, sslyze, nmap `--script ssl-enum-ciphers`) à la recherche de suites sans ECDHE.",
            refs: ['CWE-327 : Use of a Broken or Risky Cryptographic Algorithm', 'RFC 8446 : TLS 1.3', 'ROBOT (Return Of Bleichenbacher\'s Oracle Threat), 2017'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'crypto-signature-mal-verifiee',
            name: 'Vérification de signature absente ou contournable',
            severity: 'Critique',
            summary: "Une application accepte un message, une mise à jour ou un jeton dont la signature n'est pas vérifiée correctement.",
            why: "La vérification est omise, son résultat est ignoré, l'algorithme est choisi par le message lui-même, ou l'implémentation accepte des valeurs dégénérées.",
            exploit: "L'attaquant fournit un message modifié avec une signature absente, invalide ou construite de façon à satisfaire une vérification défaillante, et le système le traite comme authentique.",
            impact: "Falsification d'identité, de jetons d'authentification ou de mises à jour : la signature, censée tout garantir, ne garantit plus rien.",
            fixes: [
              "Imposer côté vérificateur l'algorithme et la clé attendus ; ne jamais les lire depuis le message à vérifier.",
              "Refuser par défaut : toute erreur ou exception de vérification entraîne le rejet.",
              "Utiliser des bibliothèques maintenues et à jour, et des algorithmes peu sujets aux erreurs (Ed25519 plutôt qu'ECDSA quand c'est possible).",
              "Écrire des tests négatifs : signature vide, signature d'un autre message, clé différente, valeurs nulles.",
            ],
            detect: "Tests automatisés avec signatures invalides dans la CI ; suivi des avis de sécurité des bibliothèques cryptographiques utilisées.",
            refs: ['CWE-347 : Improper Verification of Cryptographic Signature', 'CVE-2022-21449 : Psychic Signatures (Java)'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Psychic Signatures, 2022',
          text: "Dans Java 15 à 18, la réécriture de la vérification ECDSA omettait de contrôler que les valeurs r et s de la signature étaient non nulles. Une signature composée de zéros était acceptée pour n'importe quel message et n'importe quelle clé (**CVE-2022-21449**), ce qui permettait de forger des jetons ou des assertions d'authentification signés en ECDSA.",
        },
        {
          type: 'callout',
          variant: 'warn',
          title: 'Ne jamais utiliser RSA « brut »',
          text: "RSA sans padding (textbook RSA) est déterministe et malléable : on peut multiplier un chiffré pour obtenir un clair prévisible. Le padding PKCS#1 v1.5 en chiffrement est exposé aux oracles de Bleichenbacher. Utilisez OAEP pour chiffrer, PSS ou Ed25519 pour signer, via une bibliothèque de haut niveau.",
        },
        {
          type: 'check',
          question: {
            q: "Un attaquant a enregistré en 2024 le trafic TLS 1.3 d'un serveur. En 2026, il vole la clé privée du certificat. Peut-il déchiffrer le trafic de 2024 ?",
            options: [
              "Oui, la clé privée déchiffre tout le trafic",
              "Non, car les clés de session provenaient d'un échange éphémère (ECDHE) effacé après chaque session",
              "Oui, mais seulement les en-têtes HTTP",
              "Non, car le certificat a expiré",
            ],
            answer: 1,
            explain: "En TLS 1.3, la clé du certificat ne sert qu'à signer l'échange ; les secrets éphémères ne sont jamais stockés. C'est la forward secrecy. L'expiration du certificat ne joue aucun rôle.",
          },
        },
      ],
      keyPoints: [
        "Clé publique pour chiffrer ou vérifier, clé privée pour déchiffrer ou signer.",
        "Diffie-Hellman établit un secret commun, mais doit être authentifié (signature) pour résister à l'interception.",
        "L'échange éphémère (ECDHE) apporte la forward secrecy ; TLS 1.3 l'impose.",
        "Une vérification de signature se fait avec un algorithme et une clé imposés par le vérificateur, et échoue par défaut.",
      ],
      quiz: [
        {
          q: "Pour qu'Alice prouve qu'elle est l'auteure d'un document, avec quelle clé signe-t-elle ?",
          options: ['La clé publique de Bob', 'Sa clé publique', 'Sa clé privée', 'Une clé symétrique partagée'],
          answer: 2,
          explain: "Seule Alice possède sa clé privée : une signature produite avec elle est vérifiable par tous avec sa clé publique. Une clé partagée ne prouve rien vis-à-vis d'un tiers.",
        },
        {
          q: "Pourquoi un échange Diffie-Hellman non authentifié est-il vulnérable ?",
          options: [
            "Parce qu'un attaquant au milieu peut mener un échange distinct avec chaque partie",
            "Parce que g^ab peut être calculé à partir de g^a et g^b",
            "Parce que les paramètres sont secrets",
            "Parce qu'il n'utilise pas de nombres premiers",
          ],
          answer: 0,
          explain: "DH protège contre l'observation passive, pas contre l'usurpation : rien ne lie g^b à Bob. La signature de l'échange par le serveur (certificat) comble ce manque.",
        },
        {
          q: "Quelle configuration TLS 1.2 apporte la forward secrecy ?",
          options: ['TLS_RSA_WITH_AES_128_CBC_SHA', 'TLS_RSA_WITH_AES_256_GCM_SHA384', 'TLS_RSA_WITH_3DES_EDE_CBC_SHA', 'TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256'],
          answer: 3,
          explain: "ECDHE indique un échange éphémère ; RSA n'y sert qu'à signer. Les suites TLS_RSA_* transportent la clé de session chiffrée par la clé du certificat.",
        },
        {
          q: "Une API lit le champ `alg` d'un jeton pour savoir comment vérifier sa signature. Quel est le risque ?",
          options: [
            "Aucun, c'est le fonctionnement prévu",
            "L'attaquant choisit un algorithme plus faible, voire aucun, et fait accepter un jeton forgé",
            "Le jeton devient plus lent à vérifier",
            "Les clés publiques sont exposées",
          ],
          answer: 1,
          explain: "Laisser le message choisir sa propre méthode de vérification donne la main à l'attaquant. Le vérificateur doit imposer l'algorithme et la clé.",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      id: 'pki-tls',
      title: 'PKI, certificats X.509 et TLS 1.3',
      minutes: 18,
      objectives: [
        "Décrire une chaîne de confiance et le contenu d'un certificat X.509",
        'Suivre les étapes de la poignée de main TLS 1.3',
        'Configurer TLS correctement et valider les certificats côté client',
      ],
      blocks: [
        {
          type: 'p',
          text: "Une clé publique ne vaut que si l'on sait à qui elle appartient. Une **PKI** (infrastructure à clés publiques) résout ce problème : une **autorité de certification** (AC) signe un certificat qui lie une clé publique à une identité (un nom de domaine, par exemple). Le client fait confiance à quelques AC racines préinstallées dans son magasin de confiance ; celles-ci signent des AC intermédiaires, qui signent les certificats des serveurs.",
        },
        {
          type: 'table',
          head: ['Champ X.509', 'Rôle', 'Contrôle attendu'],
          rows: [
            ['Subject Alternative Name (SAN)', 'Noms de domaine couverts', 'Doit correspondre au nom demandé ; le champ CN seul n\'est plus utilisé'],
            ['Issuer', "AC qui a signé", 'Doit mener, par la chaîne, à une racine de confiance'],
            ['Validity (Not Before / Not After)', 'Période de validité', 'Date courante comprise dans la période'],
            ['Basic Constraints', 'Indique si le certificat est une AC', '`CA:FALSE` pour un certificat de serveur'],
            ['Key Usage / Extended Key Usage', 'Usages autorisés', '`serverAuth` pour un serveur TLS'],
            ['Signature Algorithm', 'Algorithme de signature de l\'AC', 'Pas de SHA-1 ni de MD5'],
          ],
        },
        {
          type: 'terms',
          items: [
            { term: 'Autorité de certification (AC)', def: "Entité de confiance qui vérifie une identité et signe le certificat correspondant." },
            { term: 'CSR', def: "Certificate Signing Request : demande contenant la clé publique et l'identité, signée par la clé privée du demandeur, envoyée à l'AC." },
            { term: 'Révocation (CRL, OCSP)', def: "Mécanismes pour invalider un certificat avant son expiration, par exemple après le vol de sa clé privée." },
            { term: 'Certificate Transparency', def: "Journaux publics où les AC enregistrent tous les certificats émis, ce qui permet de détecter une émission frauduleuse." },
            { term: 'CAA', def: "Enregistrement DNS qui indique quelles AC sont autorisées à émettre des certificats pour un domaine." },
          ],
        },
        {
          type: 'steps',
          title: 'Poignée de main TLS 1.3 (un aller-retour)',
          items: [
            { title: 'ClientHello', text: "Le client annonce les versions et suites supportées, le nom du serveur visé (SNI) et envoie directement sa part d'échange de clés (`key_share`, par exemple X25519 ou X25519MLKEM768)." },
            { title: 'ServerHello', text: "Le serveur choisit la suite et renvoie sa propre `key_share`. Les deux côtés calculent le secret partagé : tout ce qui suit est chiffré." },
            { title: 'Certificate et CertificateVerify', text: "Le serveur envoie son certificat, puis signe l'ensemble de la poignée de main avec sa clé privée : il prouve qu'il détient la clé et que personne n'a modifié l'échange." },
            { title: 'Finished', text: "Chaque côté envoie un MAC de toute la poignée de main. Le client vérifie la chaîne de certificats, le nom et la signature, puis les données applicatives circulent." },
          ],
        },
        {
          type: 'callout',
          variant: 'info',
          title: 'TLS 1.3 a supprimé les options dangereuses',
          text: "Plus d'échange de clés RSA statique, plus de mode CBC, plus de compression, plus de renégociation : seules des suites AEAD (AES-GCM, ChaCha20-Poly1305) et des échanges éphémères restent possibles. Seule réserve : le mode **0-RTT**, qui envoie des données dès le premier message, permet de rejouer ces données ; il ne doit être utilisé que pour des requêtes sans effet de bord.",
        },
        {
          type: 'code',
          lang: 'bash',
          caption: 'Inspecter la configuration TLS et le certificat d\'un serveur que vous administrez',
          code: `# Négocier TLS 1.3 et afficher la chaîne de certificats
openssl s_client -connect www.example.com:443 -servername www.example.com -tls1_3 -showcerts </dev/null

# Lire le contenu d'un certificat (SAN, émetteur, dates, usages)
openssl x509 -in serveur.pem -noout -text

# Vérifier qu'un serveur refuse TLS 1.1 (doit échouer)
openssl s_client -connect www.example.com:443 -tls1_1 </dev/null`,
        },
        {
          type: 'callout',
          variant: 'warn',
          title: 'Cadre légal des tests et de l\'interception',
          text: "Auditer la configuration TLS d'un serveur ou intercepter le trafic d'une application ne se fait que sur vos propres systèmes ou dans le cadre d'une autorisation écrite. L'accès frauduleux à un système (article 323-1 du Code pénal) et l'interception de correspondances émises par voie électronique (article 226-15) sont des délits.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'crypto-validation-certificat-desactivee',
            name: 'Validation de certificat désactivée côté client',
            severity: 'Critique',
            summary: "Un client TLS (application, script, objet connecté) accepte n'importe quel certificat, sans vérifier la chaîne ni le nom.",
            why: "La vérification a été désactivée pour contourner une erreur en développement (certificat autosigné, AC interne non installée) et le code est parti en production.",
            exploit: "Un attaquant en position d'interception (Wi-Fi, ARP spoofing, DNS détourné) présente son propre certificat ; le client l'accepte et l'attaquant lit et modifie tout le trafic, identifiants compris.",
            impact: "TLS ne protège plus rien : interception complète, vol d'identifiants et de jetons d'API, injection de réponses.",
            fixes: [
              "Ne jamais désactiver la vérification : installer l'AC interne dans le magasin de confiance ou la référencer explicitement.",
              "Vérifier systématiquement le nom (SAN) en plus de la chaîne.",
              "Pour les applications mobiles ou embarquées qui parlent à un seul serveur, épingler la clé publique (pinning) avec une clé de secours.",
              "Interdire par règle d'analyse statique les paramètres de désactivation (`verify=False`, `InsecureSkipVerify`, `rejectUnauthorized: false`).",
            ],
            detect: "Analyse statique (Bandit B501, Semgrep), tests d'interception avec un proxy présentant un certificat non fiable : l'application doit refuser la connexion.",
            example: {
              lang: 'python',
              bad: `import requests
r = requests.get("https://api.interne.example", verify=False)   # accepte tout certificat`,
              good: `import requests
# AC interne explicitement approuvée ; chaîne et nom vérifiés
r = requests.get("https://api.interne.example", verify="/etc/pki/ac-interne.pem", timeout=10)`,
            },
            refs: ['CWE-295 : Improper Certificate Validation', 'MITRE ATT&CK T1557 : Adversary-in-the-Middle'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'crypto-tls-obsolete',
            name: 'Versions et suites TLS obsolètes',
            severity: 'Moyenne',
            summary: "Le serveur accepte SSLv3, TLS 1.0 ou 1.1, ou des suites faibles (RC4, 3DES, CBC sans protection, export).",
            why: "Configuration par défaut ancienne ou volonté de compatibilité avec de vieux clients jamais réévaluée.",
            exploit: "Un attaquant en interception force la négociation vers la version ou la suite la plus faible acceptée par les deux parties, puis exploite ses faiblesses connues (POODLE sur SSLv3 en 2014, BEAST, Sweet32 sur 3DES).",
            impact: "Déchiffrement partiel du trafic, notamment des cookies de session.",
            fixes: [
              "N'accepter que TLS 1.2 et 1.3 (TLS 1.0 et 1.1 sont officiellement obsolètes depuis la RFC 8996, 2021).",
              "En TLS 1.2, ne garder que les suites ECDHE avec AES-GCM ou ChaCha20-Poly1305.",
              "Activer HSTS et vérifier la configuration après chaque mise à jour.",
            ],
            detect: "Scan régulier avec testssl.sh ou sslyze ; journaux de négociation TLS pour identifier les clients encore en versions anciennes avant de les couper.",
            example: {
              lang: 'nginx',
              bad: `ssl_protocols SSLv3 TLSv1 TLSv1.1 TLSv1.2;
ssl_ciphers ALL;`,
              good: `ssl_protocols TLSv1.2 TLSv1.3;
ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-CHACHA20-POLY1305:ECDHE-RSA-CHACHA20-POLY1305;
ssl_prefer_server_ciphers off;
add_header Strict-Transport-Security "max-age=63072000; includeSubDomains" always;`,
            },
            refs: ['CWE-326 : Inadequate Encryption Strength', 'RFC 8996 : Deprecating TLS 1.0 and TLS 1.1', 'CVE-2014-3566 : POODLE'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'DigiNotar, 2011 : quand une AC est compromise',
          text: "L'autorité de certification néerlandaise DigiNotar a été piratée ; des centaines de certificats frauduleux ont été émis, dont un pour `*.google.com`, utilisé pour intercepter le trafic Gmail d'internautes iraniens. Les navigateurs ont retiré DigiNotar de leurs magasins de confiance et l'entreprise a fait faillite la même année. L'incident a accéléré la création de Certificate Transparency.",
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Heartbleed, 2014',
          text: "Une erreur de vérification de longueur dans l'extension heartbeat d'OpenSSL (**CVE-2014-0160**) permettait de lire jusqu'à 64 Ko de mémoire du serveur par requête, sans trace, y compris des clés privées de certificats. Des centaines de milliers de certificats ont dû être révoqués et réémis. L'algorithme n'était pas en cause : c'était un bogue d'implémentation en C.",
        },
        {
          type: 'check',
          question: {
            q: "Comment détecter rapidement qu'une AC a émis un certificat pour votre domaine sans votre demande ?",
            options: [
              "En surveillant les journaux Certificate Transparency pour votre domaine",
              "En renouvelant votre certificat chaque semaine",
              "En activant TLS 1.3",
              "En désactivant OCSP",
            ],
            answer: 0,
            explain: "Les navigateurs exigent que les certificats publics soient journalisés dans Certificate Transparency : une surveillance de ces journaux révèle toute émission inattendue. TLS 1.3 ne change rien à l'émission.",
          },
        },
      ],
      keyPoints: [
        "La PKI lie une clé publique à une identité par une chaîne de signatures jusqu'à une racine de confiance.",
        "Un client doit vérifier la chaîne, les dates et le nom (SAN) ; désactiver la vérification annule TLS.",
        "TLS 1.3 : un aller-retour, échange éphémère obligatoire, suites AEAD uniquement ; attention au 0-RTT rejouable.",
        "Certificate Transparency et CAA protègent contre l'émission frauduleuse de certificats.",
      ],
      quiz: [
        {
          q: "Dans TLS 1.3, à quoi sert le message CertificateVerify ?",
          options: [
            "À envoyer la liste des AC de confiance",
            "À chiffrer la clé de session avec RSA",
            "À prouver que le serveur détient la clé privée du certificat en signant la poignée de main",
            "À révoquer le certificat",
          ],
          answer: 2,
          explain: "Le serveur signe le transcript de la poignée de main : il prouve la possession de la clé privée et l'absence de modification. TLS 1.3 n'utilise plus RSA pour transporter la clé de session.",
        },
        {
          q: "Un certificat de serveur porte `CA:TRUE` dans Basic Constraints. Quel est le problème ?",
          options: [
            "Aucun, c'est obligatoire",
            "Il pourrait être utilisé pour signer d'autres certificats si les clients ne le contrôlent pas",
            "Il expire plus vite",
            "Il ne fonctionne qu'en TLS 1.0",
          ],
          answer: 1,
          explain: "Un certificat de serveur ne doit jamais pouvoir agir comme AC. Des failles historiques de clients qui ne contrôlaient pas ce champ ont permis de forger des certificats pour n'importe quel domaine.",
        },
        {
          q: "Pourquoi le mode 0-RTT de TLS 1.3 est-il risqué pour une requête de virement ?",
          options: [
            "Parce qu'il n'est pas chiffré",
            "Parce qu'il désactive la validation du certificat",
            "Parce qu'il utilise SHA-1",
            "Parce que les données 0-RTT peuvent être rejouées par un attaquant",
          ],
          answer: 3,
          explain: "Les données envoyées en 0-RTT sont chiffrées mais ne sont pas protégées contre le rejeu : un attaquant peut les renvoyer. Elles ne doivent porter que des requêtes sans effet de bord.",
        },
        {
          q: "Quel enregistrement DNS limite les AC autorisées à émettre des certificats pour votre domaine ?",
          options: ['CAA', 'MX', 'SPF', 'PTR'],
          answer: 0,
          explain: "L'enregistrement CAA est vérifié par les AC avant émission. SPF concerne l'envoi d'e-mails, MX leur réception.",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      id: 'erreurs-post-quantique',
      title: 'Erreurs de mise en œuvre et cryptographie post-quantique',
      minutes: 18,
      objectives: [
        "Comprendre l'attaque par padding oracle et la faiblesse des générateurs aléatoires",
        'Expliquer la menace quantique et les standards ML-KEM et ML-DSA',
        'Mettre en place la crypto-agilité et préparer la migration',
      ],
      blocks: [
        {
          type: 'p',
          text: "Les algorithmes standards résistent depuis des décennies aux attaques directes. Les compromissions réelles viennent presque toujours de leur mise en œuvre : messages d'erreur trop bavards, aléa prévisible, fuites par le temps de calcul ou la consommation électrique (canaux auxiliaires), mauvaise combinaison de primitives.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'crypto-padding-oracle',
            name: 'Padding oracle (CBC sans authentification)',
            severity: 'Élevée',
            summary: "Le serveur révèle, par un message d'erreur ou un temps de réponse, si le remplissage (padding) d'un message chiffré en CBC est valide.",
            why: "En CBC, modifier un bloc chiffré modifie de manière prévisible le bloc clair suivant. Si le serveur déchiffre avant de vérifier l'intégrité et distingue « padding invalide » des autres erreurs, il devient un oracle.",
            exploit: "L'attaquant modifie octet par octet le bloc précédent et observe la réponse du serveur. Chaque réponse « padding valide » révèle un octet du clair. En quelques centaines de requêtes par octet, il déchiffre le message entier sans connaître la clé, et peut même chiffrer ses propres messages (attaque décrite par Serge Vaudenay en 2002).",
            impact: "Déchiffrement de cookies, de jetons ou de paramètres chiffrés, et falsification de messages acceptés comme légitimes.",
            fixes: [
              "Utiliser un chiffrement authentifié (AES-GCM, ChaCha20-Poly1305) : toute modification est rejetée avant tout déchiffrement exploitable.",
              "Si CBC est imposé : encrypt-then-MAC, en vérifiant le MAC en temps constant avant de déchiffrer.",
              "Renvoyer une erreur unique et indiscernable pour tout échec de déchiffrement ou d'intégrité, en temps constant.",
            ],
            detect: "Nombre élevé de requêtes provenant d'une même source avec des erreurs de déchiffrement sur un même paramètre ; revue de code des chemins d'erreur.",
            refs: ['CWE-649 : Reliance on Obfuscation or Encryption of Security-Relevant Inputs without Integrity Checking', 'CVE-2010-3332 : padding oracle ASP.NET', 'CVE-2014-3566 : POODLE'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'crypto-aleatoire-faible',
            name: 'Générateur aléatoire faible ou prévisible',
            severity: 'Critique',
            summary: "Des clés, nonces, jetons de session ou de réinitialisation sont produits avec un générateur non cryptographique ou mal initialisé.",
            why: "Les générateurs statistiques (`random` en Python, `Math.random` en JavaScript, `rand()` en C) sont conçus pour les simulations : leur état interne se reconstitue à partir de quelques sorties. Un générateur mal initialisé produit un très petit nombre de valeurs possibles.",
            exploit: "L'attaquant observe quelques valeurs (jetons reçus), reconstitue l'état du générateur et prédit les suivantes, ou énumère toutes les clés possibles quand l'espace est réduit.",
            impact: "Prédiction de jetons de session ou de réinitialisation de mot de passe, reconstitution de clés privées.",
            fixes: [
              "Utiliser exclusivement le générateur cryptographique du système : `secrets` en Python, `crypto.getRandomValues` ou `crypto.randomBytes` en JavaScript, `SecureRandom` en Java, `getrandom()` sous Linux.",
              "Préférer des schémas de signature déterministes ou robustes à l'aléa (Ed25519, ECDSA déterministe selon la RFC 6979).",
              "Sur les systèmes embarqués, vérifier la présence et l'initialisation d'une source d'entropie matérielle avant de générer des clés au premier démarrage.",
            ],
            detect: "Revue de code et analyse statique (usage de `random`, `Math.random` pour des valeurs de sécurité) ; tests statistiques et recherche de doublons parmi les clés ou jetons émis.",
            example: {
              lang: 'python',
              bad: `import random, string
jeton = "".join(random.choice(string.ascii_letters) for _ in range(32))   # prévisible`,
              good: `import secrets
jeton = secrets.token_urlsafe(32)   # 256 bits issus du générateur cryptographique du système`,
            },
            refs: ['CWE-338 : Use of Cryptographically Weak Pseudo-Random Number Generator', 'CVE-2008-0166 : OpenSSL Debian'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Debian 2008 et PlayStation 3 2010 : l\'aléa trahi',
          text: "En 2008, un correctif Debian a retiré par erreur la quasi-totalité de l'entropie d'OpenSSL : seules 32 768 clés SSH et SSL distinctes pouvaient être générées par type et taille de clé (**CVE-2008-0166**), toutes énumérables. En 2010, le groupe fail0verflow a montré que Sony signait les logiciels de la PlayStation 3 en ECDSA avec un nonce constant : deux signatures ont suffi pour calculer la clé privée de signature de la console.",
        },
        {
          type: 'h',
          text: 'La menace quantique',
        },
        {
          type: 'p',
          text: "Un ordinateur quantique suffisamment puissant exécutant l'**algorithme de Shor** casserait RSA, Diffie-Hellman et la cryptographie sur courbes elliptiques. L'**algorithme de Grover** ne fait que réduire de moitié la sécurité effective des clés symétriques : AES-256 reste sûr. La menace est déjà actuelle pour les données à longue durée de vie : un adversaire peut enregistrer aujourd'hui pour déchiffrer plus tard (**harvest now, decrypt later**).",
        },
        {
          type: 'table',
          head: ['Standard NIST (août 2024)', 'Ancien nom', 'Usage'],
          rows: [
            ['FIPS 203 : ML-KEM', 'CRYSTALS-Kyber', 'Encapsulation de clé (remplace l\'échange DH / ECDH)'],
            ['FIPS 204 : ML-DSA', 'CRYSTALS-Dilithium', 'Signature généraliste'],
            ['FIPS 205 : SLH-DSA', 'SPHINCS+', 'Signature fondée uniquement sur le hachage, plus lente, très conservatrice'],
            ['FN-DSA (prévu dans la FIPS 206)', 'Falcon', 'Signature compacte'],
            ['HQC (sélectionné en mars 2025)', '-', 'Encapsulation de clé de secours, fondée sur une autre famille mathématique'],
          ],
        },
        {
          type: 'p',
          text: "La transition se fait d'abord en **mode hybride** : on combine un algorithme classique et un algorithme post-quantique, pour rester sûr si l'un des deux s'avère faible. L'échange `X25519MLKEM768` est déjà utilisé par les principaux navigateurs en TLS 1.3, et OpenSSH utilise par défaut un échange hybride post-quantique (`mlkem768x25519-sha256` depuis la version 10.0). L'ANSSI recommande cette approche hybride.",
        },
        {
          type: 'terms',
          items: [
            { term: 'KEM', def: "Key Encapsulation Mechanism : mécanisme qui produit un secret partagé et son encapsulation chiffrée, à la place d'un échange Diffie-Hellman." },
            { term: 'Hybridation', def: "Combinaison d'un algorithme classique et d'un algorithme post-quantique, dont les secrets sont mélangés, pour cumuler leurs garanties." },
            { term: 'Crypto-agilité', def: "Capacité d'un système à changer d'algorithme ou de taille de clé par configuration, sans réécriture majeure." },
            { term: 'CBOM', def: "Cryptographic Bill of Materials : inventaire des algorithmes, clés, certificats et bibliothèques cryptographiques utilisés." },
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'crypto-absence-agilite',
            name: 'Algorithmes figés : absence de crypto-agilité',
            severity: 'Moyenne',
            summary: "Les algorithmes, tailles de clés et formats sont codés en dur dans les applications, protocoles et équipements, rendant toute migration longue et risquée.",
            why: "La cryptographie a été vue comme un choix fait une fois pour toutes ; aucun inventaire n'existe, et les formats de données ne portent pas d'identifiant d'algorithme.",
            exploit: "Il ne s'agit pas d'une attaque directe : lorsqu'un algorithme est cassé ou devient obsolète (SHA-1 hier, RSA et ECC face au quantique demain), l'organisation reste exposée pendant des années faute de pouvoir migrer.",
            impact: "Exposition prolongée à des algorithmes faibles, données à longue durée de vie récoltées dès aujourd'hui pour un déchiffrement futur.",
            fixes: [
              "Construire un inventaire cryptographique (CBOM) : où sont utilisés RSA, ECC, SHA-1, quelles bibliothèques, quels certificats et leur durée de vie.",
              "Versionner les formats : chaque chiffré, signature ou empreinte porte l'identifiant de son algorithme et de sa clé.",
              "Centraliser la cryptographie derrière des bibliothèques et une configuration communes plutôt que des appels dispersés.",
              "Prioriser la migration hybride post-quantique pour les flux transportant des données à protéger plus de 10 ans, et pour les équipements à longue durée de vie.",
            ],
            detect: "Analyse du code, des dépendances et du trafic (versions TLS, suites, tailles de clés) pour alimenter et tenir à jour l'inventaire ; suivi des calendriers de dépréciation (le projet NIST IR 8547 prévoit l'abandon de RSA et ECC à l'horizon 2030-2035).",
            refs: ['CWE-327 : Use of a Broken or Risky Cryptographic Algorithm', 'FIPS 203, FIPS 204, FIPS 205', 'NIST IR 8547 (projet) : transition vers la cryptographie post-quantique'],
          },
        },
        {
          type: 'check',
          question: {
            q: "Une banque chiffre en AES-256 ses archives et échange ses clés en ECDHE. Face à la menace quantique, quel élément est le plus urgent à faire évoluer ?",
            options: [
              "AES-256, cassé par l'algorithme de Grover",
              "L'échange de clés ECDHE, cassé par l'algorithme de Shor, à passer en hybride ML-KEM",
              "Rien, la menace quantique ne concerne que les signatures",
              "La fonction de hachage SHA-256",
            ],
            answer: 1,
            explain: "Shor casse ECDH ; le trafic enregistré aujourd'hui pourrait être déchiffré demain. AES-256 conserve environ 128 bits de sécurité face à Grover.",
          },
        },
      ],
      keyPoints: [
        "Les attaques réelles visent l'implémentation : oracles d'erreur, aléa faible, canaux auxiliaires.",
        "Chiffrement authentifié et erreurs uniformes neutralisent les padding oracles.",
        "Tout secret se génère avec le générateur cryptographique du système (`secrets`, `crypto.getRandomValues`).",
        "Shor casse RSA, DH et ECC ; ML-KEM et ML-DSA (FIPS 203, 204) les remplacent, d'abord en hybride.",
        "La crypto-agilité commence par un inventaire (CBOM) et des formats versionnés.",
      ],
      quiz: [
        {
          q: "Quelle mesure supprime le padding oracle à la racine ?",
          options: [
            "Augmenter la taille de la clé AES",
            "Passer de CBC à un mode AEAD comme AES-GCM",
            "Changer de clé chaque jour",
            "Chiffrer deux fois en CBC",
          ],
          answer: 1,
          explain: "Avec un mode AEAD, tout chiffré modifié échoue à la vérification du tag avant d'exposer le moindre padding. La taille de clé ne joue aucun rôle dans cette attaque.",
        },
        {
          q: "Pourquoi `Math.random()` ne convient-il pas pour générer un jeton de réinitialisation de mot de passe ?",
          options: [
            "Parce qu'il est trop lent",
            "Parce qu'il ne produit que des entiers",
            "Parce que ses sorties sont prédictibles à partir d'un petit nombre d'observations",
            "Parce qu'il n'est pas disponible dans les navigateurs",
          ],
          answer: 2,
          explain: "Les générateurs statistiques ont un état interne reconstituable. Un attaquant qui observe quelques jetons peut prédire les suivants.",
        },
        {
          q: "Que signifie « harvest now, decrypt later » ?",
          options: [
            "Collecter aujourd'hui du trafic chiffré pour le déchiffrer quand un ordinateur quantique sera disponible",
            "Voler des clés aujourd'hui pour les utiliser demain",
            "Chiffrer les sauvegardes plus tard",
            "Récolter des mots de passe par phishing",
          ],
          answer: 0,
          explain: "C'est la raison pour laquelle les données à longue durée de vie doivent être protégées dès maintenant par un échange de clés post-quantique.",
        },
        {
          q: "Quel standard NIST remplace l'échange de clés Diffie-Hellman face à la menace quantique ?",
          options: ['FIPS 204 (ML-DSA)', 'FIPS 205 (SLH-DSA)', 'FIPS 197 (AES)', 'FIPS 203 (ML-KEM)'],
          answer: 3,
          explain: "ML-KEM est un mécanisme d'encapsulation de clé. ML-DSA et SLH-DSA sont des algorithmes de signature, et AES est un chiffrement symétrique.",
        },
      ],
    },
  ],
  exam: [
    {
      q: "Un développeur chiffre les numéros de carte en AES-256-ECB et affirme que « AES-256 est incassable ». Quelle est votre réponse ?",
      options: [
        "Il a raison, la taille de clé suffit",
        "Le mode ECB révèle les répétitions et n'offre aucune intégrité : il faut un mode AEAD comme AES-GCM",
        "Il faut passer à AES-512",
        "Il faut chiffrer deux fois",
      ],
      answer: 1,
      explain: "La primitive est solide mais le mode est défaillant : deux cartes identiques donnent le même chiffré, et les blocs peuvent être manipulés. AES-512 n'existe pas.",
    },
    {
      q: "Un service redémarre souvent et utilise un compteur en mémoire, remis à zéro à chaque démarrage, comme nonce AES-GCM avec une clé fixe. Quel est le risque ?",
      options: [
        "Aucun, le compteur est unique pendant l'exécution",
        "Une baisse de performance",
        "La réutilisation de nonces après chaque redémarrage, qui casse confidentialité et intégrité",
        "Un épuisement de l'entropie du système",
      ],
      answer: 2,
      explain: "Après chaque redémarrage, les mêmes nonces repartent de zéro avec la même clé. En GCM, cela permet de retrouver la clé d'authentification et de forger des messages.",
    },
    {
      q: "Une base de 500 000 comptes fuite. Les empreintes sont en bcrypt (coût 12) avec sel. Quelles actions restent nécessaires ? (plusieurs réponses)",
      options: [
        "Forcer le changement de mot de passe, en priorité pour les comptes à privilèges",
        "Surveiller les tentatives de credential stuffing sur vos services",
        "Aucune, bcrypt rend la fuite sans conséquence",
        "Rendre publiques les empreintes pour transparence",
      ],
      answer: [0, 1],
      explain: "bcrypt ralentit fortement l'attaque mais les mots de passe faibles finiront par tomber. Il faut réinitialiser et surveiller la réutilisation. Considérer la fuite sans conséquence est la principale erreur.",
    },
    {
      q: "Une API vérifie un HMAC avec `if calcule == recu`. Un pentesteur mesure des différences de quelques microsecondes selon la valeur envoyée. Quelle correction ?",
      options: [
        "Passer de HMAC-SHA256 à HMAC-SHA512",
        "Ajouter un sel au HMAC",
        "Chiffrer le HMAC",
        "Utiliser une comparaison en temps constant comme `hmac.compare_digest`",
      ],
      answer: 3,
      explain: "La fuite vient de la comparaison qui s'arrête au premier octet différent. Changer d'algorithme ne modifie pas cette comparaison.",
    },
    {
      q: "Une application mobile bancaire fonctionne parfaitement derrière le proxy d'interception d'un auditeur, sans aucun avertissement. Que concluez-vous ?",
      options: [
        "L'application est bien protégée",
        "La validation du certificat est désactivée ou défaillante : un attaquant en interception lirait tout le trafic",
        "Le proxy utilise TLS 1.3",
        "Le serveur utilise un certificat EV",
      ],
      answer: 1,
      explain: "Le certificat du proxy n'est pas émis par une AC de confiance pour ce domaine ; l'accepter signifie que la vérification ne fonctionne pas. C'est une faille critique.",
    },
    {
      q: "Pourquoi le vol de la clé privée d'un certificat TLS 1.3 ne compromet-il pas le trafic passé, alors qu'il permet bien d'usurper le serveur dans le futur ?",
      options: [
        "Parce que la clé du certificat sert uniquement à signer la poignée de main, tandis que les clés de session proviennent d'un échange éphémère",
        "Parce que le trafic passé est chiffré avec la clé publique",
        "Parce que TLS 1.3 n'utilise pas de certificats",
        "Parce que les sessions passées sont stockées dans le navigateur",
      ],
      answer: 0,
      explain: "La forward secrecy découple authentification et confidentialité. Usurper le serveur reste possible tant que le certificat n'est pas révoqué : d'où la révocation immédiate.",
    },
    {
      q: "Une surveillance Certificate Transparency signale un certificat pour `paiement.votre-domaine.fr` émis par une AC que vous n'utilisez pas. Première action ?",
      options: [
        "Ignorer, les AC émettent parfois des certificats de test",
        "Désactiver HTTPS sur ce sous-domaine",
        "Contacter l'AC pour en obtenir la révocation, enquêter sur l'origine (DNS, compte d'hébergement) et ajouter un enregistrement CAA",
        "Passer à TLS 1.3",
      ],
      answer: 2,
      explain: "Un certificat non demandé signifie soit une émission frauduleuse, soit un contrôle de domaine compromis. Il faut le faire révoquer et comprendre comment la validation a été obtenue.",
    },
    {
      q: "Un objet connecté génère sa paire de clés au premier démarrage en usine. On découvre que plusieurs milliers d'appareils partagent les mêmes clés. Cause la plus probable ?",
      options: [
        "Un algorithme RSA trop court",
        "Une source d'entropie absente ou non initialisée au moment de la génération",
        "Une AC compromise",
        "Un mode ECB",
      ],
      answer: 1,
      explain: "Des appareils identiques, démarrés dans les mêmes conditions sans entropie matérielle, produisent le même état de générateur, donc les mêmes clés. C'est le même mécanisme que l'incident Debian de 2008.",
    },
    {
      q: "Un service web renvoie « 500 : padding invalide » ou « 403 : accès refusé » selon le cookie chiffré reçu. Pourquoi est-ce grave ?",
      options: [
        "Parce que les messages d'erreur sont en anglais",
        "Parce que le code 500 révèle la version du serveur",
        "Parce que le cookie devient trop long",
        "Parce que la différence de réponse constitue un oracle de padding permettant de déchiffrer le cookie",
      ],
      answer: 3,
      explain: "Distinguer l'erreur de padding de l'échec d'autorisation donne à l'attaquant l'information nécessaire pour déchiffrer octet par octet. Erreur unique et chiffrement authentifié sont indispensables.",
    },
    {
      q: "Un hôpital conserve des dossiers médicaux 30 ans et les transmet entre sites via un VPN IPsec en ECDH. Quel est l'argument principal pour une migration post-quantique rapide ?",
      options: [
        "Les dossiers interceptés aujourd'hui pourraient être déchiffrés dans 10 ou 15 ans, alors qu'ils resteront sensibles",
        "AES deviendra inutilisable",
        "IPsec sera interdit",
        "Les certificats expireront",
      ],
      answer: 0,
      explain: "Pour des données à longue durée de vie, la menace « harvest now, decrypt later » est immédiate. L'échange de clés doit passer en hybride (ECDH + ML-KEM).",
    },
    {
      q: "Une équipe veut stocker les mots de passe « de façon réversible pour pouvoir les renvoyer aux utilisateurs qui les oublient ». Que recommandez-vous ?",
      options: [
        "AES-GCM avec une clé dans un HSM",
        "Hacher avec SHA-256 et un sel",
        "Ne jamais stocker de mot de passe réversible : hacher avec Argon2id et proposer une réinitialisation par lien à usage unique",
        "Chiffrer en RSA-OAEP",
      ],
      answer: 2,
      explain: "Un mot de passe réversible est récupérable par quiconque obtient la clé, y compris un administrateur ou un attaquant. La réinitialisation remplace la récupération. SHA-256 est irréversible mais trop rapide.",
    },
    {
      q: "Une bibliothèque de vérification de jetons accepte une signature ECDSA composée uniquement de zéros. De quel type de faille s'agit-il et comment vous protéger ?",
      options: [
        "D'une réutilisation de nonce : changer de générateur aléatoire",
        "D'un padding oracle : passer en GCM",
        "D'une vérification de signature défaillante (comme CVE-2022-21449) : mettre à jour la bibliothèque et ajouter des tests négatifs",
        "D'une absence de forward secrecy : passer à TLS 1.3",
      ],
      answer: 2,
      explain: "La vérification ne contrôle pas que r et s sont non nuls, exactement comme les « Psychic Signatures » de Java. Des tests avec signatures dégénérées auraient révélé le problème.",
    },
  ],
};

export default mod;
