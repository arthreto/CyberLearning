import type { Module } from '../types';

const mod: Module = {
  id: 'gouvernance',
  title: 'Gouvernance, risques et conformité',
  tagline: "Piloter la sécurité comme un risque d'entreprise : rôles, analyse de risque, normes, réglementation et continuité d'activité.",
  description:
    "Rôle du RSSI et de la PSSI, analyse de risque avec EBIOS Risk Manager et ISO/IEC 27005, système de management ISO/IEC 27001:2022 et mesures de l'ISO/IEC 27002, réglementation européenne et française (RGPD, NIS2, DORA, Cyber Resilience Act, LPM et OIV), continuité d'activité (PCA, PRA, RTO, RPO, exercices) et maîtrise des tiers. Les failles de gouvernance sont traitées comme des failles techniques : cause, exploitation, correctif.",
  category: 'Gouvernance',
  level: 'Débutant',
  icon: 'scale',
  accent: '#94a3b8',
  order: 20,
  lessons: [
    // ------------------------------------------------------------------
    {
      id: 'rssi-pssi',
      title: 'Le RSSI et la politique de sécurité',
      minutes: 13,
      objectives: [
        'Situer les rôles de la direction, du RSSI, de la DSI, du DPO et des métiers',
        "Comprendre le contenu et la hiérarchie documentaire d'une PSSI",
        'Gérer les dérogations sans créer de risque permanent',
      ],
      blocks: [
        {
          type: 'p',
          text: "La **gouvernance** de la sécurité répond à trois questions : qui décide, quels risques l'organisation accepte, avec quels moyens. La sécurité est une décision de direction : le RSSI conseille, pilote et contrôle, mais c'est la direction qui fixe le niveau de risque acceptable et qui en répond.",
        },
        {
          type: 'terms',
          items: [
            { term: 'RSSI (CISO)', def: "Responsable de la sécurité des systèmes d'information : il définit la stratégie de sécurité, pilote sa mise en œuvre, en mesure l'efficacité et alerte la direction." },
            { term: 'DPO (DPD)', def: "Délégué à la protection des données : conseille et contrôle la conformité au RGPD ; il exerce ses missions en toute indépendance." },
            { term: 'PSSI', def: "Politique de sécurité des systèmes d'information : document approuvé par la direction qui fixe les principes, l'organisation et les règles de sécurité." },
            { term: 'Propriétaire du risque', def: "Responsable métier qui a l'autorité pour décider du traitement d'un risque et accepter formellement le risque résiduel." },
            { term: 'Homologation de sécurité', def: "Décision formelle d'une autorité, après analyse de risque et vérification des mesures, d'accepter la mise en service d'un système avec ses risques résiduels ; obligatoire pour de nombreux systèmes publics (RGS)." },
          ],
        },
        {
          type: 'table',
          head: ['Acteur', 'Responsabilité principale'],
          rows: [
            ['Direction générale', 'Fixe l\'appétence au risque, arbitre les budgets, accepte les risques résiduels majeurs'],
            ['RSSI', 'Propose la stratégie, rédige la PSSI, contrôle son application, rend compte et alerte'],
            ['DSI', 'Met en œuvre et exploite les mesures techniques au quotidien'],
            ['DPO', 'Veille à la conformité RGPD, tient le registre des violations, conseille sur les analyses d\'impact'],
            ['Métiers', 'Expriment les besoins de sécurité de leurs données et processus, portent leurs risques'],
            ['Utilisateurs', 'Respectent la charte informatique et signalent les incidents'],
          ],
        },
        {
          type: 'p',
          text: "Le rattachement du RSSI compte. Placé sous la DSI, il contrôle l'équipe dont dépend sa carrière et arbitre contre les délais de son propre directeur : il est juge et partie. Un rattachement à la direction générale, ou à une direction des risques, lui donne l'indépendance nécessaire pour remonter un risque sans filtre.",
        },
        { type: 'h', text: 'La PSSI et sa hiérarchie documentaire' },
        {
          type: 'list',
          ordered: true,
          items: [
            "**PSSI** : enjeux, périmètre, organisation, grands principes (moindre privilège, défense en profondeur, cloisonnement). Signée par la direction, revue au moins tous les deux ou trois ans.",
            "**Politiques thématiques** : identités et accès, postes de travail, réseau, sauvegarde, développement, fournisseurs, continuité.",
            "**Procédures** : qui fait quoi, dans quel ordre (création de compte, gestion d'incident, revue des droits).",
            "**Standards techniques** : configurations de référence vérifiables (paramètres de mot de passe, durcissement d'un serveur).",
            "**Charte informatique** : règles opposables aux utilisateurs, annexée au règlement intérieur.",
          ],
        },
        {
          type: 'callout',
          variant: 'tip',
          title: "Un socle de départ : le guide d'hygiène de l'ANSSI",
          text: "Le guide d'hygiène informatique de l'ANSSI regroupe 42 mesures concrètes (inventaire, comptes d'administration, mises à jour, sauvegardes, journalisation…). C'est un excellent socle pour rédiger les standards techniques d'une première PSSI et pour mesurer les écarts.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'gouvernance-derogations-permanentes',
            name: 'Dérogations de sécurité sans échéance ni propriétaire',
            severity: 'Élevée',
            summary: "Des exceptions à la PSSI sont accordées pour tenir un délai de projet puis oubliées : serveur non corrigé, compte sans MFA, flux ouvert.",
            why: "Aucun registre ne trace les dérogations, aucune date d'expiration n'est fixée et personne au niveau métier ne signe l'acceptation du risque. Chaque exception paraît mineure ; leur accumulation crée les points d'entrée exploités lors des attaques.",
            exploit: "Un attaquant n'a pas besoin de connaître la dérogation : un scan Internet ou une campagne de pulvérisation de mots de passe trouve le compte VPN sans MFA ou l'application non corrigée qui en résultent.",
            impact: "Accès initial facilité ; lors de l'incident, personne ne peut expliquer pourquoi la règle ne s'appliquait pas ni qui l'avait accepté.",
            fixes: [
              "Tenir un registre des dérogations : justification, risque, mesures compensatoires, propriétaire métier signataire, date d'expiration.",
              "Limiter la durée de toute dérogation (par exemple six mois) et exiger un renouvellement explicite.",
              "Présenter les dérogations en cours et expirées au comité de sécurité à chaque séance.",
              "Rattacher chaque dérogation à un plan de mise en conformité daté.",
            ],
            detect: "Comparer l'état technique réel (comptes sans MFA, systèmes non corrigés, règles de pare-feu) au registre : tout écart non enregistré est une dérogation de fait.",
            refs: ['ISO/IEC 27001:2022, clause 6.1.3', 'ANSSI : guide d\'hygiène informatique'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'gouvernance-inventaire-absent',
            name: 'Absence d\'inventaire des actifs',
            severity: 'Élevée',
            summary: "L'organisation ne sait pas précisément quels serveurs, applications, comptes et services cloud elle possède.",
            why: "Les projets déploient sans déclarer, les services cloud sont souscrits par les métiers (shadow IT), les anciens serveurs ne sont jamais décommissionnés. Ce qui n'est pas inventorié n'est ni corrigé, ni supervisé, ni sauvegardé.",
            exploit: "L'attaquant balaie l'espace d'adressage et les sous-domaines de la cible et trouve un serveur oublié, exposé et vulnérable, que l'équipe de sécurité ignorait.",
            impact: "Compromission par un actif invisible pour la défense ; impossibilité d'évaluer l'exposition lors d'une alerte sur une nouvelle vulnérabilité.",
            fixes: [
              "Constituer un inventaire alimenté automatiquement : découverte réseau, agents EDR, API des fournisseurs cloud, annuaire.",
              "Désigner un propriétaire pour chaque actif et classer les actifs selon leur criticité.",
              "Surveiller en continu la surface exposée sur Internet (adresses, sous-domaines, certificats).",
              "Intégrer la déclaration à l'inventaire comme condition de mise en production.",
            ],
            detect: "Rapprocher régulièrement scans réseau, télémétrie EDR et factures cloud avec l'inventaire : chaque écart est un actif fantôme.",
            refs: ['ISO/IEC 27001:2022, mesure A.5.9 (inventaire des informations et autres actifs associés)', 'CIS Controls v8, contrôle 1'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Equifax, 2017',
          text: "Un correctif d'Apache Struts (CVE-2017-5638) est publié en mars 2017. Equifax ne l'applique pas sur un portail de litiges exposé sur Internet ; les attaquants l'exploitent dès mai et restent plusieurs semaines. Les données d'environ 147 millions de personnes sont volées. Les rapports d'enquête ont notamment relevé un inventaire incomplet des systèmes et des responsabilités mal définies dans l'application des correctifs.",
        },
        {
          type: 'check',
          question: {
            q: "Un chef de projet demande à mettre en production une application sans MFA « temporairement ». Que doit contenir une dérogation acceptable ?",
            options: [
              "L'accord écrit du RSSI, une analyse d'impact et une date de revue annuelle",
              'Une justification, des compensations, la signature du métier et une échéance',
              "Un ticket de support validé par le chef de projet et l'équipe de production",
              "L'engagement du prestataire de corriger dans une prochaine version",
            ],
            answer: 1,
            explain: "Une dérogation est une acceptation de risque : elle doit être tracée, justifiée, compensée, signée par le propriétaire métier du risque et limitée dans le temps. L'accord du RSSI, un ticket ou une promesse du prestataire ne désignent ni le bon signataire ni une échéance.",
          },
        },
      ],
      keyPoints: [
        "La direction fixe l'appétence au risque et accepte les risques résiduels ; le RSSI pilote, contrôle et alerte.",
        "Un RSSI rattaché à la direction générale ou aux risques gagne l'indépendance que n'offre pas un rattachement à la DSI.",
        "PSSI, politiques thématiques, procédures, standards techniques, charte : chaque niveau a son rôle.",
        "Les dérogations doivent avoir un propriétaire, des mesures compensatoires et une date d'expiration.",
        "Sans inventaire des actifs, ni correctifs ni supervision ne sont complets.",
      ],
      quiz: [
        {
          q: "Qui doit accepter formellement un risque résiduel important lié à une application métier ?",
          options: [
            "L'administrateur système qui exploite l'application",
            "Le prestataire qui a développé l'application métier",
            'Le propriétaire du risque, côté métier ou en direction',
            'Le RSSI, qui pilote la gestion des risques du SI',
          ],
          answer: 2,
          explain: "Le risque porte sur l'activité : c'est son responsable qui l'accepte, éclairé par le RSSI. Le RSSI conseille et alerte mais n'a pas vocation à porter seul les risques métier.",
        },
        {
          q: "Pourquoi un RSSI rattaché à la DSI peut-il être en conflit d'intérêts ?",
          options: [
            "Parce qu'il évalue les projets de la direction dont il dépend",
            "Parce qu'il n'a pas les droits d'accès aux serveurs de production",
            'Parce que le Code du travail interdit ce rattachement',
            "Parce que la DSI ne dispose d'aucun budget propre à la sécurité",
          ],
          answer: 0,
          explain: "Juger la sécurité des projets de son propre supérieur limite la capacité d'alerte. Aucun texte général n'interdit ce rattachement ; c'est une question d'indépendance.",
        },
        {
          q: "Quel document fixe des paramètres vérifiables comme la longueur minimale des mots de passe ou la configuration d'un serveur ?",
          options: [
            "La PSSI",
            "La charte informatique",
            "Le registre des traitements",
            "Le standard technique",
          ],
          answer: 3,
          explain: "La PSSI énonce des principes ; les standards techniques les traduisent en paramètres contrôlables. La charte s'adresse aux utilisateurs.",
        },
        {
          q: "Quelle est la meilleure source pour constituer un inventaire fiable des actifs ?",
          options: [
            'Un tableur central mis à jour chaque année par la DSI',
            'Des sources automatiques recoupées : réseau, EDR, cloud et annuaire',
            'La liste des contrats de maintenance et des factures fournisseurs',
            'La déclaration de chaque chef de projet à la mise en service',
          ],
          answer: 1,
          explain: 'Seul le recoupement automatique de plusieurs sources (découverte réseau, EDR, API cloud, annuaire) suit le rythme des changements et révèle les actifs non déclarés. Un tableur annuel est obsolète en quelques semaines, et les contrats ou déclarations ignorent les actifs fantômes.',
        },
      ],
    },
    // ------------------------------------------------------------------
    {
      id: 'analyse-risque',
      title: "L'analyse de risque : EBIOS Risk Manager et ISO 27005",
      minutes: 18,
      objectives: [
        "Dérouler les cinq ateliers d'EBIOS Risk Manager",
        "Évaluer un risque en gravité et vraisemblance et choisir une option de traitement",
        "Situer ISO/IEC 27005 par rapport à EBIOS RM",
      ],
      blocks: [
        {
          type: 'p',
          text: "Un **risque** combine la **gravité** d'un événement redouté et la **vraisemblance** qu'il se produise. L'analyse de risque sert à décider où investir : sans elle, on empile des mesures de conformité sans savoir lesquelles protègent ce qui compte vraiment.",
        },
        {
          type: 'terms',
          items: [
            { term: 'Valeur métier', def: "Ce que l'organisation doit protéger pour remplir ses missions : un processus (facturation), une information (dossiers patients)." },
            { term: 'Bien support', def: "Composant sur lequel repose une valeur métier : serveur, application, réseau, prestataire, personne." },
            { term: 'Événement redouté', def: "Atteinte à une valeur métier, exprimée en termes métier : « indisponibilité des urgences pendant plus de 4 heures »." },
            { term: 'Source de risque / objectif visé (SR/OV)', def: "Couple qui décrit qui pourrait attaquer et dans quel but : « cybercriminel / obtenir une rançon »." },
            { term: 'Partie prenante', def: "Acteur de l'écosystème (fournisseur, partenaire, client) qui peut servir de vecteur d'attaque." },
            { term: 'Risque résiduel', def: "Risque qui subsiste après application des mesures de traitement, et qui doit être formellement accepté." },
          ],
        },
        {
          type: 'steps',
          title: 'Les cinq ateliers d\'EBIOS Risk Manager (ANSSI, 2018)',
          items: [
            { title: 'Atelier 1 : cadrage et socle de sécurité', text: "Périmètre, valeurs métier, biens supports, événements redoutés et leur gravité ; état de conformité aux référentiels applicables et écarts." },
            { title: 'Atelier 2 : sources de risque', text: "Identifier les couples SR/OV pertinents, évaluer leur motivation et leurs ressources, retenir les plus menaçants." },
            { title: 'Atelier 3 : scénarios stratégiques', text: "Cartographier la menace de l'écosystème (dépendance, pénétration, maturité cyber, confiance de chaque partie prenante) et décrire les chemins d'attaque de haut niveau, y compris via les tiers." },
            { title: 'Atelier 4 : scénarios opérationnels', text: "Détailler les modes opératoires techniques (souvent avec MITRE ATT&CK) et évaluer leur vraisemblance." },
            { title: 'Atelier 5 : traitement du risque', text: "Choisir la stratégie de traitement, définir les mesures, formaliser les risques résiduels et le cadre de suivi." },
          ],
        },
        {
          type: 'table',
          head: ['Source de risque', 'Objectif visé', 'Exemple pour un hôpital'],
          rows: [
            ['Cybercriminel', 'Obtenir une rançon', 'Chiffrement du dossier patient informatisé'],
            ['Hacktiviste', 'Nuire à l\'image', 'Déni de service sur le site de prise de rendez-vous'],
            ['Concurrent ou État', 'Espionnage', 'Vol de données d\'essais cliniques'],
            ['Initié malveillant', 'Vengeance ou gain', 'Consultation et revente de dossiers de personnalités'],
          ],
        },
        {
          type: 'table',
          head: ['Gravité \\ Vraisemblance', 'V1 minime', 'V2 significative', 'V3 forte', 'V4 maximale'],
          rows: [
            ['G4 critique', 'À traiter', 'Inacceptable', 'Inacceptable', 'Inacceptable'],
            ['G3 grave', 'Acceptable sous surveillance', 'À traiter', 'Inacceptable', 'Inacceptable'],
            ['G2 significative', 'Acceptable', 'Acceptable sous surveillance', 'À traiter', 'À traiter'],
            ['G1 mineure', 'Acceptable', 'Acceptable', 'Acceptable sous surveillance', 'Acceptable sous surveillance'],
          ],
        },
        {
          type: 'table',
          head: ['Option de traitement', 'Principe', 'Exemple'],
          rows: [
            ['Réduire', 'Appliquer des mesures qui baissent gravité ou vraisemblance', 'MFA, sauvegardes hors ligne, segmentation'],
            ['Transférer', 'Partager l\'impact financier avec un tiers', 'Cyberassurance ; la responsabilité légale reste à l\'organisation'],
            ['Éviter', 'Renoncer à l\'activité ou à la fonction qui crée le risque', 'Ne pas exposer une interface d\'administration sur Internet'],
            ['Accepter', 'Décision formelle du propriétaire du risque', 'Risque résiduel faible, coût des mesures disproportionné'],
          ],
        },
        { type: 'h', text: 'ISO/IEC 27005' },
        {
          type: 'p',
          text: "**ISO/IEC 27005** (édition 2022) donne les lignes directrices de gestion des risques qui soutiennent l'ISO/IEC 27001 : établissement du contexte, appréciation (identification, analyse, évaluation), traitement, acceptation, communication et surveillance. Elle décrit deux approches d'identification : **par les événements** (scénarios) et **par les actifs**. EBIOS RM est une méthode compatible avec ce cadre et avec l'ISO 31000 : en France, elle sert souvent de méthode concrète pour satisfaire l'exigence d'appréciation des risques de l'ISO 27001.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'gouvernance-ecosysteme-ignore',
            name: "Écosystème absent de l'analyse de risque",
            severity: 'Élevée',
            summary: "L'analyse ne porte que sur le SI interne et ignore les prestataires, partenaires et fournisseurs qui y ont accès.",
            why: "On analyse ce que l'on administre soi-même. Les tiers sont vus comme des fournisseurs et non comme des chemins d'attaque, alors qu'ils disposent souvent d'accès privilégiés, de données ou d'une capacité à pousser du code chez leurs clients.",
            exploit: "L'attaquant cible le maillon le plus faible : un prestataire de maintenance moins protégé, dont il utilise les accès légitimes pour entrer chez la cible (relation de confiance).",
            impact: "Compromission par un chemin qu'aucune mesure n'anticipait ; parfois de nombreuses victimes à partir d'un seul fournisseur.",
            fixes: [
              "Réaliser l'atelier 3 d'EBIOS RM : coter chaque partie prenante selon sa dépendance, sa pénétration, sa maturité cyber et la confiance accordée.",
              "Retenir des scénarios stratégiques qui passent par les tiers les plus menaçants.",
              "Décliner des mesures sur l'écosystème : exigences contractuelles, accès restreints, surveillance des connexions des tiers.",
            ],
            detect: "Revue de l'analyse de risque : absence de partie prenante externe dans les scénarios, ou prestataires disposant d'accès administrateur non cotés.",
            refs: ['ANSSI : méthode EBIOS Risk Manager', 'MITRE ATT&CK T1199 (Trusted Relationship)'],
          },
        },
        {
          type: 'check',
          question: {
            q: "Une entreprise souscrit une cyberassurance couvrant les pertes liées aux ransomwares. De quelle option de traitement s'agit-il et quelle est sa limite ?",
            options: [
              "Réduction : la vraisemblance et la gravité de l'attaque diminuent",
              "Transfert : la responsabilité légale passe à l'assureur",
              "Transfert : le coût est partagé, pas l'impact opérationnel",
              'Acceptation : le risque est assumé sans autre mesure',
            ],
            answer: 2,
            explain: "L'assurance indemnise une partie des pertes mais ne restaure pas les systèmes et ne transfère pas la responsabilité légale. Elle ne réduit ni la gravité ni la vraisemblance de l'attaque.",
          },
        },
      ],
      keyPoints: [
        "Risque = gravité d'un événement redouté × vraisemblance ; il s'exprime en termes métier.",
        "EBIOS RM : cadrage et socle, sources de risque, scénarios stratégiques (écosystème), scénarios opérationnels, traitement.",
        "Quatre options : réduire, transférer, éviter, accepter ; l'acceptation est une décision formelle du propriétaire du risque.",
        "ISO/IEC 27005 fournit le cadre ; EBIOS RM est une méthode compatible, très utilisée en France.",
      ],
      quiz: [
        {
          q: "Dans quel atelier d'EBIOS RM cartographie-t-on la menace que représentent les fournisseurs et partenaires ?",
          options: [
            "Atelier 1",
            "Atelier 3",
            "Atelier 4",
            "Atelier 5",
          ],
          answer: 1,
          explain: "L'atelier 3 construit les scénarios stratégiques, dont ceux qui passent par l'écosystème. L'atelier 4 détaille ensuite les modes opératoires techniques.",
        },
        {
          q: "Quel exemple décrit correctement un événement redouté ?",
          options: [
            '« Le pare-feu périmétrique est mal configuré depuis un an »',
            '« Un groupe cybercriminel cherche à obtenir une rançon »',
            "« Installer un EDR sur l'ensemble des postes de travail »",
            '« Les données de paie sont divulguées publiquement »',
          ],
          answer: 3,
          explain: "Un événement redouté exprime une atteinte à une valeur métier. La mauvaise configuration est une vulnérabilité, le cybercriminel une source de risque, l'EDR une mesure.",
        },
        {
          q: "Que signifie un couple SR/OV « État / espionnage » ?",
          options: [
            'Un acteur étatique qui vise des informations confidentielles',
            "Une obligation de protection imposée par l'État au secteur",
            "Un contrôle de l'ANSSI portant sur la confidentialité",
            "Un niveau de classification des informations de l'État",
          ],
          answer: 0,
          explain: "Le couple associe une source de risque (un acteur étatique) à son objectif visé (l'espionnage). Il ne s'agit ni d'une obligation légale, ni d'un contrôle, ni d'un niveau de classification.",
        },
        {
          q: "Un risque est coté G4 (critique) et V3 (forte). Selon la matrice présentée, que faites-vous ?",
          options: [
            "L'accepter, avec une surveillance renforcée",
            "Le reporter au prochain cycle annuel d'analyse",
            'Le juger inacceptable et le traiter en priorité',
            "Le transférer intégralement à l'assurance et clore",
          ],
          answer: 2,
          explain: "Un risque critique et fortement vraisemblable est inacceptable en l'état : il appelle des mesures de réduction prioritaires. L'assurance peut compléter, jamais remplacer, ces mesures.",
        },
      ],
    },
    // ------------------------------------------------------------------
    {
      id: 'iso-27001',
      title: 'ISO/IEC 27001:2022 et ISO/IEC 27002',
      minutes: 16,
      objectives: [
        "Comprendre la structure d'un SMSI et les clauses 4 à 10",
        "Connaître l'organisation des 93 mesures de l'annexe A",
        'Lire un certificat et sa déclaration d\'applicabilité avec un œil critique',
      ],
      blocks: [
        {
          type: 'p',
          text: "**ISO/IEC 27001** spécifie les exigences d'un **SMSI** (système de management de la sécurité de l'information) : c'est la norme **certifiable**. **ISO/IEC 27002** est un guide qui détaille comment mettre en œuvre les mesures de sécurité : on ne se certifie pas 27002. La version actuelle de 27001 date d'octobre 2022 ; la période de transition des certificats émis selon l'édition 2013 s'est achevée le 31 octobre 2025.",
        },
        {
          type: 'terms',
          items: [
            { term: 'SMSI', def: "Ensemble de politiques, processus, rôles et ressources qui permet de gérer la sécurité de l'information de manière continue et mesurable." },
            { term: 'PDCA', def: "Plan, Do, Check, Act : cycle d'amélioration continue sur lequel reposent les normes de système de management." },
            { term: "Déclaration d'applicabilité (DdA)", def: "Statement of Applicability : liste des 93 mesures de l'annexe A avec, pour chacune, son inclusion ou son exclusion justifiée et son état de mise en œuvre." },
            { term: 'Non-conformité', def: "Écart constaté par rapport à une exigence ; majeure si elle remet en cause l'efficacité du système, mineure sinon." },
            { term: 'Organisme de certification accrédité', def: "Organisme indépendant habilité à délivrer le certificat ; en France, l'accréditation est délivrée par le COFRAC." },
          ],
        },
        {
          type: 'table',
          head: ['Clause', 'Contenu'],
          rows: [
            ['4. Contexte', 'Enjeux internes et externes, parties intéressées et leurs exigences, périmètre du SMSI'],
            ['5. Leadership', 'Engagement de la direction, politique de sécurité, rôles et responsabilités'],
            ['6. Planification', 'Appréciation et traitement des risques, objectifs de sécurité, planification des modifications'],
            ['7. Support', 'Ressources, compétences, sensibilisation, communication, informations documentées'],
            ['8. Fonctionnement', 'Mise en œuvre des plans de traitement et maîtrise des processus'],
            ['9. Évaluation des performances', 'Surveillance et mesure, audit interne, revue de direction'],
            ['10. Amélioration', 'Non-conformités, actions correctives, amélioration continue'],
          ],
        },
        {
          type: 'table',
          head: ['Thème de l\'annexe A (2022)', 'Nombre de mesures', 'Exemples'],
          rows: [
            ['5. Organisationnelles', '37', 'Politiques, inventaire des actifs, relations fournisseurs, gestion des incidents'],
            ['6. Liées aux personnes', '8', 'Sélection des candidats, sensibilisation, télétravail'],
            ['7. Physiques', '14', 'Périmètres physiques, contrôle des accès, sécurité des équipements'],
            ['8. Technologiques', '34', 'Gestion des accès privilégiés, journalisation, sauvegarde, développement sécurisé'],
          ],
        },
        {
          type: 'list',
          items: [
            "L'édition 2022 regroupe les 114 mesures de 2013 (en 14 domaines) en **93 mesures** réparties en 4 thèmes.",
            "Onze mesures sont nouvelles, dont : renseignement sur les menaces (5.7), sécurité des services cloud (5.23), préparation des TIC pour la continuité (5.30), gestion des configurations (8.9), suppression des informations (8.10), masquage des données (8.11), prévention des fuites de données (8.12), surveillance des activités (8.16), filtrage web (8.23), codage sécurisé (8.28).",
            "ISO/IEC 27002:2022 associe à chaque mesure des **attributs** (type de mesure, propriétés de sécurité, concepts identifier, protéger, détecter, répondre, rétablir…) qui facilitent le tri et la correspondance avec d'autres référentiels.",
          ],
        },
        {
          type: 'code',
          lang: 'text',
          caption: "Extrait d'une déclaration d'applicabilité",
          code: `Mesure  Intitulé                                   Applicable  Justification                         État
5.7     Renseignement sur les menaces              Oui         Ciblage du secteur par des ransomwares  Mise en œuvre
5.23    Sécurité des services cloud                Oui         Messagerie et CRM en SaaS               Partielle (plan T2)
7.4     Surveillance de la sécurité physique       Oui         Salle serveurs sur site                 Mise en œuvre
8.28    Codage sécurisé                            Non         Aucun développement interne ;           Sans objet
                                                               exigence reportée sur les fournisseurs`,
        },
        {
          type: 'steps',
          title: 'Le cycle de certification',
          items: [
            { title: 'Préparer', text: "Définir le périmètre, apprécier les risques, rédiger la DdA, mettre en œuvre les mesures, réaliser un audit interne et une revue de direction." },
            { title: 'Audit initial, étape 1', text: "Revue documentaire et de l'état de préparation par l'organisme de certification." },
            { title: 'Audit initial, étape 2', text: "Vérification sur le terrain que le système est appliqué et efficace ; les non-conformités majeures doivent être levées avant certification." },
            { title: 'Certificat', text: 'Valable trois ans, avec des audits de surveillance annuels.' },
            { title: 'Renouvellement', text: 'Audit de recertification avant la fin du cycle de trois ans.' },
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'gouvernance-perimetre-certification',
            name: 'Certification sur un périmètre trompeur',
            severity: 'Moyenne',
            summary: "Un fournisseur se dit « certifié ISO 27001 », mais son certificat ne couvre pas le service que vous lui achetez.",
            why: "Le périmètre d'un SMSI est choisi par l'organisation : il peut se limiter à un site, à une équipe ou à un processus. Le logo de certification est souvent mis en avant sans le périmètre ni la DdA.",
            exploit: "Pas d'exploitation technique directe : vous accordez votre confiance et des accès à un service dont la sécurité n'a jamais été auditée, et l'attaquant profite de ses faiblesses.",
            impact: "Fausse assurance dans la chaîne d'approvisionnement, données confiées à un environnement non maîtrisé.",
            fixes: [
              "Demander le certificat complet avec son périmètre, la date de validité et la DdA (au moins un résumé).",
              "Vérifier que l'organisme de certification est accrédité.",
              "Inscrire dans le contrat le maintien de la certification sur le périmètre du service fourni.",
              "Compléter par un questionnaire ciblé ou un audit pour les fournisseurs critiques.",
            ],
            detect: "Lecture systématique du périmètre lors de l'évaluation des fournisseurs ; alerte sur les certificats expirés ou dont le périmètre ne mentionne pas le service.",
            refs: ['ISO/IEC 27001:2022, clause 4.3', 'ISO/IEC 27001:2022, mesure A.5.19'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'gouvernance-smsi-papier',
            name: 'SMSI documentaire déconnecté du terrain',
            severity: 'Élevée',
            summary: "Les politiques sont rédigées et certifiées, mais les pratiques réelles ne les appliquent pas.",
            why: "Le SMSI est construit pour l'audit : des documents bien tenus, des indicateurs déclaratifs, des audits internes superficiels. Aucune preuve technique ne vient confronter l'écrit à la réalité.",
            exploit: "Les attaquants rencontrent la réalité, pas les documents : comptes d'administration partagés, correctifs en retard, sauvegardes jamais testées malgré des procédures parfaites.",
            impact: "Faux sentiment de sécurité au niveau de la direction, découverte des écarts au moment de l'incident.",
            fixes: [
              "Mesurer des indicateurs techniques collectés automatiquement : part des systèmes corrigés dans les délais, couverture MFA, taux de restaurations réussies.",
              "Confier l'audit interne à une personne indépendante de l'exploitation, avec des contrôles par échantillonnage technique.",
              "Compléter par des audits techniques et des tests d'intrusion réguliers, sous convention signée.",
              "Alimenter la revue de direction avec ces mesures réelles plutôt qu'avec des états déclaratifs.",
            ],
            detect: "Comparer, sur un échantillon, la règle écrite et l'état réel (configuration, journaux, preuves de test).",
            refs: ['ISO/IEC 27001:2022, clauses 9.1 à 9.3'],
          },
        },
        {
          type: 'check',
          question: {
            q: "Une entreprise sans aucun développement interne exclut la mesure 8.28 (codage sécurisé) de sa DdA. Est-ce acceptable ?",
            options: [
              "Non, les 93 mesures de l'annexe A sont obligatoires",
              'Oui, à condition de justifier cette exclusion dans la DdA',
              "Oui, sans justification, puisqu'elle ne développe rien",
              "Non, une exclusion exige l'accord de l'organisme certificateur",
            ],
            answer: 1,
            explain: "La DdA justifie l'inclusion ou l'exclusion de chaque mesure au regard de l'appréciation des risques ; l'exigence peut être reportée sur les fournisseurs qui développent pour l'entreprise. Une exclusion non justifiée serait relevée en audit ; l'organisme de certification vérifie la justification mais ne délivre pas d'accord préalable.",
          },
        },
      ],
      keyPoints: [
        "ISO/IEC 27001 est certifiable (exigences du SMSI) ; ISO/IEC 27002 est un guide de mise en œuvre des mesures.",
        "Clauses 4 à 10 : contexte, leadership, planification, support, fonctionnement, évaluation, amélioration.",
        "Annexe A 2022 : 93 mesures en 4 thèmes (37 organisationnelles, 8 humaines, 14 physiques, 34 technologiques).",
        "Un certificat se lit avec son périmètre et sa DdA ; il dure trois ans avec des audits de surveillance annuels.",
        "Un SMSI efficace confronte l'écrit à des mesures techniques réelles.",
      ],
      quiz: [
        {
          q: "Quelle norme est certifiable ?",
          options: [
            "ISO/IEC 27002",
            "ISO/IEC 27005",
            "ISO 31000",
            "ISO/IEC 27001",
          ],
          answer: 3,
          explain: "Seule ISO/IEC 27001 contient des exigences auditables pour une certification. 27002 et 27005 sont des guides, ISO 31000 un cadre général de management du risque.",
        },
        {
          q: "Combien de mesures compte l'annexe A d'ISO/IEC 27001:2022 ?",
          options: [
            '93',
            '114',
            '35',
            '42',
          ],
          answer: 0,
          explain: "L'édition 2022 compte 93 mesures en 4 thèmes. 114 correspond aux mesures de l'édition 2013, 35 à ses objectifs de sécurité ; 42 est le nombre de mesures du guide d'hygiène de l'ANSSI.",
        },
        {
          q: "Dans quelle clause se trouvent l'audit interne et la revue de direction ?",
          options: [
            'Clause 10 : amélioration et actions correctives',
            'Clause 8 : fonctionnement opérationnel',
            'Clause 9 : évaluation des performances',
            'Clause 5 : leadership et engagement',
          ],
          answer: 2,
          explain: "La clause 9 regroupe surveillance, mesure, audit interne et revue de direction. La clause 8 couvre la mise en œuvre opérationnelle, la clause 10 le traitement des non-conformités et l'amélioration.",
        },
        {
          q: "Un fournisseur certifié ISO 27001 vous transmet un certificat dont le périmètre est « hébergement physique du centre de données de Lyon ». Vous lui achetez une application SaaS. Que concluez-vous ?",
          options: [
            "L'application SaaS est couverte, le fournisseur étant certifié",
            "Le certificat ne couvre pas l'application : il faut l'évaluer",
            'Le certificat est probablement faux, son périmètre étant trop étroit',
            "La DdA du centre de Lyon suffit pour évaluer l'application",
          ],
          answer: 1,
          explain: "Le périmètre limite la portée du certificat ; le développement et l'exploitation de l'application n'ont pas été audités, et la DdA porte sur ce même périmètre. Le certificat peut être authentique tout en étant hors sujet pour votre besoin.",
        },
      ],
    },
    // ------------------------------------------------------------------
    {
      id: 'reglementation',
      title: 'Réglementation européenne et française',
      minutes: 20,
      objectives: [
        'Identifier quels textes s\'appliquent à une organisation selon son secteur et son activité',
        'Connaître les obligations clés et les échéances de RGPD, NIS2, DORA et du Cyber Resilience Act',
        'Situer le régime français des OIV issu de la LPM',
      ],
      blocks: [
        {
          type: 'p',
          text: "Plusieurs textes se superposent. Leur application dépend du **secteur**, de la **taille** et du **rôle** de l'organisation : traiter des données personnelles, opérer un service essentiel, être une entité financière ou fabriquer un produit numérique. Une même entreprise peut relever de trois régimes à la fois.",
        },
        {
          type: 'table',
          head: ['Texte', 'Nature et dates clés', 'Qui est concerné', 'Obligations principales'],
          rows: [
            ['RGPD', 'Règlement (UE) 2016/679, applicable depuis le 25 mai 2018', 'Tout organisme qui traite des données personnelles', 'Sécurité adaptée au risque (article 32), notification des violations sous 72 h, protection des données dès la conception'],
            ['NIS2', 'Directive (UE) 2022/2555, transposition attendue au 17 octobre 2024', 'Entités essentielles et importantes de 18 secteurs', 'Mesures de gestion des risques (article 21), notification des incidents (article 23), responsabilité des dirigeants (article 20)'],
            ['DORA', 'Règlement (UE) 2022/2554, applicable depuis le 17 janvier 2025', 'Entités financières et prestataires TIC critiques', 'Gestion du risque TIC, notification des incidents, tests de résilience, maîtrise des prestataires TIC'],
            ['Cyber Resilience Act', 'Règlement (UE) 2024/2847, en vigueur depuis le 10 décembre 2024', 'Fabricants, importateurs et distributeurs de produits comportant des éléments numériques', 'Sécurité dès la conception, gestion des vulnérabilités, mises à jour, signalement des vulnérabilités activement exploitées'],
            ['LPM et régime OIV', 'Loi de programmation militaire de décembre 2013, renforcée par la LPM 2024-2030', "Opérateurs d'importance vitale", 'Règles sectorielles pour les SIIV, homologation, détection, notification des incidents à l\'ANSSI, contrôles'],
          ],
        },
        { type: 'h', text: 'NIS2' },
        {
          type: 'list',
          items: [
            "**Champ** : 18 secteurs, répartis entre l'annexe I (secteurs hautement critiques : énergie, transports, santé, eau, infrastructures numériques, administration publique…) et l'annexe II (autres secteurs critiques : services postaux, gestion des déchets, chimie, agroalimentaire, fabrication, fournisseurs numériques, recherche).",
            "**Taille** : en règle générale, les moyennes et grandes entreprises ; certaines entités sont concernées quelle que soit leur taille (par exemple les fournisseurs de services DNS ou les prestataires de services de confiance qualifiés).",
            "**Entités essentielles et importantes** : la catégorie dépend du secteur et de la taille ; les essentielles sont supervisées a priori, les importantes a posteriori.",
            "**Article 21** : analyse de risque, gestion des incidents, continuité et sauvegardes, sécurité de la chaîne d'approvisionnement, gestion des vulnérabilités, évaluation de l'efficacité, hygiène et formation, cryptographie, contrôle d'accès et gestion des actifs, authentification multifacteur.",
            "**Sanctions** : la directive fixe des plafonds d'au moins 10 millions d'euros ou 2 % du chiffre d'affaires mondial pour les entités essentielles, 7 millions d'euros ou 1,4 % pour les entités importantes.",
            "**En France** : l'échéance d'octobre 2024 n'a pas été tenue. La transposition est portée par le projet de loi relatif à la résilience des infrastructures critiques et au renforcement de la cybersécurité, déposé en octobre 2024 ; l'ANSSI est l'autorité nationale. Vérifiez l'état d'adoption de la loi et de ses textes d'application avant de vous y référer.",
          ],
        },
        { type: 'h', text: 'DORA' },
        {
          type: 'p',
          text: "DORA s'applique directement, sans transposition, aux banques, assurances, entreprises d'investissement, prestataires de services sur crypto-actifs et à de nombreux autres acteurs financiers. Il s'articule autour de cinq piliers : **gestion du risque TIC**, **gestion et notification des incidents**, **tests de résilience opérationnelle numérique** (dont des tests d'intrusion fondés sur la menace, dits TLPT, pour les entités les plus importantes), **risque lié aux prestataires tiers de TIC** (registre d'informations, clauses contractuelles, supervision européenne des prestataires critiques) et **partage d'informations**. Pour les entités financières, DORA prime sur NIS2 en tant que texte spécifique.",
        },
        { type: 'h', text: 'Cyber Resilience Act' },
        {
          type: 'p',
          text: "Le **CRA** impose des exigences de cybersécurité aux produits comportant des éléments numériques mis sur le marché européen : objets connectés, logiciels, composants. Les fabricants doivent concevoir des produits sûrs par défaut, gérer les vulnérabilités pendant toute la période de support et fournir des mises à jour de sécurité. Les obligations de **signalement** des vulnérabilités activement exploitées et des incidents graves s'appliquent depuis le **11 septembre 2026** ; l'ensemble du règlement s'appliquera le **11 décembre 2027**, avec un marquage CE attestant la conformité.",
        },
        {
          type: 'callout',
          variant: 'info',
          title: 'Le régime français des OIV',
          text: "La LPM de décembre 2013 a fait de la France l'un des premiers pays à imposer des obligations de cybersécurité à ses opérateurs d'importance vitale. Des arrêtés sectoriels fixent les règles applicables à leurs systèmes d'information d'importance vitale (SIIV) : homologation, cartographie, détection par des sondes qualifiées, notification des incidents à l'ANSSI. La LPM 2024-2030 a étendu les pouvoirs de l'ANSSI, notamment vis-à-vis des éditeurs de logiciels, tenus de lui signaler les vulnérabilités significatives et les incidents affectant leurs produits.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'gouvernance-dirigeants-non-impliques',
            name: 'Dirigeants non impliqués dans la cybersécurité',
            severity: 'Élevée',
            summary: "La direction délègue entièrement la sécurité à l'informatique, sans approuver les mesures ni suivre les risques.",
            why: "La cybersécurité est perçue comme un sujet technique. Le conseil d'administration ne reçoit aucun indicateur, ne valide aucun plan et ne se forme pas. NIS2 (article 20) impose pourtant aux organes de direction d'approuver les mesures de gestion des risques, d'en superviser la mise en œuvre et de suivre une formation, et prévoit qu'ils peuvent être tenus responsables.",
            exploit: "Pas d'exploitation technique : le défaut de pilotage se traduit par des budgets insuffisants, des arbitrages défavorables et une crise subie par une direction qui découvre le sujet le jour de l'attaque.",
            impact: "Mesures structurelles jamais financées, décisions de crise improvisées, responsabilité personnelle des dirigeants engagée.",
            fixes: [
              "Présenter au moins une fois par an au comité de direction et au conseil l'état des risques cyber, le plan de traitement et les indicateurs clés.",
              "Faire approuver formellement la stratégie et les mesures de gestion des risques par l'organe de direction.",
              "Organiser une formation des dirigeants et les faire participer aux exercices de crise.",
              "Désigner un membre de la direction comme référent du sujet.",
            ],
            detect: "Procès-verbaux des instances de direction : absence de point cyber, de décision d'approbation ou de formation enregistrée.",
            refs: ['Directive (UE) 2022/2555 (NIS2), article 20', 'ISO/IEC 27001:2022, clause 5'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'gouvernance-produit-sans-gestion-vulnerabilites',
            name: 'Produit numérique sans processus de gestion des vulnérabilités',
            severity: 'Élevée',
            summary: "Un fabricant commercialise un produit connecté ou un logiciel sans canal de signalement, sans inventaire de ses composants et sans capacité de mise à jour.",
            why: "La sécurité n'a pas été intégrée au cycle de vie du produit : pas de contact de sécurité publié, pas de SBOM, des bibliothèques tierces non suivies, un mécanisme de mise à jour absent ou non signé.",
            exploit: "Une vulnérabilité d'une bibliothèque embarquée est publiée ; le fabricant ne sait pas que son produit l'utilise, les chercheurs ne savent pas à qui la signaler et les attaquants l'exploitent sur l'ensemble du parc installé.",
            impact: "Parc de produits durablement vulnérable, non-conformité au CRA, retrait du marché possible et amendes.",
            fixes: [
              "Publier une politique de divulgation coordonnée des vulnérabilités et un contact de sécurité (par exemple un fichier `security.txt`, RFC 9116).",
              "Produire et maintenir une SBOM (nomenclature logicielle) pour chaque version et surveiller les vulnérabilités de ses composants.",
              "Fournir des mises à jour de sécurité signées pendant toute la période de support annoncée.",
              "Mettre en place le processus de signalement des vulnérabilités activement exploitées aux autorités dans les délais du CRA.",
            ],
            detect: "Revue du produit : absence de SBOM, de contact de sécurité, de mécanisme de mise à jour signé, ou composants affectés par des CVE connues.",
            refs: ['Règlement (UE) 2024/2847 (Cyber Resilience Act)', 'RFC 9116', 'CWE-1104 (Use of Unmaintained Third Party Components)'],
          },
        },
        {
          type: 'callout',
          variant: 'warn',
          title: 'Le socle pénal',
          text: "Les articles 323-1 et suivants du Code pénal répriment l'accès et le maintien frauduleux dans un système, l'entrave à son fonctionnement et l'altération de ses données. Tout audit, test d'intrusion ou exercice technique exige donc une autorisation écrite du propriétaire du système, qui précise le périmètre et la période ; pour les audits sensibles, privilégiez un prestataire qualifié PASSI.",
        },
        {
          type: 'check',
          question: {
            q: "Une banque française se demande si elle relève de NIS2 ou de DORA pour la gestion de ses risques informatiques. Que lui répondez-vous ?",
            options: [
              "NIS2, car c'est le texte le plus récent des deux",
              'Les deux à parts égales, avec une double notification',
              'DORA, texte sectoriel qui prime sur NIS2 pour ces sujets',
              'Le RGPD, qui couvre déjà les risques informatiques',
            ],
            answer: 2,
            explain: "DORA est la législation sectorielle spécifique pour les entités financières et prévaut sur NIS2 pour la gestion du risque TIC et la notification : il n'y a pas de double régime sur ces sujets. NIS2 n'est d'ailleurs pas le texte le plus récent des deux, et le RGPD ne couvre que les données personnelles.",
          },
        },
      ],
      keyPoints: [
        "RGPD (2018) : sécurité adaptée et notification sous 72 h pour tout traitement de données personnelles.",
        "NIS2 : 18 secteurs, entités essentielles et importantes, article 21 (mesures), article 23 (notification), article 20 (responsabilité des dirigeants).",
        "DORA (applicable depuis le 17 janvier 2025) : texte spécifique au secteur financier, qui prime sur NIS2.",
        "CRA : signalement des vulnérabilités exploitées depuis le 11 septembre 2026, application complète le 11 décembre 2027.",
        "En France, le régime OIV issu de la LPM 2013 s'ajoute à ces textes ; tout test technique exige une autorisation écrite.",
      ],
      quiz: [
        {
          q: "Depuis quand DORA est-il applicable ?",
          options: [
            "25 mai 2018",
            "17 janvier 2025",
            "17 octobre 2024",
            "11 décembre 2027",
          ],
          answer: 1,
          explain: "DORA s'applique depuis le 17 janvier 2025. Le 25 mai 2018 correspond au RGPD, le 17 octobre 2024 à l'échéance de transposition de NIS2, le 11 décembre 2027 à l'application complète du CRA.",
        },
        {
          q: "Pourquoi NIS2 nécessite-t-elle une loi nationale alors que DORA s'applique directement ?",
          options: [
            'Parce que NIS2 est une directive et DORA un règlement',
            'Parce que NIS2 ne concerne que les entités publiques',
            'Parce que DORA est une recommandation non contraignante',
            'Parce que NIS2 a été adoptée avant le traité de Lisbonne',
          ],
          answer: 0,
          explain: 'Une directive fixe des objectifs que chaque État transpose ; un règlement est directement applicable. DORA est contraignant, pas une recommandation ; NIS2, adoptée en 2022, vise aussi de nombreuses entreprises privées.',
        },
        {
          q: "Un fabricant de caméras connectées vendues dans l'Union découvre qu'une faille de son produit est activement exploitée. Quel texte encadre son obligation de signalement ?",
          options: [
            'Le règlement DORA',
            'La loi de programmation militaire',
            'La norme ISO/IEC 27001',
            'Le Cyber Resilience Act',
          ],
          answer: 3,
          explain: "Le CRA impose aux fabricants de signaler les vulnérabilités activement exploitées de leurs produits, obligation applicable depuis le 11 septembre 2026. DORA vise le secteur financier, la LPM les opérateurs d'importance vitale, et ISO 27001 est une norme volontaire, pas une loi.",
        },
        {
          q: "Selon NIS2, quel rôle les organes de direction doivent-ils jouer ?",
          options: [
            'Déléguer entièrement la sécurité à la DSI, sans aucun suivi',
            "Signer les contrats d'assurance cyber et valider les primes",
            'Approuver les mesures, superviser leur application, se former',
            "Réaliser eux-mêmes les tests d'intrusion annuels du SI",
          ],
          answer: 2,
          explain: "L'article 20 de NIS2 impose à la direction d'approuver les mesures de gestion des risques, de superviser leur mise en œuvre et de se former ; elle peut être tenue responsable des manquements et ne peut donc pas tout déléguer. Réaliser les tests n'est pas son rôle.",
        },
      ],
    },
    // ------------------------------------------------------------------
    {
      id: 'continuite-tiers',
      title: "Continuité d'activité et gestion des tiers",
      minutes: 17,
      objectives: [
        'Définir RTO et RPO à partir d\'un bilan d\'impact sur l\'activité',
        'Construire un PCA et un PRA qui résistent à un scénario cyber',
        'Maîtriser les risques liés aux prestataires et fournisseurs',
      ],
      blocks: [
        {
          type: 'p',
          text: "La **continuité d'activité** vise à maintenir les activités critiques à un niveau acceptable pendant une crise, puis à revenir à la normale. Une cyberattaque est aujourd'hui l'une des causes les plus probables d'interruption longue du système d'information, et elle diffère d'une catastrophe physique : elle touche aussi le site de secours et les copies répliquées.",
        },
        {
          type: 'terms',
          items: [
            { term: 'PCA', def: "Plan de continuité d'activité : organisation et moyens pour maintenir les activités critiques, y compris en mode dégradé, pendant la crise." },
            { term: 'PRA', def: "Plan de reprise d'activité : procédures pour restaurer le système d'information et les données après un sinistre." },
            { term: 'BIA', def: "Business Impact Analysis, ou bilan d'impact sur l'activité : évaluation de l'impact d'une interruption dans le temps pour chaque activité." },
            { term: 'RTO (DMIA)', def: "Recovery Time Objective, ou durée maximale d'interruption admissible : délai au-delà duquel l'interruption devient inacceptable." },
            { term: 'RPO (PDMA)', def: "Recovery Point Objective, ou perte de données maximale admissible : quantité de données, exprimée en durée, que l'on accepte de perdre." },
            { term: 'Mode dégradé', def: "Fonctionnement réduit, souvent manuel, qui permet de poursuivre une activité critique sans le système habituel." },
          ],
        },
        {
          type: 'table',
          head: ['Activité', 'RTO', 'RPO', 'Stratégie adaptée'],
          rows: [
            ['Urgences hospitalières', 'Immédiat en mode dégradé', 'Proche de zéro', 'Procédures papier prêtes, réplication, copie hors ligne'],
            ['Vente en ligne', '4 heures', '15 minutes', 'Réplication, journaux de transactions, restauration automatisée'],
            ['Paie', '5 jours', '24 heures', 'Sauvegarde quotidienne, procédure de virement de secours'],
            ['Archives documentaires', '2 semaines', '1 semaine', 'Sauvegarde hebdomadaire hors ligne'],
          ],
        },
        {
          type: 'steps',
          title: 'Construire le dispositif de continuité',
          items: [
            { title: 'Bilan d\'impact', text: "Identifier les activités critiques, l'évolution de l'impact dans le temps et les dépendances (applications, annuaire, prestataires, personnes)." },
            { title: 'Stratégies', text: 'Redondance, mode dégradé, prestataire de secours, sauvegardes hors ligne, postes de travail de secours.' },
            { title: 'Plans', text: 'PCA, PRA, plan de communication de crise ; ordre de restauration documenté (annuaire, DNS, puis applications).' },
            { title: 'Exercices', text: 'Tester régulièrement, mesurer les écarts entre objectifs et résultats.' },
            { title: 'Maintien', text: "Mettre à jour à chaque changement significatif du SI ou de l'organisation." },
          ],
        },
        {
          type: 'callout',
          variant: 'warn',
          title: 'La réplication n\'est pas une sauvegarde',
          text: "Un PRA conçu contre l'incendie ou l'inondation repose souvent sur un second site répliqué en temps réel. Face à un ransomware, la réplication copie fidèlement les fichiers chiffrés et l'attaquant, administrateur du domaine, atteint les deux sites. Un PRA cyber suppose une copie hors ligne ou immuable et une procédure de reconstruction de l'annuaire dans un environnement isolé.",
        },
        {
          type: 'table',
          head: ['Type d\'exercice', 'Principe', 'Fréquence courante'],
          rows: [
            ['Sur table', 'La cellule de crise discute un scénario, sans action technique', 'Une à deux fois par an'],
            ['Simulation', "La cellule joue en temps réel face à des événements injectés par l'animateur", 'Annuelle'],
            ['Test technique de restauration', 'Restauration réelle d\'un système et mesure du temps', 'Trimestrielle pour les systèmes critiques'],
            ['Grandeur nature', 'Bascule réelle sur le dispositif de secours', 'Selon la criticité'],
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'gouvernance-pra-non-teste',
            name: 'PRA jamais testé face à un scénario cyber',
            severity: 'Critique',
            summary: "Le plan de reprise existe sur le papier mais n'a jamais été éprouvé contre une compromission complète du SI.",
            why: "Le PRA a été conçu pour une catastrophe physique. La restauration de l'Active Directory n'a jamais été pratiquée, les dépendances entre applications ne sont pas documentées et la durée réelle d'une restauration complète est inconnue.",
            exploit: "Un ransomware chiffre les deux sites et les sauvegardes en ligne. Les copies hors ligne existent, mais il faut trois semaines pour comprendre dans quel ordre restaurer et reconstruire l'annuaire.",
            impact: "Interruption bien plus longue que les RTO annoncés, pression accrue pour payer la rançon.",
            fixes: [
              "Intégrer au PRA un scénario « SI totalement compromis » : perte de l'annuaire, de la messagerie et des outils d'administration.",
              "Restaurer au moins une fois par an l'annuaire et une application critique dans un environnement isolé, à partir des copies hors ligne, en chronométrant chaque étape.",
              "Documenter l'ordre de restauration et les dépendances, et conserver une copie imprimée des procédures.",
              "Comparer les temps mesurés aux RTO et ajuster soit les moyens, soit les objectifs annoncés à la direction.",
            ],
            detect: "Rapports d'exercices : date du dernier test de restauration complète, écart entre RTO cible et temps mesuré, procédures non mises à jour.",
            refs: ['ISO 22301', 'ISO/IEC 27001:2022, mesure A.5.30', 'ANSSI : guide sur l\'organisation d\'un exercice de gestion de crise cyber'],
          },
        },
        { type: 'h', text: 'Maîtriser les tiers' },
        {
          type: 'steps',
          title: "Cycle de vie d'un prestataire",
          items: [
            { title: 'Classer', text: "Selon les accès au SI, les données confiées et la dépendance de l'activité." },
            { title: 'Évaluer avant de signer', text: "Questionnaire proportionné, certifications (ISO 27001 avec son périmètre, qualification SecNumCloud pour un hébergement sensible), audit pour les plus critiques." },
            { title: 'Contractualiser', text: "Exigences de sécurité, notification des incidents sous un délai court, droit d'audit, localisation des données, encadrement de la sous-traitance, réversibilité ; clauses de l'article 28 du RGPD pour les sous-traitants de données personnelles." },
            { title: 'Suivre', text: 'Revue annuelle des plus critiques, suivi des incidents et des écarts.' },
            { title: 'Sortir', text: 'Révocation de tous les accès, restitution puis destruction attestée des données.' },
          ],
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Kaseya VSA, 2021',
          text: "En juillet 2021, le groupe REvil exploite des vulnérabilités du logiciel d'administration à distance Kaseya VSA, utilisé par des prestataires d'infogérance. En compromettant ces prestataires, il déploie un ransomware chez leurs propres clients : jusqu'à environ 1 500 entreprises sont touchées, dont une chaîne de supermarchés suédoise qui doit fermer la plupart de ses magasins. Un seul outil de confiance a servi de canal de distribution.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'gouvernance-acces-prestataires',
            name: 'Accès des prestataires non maîtrisés',
            severity: 'Élevée',
            summary: "Des prestataires disposent d'accès permanents, partagés et peu surveillés au système d'information.",
            why: "Pour simplifier la maintenance, on ouvre un VPN permanent, on installe un outil de prise de main à distance ou on crée un compte générique partagé par toute l'équipe du prestataire, souvent sans MFA ni journalisation exploitable.",
            exploit: "L'attaquant compromet le prestataire, moins protégé, et utilise ses accès légitimes pour entrer chez le client. L'activité ressemble à une intervention normale.",
            impact: "Compromission par une relation de confiance, difficile à détecter et à attribuer.",
            fixes: [
              "Inventorier tous les accès tiers et supprimer ceux qui ne sont plus justifiés.",
              "Faire passer les accès par un bastion avec MFA, comptes nominatifs et enregistrement des sessions.",
              "Ouvrir les accès à la demande et pour une durée limitée, plutôt qu'en permanence.",
              "Restreindre chaque prestataire aux seuls systèmes de son contrat (moindre privilège, segmentation).",
              "Imposer contractuellement la notification de tout incident chez le prestataire sous un délai court.",
            ],
            detect: "Connexions de comptes prestataires hors des fenêtres d'intervention, depuis des adresses inhabituelles ou vers des systèmes hors périmètre ; revue des enregistrements du bastion.",
            refs: ['MITRE ATT&CK T1199 (Trusted Relationship)', 'ISO/IEC 27001:2022, mesures A.5.19 à A.5.22', 'Règlement (UE) 2022/2554 (DORA), chapitre V'],
          },
        },
        {
          type: 'check',
          question: {
            q: "Votre PRA prévoit une bascule vers un second centre de données répliqué en temps réel, avec un RTO de 4 heures. Que se passe-t-il face à un ransomware ?",
            options: [
              'La bascule fonctionne et le RTO de 4 heures reste tenu',
              'Le second site est chiffré lui aussi : il faut restaurer hors ligne',
              'Le second site reste sain, car la réplication est en lecture seule',
              'Il suffit de couper la réplication puis de basculer sur le second site',
            ],
            answer: 1,
            explain: "La réplication propage le chiffrement et l'attaquant contrôle souvent les deux sites : il faut restaurer depuis une copie hors ligne et reconstruire l'environnement. Une réplique reçoit toutes les écritures du site principal, fichiers chiffrés compris ; couper la réplication après coup ne restaure pas les données déjà chiffrées.",
          },
        },
      ],
      keyPoints: [
        "Le BIA fixe pour chaque activité un RTO (durée d'interruption admissible) et un RPO (perte de données admissible).",
        "La réplication n'est pas une sauvegarde : un PRA cyber exige des copies hors ligne et une reconstruction de l'annuaire en environnement isolé.",
        "Exercices sur table, simulations et restaurations chronométrées révèlent l'écart entre objectifs et réalité.",
        "Les tiers se gèrent sur tout leur cycle de vie : classement, évaluation, contrat, suivi, sortie.",
        "Les accès prestataires passent par un bastion avec MFA, comptes nominatifs, sessions enregistrées et durée limitée.",
      ],
      quiz: [
        {
          q: "Une activité accepte de perdre au maximum une heure de données. Quel paramètre fixez-vous à une heure ?",
          options: [
            'Le RTO',
            'Le MTPD',
            'Le MTTR',
            'Le RPO',
          ],
          answer: 3,
          explain: "Le RPO exprime la perte de données admissible, en durée ; il impose une sauvegarde ou une réplication au moins horaire. Le RTO concerne la durée d'interruption du service, le MTPD la durée d'interruption maximale tolérable pour l'activité, le MTTR le temps moyen de réparation.",
        },
        {
          q: "Quelle est la différence entre PCA et PRA ?",
          options: [
            "Le PCA maintient l'activité, en mode dégradé ; le PRA restaure le SI",
            "Le PCA concerne l'informatique ; le PRA les ressources humaines",
            "Le PCA restaure le SI ; le PRA maintient l'activité pendant la crise",
            'Le PRA est imposé par la loi ; le PCA reste facultatif partout',
          ],
          answer: 0,
          explain: "Le PCA est centré sur l'activité, y compris en mode dégradé, le PRA sur la reprise technique du SI et des données ; les deux sont complémentaires, et non l'inverse. Aucun des deux n'est limité aux seuls aspects techniques ou humains, et aucun texte général n'impose l'un sans l'autre.",
        },
        {
          q: "Lors d'un exercice, la restauration complète d'une application critique prend 6 jours alors que le RTO annoncé est de 24 heures. Que faites-vous ?",
          options: [
            "Considérer l'écart comme normal, l'exercice étant une simulation",
            'Ajuster le rapport pour afficher un RTO tenu de 24 heures',
            "Présenter l'écart à la direction pour arbitrer moyens ou objectif",
            "Retirer l'application du périmètre du PRA pour la revue",
          ],
          answer: 2,
          explain: "L'exercice sert précisément à révéler cet écart ; la décision de financer ou d'accepter un RTO plus long revient à la direction. Masquer l'écart ferait découvrir le problème pendant une vraie crise.",
        },
        {
          q: "Quel dispositif réduit le mieux le risque lié aux accès de maintenance d'un prestataire ?",
          options: [
            "Un VPN permanent avec un compte partagé par l'équipe du prestataire",
            'Un bastion avec MFA, comptes nominatifs, sessions enregistrées',
            'Un outil de prise de main à distance installé sur tous les serveurs',
            'Une clause de confidentialité et de sécurité dans le contrat',
          ],
          answer: 1,
          explain: "Le bastion limite, trace et attribue chaque intervention, idéalement avec des accès ouverts pour une durée limitée. Un compte partagé rend toute attribution impossible, un accès permanent offre une porte d'entrée continue, et une clause contractuelle n'a aucun effet technique.",
        },
      ],
    },
  ],
  exam: [
    {
      q: "Un audit révèle 47 serveurs exposés sur Internet, dont 12 absents de la CMDB. Quelle mesure de gouvernance traite la cause racine ?",
      options: [
        'Corriger les 12 serveurs absents de la CMDB, puis clore le constat',
        'Interdire toute exposition directe de serveur sur Internet',
        "Remplacer l'outil de CMDB par une solution plus complète",
        "Automatiser l'inventaire et nommer un propriétaire par actif",
      ],
      answer: 3,
      explain: "Corriger les 12 serveurs traite le symptôme ; sans processus (inventaire alimenté par la découverte réseau, l'EDR et le cloud, propriétaire désigné, mise en production conditionnée à l'inscription), d'autres actifs fantômes apparaîtront. Un nouvel outil alimenté de la même façon reproduirait le problème, et une interdiction générale ne dit pas quels serveurs existent.",
    },
    {
      q: "Le directeur commercial exige qu'une application soit mise en ligne demain sans MFA. Le RSSI s'y oppose. Comment trancher correctement ?",
      options: [
        'Le RSSI refuse et bloque la mise en production',
        'Le directeur commercial décide, sans laisser de trace',
        'Le propriétaire du risque signe une dérogation à échéance',
        'La DSI tranche après un scan de vulnérabilités express',
      ],
      answer: 2,
      explain: "La gouvernance ne consiste pas à interdire mais à rendre le risque visible et assumé par la bonne personne, pour une durée limitée : risque explicité, mesures compensatoires, acceptation signée, date d'expiration et plan de mise en conformité. Le RSSI conseille ; la décision appartient au propriétaire du risque.",
    },
    {
      q: "Dans une analyse EBIOS RM pour un éditeur de logiciels, l'équipe n'a retenu que des scénarios d'attaque directe sur son SI. Quel angle mort majeur subsiste ?",
      options: [
        "Les scénarios via l'écosystème, dont la chaîne de build",
        "L'évaluation de la gravité des événements redoutés métier",
        'La vérification du socle de conformité aux normes et textes',
        "L'identification des valeurs métier et des biens supports",
      ],
      answer: 0,
      explain: "Pour un éditeur, la chaîne d'approvisionnement est à la fois une cible et un vecteur vers les clients (comme SolarWinds en 2020). L'atelier 3 existe pour faire apparaître ces chemins ; gravité, socle et valeurs métier relèvent de l'atelier 1 et ne dépendent pas du choix des scénarios.",
    },
    {
      q: "Une PME de 80 salariés fabrique des équipements industriels connectés vendus dans l'Union et en assure aussi la télémaintenance pour des opérateurs d'eau. Quels textes doit-elle examiner en priorité ?",
      options: [
        'DORA pour la télémaintenance et le RGPD pour les données',
        'Le CRA pour ses produits, NIS2 selon son secteur, et le RGPD',
        'La norme ISO/IEC 27001, exigée par ses clients opérateurs',
        "Le RGPD, sa taille l'exemptant de NIS2 et du CRA",
      ],
      answer: 1,
      explain: "Le CRA vise les fabricants quelle que soit leur taille, NIS2 couvre les moyennes entreprises de nombreux secteurs (dont l'eau), selon sa taille et son activité, et le RGPD s'applique à tout traitement de données personnelles. DORA vise le secteur financier et ISO 27001 n'est pas une obligation légale.",
    },
    {
      q: "Un fournisseur SaaS critique présente un certificat ISO 27001 valide. Quelle vérification complémentaire est indispensable ?",
      options: [
        "Le logo de l'organisme de certification sur le document",
        'Le nombre de salariés affectés à la sécurité chez le fournisseur',
        "La date de création de l'entreprise et son chiffre d'affaires",
        'Le périmètre du certificat et la DdA couvrant le service',
      ],
      answer: 3,
      explain: "Un certificat ne garantit que ce qui entre dans son périmètre : il faut vérifier que le périmètre et la déclaration d'applicabilité couvrent le service acheté. Le logo, l'effectif ou l'ancienneté ne disent rien de ce qui a été audité.",
    },
    {
      q: "Une collectivité dispose d'un PRA avec réplication synchrone vers un second site et des sauvegardes sur un NAS joint au domaine. Quel scénario n'est pas couvert ?",
      options: [
        'Un incendie dans la salle serveurs principale',
        'Une panne électrique prolongée sur le site principal',
        'Un ransomware opéré par un administrateur du domaine',
        'La défaillance simultanée de plusieurs disques',
      ],
      answer: 2,
      explain: 'Tous les supports sont accessibles depuis le domaine : un attaquant administrateur chiffre les deux sites et le NAS. Les sinistres physiques et pannes matérielles sont, eux, couverts par la réplication.',
    },
    {
      q: "Au sein d'un établissement financier soumis à DORA, quelle obligation concerne directement les prestataires informatiques ?",
      options: [
        'Tenir un registre des accords avec les prestataires de TIC',
        'Faire certifier ISO 27001 chacun des prestataires de TIC retenus',
        'Interdire tout recours au cloud public pour les données',
        'Notifier la CNIL de chaque nouveau contrat de TIC',
      ],
      answer: 0,
      explain: "DORA impose un registre d'informations sur les accords avec les prestataires tiers de TIC, des clauses contractuelles minimales et une supervision des prestataires critiques. Il n'interdit pas le cloud, n'exige pas de certification ISO particulière et ne prévoit aucune notification des contrats à la CNIL.",
    },
    {
      q: "Le comité de direction n'a jamais inscrit la cybersécurité à son ordre du jour. L'entreprise relève de NIS2. Quel risque spécifique en découle ?",
      options: [
        "Aucun, NIS2 ne concerne que les équipes techniques de l'entité",
        "Un manquement à l'article 20, qui engage les dirigeants",
        "Une interdiction automatique d'exercer pour le dirigeant principal",
        "L'obligation de recruter un DPO dédié à la cybersécurité",
      ],
      answer: 1,
      explain: "L'article 20 impose aux organes de direction d'approuver et de superviser les mesures et de se former ; leur responsabilité peut être mise en cause. Une interdiction temporaire de fonctions est une sanction possible pour les entités essentielles, jamais automatique. Le DPO relève du RGPD, pas de NIS2.",
    },
    {
      q: "Un exercice de restauration montre que l'Active Directory ne peut être reconstruit qu'en 9 jours, alors que toutes les applications critiques ont un RTO de 48 heures. Que révèle cet écart ?",
      options: [
        "Un problème mineur, l'annuaire n'étant pas une application métier",
        "Une erreur de mesure, l'exercice ne reflétant pas une vraie crise",
        "Des RTO applicatifs irréalistes, l'annuaire étant un prérequis",
        "La nécessité de supprimer l'annuaire au profit de comptes locaux",
      ],
      answer: 2,
      explain: "Les applications dépendent de l'authentification : leur RTO réel ne peut pas être inférieur à celui de l'annuaire. Le BIA doit intégrer ces dépendances.",
    },
    {
      q: "Une entreprise veut faire tester la sécurité de son site par un étudiant, sans contrat, « pour voir ». Quelle est la position correcte ?",
      options: [
        'Exiger une autorisation écrite : périmètre, période, méthodes',
        "Accepter : l'accord oral de l'entreprise suffit à le rendre légal",
        'Accepter, si le site testé est hébergé hors de France',
        "Accepter, tant qu'aucune donnée n'est modifiée ni copiée",
      ],
      answer: 0,
      explain: "L'autorisation écrite délimite ce qui est permis et protège les deux parties ; à défaut, le test constitue une infraction au sens des articles 323-1 et suivants du Code pénal. Un accord oral ne prouve rien et ne fixe aucun périmètre, et le simple maintien frauduleux dans un système est déjà réprimé, même sans modification de données.",
    },
    {
      q: "Après une analyse de risque, un risque résiduel coté G3/V1 subsiste malgré les mesures. Quelle est la démarche correcte ?",
      options: [
        'Le reporter en annexe du rapport sans le présenter',
        "Ajouter des mesures jusqu'à atteindre un risque nul",
        'Le transférer automatiquement au prestataire informatique',
        'Le faire accepter par son propriétaire, puis le suivre',
      ],
      answer: 3,
      explain: "Le risque nul n'existe pas ; un risque résiduel est accepté explicitement par la personne habilitée puis réévalué à chaque cycle. Le transfert à un prestataire ne supprime pas la responsabilité.",
    },
    {
      q: "Le prestataire de télémaintenance d'un industriel utilise un compte VPN partagé, sans MFA, actif en permanence. Après la compromission de ce prestataire, quelle combinaison de mesures aurait le plus limité l'impact ?",
      options: [
        'Un mot de passe plus long et changé chaque mois sur le compte partagé',
        'Une charte de confidentialité signée par chaque technicien du prestataire',
        'Un bastion avec MFA, comptes nominatifs, accès à la demande et segmenté',
        'Un audit ISO 27001 du prestataire et une clause de pénalités au contrat',
      ],
      answer: 2,
      explain: "Le bastion avec MFA, comptes nominatifs, sessions enregistrées, ouverture à la demande et segmentation limitée aux équipements du contrat réduit à la fois la probabilité d'usage frauduleux et la portée de l'accès, tout en rendant chaque session traçable. Un mot de passe plus long reste partagé et volable ; une charte, un audit ou des pénalités n'ont aucun effet technique.",
    },
  ],
};

export default mod;
