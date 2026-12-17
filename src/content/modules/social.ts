import type { Module } from '../types';

const mod: Module = {
  id: 'social',
  title: 'Ingénierie sociale',
  tagline: "L'attaque la plus rentable ne vise pas la machine, mais la personne devant.",
  description:
    "L'ingénierie sociale exploite des réflexes humains normaux : obéir à l'autorité, aider un collègue, agir vite face à l'urgence. Ce module décortique les leviers psychologiques, le phishing et la fraude au président, les attaques par téléphone, SMS et deepfake, l'intrusion physique, puis les défenses qui fonctionnent réellement : authentification des e-mails, MFA résistante au phishing et procédures de vérification hors bande.",
  category: 'Fondamentaux',
  level: 'Débutant',
  icon: 'user',
  accent: '#f472b6',
  order: 13,
  prerequisites: ['fondamentaux'],
  lessons: [
    // ─────────────────────────────────────────────────────────────
    {
      id: 'leviers-psychologiques',
      title: 'Les leviers psychologiques de la manipulation',
      minutes: 13,
      objectives: [
        "Reconnaître les principes d'influence de Cialdini dans un scénario d'attaque",
        "Décrire les étapes d'une attaque d'ingénierie sociale, de la reconnaissance à la sortie",
        "Identifier les processus internes vulnérables, comme la réinitialisation par le support",
      ],
      blocks: [
        {
          type: 'p',
          text: "L'ingénierie sociale consiste à amener une personne à faire quelque chose qu'elle ne devrait pas : donner un mot de passe, valider un paiement, ouvrir une porte. Elle fonctionne parce qu'elle exploite des raccourcis de décision utiles au quotidien. Personne n'est immunisé ; la défense repose sur des procédures qui ne dépendent pas du jugement sous pression.",
        },
        {
          type: 'table',
          head: ['Principe (Cialdini)', 'Mécanisme', 'Exemple d\'attaque', 'Contre-réflexe'],
          rows: [
            ['Autorité', 'On obéit à qui semble légitime', 'Faux e-mail du PDG, faux technicien du support', 'Vérifier l\'identité par un canal connu'],
            ['Urgence et rareté', "Moins de temps = moins d'analyse", '« Votre compte sera supprimé dans 1 heure »', "L'urgence est un signal d'alerte en soi"],
            ['Réciprocité', 'On rend un service reçu', "Un « collègue » aide d'abord, puis demande un accès", "Un service rendu n'autorise aucune exception"],
            ['Preuve sociale', 'On fait comme les autres', '« Tout le service a déjà validé »', 'Chaque validation est individuelle'],
            ['Sympathie', "On dit oui à qui l'on apprécie", 'Relation construite sur LinkedIn pendant des semaines', "La relation ne remplace pas la procédure"],
            ['Engagement et cohérence', 'On reste cohérent avec un premier oui', 'Petites demandes anodines avant la vraie demande', 'Réévaluer chaque demande séparément'],
          ],
        },
        {
          type: 'steps',
          title: "Déroulé type d'une attaque",
          items: [
            { title: 'Reconnaissance (OSINT)', text: "Collecte en sources ouvertes : organigramme, format des adresses e-mail, prestataires, vocabulaire interne, absences annoncées sur les réseaux sociaux." },
            { title: 'Prétexte', text: "Construction d'un scénario crédible : nouveau prestataire, auditeur, technicien du support, dirigeant en déplacement." },
            { title: 'Prise de contact et confiance', text: "Premier échange anodin, usage du jargon interne et de noms réels pour paraître légitime." },
            { title: 'Exploitation', text: "La demande réelle, souvent sous pression : identifiants, code MFA, virement, accès physique." },
            { title: 'Sortie', text: "Clôture naturelle pour que la victime ne se doute de rien et ne signale pas l'échange." },
          ],
        },
        {
          type: 'terms',
          items: [
            { term: 'Ingénierie sociale', def: "Ensemble des techniques de manipulation qui amènent une personne à divulguer une information ou à effectuer une action contraire à la sécurité." },
            { term: 'Prétexte (pretexting)', def: "Scénario inventé qui donne à l'attaquant une raison crédible de formuler sa demande." },
            { term: 'OSINT', def: "Open Source Intelligence : renseignement à partir de sources publiques (sites, réseaux sociaux, registres, fuites)." },
            { term: 'Élicitation', def: "Technique de conversation qui obtient des informations sans jamais poser de question directe." },
          ],
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Twitter, juillet 2020',
          text: "Des attaquants ont appelé des employés de Twitter en se faisant passer pour le support informatique interne, et les ont amenés à saisir leurs identifiants sur un faux site. Avec ces accès, ils ont utilisé un outil d'administration interne pour prendre le contrôle de 130 comptes, dont ceux de Barack Obama, Joe Biden ou Elon Musk, et publier une arnaque aux bitcoins. Aucune faille technique n'a été exploitée.",
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'MGM Resorts, septembre 2023',
          text: "Le groupe Scattered Spider a appelé le support informatique de MGM en se faisant passer pour un employé identifié sur LinkedIn, et a obtenu une réinitialisation de ses accès. L'attaque qui a suivi a perturbé les hôtels et casinos du groupe pendant plusieurs jours ; MGM a estimé l'impact à environ 100 millions de dollars.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'social-reinitialisation-support',
            name: 'Réinitialisation de compte par le support sans vérification forte',
            severity: 'Critique',
            summary: "Le support informatique réinitialise un mot de passe ou un facteur MFA sur simple appel, après des questions dont les réponses se trouvent en ligne.",
            why: "Le support est évalué sur sa rapidité et sa serviabilité ; les questions de vérification (matricule, date d'embauche, nom du manager) sont connues ou trouvables par OSINT.",
            exploit: "L'attaquant se fait passer pour un employé en déplacement ou bloqué, fournit les informations collectées, met la pression (réunion imminente, dirigeant mécontent) et obtient un nouveau mot de passe ou l'enregistrement de son propre appareil MFA.",
            impact: "Prise de contrôle complète d'un compte légitime, souvent à privilèges, qui contourne toutes les protections techniques.",
            fixes: [
              "Rappeler l'employé sur le numéro enregistré dans l'annuaire RH, jamais sur celui fourni par l'appelant.",
              "Exiger, pour une réinitialisation de MFA, une validation par le manager via un canal distinct ou une vérification d'identité en personne ou par vidéo avec pièce d'identité.",
              "Appliquer un niveau de vérification renforcé pour les comptes à privilèges, et un délai avant activation du nouveau facteur.",
              "Former le support aux scénarios d'attaque et le soutenir explicitement lorsqu'il refuse une demande pressante.",
            ],
            detect: "Alerter sur un nouvel appareil MFA enregistré peu après une réinitialisation, sur une connexion depuis un lieu inhabituel ensuite, et notifier l'employé sur ses autres canaux après chaque réinitialisation.",
            refs: ['CWE-640 : Weak Password Recovery Mechanism for Forgotten Password', 'MITRE ATT&CK T1656 : Impersonation', 'MITRE ATT&CK T1598 : Phishing for Information'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'social-surexposition-osint',
            name: "Surexposition d'informations internes",
            severity: 'Moyenne',
            summary: "L'organisation publie, souvent sans le savoir, l'information nécessaire à construire un prétexte crédible.",
            why: "Organigrammes détaillés, offres d'emploi citant les outils internes, profils d'employés, documents publics avec métadonnées : chaque élément est anodin, leur assemblage ne l'est pas.",
            exploit: "L'attaquant reconstitue qui valide les paiements, quels prestataires interviennent, quel format ont les adresses e-mail et quels logiciels sont utilisés, puis cible les bonnes personnes avec le bon vocabulaire.",
            impact: "Des attaques ciblées beaucoup plus crédibles, donc beaucoup plus efficaces.",
            fixes: [
              "Auditer périodiquement ce que l'on trouve sur l'organisation en sources ouvertes, comme le ferait un attaquant.",
              "Retirer les métadonnées (auteur, chemins internes, logiciels) des documents publiés.",
              "Limiter dans les offres d'emploi et communications le détail des technologies et des processus internes.",
              "Sensibiliser les fonctions exposées (finance, RH, direction, support) au ciblage dont elles font l'objet.",
            ],
            detect: "Veille sur les mentions de l'organisation, les fuites d'identifiants et les domaines ressemblants nouvellement enregistrés.",
            refs: ['MITRE ATT&CK T1589 : Gather Victim Identity Information', 'MITRE ATT&CK T1591 : Gather Victim Org Information'],
          },
        },
        {
          type: 'check',
          question: {
            q: "Un appelant se présente comme le directeur financier en déplacement, cite le nom de votre manager et exige un accès immédiat « avant le conseil d'administration dans 10 minutes ». Quels leviers combine-t-il ?",
            options: ['Réciprocité et sympathie', 'Autorité et urgence', 'Preuve sociale et engagement', 'Rareté et réciprocité'],
            answer: 1,
            explain: "Le statut de directeur joue sur l'autorité, le délai de 10 minutes sur l'urgence. La citation du manager sert à paraître légitime ; elle provient très probablement d'une recherche OSINT.",
          },
        },
      ],
      keyPoints: [
        "L'ingénierie sociale exploite des réflexes normaux : autorité, urgence, réciprocité, preuve sociale, sympathie, engagement.",
        "Une attaque suit des étapes : OSINT, prétexte, confiance, exploitation, sortie.",
        "Le support informatique est une cible privilégiée : rappel sur numéro connu et vérification forte avant toute réinitialisation.",
        "L'urgence et la demande d'exception sont des signaux d'alerte en soi.",
      ],
      quiz: [
        {
          q: "Quel principe exploite un attaquant qui aide d'abord une victime à résoudre un problème informatique avant de lui demander son code MFA ?",
          options: ['Autorité', 'Preuve sociale', 'Réciprocité', 'Rareté'],
          answer: 2,
          explain: "Après avoir reçu un service, on se sent redevable. L'aide préalable sert de levier pour la vraie demande.",
        },
        {
          q: "Lors d'une réinitialisation de mot de passe, quel contrôle est le plus robuste ?",
          options: [
            "Demander la date de naissance de l'employé",
            "Rappeler l'employé sur le numéro de l'annuaire RH",
            "Vérifier que l'appelant connaît le nom de son manager",
            "Rappeler sur le numéro fourni par l'appelant",
          ],
          answer: 1,
          explain: "Le rappel sur un numéro enregistré vérifie la possession d'un canal connu. Les informations personnelles et les noms se trouvent souvent en ligne.",
        },
        {
          q: "Que désigne l'élicitation ?",
          options: [
            "Une technique de conversation pour obtenir des informations sans poser de question directe",
            "Un logiciel de collecte OSINT",
            "Une attaque par force brute",
            "Une méthode d'authentification",
          ],
          answer: 0,
          explain: "L'élicitation obtient l'information par la conversation (affirmation fausse que la victime corrige, flatterie, intérêt partagé) sans éveiller de soupçon.",
        },
        {
          q: "Pourquoi l'attaque contre MGM en 2023 n'a-t-elle nécessité aucune faille logicielle ?",
          options: [
            "Parce que les systèmes de MGM n'étaient pas connectés",
            "Parce que l'attaquant avait acheté un 0-day",
            "Parce que le phishing était envoyé par e-mail",
            "Parce que le support a lui-même fourni l'accès à la suite d'un appel convaincant",
          ],
          answer: 3,
          explain: "Le processus de réinitialisation était la faille : l'attaquant a obtenu un accès légitime en se faisant passer pour un employé au téléphone.",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      id: 'phishing-bec',
      title: 'Phishing, spear phishing et fraude au président',
      minutes: 17,
      objectives: [
        "Distinguer phishing de masse, spear phishing, whaling et BEC",
        "Repérer les indices techniques et contextuels d'un e-mail frauduleux",
        "Comprendre comment le phishing AitM contourne la MFA classique",
      ],
      blocks: [
        {
          type: 'p',
          text: "Le **phishing** (hameçonnage) est un message frauduleux qui pousse la victime à cliquer, saisir des identifiants ou ouvrir une pièce jointe. C'est le premier vecteur d'intrusion initiale. Il va de la campagne de masse peu soignée à l'e-mail unique, préparé pendant des semaines pour une seule personne.",
        },
        {
          type: 'terms',
          items: [
            { term: 'Spear phishing', def: "Phishing ciblé sur une personne ou un petit groupe, personnalisé grâce à la reconnaissance." },
            { term: 'Whaling', def: "Spear phishing visant des dirigeants." },
            { term: 'BEC', def: "Business Email Compromise : fraude par e-mail visant à obtenir un virement, en usurpant ou en compromettant la messagerie d'un dirigeant, d'un fournisseur ou d'un client." },
            { term: 'Typosquatting', def: "Enregistrement d'un domaine ressemblant au domaine légitime (inversion de lettres, caractère voisin, autre extension)." },
            { term: 'Homoglyphe', def: "Caractère d'un autre alphabet visuellement identique à une lettre latine (le « а » cyrillique et le « a » latin), utilisé dans des noms de domaine internationalisés." },
            { term: 'Quishing', def: "Phishing par QR code, qui fait passer le lien sur le téléphone personnel, hors des filtres de l'entreprise." },
          ],
        },
        {
          type: 'widget',
          id: 'phishing-lab',
          caption: 'Examinez un e-mail suspect et identifiez chaque indice : expéditeur, liens, pièce jointe, ton et demande.',
        },
        {
          type: 'list',
          items: [
            "**Expéditeur** : le nom affiché ne prouve rien ; seul compte le domaine réel de l'adresse, et l'en-tête `Reply-To` peut rediriger les réponses ailleurs.",
            "**Liens** : survoler pour lire la destination réelle ; méfiance envers les domaines ressemblants, les sous-domaines trompeurs (`votre-banque.fr.connexion-securisee.com`) et le punycode (`xn--`).",
            "**Pièces jointes** : fichiers HTML, ISO, LNK, archives protégées par mot de passe ou documents qui demandent d'activer les macros.",
            "**Demande** : urgence, confidentialité exigée, contournement de la procédure habituelle, changement de coordonnées bancaires.",
            "**Contexte** : message inattendu, qui ne correspond à aucun échange en cours, ou qui arrive à un moment où la vérification est difficile (vendredi soir, congés).",
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'social-phishing-aitm',
            name: 'Phishing AitM contournant la MFA',
            severity: 'Critique',
            summary: "Une page de phishing relaie en temps réel la vraie page de connexion et capture le cookie de session émis après la MFA.",
            why: "Mots de passe, codes TOTP et notifications push ne sont pas liés au site sur lequel ils sont saisis : la victime les fournit au proxy de l'attaquant, qui les rejoue immédiatement sur le vrai site.",
            exploit: "La victime clique sur un lien vers un proxy inverse qui affiche la vraie page du fournisseur d'identité. Elle saisit mot de passe et code MFA ; le proxy les transmet, reçoit le cookie de session authentifié et le conserve. L'attaquant importe ce cookie dans son navigateur et accède au compte sans repasser par la MFA.",
            impact: "Prise de contrôle de la messagerie et des applications cloud malgré la MFA, souvent suivie de règles de transfert de courrier et d'une fraude BEC.",
            fixes: [
              "Déployer une MFA résistante au phishing (FIDO2, passkeys, carte à puce) : la signature est liée à l'origine du site et échoue sur le domaine du proxy.",
              "Restreindre l'accès aux appareils gérés et conformes (accès conditionnel), ce qui rend un cookie volé inutilisable depuis un autre appareil.",
              "Réduire la durée de vie des sessions et réévaluer le risque en continu (changement d'adresse IP, de pays, d'empreinte de navigateur).",
              "Bloquer les domaines récemment enregistrés et les pages de connexion imitant celle de l'organisation (marque personnalisée du portail de connexion, filtrage DNS).",
            ],
            detect: "Connexion réussie suivie de l'utilisation du même jeton de session depuis une autre adresse IP ou un autre pays ; création de règles de boîte de réception (transfert, suppression) juste après une connexion ; inscription d'un nouveau facteur MFA.",
            refs: ['MITRE ATT&CK T1557 : Adversary-in-the-Middle', 'MITRE ATT&CK T1539 : Steal Web Session Cookie', 'MITRE ATT&CK T1566.002 : Spearphishing Link'],
          },
        },
        {
          type: 'h',
          text: 'La fraude au président et au changement de RIB',
        },
        {
          type: 'p',
          text: "La BEC ne contient souvent ni lien ni pièce jointe : seulement une demande plausible. L'attaquant usurpe un dirigeant pour ordonner un virement « confidentiel », ou se fait passer pour un fournisseur qui « change de banque ». Le FBI a recensé près de 2,9 milliards de dollars de pertes déclarées liées à la BEC pour la seule année 2023, bien plus que pour les ransomwares.",
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Pathé, 2018 : 19 millions d\'euros',
          text: "La filiale néerlandaise du groupe Pathé a reçu des e-mails se présentant comme ceux du siège parisien, demandant des virements confidentiels pour une acquisition à l'étranger. Plusieurs virements ont été exécutés pour un total d'environ 19 millions d'euros avant que la fraude ne soit découverte ; les deux dirigeants néerlandais ont été licenciés.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'social-bec-changement-rib',
            name: 'Changement de coordonnées bancaires sans vérification hors bande',
            severity: 'Critique',
            summary: "Un service comptable modifie le RIB d'un fournisseur ou exécute un virement exceptionnel sur la seule base d'un e-mail.",
            why: "L'e-mail est considéré comme une preuve d'identité, alors que l'expéditeur peut être usurpé, ressemblant ou réellement compromis (messagerie du fournisseur piratée, fil de discussion authentique).",
            exploit: "L'attaquant compromet la messagerie d'un fournisseur ou crée un domaine ressemblant, s'insère dans un échange réel au moment d'une facture, et envoie les « nouvelles coordonnées bancaires » avec un prétexte crédible.",
            impact: "Virements détournés, souvent irrécupérables passé quelques jours.",
            fixes: [
              "Toute modification de RIB est confirmée par un appel au numéro déjà connu du fournisseur (référentiel, contrat), jamais au numéro figurant dans le message.",
              "Séparer les tâches : la personne qui modifie un RIB n'est pas celle qui valide le paiement ; double validation au-delà d'un seuil.",
              "Imposer un délai de carence avant le premier paiement vers un nouveau RIB et notifier le fournisseur sur son ancien contact.",
              "Utiliser la vérification du bénéficiaire (Verification of Payee) proposée par les banques, obligatoire dans la zone euro depuis octobre 2025, qui compare le nom du bénéficiaire et l'IBAN.",
            ],
            detect: "Alerte sur tout changement de RIB suivi d'un paiement dans les jours suivants, sur les IBAN étrangers pour un fournisseur national, et sur les domaines d'expéditeur proches de ceux des fournisseurs.",
            refs: ['MITRE ATT&CK T1656 : Impersonation', 'MITRE ATT&CK T1534 : Internal Spearphishing'],
          },
        },
        {
          type: 'check',
          question: {
            q: "Un e-mail du vrai domaine de votre fournisseur, dans le fil d'une discussion existante, annonce un changement de RIB. Les en-têtes SPF, DKIM et DMARC sont valides. Que faites-vous ?",
            options: [
              "Appliquer le changement : l'authentification de l'e-mail est valide",
              "Appeler le fournisseur sur le numéro de votre référentiel avant toute modification",
              "Répondre à l'e-mail pour demander confirmation",
              "Demander un RIB signé en PDF",
            ],
            answer: 1,
            explain: "Des en-têtes valides prouvent seulement que le message vient du serveur du fournisseur, dont la messagerie peut être compromise. Répondre ou demander un PDF revient à interroger l'attaquant lui-même.",
          },
        },
      ],
      keyPoints: [
        "Le nom affiché ne prouve rien : seul le domaine réel compte, et même lui peut être compromis.",
        "Le phishing AitM vole le cookie de session après la MFA : seule une MFA liée à l'origine (FIDO2, passkeys) l'arrête.",
        "La BEC n'a besoin ni de lien ni de pièce jointe : elle exploite les processus de paiement.",
        "Tout changement de RIB se confirme hors bande, sur un numéro déjà connu.",
      ],
      quiz: [
        {
          q: "Quel lien mène réellement au domaine `banque-exemple.fr` ?",
          options: [
            "`https://banque-exemple.fr.verification-compte.com/login`",
            "`https://banque-exemple-fr.com/login`",
            "`https://espace-client.banque-exemple.fr/login`",
            "`https://xn--banque-exmple-8kb.fr/login`",
          ],
          answer: 2,
          explain: "Le domaine se lit de droite à gauche avant le premier « / » : `espace-client` est un sous-domaine de `banque-exemple.fr`. Dans la première option, le domaine réel est `verification-compte.com`.",
        },
        {
          q: "Pourquoi un code TOTP à 6 chiffres ne protège-t-il pas contre un phishing AitM ?",
          options: [
            "Parce qu'il est trop court",
            "Parce que le proxy le relaie au vrai site dans sa période de validité, puis récupère le cookie de session",
            "Parce qu'il est envoyé en clair par SMS",
            "Parce qu'il expire trop vite",
          ],
          answer: 1,
          explain: "Le code n'est pas lié au domaine sur lequel il est saisi : le proxy l'utilise immédiatement. FIDO2 signe l'origine réelle et échoue sur le domaine de l'attaquant.",
        },
        {
          q: "Juste après une connexion réussie, une règle de boîte de réception transférant tous les e-mails contenant « facture » vers une adresse externe est créée. Que suspectez-vous ?",
          options: [
            "Une compromission de la messagerie, préparatoire à une fraude BEC",
            "Une migration de messagerie planifiée",
            "Un dysfonctionnement de l'anti-spam",
            "Un comportement normal d'un comptable",
          ],
          answer: 0,
          explain: "Créer une règle de transfert ciblée sur les factures est un comportement classique d'attaquant qui surveille les paiements pour s'y insérer.",
        },
        {
          q: "Quelle caractéristique rend la BEC difficile à bloquer par les filtres de messagerie ?",
          options: [
            "Elle utilise toujours des pièces jointes chiffrées",
            "Elle provient toujours de l'étranger",
            "Elle n'est envoyée que la nuit",
            "Elle ne contient souvent ni lien ni pièce jointe, seulement une demande plausible en texte",
          ],
          answer: 3,
          explain: "Sans charge technique à analyser, le filtre n'a que le texte et la réputation de l'expéditeur, parfois légitime. La défense repose sur les processus de paiement.",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      id: 'vishing-smishing-deepfakes',
      title: 'Vishing, smishing et deepfakes',
      minutes: 15,
      objectives: [
        "Comprendre l'usurpation de numéro, le SIM swapping et la fatigue MFA",
        'Évaluer la menace réelle des deepfakes vocaux et vidéo',
        'Appliquer une procédure de vérification qui ne dépend pas de la reconnaissance de la voix ou du visage',
      ],
      blocks: [
        {
          type: 'p',
          text: "Le téléphone échappe aux filtres de messagerie et crée une pression immédiate : la victime doit répondre sans délai, sans pouvoir examiner un en-tête. Le **vishing** (voice phishing) passe par un appel, le **smishing** par SMS ou messagerie instantanée. Le numéro affiché peut être usurpé (caller ID spoofing) et n'a aucune valeur de preuve.",
        },
        {
          type: 'terms',
          items: [
            { term: 'Vishing', def: "Hameçonnage par appel vocal, souvent en se faisant passer pour la banque, le support informatique ou un dirigeant." },
            { term: 'Smishing', def: "Hameçonnage par SMS : faux colis, fausse amende, faux conseiller bancaire." },
            { term: 'Caller ID spoofing', def: "Usurpation du numéro affiché chez le destinataire d'un appel ou d'un SMS." },
            { term: 'SIM swapping', def: "Transfert frauduleux du numéro de la victime vers une carte SIM de l'attaquant, obtenu auprès de l'opérateur par ingénierie sociale ou complicité interne." },
            { term: 'Fatigue MFA (MFA bombing)', def: "Envoi répété de notifications d'approbation jusqu'à ce que la victime accepte par lassitude ou erreur." },
            { term: 'Deepfake', def: "Voix, image ou vidéo synthétisée par intelligence artificielle imitant une personne réelle." },
          ],
        },
        {
          type: 'callout',
          variant: 'info',
          title: "L'usurpation de numéro en France",
          text: "Depuis le 1er octobre 2024, le **mécanisme d'authentification des numéros** (MAN) impose aux opérateurs d'authentifier les appels émis depuis des numéros fixes et mobiles français et de bloquer ceux dont le numéro est usurpé. La protection n'est pas complète (appels venant de l'étranger, services de VoIP), et un numéro affiché ne doit toujours pas être considéré comme une preuve d'identité.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'social-otp-sms',
            name: 'Authentification par code SMS',
            severity: 'Élevée',
            summary: "Le second facteur, ou la réinitialisation du mot de passe, repose sur un code envoyé par SMS.",
            why: "Le numéro de téléphone n'est pas lié à un appareil sûr : il peut être transféré (SIM swapping), redirigé, et le code peut être obtenu de la victime par simple appel.",
            exploit: "L'attaquant convainc l'opérateur de transférer le numéro de la victime sur sa propre SIM, ou appelle la victime en se faisant passer pour sa banque et lui demande de « confirmer le code reçu ». Il reçoit ou obtient alors tous les codes.",
            impact: "Prise de contrôle des comptes protégés par SMS, notamment de messagerie, de cryptoactifs et de banque.",
            fixes: [
              "Remplacer le SMS par FIDO2 ou les passkeys pour les comptes sensibles ; à défaut, une application d'authentification TOTP.",
              "Ne jamais utiliser le SMS seul comme moyen de réinitialisation d'un compte à privilèges.",
              "Activer chez l'opérateur les protections contre le transfert de numéro (code de portabilité protégé, verrouillage de la SIM).",
              "Inscrire dans les messages envoyés que le code ne doit jamais être communiqué à qui que ce soit, y compris un conseiller.",
            ],
            detect: "Perte soudaine de réseau mobile de la victime suivie de réinitialisations de mots de passe ; connexion depuis un nouvel appareil juste après l'envoi d'un code SMS.",
            refs: ['CWE-308 : Use of Single-factor Authentication', 'MITRE ATT&CK T1111 : Multi-Factor Authentication Interception', 'MITRE ATT&CK Mobile T1451 : SIM Card Swap'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'social-fatigue-mfa',
            name: 'Fatigue MFA (notifications push à approuver)',
            severity: 'Élevée',
            summary: "L'attaquant, qui connaît déjà le mot de passe, déclenche des dizaines de notifications d'approbation jusqu'à ce que la victime en accepte une.",
            why: "Une notification « Approuver / Refuser » ne demande aucune preuve que la personne est réellement en train de se connecter ; sa répétition crée lassitude et confusion.",
            exploit: "Après avoir obtenu le mot de passe (fuite, phishing), l'attaquant lance des connexions en boucle, souvent la nuit, et peut contacter la victime en se faisant passer pour le support pour lui demander d'approuver « afin que les notifications s'arrêtent ».",
            impact: "Accès au compte avec la MFA formellement satisfaite.",
            fixes: [
              "Activer la correspondance de nombres (number matching) : la victime doit saisir un code affiché sur l'écran de connexion, ce qu'elle ne peut pas faire si elle ne se connecte pas.",
              "Afficher le contexte dans la notification (application, lieu, appareil) et limiter le nombre de notifications par période.",
              "Migrer vers FIDO2 ou les passkeys, qui ne reposent sur aucune approbation à distance.",
              "Donner un moyen simple de signaler une notification non sollicitée, qui bloque le compte et alerte le SOC.",
            ],
            detect: "Série de demandes MFA refusées ou expirées pour un même compte, suivie d'une acceptation ; connexion acceptée depuis un pays ou un appareil inhabituel.",
            refs: ['MITRE ATT&CK T1621 : Multi-Factor Authentication Request Generation'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Uber, septembre 2022',
          text: "Un attaquant disposant du mot de passe d'un prestataire a envoyé des notifications MFA en boucle, puis l'a contacté sur WhatsApp en se présentant comme le support informatique d'Uber pour lui faire accepter la demande. Une fois sur le réseau, il a trouvé des identifiants d'administration dans un script PowerShell sur un partage interne.",
        },
        {
          type: 'h',
          text: 'Deepfakes : la voix et le visage ne prouvent plus rien',
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Arup, Hong Kong, 2024 : 25 millions de dollars',
          text: "Un employé du cabinet d'ingénierie Arup a participé à une visioconférence avec ce qu'il croyait être le directeur financier et plusieurs collègues. Tous les participants étaient des deepfakes générés à partir de vidéos publiques. Convaincu, il a effectué 15 virements pour un total d'environ 200 millions de dollars de Hong Kong (environ 25 millions de dollars américains).",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'social-validation-deepfake',
            name: "Ordres validés sur la seule reconnaissance de la voix ou du visage",
            severity: 'Critique',
            summary: "Une procédure considère qu'un appel ou une visioconférence avec une personne reconnue suffit à autoriser une opération sensible.",
            why: "La reconnaissance d'une voix ou d'un visage était une preuve d'identité fiable. Quelques secondes d'audio public suffisent désormais à cloner une voix de manière convaincante.",
            exploit: "L'attaquant collecte des enregistrements publics (interviews, conférences, réseaux sociaux), synthétise la voix ou la vidéo du dirigeant, et appelle ou organise une réunion pour ordonner un virement ou un accès en urgence.",
            impact: "Virements frauduleux de montants importants, divulgation d'informations confidentielles.",
            fixes: [
              "Interdire toute exécution d'un ordre sensible sur la seule base d'un appel ou d'une visio : rappel systématique sur un numéro connu ou validation dans l'outil de workflow.",
              "Exiger plusieurs approbateurs pour les paiements au-delà d'un seuil, indépendamment du rang du demandeur.",
              "Mettre en place une phrase ou un code de vérification convenu à l'avance pour les dirigeants et leurs assistants.",
              "Former explicitement les équipes : une demande du dirigeant qui contourne la procédure est un signal d'alerte, pas une exception.",
            ],
            detect: "Toute demande de dérogation à la procédure de paiement doit générer une alerte et une vérification par une seconde personne.",
            refs: ['MITRE ATT&CK T1656 : Impersonation'],
          },
        },
        {
          type: 'steps',
          title: 'Face à un appel suspect',
          items: [
            { title: 'Ne rien fournir', text: "Aucun code, mot de passe, validation ni information interne pendant l'appel, quelle que soit la pression." },
            { title: 'Raccrocher', text: "Mettre fin poliment à l'appel ; un interlocuteur légitime comprend la vérification." },
            { title: 'Rappeler', text: "Contacter la personne ou le service via un numéro de l'annuaire interne ou du site officiel, jamais celui de l'appel." },
            { title: 'Signaler', text: "Prévenir l'équipe de sécurité, même si rien n'a été divulgué : d'autres collègues sont probablement visés." },
          ],
        },
        {
          type: 'check',
          question: {
            q: "Vous recevez 15 notifications MFA en 5 minutes sans avoir tenté de vous connecter. Que faites-vous ?",
            options: [
              "Accepter la dernière pour faire cesser les notifications",
              "Ignorer et attendre",
              "Refuser, changer votre mot de passe et signaler immédiatement à l'équipe de sécurité",
              "Désinstaller l'application d'authentification",
            ],
            answer: 2,
            explain: "Ces notifications prouvent qu'un attaquant connaît votre mot de passe. L'ignorer laisse le mot de passe compromis en place ; il faut le changer et alerter.",
          },
        },
      ],
      keyPoints: [
        "Le numéro affiché et la voix ne sont pas des preuves d'identité.",
        "Le SMS est un second facteur faible (SIM swapping, code soutiré) ; préférer FIDO2 ou les passkeys.",
        "La fatigue MFA se contre avec la correspondance de nombres et des facteurs résistants au phishing.",
        "Les deepfakes rendent obligatoire la vérification hors bande et la validation à plusieurs pour les ordres sensibles.",
      ],
      quiz: [
        {
          q: "Quelle mesure neutralise le plus directement la fatigue MFA ?",
          options: [
            "Un mot de passe plus long",
            "La correspondance de nombres (number matching) dans la notification",
            "Un SMS en plus de la notification",
            "Une notification sonore plus forte",
          ],
          answer: 1,
          explain: "L'utilisateur doit recopier un nombre affiché sur l'écran de connexion qu'il ne voit pas s'il n'est pas à l'origine de la tentative. Un SMS ajoute un facteur tout aussi exposé.",
        },
        {
          q: "Une cliente perd soudainement tout réseau mobile, puis reçoit des alertes de changement de mot de passe sur sa messagerie. Quelle attaque est probable ?",
          options: ['Un deepfake', 'Un phishing AitM', 'Un SIM swapping', 'Une fatigue MFA'],
          answer: 2,
          explain: "La perte de réseau indique que son numéro a été transféré sur une autre SIM ; l'attaquant reçoit désormais ses codes SMS de réinitialisation.",
        },
        {
          q: "Le directeur général vous appelle en visio, visage et voix reconnaissables, pour un virement urgent hors procédure. Que faites-vous ?",
          options: [
            "Exécuter, la vidéo prouve son identité",
            "Demander une confirmation par e-mail",
            "Exécuter seulement si le montant est faible",
            "Suivre la procédure : rappel sur un numéro connu et validation par les approbateurs habituels",
          ],
          answer: 3,
          explain: "Une visio peut être entièrement synthétique, comme dans l'affaire Arup en 2024. Un e-mail de confirmation peut provenir du même attaquant.",
        },
        {
          q: "Pourquoi le mécanisme français d'authentification des numéros (MAN) ne suffit-il pas à faire confiance au numéro affiché ?",
          options: [
            "Parce qu'il ne couvre pas tous les appels, notamment certains appels venant de l'étranger",
            "Parce qu'il ne s'applique qu'aux SMS",
            "Parce qu'il n'est pas encore en vigueur",
            "Parce qu'il chiffre les appels",
          ],
          answer: 0,
          explain: "Le MAN réduit fortement l'usurpation de numéros français, mais tous les chemins d'acheminement ne sont pas couverts. Le numéro reste un indice, jamais une preuve.",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      id: 'ingenierie-sociale-physique',
      title: 'Ingénierie sociale physique',
      minutes: 14,
      objectives: [
        "Connaître les techniques d'intrusion physique : tailgating, clonage de badge, clé USB piégée",
        'Choisir des contre-mesures physiques et techniques adaptées',
        "Comprendre le cadre d'un test d'intrusion physique",
      ],
      blocks: [
        {
          type: 'p',
          text: "L'accès physique contourne une grande partie des protections réseau : un attaquant dans les locaux peut brancher un équipement sur une prise réseau, accéder à un poste déverrouillé ou photographier des documents. Les techniques physiques reposent sur les mêmes leviers que les autres : politesse, autorité apparente, habitude.",
        },
        {
          type: 'table',
          head: ['Technique', 'Ce qui est exploité', 'Contre-mesure'],
          rows: [
            ['Tailgating / piggybacking', 'La politesse : tenir la porte à quelqu\'un', 'Sas ou tourniquet, culture du « badge pour tous »'],
            ['Faux livreur, faux technicien', "L'autorité de l'uniforme et du prétexte", 'Accueil qui vérifie tout intervenant auprès du demandeur interne'],
            ['Clonage de badge', 'Badges sans authentification cryptographique', 'Badges à authentification mutuelle, code PIN pour les zones sensibles'],
            ['Clé USB abandonnée', 'La curiosité et la serviabilité', 'Blocage des supports amovibles, stations de décontamination'],
            ['Fouille des poubelles (dumpster diving)', 'Documents jetés sans destruction', 'Destruction systématique, conteneurs fermés'],
            ['Regard par-dessus l\'épaule (shoulder surfing)', 'Écrans et saisies visibles', 'Filtres de confidentialité, verrouillage automatique'],
          ],
        },
        {
          type: 'terms',
          items: [
            { term: 'Tailgating', def: "Entrer dans une zone protégée en suivant de près une personne autorisée, sans qu'elle s'en aperçoive." },
            { term: 'Piggybacking', def: "Variante où la personne autorisée laisse volontairement entrer l'intrus, par politesse ou parce qu'il semble légitime." },
            { term: 'BadUSB', def: "Périphérique USB qui se présente comme un clavier et tape des commandes à grande vitesse dès son branchement." },
            { term: 'Station blanche', def: "Poste isolé qui analyse et décontamine les supports amovibles avant leur utilisation sur le réseau." },
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'social-badge-clonable',
            name: 'Badges RFID 125 kHz clonables',
            severity: 'Élevée',
            summary: "Le contrôle d'accès utilise des badges basse fréquence (125 kHz) ou MIFARE Classic, qui ne contiennent aucun secret robuste.",
            why: "Un badge 125 kHz se contente d'émettre un identifiant fixe à tout lecteur qui l'interroge. MIFARE Classic repose sur l'algorithme propriétaire Crypto-1, cassé publiquement en 2008.",
            exploit: "L'attaquant lit le badge d'un employé à quelques centimètres (file d'attente, transport, ascenseur) avec un lecteur dissimulé, puis écrit l'identifiant sur un badge vierge.",
            impact: "Entrée dans les locaux avec l'identité d'un employé, sans effraction et sans trace anormale dans les journaux d'accès.",
            fixes: [
              "Migrer vers des badges 13,56 MHz à authentification mutuelle cryptographique (MIFARE DESFire EV2 ou EV3, ou équivalent), avec des clés propres à l'organisation.",
              "Ajouter un second facteur (code PIN, biométrie) pour les zones sensibles : salles serveurs, archives.",
              "Activer l'anti-passback (refuser une entrée sans sortie préalable) et désactiver immédiatement les badges perdus ou des partants.",
              "Fournir des étuis de protection RFID aux personnes accédant aux zones les plus sensibles.",
            ],
            detect: "Corréler les journaux du contrôle d'accès avec la présence réelle (badge utilisé pendant les congés de son titulaire, deux entrées sans sortie, accès à des horaires inhabituels).",
            refs: ['CWE-294 : Authentication Bypass by Capture-replay', 'ISO/IEC 27001:2022, mesures 7.1 à 7.4 (sécurité physique)'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'social-usb-piege',
            name: 'Clés USB piégées (USB drop)',
            severity: 'Élevée',
            summary: "Des clés USB contenant un logiciel malveillant ou se comportant comme un clavier sont abandonnées pour qu'un employé les branche.",
            why: "La curiosité ou l'envie de rendre l'objet à son propriétaire poussent à brancher la clé ; les postes acceptent par défaut tout périphérique USB, y compris un nouveau clavier.",
            exploit: "La clé contient un document piégé au nom attirant (« Salaires 2026 ») ou se déclare comme clavier et tape une suite de commandes qui télécharge une charge depuis Internet en quelques secondes.",
            impact: "Exécution de code sur un poste interne, y compris sur des réseaux isolés d'Internet.",
            fixes: [
              "Bloquer le stockage USB par stratégie de groupe ou par l'EDR, avec une liste d'exceptions de périphériques approuvés (identifiant fabricant, produit et numéro de série).",
              "Faire passer tout support externe par une station blanche avant usage.",
              "Configurer le contrôle des périphériques pour exiger une validation avant l'activation d'un nouveau clavier USB sur les postes sensibles.",
              "Consigne claire : tout support trouvé est remis à l'équipe de sécurité, jamais branché.",
            ],
            detect: "Journaux d'insertion de périphériques (événements Windows de type 6416 « nouveau périphérique externe reconnu »), alerte sur un nouveau clavier suivi immédiatement de l'exécution de PowerShell ou de cmd.",
            refs: ['MITRE ATT&CK T1091 : Replication Through Removable Media', 'MITRE ATT&CK T1200 : Hardware Additions'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'USB drop : une expérience et un incident',
          text: "En 2016, des chercheurs de l'université de l'Illinois ont abandonné 297 clés USB sur leur campus : près de la moitié ont été branchées et un fichier ouvert, souvent dans les heures qui suivaient. En 2008, le ver Agent.btz, introduit par une clé USB sur un ordinateur de l'armée américaine, s'est propagé dans des réseaux classifiés ; son nettoyage, l'opération Buckshot Yankee, a duré plus d'un an.",
        },
        {
          type: 'callout',
          variant: 'warn',
          title: 'Tests d\'intrusion physique : le cadre avant tout',
          text: "En 2019, deux auditeurs de la société Coalfire ont été arrêtés et incarcérés lors d'un test d'intrusion physique dans un tribunal de l'Iowa : le contrat avait été signé par l'administration de l'État, mais le bâtiment relevait du comté. En France, un test physique non autorisé peut relever de la violation de domicile, de l'intrusion ou, s'il touche aux systèmes, des articles 323-1 et suivants du Code pénal. Exigez une autorisation écrite signée par le propriétaire réel des lieux et des systèmes, un périmètre précis et un contact joignable à tout moment.",
        },
        {
          type: 'check',
          question: {
            q: "Une personne en gilet de livreur, les bras chargés de cartons, attend devant la porte sécurisée et vous demande de lui ouvrir. Que faites-vous ?",
            options: [
              "Lui ouvrir : les livraisons sont fréquentes",
              "Lui ouvrir et la suivre discrètement",
              "Lui demander son badge, puis lui ouvrir s'il en montre un",
              "Ne pas lui ouvrir et l'orienter vers l'accueil, qui vérifiera la livraison auprès du destinataire",
            ],
            answer: 3,
            explain: "Les bras chargés et l'uniforme sont des prétextes classiques. Un badge montré ne prouve rien (il peut être faux ou cloné) : c'est l'accueil, par sa procédure, qui vérifie.",
          },
        },
      ],
      keyPoints: [
        "Le tailgating exploite la politesse : chacun badge pour soi, les visiteurs passent par l'accueil.",
        "Les badges 125 kHz et MIFARE Classic se clonent : migrer vers une authentification mutuelle (DESFire EV2/EV3).",
        "Un support USB trouvé n'est jamais branché ; les périphériques USB sont contrôlés par stratégie.",
        "Un test physique exige l'autorisation écrite du propriétaire réel des lieux.",
      ],
      quiz: [
        {
          q: "Quelle est la différence entre tailgating et piggybacking ?",
          options: [
            "Dans le piggybacking, la personne autorisée laisse entrer l'intrus en connaissance de cause",
            "Le tailgating concerne uniquement les parkings",
            "Le piggybacking utilise un badge cloné",
            "Il n'y a aucune différence",
          ],
          answer: 0,
          explain: "Dans le tailgating, l'intrus passe à l'insu de la personne autorisée ; dans le piggybacking, elle lui tient la porte volontairement.",
        },
        {
          q: "Pourquoi un badge 125 kHz est-il facile à cloner ?",
          options: [
            "Parce qu'il utilise un chiffrement AES faible",
            "Parce qu'il émet un identifiant fixe sans aucune authentification cryptographique",
            "Parce qu'il fonctionne en Bluetooth",
            "Parce qu'il contient le mot de passe de l'employé",
          ],
          answer: 1,
          explain: "Le badge répond toujours le même identifiant à tout lecteur : le lire suffit à le reproduire. Un badge à authentification mutuelle ne révèle pas son secret.",
        },
        {
          q: "Comment une clé BadUSB parvient-elle à exécuter des commandes même si l'exécution automatique (autorun) est désactivée ?",
          options: [
            "Elle exploite une faille du BIOS",
            "Elle se présente comme un clavier et tape les commandes elle-même",
            "Elle demande le mot de passe administrateur",
            "Elle utilise le Wi-Fi du poste",
          ],
          answer: 1,
          explain: "Le système fait confiance à un clavier par défaut : les frappes simulées s'exécutent avec les droits de l'utilisateur connecté. Le contrôle des périphériques HID est nécessaire.",
        },
        {
          q: "Quelle mesure apporte le plus de sécurité pour l'accès à une salle serveur ?",
          options: [
            "Un badge 125 kHz avec photo",
            "Une caméra seule",
            "Un badge à authentification mutuelle combiné à un code PIN, avec journalisation",
            "Une serrure à clé classique partagée par l'équipe",
          ],
          answer: 2,
          explain: "Combiner un badge non clonable et un facteur de connaissance, avec traçabilité, résiste au clonage et au vol de badge. Une caméra ne fait que constater après coup.",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      id: 'defense-sociale',
      title: 'Se défendre : authentification des e-mails, MFA résistante et procédures',
      minutes: 18,
      objectives: [
        'Configurer SPF, DKIM et DMARC et comprendre leurs limites',
        'Expliquer pourquoi FIDO2 et les passkeys résistent au phishing',
        'Construire un programme de sensibilisation et des procédures de vérification hors bande efficaces',
      ],
      blocks: [
        {
          type: 'p',
          text: "Le protocole SMTP ne vérifie pas l'expéditeur : n'importe quel serveur peut envoyer un e-mail se prétendant de votre domaine. Trois mécanismes publiés dans le DNS permettent aux destinataires de vérifier qu'un message revendiquant votre domaine est légitime.",
        },
        {
          type: 'table',
          head: ['Mécanisme', 'Ce qu\'il vérifie', 'Limite'],
          rows: [
            ['SPF (RFC 7208)', "L'adresse IP du serveur émetteur figure dans la liste autorisée pour le domaine de l'enveloppe (Return-Path)", "Ne vérifie pas le domaine affiché dans le champ From ; casse lors des transferts"],
            ['DKIM (RFC 6376)', "Une signature du message par une clé publiée dans le DNS du domaine signataire", "Le domaine signataire peut différer du From"],
            ['DMARC (RFC 7489)', "L'alignement du domaine From avec SPF ou DKIM, et la politique à appliquer en cas d'échec", "Ne protège pas contre les domaines ressemblants"],
          ],
        },
        {
          type: 'code',
          lang: 'dns',
          caption: 'Enregistrements TXT pour un domaine qui envoie via ses propres serveurs et un prestataire',
          code: `; SPF : serveurs autorisés, tout le reste échoue (-all)
exemple.fr.                  TXT "v=spf1 ip4:203.0.113.10 include:_spf.prestataire-mail.example -all"

; DKIM : clé publique du sélecteur "s2026" (RSA 2048 bits ou Ed25519)
s2026._domainkey.exemple.fr. TXT "v=DKIM1; k=rsa; p=MIIBIjANBgkqh..."

; DMARC : rejeter ce qui échoue, alignement strict, rapports agrégés
_dmarc.exemple.fr.           TXT "v=DMARC1; p=reject; adkim=s; aspf=s; rua=mailto:dmarc-rapports@exemple.fr"

; Domaine qui n'envoie jamais d'e-mail : tout refuser
parking-exemple.fr.          TXT "v=spf1 -all"
_dmarc.parking-exemple.fr.   TXT "v=DMARC1; p=reject"`,
        },
        {
          type: 'vuln',
          vuln: {
            id: 'social-dmarc-absent',
            name: 'Domaine sans politique DMARC en rejet',
            severity: 'Élevée',
            summary: "Le domaine n'a pas d'enregistrement DMARC, ou seulement `p=none`, si bien que des e-mails usurpant exactement le domaine sont livrés.",
            why: "Sans politique DMARC, le serveur destinataire n'a aucune consigne pour traiter un message dont le From n'est ni authentifié par SPF ni par DKIM. Le passage à `p=reject` est souvent repoussé par peur de bloquer des envois légitimes mal recensés.",
            exploit: "L'attaquant envoie, depuis n'importe quel serveur, un e-mail dont le From est exactement `direction@votre-domaine.fr`, à destination de vos employés, clients ou fournisseurs.",
            impact: "Phishing et fraude au président très crédibles, atteinte à la réputation du domaine.",
            fixes: [
              "Publier DMARC en `p=none` avec rapports (`rua`), recenser et authentifier toutes les sources d'envoi légitimes (SPF et DKIM alignés).",
              "Passer progressivement à `p=quarantine` puis `p=reject` une fois les rapports propres.",
              "Signer en DKIM avec des clés d'au moins 2048 bits et renouveler les sélecteurs.",
              "Protéger aussi les domaines qui n'envoient pas de courrier (`v=spf1 -all` et DMARC `p=reject`).",
              "Surveiller en parallèle les domaines ressemblants, que DMARC ne couvre pas.",
            ],
            detect: "Analyse des rapports DMARC agrégés : volumes envoyés au nom du domaine depuis des adresses IP inconnues.",
            example: {
              lang: 'dns',
              bad: `_dmarc.exemple.fr. TXT "v=DMARC1; p=none"
exemple.fr.        TXT "v=spf1 +all"`,
              good: `_dmarc.exemple.fr. TXT "v=DMARC1; p=reject; adkim=s; aspf=s; rua=mailto:dmarc-rapports@exemple.fr"
exemple.fr.        TXT "v=spf1 ip4:203.0.113.10 include:_spf.prestataire-mail.example -all"`,
            },
            refs: ['RFC 7489 : DMARC', 'RFC 7208 : SPF', 'RFC 6376 : DKIM', 'MITRE ATT&CK T1566 : Phishing'],
          },
        },
        {
          type: 'callout',
          variant: 'info',
          title: 'Une exigence des grands fournisseurs',
          text: "Depuis février 2024, Google et Yahoo exigent des expéditeurs de plus de 5 000 messages par jour vers leurs utilisateurs une authentification SPF et DKIM et un enregistrement DMARC publié. Les messages non conformes sont rejetés ou classés en indésirables.",
        },
        {
          type: 'h',
          text: 'MFA résistante au phishing',
        },
        {
          type: 'table',
          head: ['Méthode', 'Phishing AitM', 'SIM swapping', 'Fatigue MFA'],
          rows: [
            ['Code SMS', 'Vulnérable', 'Vulnérable', 'Non concerné'],
            ['Code TOTP (application)', 'Vulnérable', 'Résiste', 'Non concerné'],
            ['Notification push simple', 'Vulnérable', 'Résiste', 'Vulnérable'],
            ['Push avec correspondance de nombres', 'Vulnérable', 'Résiste', 'Résiste en grande partie'],
            ['FIDO2 / passkeys, carte à puce', 'Résiste', 'Résiste', 'Résiste'],
          ],
        },
        {
          type: 'p',
          text: "Avec **FIDO2** (WebAuthn), l'authentificateur détient une clé privée propre à chaque site. Il signe un défi envoyé par le serveur, et le navigateur inclut dans les données signées l'origine réelle de la page. Sur un domaine de phishing, la clé du vrai site n'est pas proposée, ou la signature ne correspond pas à l'origine attendue : il n'y a rien à voler ni à relayer. Les **passkeys** sont des identifiants FIDO2 synchronisables entre appareils.",
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Cloudflare, août 2022 : la clé physique a fait la différence',
          text: "La même campagne de smishing (dite 0ktapus) qui a compromis Twilio et d'autres entreprises a visé les employés de Cloudflare. Plusieurs ont saisi leurs identifiants sur la fausse page, mais l'entreprise imposait des clés de sécurité FIDO2 : les attaquants n'ont pas pu se connecter. Cloudflare a ensuite publié le détail de l'attaque.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'social-mfa-non-resistante',
            name: 'MFA rejouable sur les comptes à privilèges',
            severity: 'Élevée',
            summary: "Les administrateurs et les fonctions sensibles (finance, RH, dirigeants) utilisent une MFA par SMS, code ou notification, interceptable par phishing.",
            why: "Le déploiement MFA s'est arrêté à la méthode la plus simple pour tous, sans distinguer les comptes dont la compromission a l'impact le plus fort.",
            exploit: "Un phishing AitM, un appel au support ou une fatigue MFA suffit à obtenir l'accès à un compte qui ouvre l'administration du système d'information ou les paiements.",
            impact: "Compromission rapide des comptes les plus puissants, malgré une MFA « conforme ».",
            fixes: [
              "Imposer FIDO2 (clés de sécurité ou passkeys liées à l'appareil) aux comptes à privilèges et aux fonctions exposées, en priorité.",
              "Désactiver les méthodes plus faibles pour ces comptes, sinon l'attaquant demandera simplement la méthode de repli.",
              "Encadrer l'enrôlement et la récupération des facteurs avec une vérification d'identité forte.",
              "Étendre progressivement les passkeys à l'ensemble des utilisateurs.",
            ],
            detect: "Rapport régulier des méthodes MFA enregistrées par compte à privilèges ; alerte sur toute connexion de ces comptes avec une méthode autre que FIDO2.",
            refs: ['CWE-1390 : Weak Authentication', 'MITRE ATT&CK T1111 : Multi-Factor Authentication Interception', 'W3C WebAuthn, FIDO2'],
          },
        },
        {
          type: 'steps',
          title: 'Un programme de sensibilisation qui fonctionne',
          items: [
            { title: 'Un bouton de signalement', text: "Signaler un e-mail suspect doit prendre un clic, et chaque signalement reçoit une réponse rapide." },
            { title: 'Des simulations réalistes et respectueuses', text: "Scénarios inspirés des attaques réelles, sans humilier ni sanctionner ceux qui cliquent ; un échec débouche sur une explication courte et immédiate." },
            { title: 'Des formations ciblées', text: "Finance, RH, support et assistants de direction reçoivent des scénarios propres à leur métier (fraude au RIB, réinitialisation, deepfake)." },
            { title: 'Les bons indicateurs', text: "Suivre le taux et la rapidité de signalement plutôt que le seul taux de clic : un clic signalé en 2 minutes permet de bloquer la campagne pour tous." },
            { title: 'Des procédures écrites', text: "Les règles de vérification hors bande sont documentées, connues, et la direction les applique elle-même." },
          ],
        },
        {
          type: 'callout',
          variant: 'tip',
          title: 'La règle hors bande',
          text: "Toute demande sensible reçue par un canal (e-mail, appel, visio, messagerie) se confirme par un **autre canal, initié par vous**, vers des coordonnées que vous possédiez déjà. Cette règle simple neutralise la fraude au président, le changement de RIB, les deepfakes et la plupart des appels au support frauduleux.",
        },
        {
          type: 'terms',
          items: [
            { term: 'SPF', def: "Sender Policy Framework : liste, publiée dans le DNS, des serveurs autorisés à envoyer pour un domaine." },
            { term: 'DKIM', def: "DomainKeys Identified Mail : signature cryptographique des e-mails, vérifiable avec une clé publique publiée dans le DNS." },
            { term: 'DMARC', def: "Politique qui exige l'alignement du domaine affiché avec SPF ou DKIM et indique au destinataire quoi faire en cas d'échec." },
            { term: 'FIDO2 / WebAuthn', def: "Standard d'authentification par clé publique, lié à l'origine du site, qui résiste au phishing." },
            { term: 'Passkey', def: "Identifiant FIDO2 sans mot de passe, déverrouillé par biométrie ou code de l'appareil, éventuellement synchronisé entre appareils." },
            { term: 'Vérification hors bande', def: "Confirmation d'une demande par un canal différent de celui par lequel elle est arrivée, initié par le destinataire." },
          ],
        },
        {
          type: 'check',
          question: {
            q: "DMARC est en `p=reject` sur `exemple.fr`. Un attaquant envoie un e-mail depuis `exemple-fr.com`. Que se passe-t-il ?",
            options: [
              "Le message est rejeté grâce à DMARC",
              "Le message peut être livré : DMARC ne protège que le domaine exact, pas les domaines ressemblants",
              "Le message est mis en quarantaine automatiquement",
              "Le message est signé DKIM par exemple.fr",
            ],
            answer: 1,
            explain: "`exemple-fr.com` est un domaine distinct, qui peut avoir son propre SPF, DKIM et DMARC parfaitement valides. La surveillance des domaines ressemblants et la vigilance restent nécessaires.",
          },
        },
      ],
      keyPoints: [
        "SPF, DKIM et DMARC en `p=reject` empêchent l'usurpation exacte du domaine, pas les domaines ressemblants.",
        "FIDO2 et les passkeys lient l'authentification à l'origine du site : elles résistent au phishing AitM.",
        "Priorité aux comptes à privilèges et aux fonctions exposées, sans méthode de repli faible.",
        "Sensibilisation efficace : signalement en un clic, simulations respectueuses, indicateur clé = rapidité de signalement.",
        "Règle hors bande : confirmer par un autre canal, initié par vous, vers des coordonnées déjà connues.",
      ],
      quiz: [
        {
          q: "Quel mécanisme vérifie l'alignement entre le domaine affiché dans le champ From et le domaine authentifié ?",
          options: ['SPF', 'DKIM', 'DMARC', 'MX'],
          answer: 2,
          explain: "SPF et DKIM authentifient chacun un domaine, qui peut différer de celui affiché. DMARC exige que l'un des deux soit aligné avec le From.",
        },
        {
          q: "Pourquoi une passkey ne peut-elle pas être « relayée » par un proxy de phishing ?",
          options: [
            "Parce qu'elle est plus longue qu'un mot de passe",
            "Parce qu'elle est stockée dans le cloud",
            "Parce qu'elle expire en 30 secondes",
            "Parce que la signature porte sur l'origine réelle du site, vérifiée par le navigateur",
          ],
          answer: 3,
          explain: "Le navigateur inclut l'origine réelle dans les données signées, et la clé est propre au site légitime : sur le domaine du proxy, la signature n'est pas valable pour le vrai site.",
        },
        {
          q: "Un domaine de l'entreprise sert uniquement de site vitrine et n'envoie aucun e-mail. Que publier ?",
          options: [
            "`v=spf1 -all` et une politique DMARC `p=reject`",
            "Rien, puisqu'il n'envoie pas d'e-mail",
            "`v=spf1 +all`",
            "Un enregistrement MX vers le serveur principal",
          ],
          answer: 0,
          explain: "Un domaine sans politique peut être usurpé librement. Déclarer qu'aucun serveur n'est autorisé et rejeter tout message protège sa réputation et vos interlocuteurs.",
        },
        {
          q: "Quel indicateur reflète le mieux l'efficacité d'un programme de sensibilisation au phishing ?",
          options: [
            "Le nombre d'heures de formation par employé",
            "Le taux et la rapidité de signalement des e-mails suspects",
            "Le nombre d'employés sanctionnés",
            "Le nombre de simulations envoyées",
          ],
          answer: 1,
          explain: "Un signalement rapide permet de bloquer une campagne pour toute l'organisation, même si quelqu'un a cliqué. Sanctionner décourage au contraire le signalement.",
        },
      ],
    },
  ],
  exam: [
    {
      q: "Le service comptable reçoit, depuis la vraie messagerie d'un fournisseur (SPF, DKIM et DMARC valides), une demande de changement de RIB dans un fil de discussion existant. Que révèle ce scénario ?",
      options: [
        "Le message est forcément légitime puisqu'il est authentifié",
        "La messagerie du fournisseur est probablement compromise : l'authentification e-mail ne prouve pas l'intention, seule la vérification hors bande protège",
        "DMARC est mal configuré chez vous",
        "Il suffit de vérifier l'orthographe du message",
      ],
      answer: 1,
      explain: "SPF, DKIM et DMARC prouvent l'origine technique, pas la légitimité de la demande. Une messagerie compromise envoie des messages parfaitement authentifiés.",
    },
    {
      q: "Une entreprise a déployé la MFA par notification push pour tous. Un attaquant a obtenu le mot de passe d'un administrateur. Quelles attaques lui restent possibles ? (plusieurs réponses)",
      options: [
        "La fatigue MFA, en multipliant les notifications",
        "Le phishing AitM, en relayant la connexion et en volant le cookie de session",
        "Le clonage de badge 125 kHz pour se connecter à distance",
        "Le cassage de la clé privée FIDO2",
      ],
      answer: [0, 1],
      explain: "La notification push reste vulnérable à la lassitude de l'utilisateur et au relais en temps réel. Le badge n'a aucun rôle dans une connexion à distance, et aucune clé FIDO2 n'est en jeu ici.",
    },
    {
      q: "Le support reçoit un appel d'un « employé » qui a perdu son téléphone et demande l'enregistrement d'un nouvel appareil MFA. Il connaît son matricule et le nom de son manager. Que doit faire le support ?",
      options: [
        "Accepter : le matricule prouve son identité",
        "Accepter si l'appel vient d'un numéro français",
        "Refuser et raccrocher sans rien faire",
        "Appliquer la procédure : rappel sur le numéro de l'annuaire RH ou validation par le manager via un canal distinct, voire vérification en personne",
      ],
      answer: 3,
      explain: "Matricule et nom du manager se trouvent ou se devinent par OSINT, et le numéro affiché peut être usurpé. C'est exactement le scénario de MGM en 2023. Refuser sans procédure bloque aussi les vrais employés.",
    },
    {
      q: "Après une campagne de phishing, un employé signale avoir saisi son mot de passe et un code TOTP sur une page suspecte il y a 20 minutes. Quelles actions immédiates ?",
      options: [
        "Changer uniquement le mot de passe",
        "Révoquer toutes ses sessions actives, réinitialiser le mot de passe, vérifier les règles de boîte de réception et les facteurs MFA enregistrés récemment",
        "Attendre de voir si une activité suspecte apparaît",
        "Le sanctionner pour l'exemple",
      ],
      answer: 1,
      explain: "Un phishing AitM vole le cookie de session : changer le mot de passe ne coupe pas une session déjà ouverte. Il faut révoquer les sessions et rechercher la persistance (règles, nouveaux facteurs).",
    },
    {
      q: "Lors d'une réunion en visio, le « directeur financier » demande un virement urgent et confidentiel ; sa voix et son visage sont parfaitement reconnaissables. Quel contrôle est le plus pertinent ?",
      options: [
        "Lui demander de bouger la tête pour détecter un deepfake",
        "Vérifier la qualité de la vidéo",
        "Le rappeler sur son numéro connu et soumettre le virement au circuit de validation habituel, quel que soit le rang du demandeur",
        "Exécuter, puis l'informer par e-mail",
      ],
      answer: 2,
      explain: "Les signes visuels de deepfake disparaissent à mesure que la technologie progresse : la procédure ne doit pas dépendre de la détection. La validation hors bande et à plusieurs reste efficace.",
    },
    {
      q: "Le rapport DMARC agrégé montre 40 000 messages par jour envoyés au nom de votre domaine depuis des adresses IP inconnues en Asie, alors que vous êtes en `p=none`. Que faites-vous ?",
      options: [
        "Rien, `p=none` est suffisant",
        "Supprimer l'enregistrement DMARC",
        "Passer à `p=reject` immédiatement sans vérifier vos propres envois",
        "Vérifier que toutes vos sources légitimes sont alignées, puis passer en `p=quarantine` puis `p=reject` rapidement",
      ],
      answer: 3,
      explain: "Votre domaine est activement usurpé. Passer en rejet sans recenser vos propres envois risque de bloquer des messages légitimes ; la montée progressive mais rapide est la bonne démarche.",
    },
    {
      q: "Un employé trouve une clé USB étiquetée « Primes 2026 – confidentiel » dans le parking. Il la branche sur un poste dont le stockage USB est bloqué par stratégie. Quel risque subsiste ?",
      options: [
        "Aucun, le stockage USB est bloqué",
        "La clé peut se présenter comme un clavier (BadUSB) et taper des commandes, ce que le blocage du stockage n'empêche pas",
        "La clé peut chiffrer le BIOS",
        "La clé peut lire les badges RFID",
      ],
      answer: 1,
      explain: "Le blocage du stockage ne couvre pas les périphériques HID. Le contrôle des nouveaux claviers et la consigne de ne jamais brancher un support trouvé restent nécessaires.",
    },
    {
      q: "Une cliente d'une banque reçoit un appel affichant le numéro officiel de son agence ; le « conseiller » lui demande de lui lire le code reçu par SMS pour « annuler une opération frauduleuse ». Qu'en pensez-vous ?",
      options: [
        "C'est une fraude classique : le numéro peut être usurpé et le code sert en réalité à valider une opération de l'attaquant",
        "C'est légitime, le numéro est celui de l'agence",
        "C'est légitime si le conseiller connaît son nom",
        "C'est un SIM swapping",
      ],
      answer: 0,
      explain: "Un code reçu par SMS ne doit jamais être communiqué : il valide l'opération en cours, celle de l'attaquant. Le numéro affiché et la connaissance de son nom ne prouvent rien.",
    },
    {
      q: "Un salarié a passé le portique en suivant un « nouveau collègue » sans badge, qui s'est ensuite connecté à une prise réseau d'une salle de réunion. Quelles mesures auraient limité l'impact ? (plusieurs réponses)",
      options: [
        "Un contrôle d'accès réseau (802.1X) sur les prises",
        "Une culture où chacun badge et où les personnes sans badge sont orientées vers l'accueil",
        "DMARC en p=reject",
        "Des mots de passe plus longs pour la messagerie",
      ],
      answer: [0, 1],
      explain: "La culture du badge empêche l'entrée, et 802.1X empêche un appareil inconnu de se connecter au réseau même si l'intrus est entré. DMARC et la longueur des mots de passe ne jouent aucun rôle ici.",
    },
    {
      q: "Vous priorisez le déploiement de clés FIDO2 avec un budget limité. Quels comptes équipez-vous en premier ?",
      options: [
        "Les stagiaires, car ils cliquent davantage",
        "Tous les comptes en même temps, sinon c'est inutile",
        "Les administrateurs du système d'information, les dirigeants, la finance et le support, sans méthode de repli faible",
        "Les comptes de service",
      ],
      answer: 2,
      explain: "La priorité va aux comptes dont la compromission a le plus fort impact et qui sont les plus ciblés. Laisser une méthode de repli faible permet à l'attaquant de la demander.",
    },
    {
      q: "Une société de conseil propose un test d'intrusion physique de votre siège, situé dans un immeuble dont vous êtes locataire. Qui doit signer l'autorisation ?",
      options: [
        "Uniquement votre directeur informatique",
        "Personne, un contrat commercial suffit",
        "Uniquement la société de conseil",
        "Votre direction, et le propriétaire ou gestionnaire de l'immeuble pour les parties communes et les accès qu'il contrôle",
      ],
      answer: 3,
      explain: "L'autorisation doit venir de chaque entité qui contrôle réellement les lieux et systèmes testés. L'affaire Coalfire de 2019 montre ce qui arrive quand le signataire n'a pas autorité sur le bâtiment.",
    },
    {
      q: "Un employé reçoit, en pleine nuit, 30 notifications MFA puis un message WhatsApp du « support informatique » lui demandant d'approuver pour stopper le problème. Quels leviers et techniques sont combinés ?",
      options: [
        "Fatigue MFA, autorité (faux support) et urgence",
        "Réciprocité et preuve sociale uniquement",
        "SIM swapping et deepfake",
        "Phishing AitM et typosquatting",
      ],
      answer: 0,
      explain: "C'est le schéma de l'attaque contre Uber en 2022 : la répétition des notifications fatigue, le faux support apporte l'autorité, et la nuit renforce l'urgence et la confusion.",
    },
  ],
};

export default mod;
