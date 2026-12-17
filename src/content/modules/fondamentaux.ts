import type { Module } from '../types';

const mod: Module = {
  id: 'fondamentaux',
  title: 'Fondamentaux de la cybersécurité',
  tagline: "Le vocabulaire, les modèles et les principes qui structurent tout le reste du parcours.",
  description:
    "Ce module pose les bases communes à tous les domaines : ce que l'on protège (triade CIA), contre qui (profils d'attaquants), comment on évalue le danger (analyse de risque), comment une attaque se déroule (Cyber Kill Chain, MITRE ATT&CK) et selon quels principes on construit une défense (défense en profondeur, moindre privilège, Zero Trust). Chaque notion est reliée à des incidents réels et à des failles concrètes.",
  category: 'Fondamentaux',
  level: 'Débutant',
  icon: 'shield',
  accent: '#22d3ee',
  order: 1,
  lessons: [
    // ─────────────────────────────────────────────────────────────
    {
      id: 'triade-cia',
      title: 'La triade CIA et ses extensions',
      minutes: 12,
      objectives: [
        'Définir confidentialité, intégrité et disponibilité et les reconnaître dans un incident',
        "Distinguer authenticité, traçabilité et non-répudiation",
        "Comprendre les arbitrages entre propriétés lorsqu'on choisit une mesure",
      ],
      blocks: [
        {
          type: 'p',
          text: "Toute mesure de sécurité protège au moins une propriété d'une information ou d'un service. Le modèle de référence est la **triade CIA** (Confidentiality, Integrity, Availability), que l'on appelle aussi **DIC** en France : Disponibilité, Intégrité, Confidentialité. Qualifier un incident par la propriété atteinte permet de choisir la bonne réponse.",
        },
        {
          type: 'terms',
          items: [
            { term: 'Confidentialité', def: "Seules les personnes ou processus autorisés peuvent prendre connaissance de l'information." },
            { term: 'Intégrité', def: "L'information ou le système n'a pas été modifié de manière non autorisée, accidentellement ou volontairement." },
            { term: 'Disponibilité', def: "Le service ou l'information est accessible aux utilisateurs légitimes au moment où ils en ont besoin, avec les performances attendues." },
            { term: 'Authenticité', def: "L'origine d'une donnée ou l'identité d'un interlocuteur est bien celle annoncée." },
            { term: 'Traçabilité (imputabilité)', def: "Chaque action peut être rattachée à son auteur et reconstituée a posteriori grâce aux journaux (logs)." },
            { term: 'Non-répudiation', def: "L'auteur d'une action ne peut pas nier l'avoir effectuée, en général grâce à une signature numérique." },
          ],
        },
        {
          type: 'table',
          head: ['Propriété', 'Atteinte typique', 'Mesures principales'],
          rows: [
            ['Confidentialité', 'Fuite de base de données, écoute réseau, vol de portable', 'Chiffrement, contrôle d\'accès, classification des données'],
            ['Intégrité', 'Modification de virement, falsification de mise à jour, défiguration de site', 'Signatures, hachage, contrôle des droits en écriture, sauvegardes immuables'],
            ['Disponibilité', 'Ransomware, déni de service (DDoS), panne matérielle', 'Redondance, sauvegardes hors ligne, plan de continuité, anti-DDoS'],
            ['Traçabilité', 'Attaquant qui efface ses traces, absence de journaux', 'Journalisation centralisée, horodatage fiable, conservation protégée'],
          ],
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'WannaCry, mai 2017 : une attaque contre la disponibilité',
          text: "Le ransomware WannaCry s'est propagé seul en exploitant la faille SMBv1 **EternalBlue** (MS17-010), corrigée par Microsoft deux mois plus tôt. Plus de 200 000 machines dans environ 150 pays ont été chiffrées. Au Royaume-Uni, une partie du NHS a dû annuler des rendez-vous et dérouter des urgences : les données n'ont pas fuité, mais le service était indisponible.",
        },
        {
          type: 'callout',
          variant: 'case',
          title: "Stuxnet, découvert en 2010 : une attaque contre l'intégrité",
          text: "Stuxnet a modifié la programmation d'automates Siemens pilotant des centrifugeuses d'enrichissement d'uranium en Iran, en faisant varier leur vitesse de rotation pour les endommager. Pendant ce temps, il rejouait des valeurs normales aux opérateurs. L'intégrité du procédé et celle des informations de supervision ont été atteintes simultanément.",
        },
        {
          type: 'h',
          text: 'Les propriétés entrent en tension',
        },
        {
          type: 'list',
          items: [
            "**Chiffrer** renforce la confidentialité, mais une clé perdue rend les données indisponibles pour toujours.",
            "**Répliquer** les données sur plusieurs sites améliore la disponibilité, mais multiplie les copies à protéger en confidentialité.",
            "**Journaliser** finement améliore la traçabilité, mais les journaux contiennent souvent des données personnelles soumises au RGPD.",
            "**Verrouiller un compte** après plusieurs échecs protège contre la force brute, mais permet à un attaquant de bloquer volontairement des utilisateurs légitimes.",
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'fondamentaux-maj-sans-integrite',
            name: "Mise à jour téléchargée sans contrôle d'intégrité",
            severity: 'Critique',
            summary: "Un logiciel ou un script télécharge et exécute du code sans vérifier qu'il provient bien de l'éditeur et n'a pas été modifié.",
            why: "Le canal de distribution (serveur, miroir, réseau) est supposé de confiance. Sans signature vérifiée côté client, rien ne distingue le code légitime d'un code substitué.",
            exploit: "L'attaquant compromet le serveur de mise à jour, un miroir ou se place en interception sur le réseau, puis sert sa propre version. Le client l'exécute avec ses privilèges, souvent élevés.",
            impact: "Exécution de code arbitraire sur l'ensemble du parc qui applique la mise à jour : compromission massive en une seule opération.",
            fixes: [
              "Signer les artefacts (code signing, Sigstore, GPG) et vérifier la signature côté client avant toute exécution, avec une clé publique embarquée.",
              "Distribuer exclusivement en HTTPS avec validation stricte du certificat, en complément de la signature (jamais à la place).",
              "Publier et vérifier une empreinte SHA-256 issue d'un canal distinct du téléchargement.",
              "Protéger la chaîne de construction : clés de signature en HSM, builds reproductibles, accès restreint aux serveurs de distribution.",
            ],
            detect: "Comparer les empreintes des binaires déployés avec celles publiées par l'éditeur ; alerter sur l'exécution de binaires non signés ou signés par un certificat inattendu (EDR, AppLocker / WDAC en mode audit).",
            example: {
              lang: 'bash',
              bad: `# Exécute directement ce que renvoie le serveur
curl -s http://updates.example.com/install.sh | sudo bash`,
              good: `# Télécharge, vérifie la signature avec la clé publique connue, puis exécute
curl -sSfO https://updates.example.com/install.sh
curl -sSfO https://updates.example.com/install.sh.sig
gpg --verify install.sh.sig install.sh && sudo bash install.sh`,
            },
            refs: ['CWE-494 : Download of Code Without Integrity Check', 'CWE-345 : Insufficient Verification of Data Authenticity', 'MITRE ATT&CK T1195.002 : Compromise Software Supply Chain'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'fondamentaux-journalisation-insuffisante',
            name: 'Journalisation et supervision insuffisantes',
            severity: 'Élevée',
            summary: "Les événements de sécurité ne sont pas enregistrés, pas centralisés ou pas analysés, si bien qu'une intrusion passe inaperçue.",
            why: "Les journaux restent locaux (et l'attaquant peut les effacer), leur conservation est trop courte, ou personne n'est chargé de les exploiter.",
            exploit: "L'attaquant agit sans déclencher d'alerte, efface les journaux locaux de la machine compromise et prolonge sa présence pendant des semaines.",
            impact: "Détection tardive, souvent par un tiers ; investigation impossible faute de traces ; impossibilité de mesurer l'étendue d'une fuite.",
            fixes: [
              "Centraliser les journaux (authentifications, administrateurs, pare-feu, DNS, EDR) dans un SIEM, hors de portée des machines surveillées.",
              "Synchroniser toutes les horloges via NTP pour pouvoir corréler les événements.",
              "Définir une durée de conservation adaptée (au moins plusieurs mois pour l'investigation) et protéger les journaux en écriture.",
              "Écrire des règles de détection pour les événements critiques (création de compte privilégié, effacement de journaux, connexions inhabituelles) et les faire traiter par une équipe identifiée.",
            ],
            detect: "Vérifier régulièrement que chaque source attendue envoie bien ses journaux (une source silencieuse est elle-même une alerte) ; alerter sur l'événement Windows 1102 (journal de sécurité effacé).",
            refs: ['CWE-778 : Insufficient Logging', 'OWASP Top 10 A09:2021 : Security Logging and Monitoring Failures', 'MITRE ATT&CK T1070.001 : Clear Windows Event Logs'],
          },
        },
        {
          type: 'check',
          question: {
            q: "Un attaquant modifie le RIB d'un fournisseur dans l'ERP d'une entreprise sans rien exfiltrer. Quelle propriété est d'abord atteinte ?",
            options: ['La confidentialité', "L'intégrité", 'La disponibilité', 'La non-répudiation'],
            answer: 1,
            explain: "La donnée a été modifiée sans autorisation : c'est une atteinte à l'intégrité. Aucune information n'a été divulguée, donc la confidentialité n'est pas la propriété principale touchée.",
          },
        },
      ],
      keyPoints: [
        "La triade CIA (DIC) : confidentialité, intégrité, disponibilité. On y ajoute souvent authenticité et traçabilité.",
        "Qualifier un incident par la propriété atteinte oriente la réponse : un ransomware vise d'abord la disponibilité.",
        "Les mesures se contrarient parfois : chaque choix est un arbitrage entre propriétés.",
        "Sans intégrité vérifiée (signature), une mise à jour devient un vecteur d'attaque massif.",
      ],
      quiz: [
        {
          q: "Une attaque DDoS sature le site de vente en ligne d'une entreprise pendant 6 heures. Quelle propriété est atteinte ?",
          options: ['Intégrité', 'Confidentialité', 'Disponibilité', 'Authenticité'],
          answer: 2,
          explain: "Le service n'est plus accessible aux clients légitimes : c'est une atteinte à la disponibilité. Aucune donnée n'est modifiée ni divulguée.",
        },
        {
          q: 'Quel mécanisme apporte la non-répudiation ?',
          options: ['Une signature numérique avec une clé privée détenue par le seul signataire', 'Un hachage SHA-256 du document', 'Un chiffrement symétrique AES', 'Un mot de passe complexe'],
          answer: 0,
          explain: "Seule la signature asymétrique lie un document à une clé privée que seul l'auteur possède. Un simple hachage prouve l'intégrité, mais n'importe qui peut le recalculer : il n'identifie pas l'auteur.",
        },
        {
          q: "Pourquoi un attaquant cherche-t-il souvent à effacer les journaux d'une machine compromise ?",
          options: ['Pour libérer de l\'espace disque', 'Pour atteindre la traçabilité et retarder la détection', 'Pour améliorer la disponibilité du système', 'Pour obtenir des privilèges administrateur'],
          answer: 1,
          explain: "Effacer les journaux supprime les traces de ses actions : la traçabilité est atteinte et l'investigation devient difficile. D'où l'intérêt de centraliser les journaux hors de la machine.",
        },
        {
          q: "Vous imposez le chiffrement de tous les disques sans séquestre des clés de récupération. Quel risque créez-vous ?",
          options: ['Une baisse de confidentialité', 'Une atteinte à la traçabilité', "Un risque d'atteinte à l'intégrité des fichiers", "Un risque de perte de disponibilité des données en cas de perte de clé"],
          answer: 3,
          explain: "Sans clé de récupération séquestrée, un oubli ou une panne rend les données définitivement illisibles : la disponibilité est sacrifiée. La confidentialité, elle, est renforcée.",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      id: 'menace-vulnerabilite-risque',
      title: 'Menace, vulnérabilité, risque : analyser avant de protéger',
      minutes: 15,
      objectives: [
        'Employer correctement les termes menace, vulnérabilité, impact et risque',
        'Prioriser des vulnérabilités avec CVSS, EPSS et le catalogue KEV',
        'Connaître les options de traitement du risque et la démarche EBIOS Risk Manager',
      ],
      blocks: [
        {
          type: 'terms',
          items: [
            { term: 'Actif (asset)', def: "Ce qui a de la valeur pour l'organisation : une donnée, un processus métier, ou le bien support qui les héberge (serveur, application, personne)." },
            { term: 'Menace', def: "Cause potentielle d'un incident : une source (attaquant, erreur, sinistre) qui pourrait agir contre un actif." },
            { term: 'Vulnérabilité', def: "Faiblesse d'un actif ou d'une mesure qu'une menace peut exploiter : faille logicielle, mauvaise configuration, procédure absente." },
            { term: 'Risque', def: "Combinaison de la vraisemblance qu'une menace exploite une vulnérabilité et de l'impact qui en résulterait." },
            { term: 'Risque résiduel', def: "Risque qui subsiste après application des mesures de sécurité ; il doit être accepté formellement par la direction." },
            { term: 'CVE', def: "Common Vulnerabilities and Exposures : identifiant public unique d'une vulnérabilité (ex. CVE-2021-44228)." },
          ],
        },
        {
          type: 'p',
          text: "Une vulnérabilité seule n'est pas un risque. Une faille critique sur un serveur isolé sans données ni exposition présente un risque faible ; une faille moyenne sur le VPN exposé à Internet peut présenter un risque majeur. Le risque se raisonne toujours en **vraisemblance × impact**, rapporté à un actif précis.",
        },
        {
          type: 'h',
          text: 'Prioriser les correctifs : CVSS ne suffit pas',
        },
        {
          type: 'table',
          head: ['Indicateur', 'Ce qu\'il mesure', 'Limite'],
          rows: [
            ['CVSS (v3.1, v4.0)', 'Gravité technique intrinsèque, de 0 à 10', "Ne dit rien de l'exploitation réelle ni de votre contexte"],
            ['EPSS', "Probabilité qu'une CVE soit exploitée dans les 30 prochains jours", 'Modèle statistique, à recalculer régulièrement'],
            ['CISA KEV', 'Liste des vulnérabilités dont l\'exploitation active est avérée', 'Liste non exhaustive, centrée sur les produits courants'],
            ['Contexte interne', "Exposition (Internet ou non), criticité de l'actif, mesures compensatoires", 'Nécessite un inventaire à jour'],
          ],
        },
        {
          type: 'callout',
          variant: 'tip',
          title: 'Règle de priorisation pragmatique',
          text: "Traitez d'abord ce qui est **présent dans KEV et exposé à Internet**, puis ce qui a un EPSS élevé sur des actifs critiques, puis le reste selon le CVSS. Une équipe qui corrige dans l'ordre décroissant du seul score CVSS passe son temps sur des failles qui ne seront jamais exploitées.",
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Equifax, 2017 : un correctif disponible mais pas appliqué',
          text: "Le correctif de la faille Apache Struts **CVE-2017-5638** a été publié début mars 2017. Le portail de litiges d'Equifax, exposé à Internet, n'a pas été mis à jour ; les attaquants y sont entrés mi-mai et ont exfiltré pendant plus de deux mois les données d'environ 147 millions de personnes. Un certificat expiré sur l'équipement d'inspection du trafic a en plus empêché de voir l'exfiltration.",
        },
        {
          type: 'table',
          head: ['Traitement du risque', 'Principe', 'Exemple'],
          rows: [
            ['Réduire', 'Appliquer des mesures qui baissent la vraisemblance ou l\'impact', 'Corriger, ajouter la MFA, segmenter'],
            ['Transférer', 'Partager la charge financière avec un tiers', "Cyberassurance, sous-traitance avec clauses de responsabilité"],
            ['Éviter', "Supprimer l'activité à l'origine du risque", 'Décommissionner un service exposé inutile'],
            ['Accepter', 'Constater et assumer le risque résiduel, par décision documentée', 'Faille sur un système en fin de vie isolé, en attente de remplacement'],
          ],
        },
        {
          type: 'steps',
          title: 'EBIOS Risk Manager (ANSSI) en cinq ateliers',
          items: [
            { title: '1. Cadrage et socle de sécurité', text: "Définir le périmètre, les valeurs métier, les biens supports, les événements redoutés, et vérifier la conformité au socle (référentiels, réglementation)." },
            { title: '2. Sources de risque', text: "Identifier qui pourrait attaquer et pourquoi (couples source de risque / objectif visé), et retenir les plus pertinents." },
            { title: '3. Scénarios stratégiques', text: "Décrire les chemins d'attaque de haut niveau, y compris via l'écosystème (fournisseurs, partenaires)." },
            { title: '4. Scénarios opérationnels', text: "Détailler les modes opératoires techniques et estimer leur vraisemblance." },
            { title: '5. Traitement du risque', text: "Choisir les mesures, évaluer le risque résiduel et définir le suivi dans le temps." },
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'fondamentaux-composant-non-corrige',
            name: 'Composant connu vulnérable non corrigé',
            severity: 'Critique',
            summary: "Un logiciel ou une bibliothèque porte une vulnérabilité publique pour laquelle un correctif existe, mais il n'a pas été appliqué.",
            why: "Absence d'inventaire des composants, processus de correction lent, peur de casser la production, ou dépendance indirecte invisible (bibliothèque d'une bibliothèque).",
            exploit: "Dès la publication d'un correctif, les attaquants comparent les versions pour comprendre la faille, puis balaient Internet à la recherche des systèmes non mis à jour. Pour les failles médiatisées, ce délai se compte en heures.",
            impact: "Compromission initiale facile et automatisable, souvent sans interaction de la victime.",
            fixes: [
              "Tenir un inventaire des logiciels et dépendances (SBOM) relié aux flux d'alertes CVE.",
              "Fixer des délais de correction par niveau : par exemple quelques jours pour une faille KEV exposée à Internet, quelques semaines pour le reste.",
              "Automatiser les mises à jour là où c'est possible et tester les correctifs sur un environnement de préproduction représentatif.",
              "Appliquer une mesure compensatoire documentée (retrait d'Internet, règle WAF, désactivation de la fonction) quand le correctif ne peut pas être appliqué tout de suite.",
            ],
            detect: "Scanner de vulnérabilités authentifié sur le parc, analyse de composition logicielle (SCA) dans la chaîne CI/CD, suivi du taux de conformité aux délais de correction.",
            refs: ['CWE-1395 : Dependency on Vulnerable Third-Party Component', 'OWASP Top 10 A06:2021 : Vulnerable and Outdated Components', 'MITRE ATT&CK T1190 : Exploit Public-Facing Application'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'fondamentaux-actif-non-inventorie',
            name: 'Actif non inventorié (shadow IT)',
            severity: 'Élevée',
            summary: "Un serveur, un service cloud ou une application fonctionne hors de l'inventaire officiel et échappe donc aux correctifs et à la supervision.",
            why: "On ne protège pas ce que l'on ne connaît pas : un environnement de test oublié, un service SaaS souscrit par un métier ou un ancien sous-domaine pointant vers une ressource supprimée.",
            exploit: "L'attaquant énumère les sous-domaines, les plages IP et les certificats publics de l'organisation pour trouver ces actifs oubliés, en général moins protégés que le reste.",
            impact: "Porte d'entrée discrète vers le réseau interne, fuite de données de test souvent réelles, prise de contrôle de sous-domaine.",
            fixes: [
              "Maintenir un inventaire matériel et logiciel automatisé (découverte réseau, agents, API des fournisseurs cloud).",
              "Surveiller sa propre surface d'attaque externe : DNS, journaux Certificate Transparency, moteurs comme Shodan ou Censys.",
              "Exiger un propriétaire nommé et une date de fin pour chaque environnement non productif.",
              "Supprimer les enregistrements DNS qui pointent vers des ressources décommissionnées.",
            ],
            detect: "Comparer les résultats de découverte (scans, journaux DHCP, CMDB, factures cloud) avec l'inventaire de référence ; tout écart est un actif à qualifier.",
            refs: ['CIS Controls v8 : contrôles 1 et 2 (inventaire des actifs matériels et logiciels)', 'MITRE ATT&CK T1596 : Search Open Technical Databases'],
          },
        },
        {
          type: 'check',
          question: {
            q: "Deux vulnérabilités : A a un CVSS de 9,8 sur un serveur interne isolé, B a un CVSS de 7,5 sur la passerelle VPN et figure dans KEV. Laquelle corrigez-vous en premier ?",
            options: ['A, car son score CVSS est plus élevé', "B, car elle est exploitée activement et exposée à Internet", 'Les deux en même temps, sans priorité', "Aucune avant d'avoir un audit complet"],
            answer: 1,
            explain: "B combine exploitation avérée (KEV) et exposition directe : sa vraisemblance est bien plus forte. Le CVSS mesure la gravité technique, pas le risque réel dans votre contexte.",
          },
        },
      ],
      keyPoints: [
        "Risque = vraisemblance × impact, rapporté à un actif précis ; une vulnérabilité seule n'est pas un risque.",
        "Prioriser avec KEV et EPSS en plus du CVSS, et toujours tenir compte de l'exposition.",
        "Quatre traitements : réduire, transférer, éviter, accepter (par décision documentée).",
        "EBIOS Risk Manager structure l'analyse en cinq ateliers, des valeurs métier aux mesures.",
        "Un actif hors inventaire n'est ni corrigé ni surveillé.",
      ],
      quiz: [
        {
          q: "Dans quel cas parle-t-on de risque résiduel ?",
          options: ['Le risque avant toute mesure', "Le risque transféré à l'assureur", 'Le risque qui subsiste après application des mesures', 'Le risque lié aux anciens systèmes'],
          answer: 2,
          explain: "Le risque résiduel est ce qui reste après traitement ; il doit être accepté formellement. Le risque transféré est une option de traitement, pas une définition du résiduel.",
        },
        {
          q: 'Que mesure le score EPSS ?',
          options: ["La probabilité qu'une CVE soit exploitée dans les 30 jours", 'La gravité technique de la faille', 'Le coût moyen d\'un incident', 'Le nombre de systèmes vulnérables sur Internet'],
          answer: 0,
          explain: "EPSS estime une probabilité d'exploitation à court terme. La gravité technique est le rôle du CVSS.",
        },
        {
          q: "Une entreprise ferme un serveur FTP exposé qui n'est plus utilisé. Quel traitement du risque applique-t-elle ?",
          options: ['Réduction', 'Transfert', 'Acceptation', 'Évitement'],
          answer: 3,
          explain: "Supprimer l'activité à l'origine du risque est un évitement. Une réduction aurait consisté à garder le service en le durcissant.",
        },
        {
          q: "Dans EBIOS Risk Manager, à quel atelier décrit-on les chemins d'attaque passant par un fournisseur ?",
          options: ['Atelier 1 : cadrage et socle', 'Atelier 3 : scénarios stratégiques', 'Atelier 5 : traitement du risque', 'Atelier 2 : sources de risque'],
          answer: 1,
          explain: "L'atelier 3 modélise les chemins d'attaque de haut niveau, y compris par l'écosystème. L'atelier 2 identifie qui attaque et pourquoi, sans décrire le chemin.",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      id: 'profils-attaquants',
      title: "Profils d'attaquants et motivations",
      minutes: 14,
      objectives: [
        'Distinguer les grandes familles de sources de menace et leurs moyens',
        "Comprendre l'économie du cybercrime (RaaS, courtiers d'accès, double extorsion)",
        'Connaître le cadre légal français applicable aux intrusions',
      ],
      blocks: [
        {
          type: 'p',
          text: "Savoir qui peut vous attaquer détermine le niveau de défense nécessaire. Une PME n'a pas besoin de se protéger d'un service de renseignement de la même façon qu'un opérateur d'importance vitale, mais toutes deux sont des cibles du cybercrime opportuniste.",
        },
        {
          type: 'table',
          head: ['Profil', 'Motivation', 'Moyens', 'Exemple'],
          rows: [
            ['Cybercriminels organisés', 'Argent', 'Élevés, industrialisés (RaaS, affiliés)', 'LockBit, perturbé par l\'opération Cronos en février 2024'],
            ['Acteurs étatiques (APT)', 'Espionnage, sabotage, influence', 'Très élevés, patients, failles inédites', 'APT29 (SolarWinds, 2020), Lazarus'],
            ['Hacktivistes', 'Idéologie, visibilité', 'Variables, souvent DDoS et défigurations', 'NoName057(16), DDoS contre des sites publics européens'],
            ['Menace interne', 'Vengeance, argent, négligence', "Accès légitimes, connaissance de l'organisation", 'Employé qui exfiltre des fichiers clients avant son départ'],
            ['Opportunistes', 'Défi, curiosité, petit gain', 'Faibles, outils publics', 'Balayage automatisé de services exposés'],
          ],
        },
        {
          type: 'terms',
          items: [
            { term: 'APT', def: "Advanced Persistent Threat : groupe disposant de moyens importants, souvent étatique, qui vise des cibles précises et cherche à rester présent longtemps." },
            { term: 'RaaS', def: "Ransomware-as-a-Service : modèle où des développeurs louent leur ransomware à des affiliés qui mènent les intrusions, contre un pourcentage de la rançon." },
            { term: "Courtier d'accès initial (initial access broker)", def: "Criminel spécialisé dans l'obtention d'accès (VPN, RDP, comptes) qu'il revend à d'autres groupes." },
            { term: 'Double extorsion', def: "Chiffrer les données et menacer de publier celles déjà volées, pour forcer le paiement même si les sauvegardes sont intactes." },
            { term: 'TTP', def: "Tactics, Techniques and Procedures : la manière d'opérer d'un attaquant, plus stable et plus caractéristique que ses outils." },
          ],
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'SolarWinds, décembre 2020 : la chaîne d\'approvisionnement',
          text: "Des attaquants attribués au renseignement extérieur russe (APT29) ont inséré une porte dérobée, **SUNBURST**, dans le processus de compilation du logiciel de supervision Orion. Environ 18 000 clients ont installé la mise à jour piégée, signée par l'éditeur. Les attaquants n'ont ensuite exploité qu'une petite partie de ces accès, choisis pour leur intérêt (administrations américaines, éditeurs de logiciels).",
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Colonial Pipeline, mai 2021 : un mot de passe suffit',
          text: "Le groupe de ransomware DarkSide est entré via un compte VPN inactif mais toujours valide, protégé par un simple mot de passe sans MFA. Par précaution, l'opérateur a arrêté le plus grand oléoduc de carburant de la côte Est des États-Unis pendant plusieurs jours et payé une rançon de 75 bitcoins, dont une partie a ensuite été saisie par le FBI.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'fondamentaux-acces-distant-sans-mfa',
            name: 'Compte dormant et accès distant sans MFA',
            severity: 'Critique',
            summary: "Un compte qui n'est plus utilisé reste actif et permet une connexion à distance (VPN, RDP, webmail) avec un seul facteur.",
            why: "Les départs et changements de poste ne déclenchent pas la désactivation des comptes ; l'accès distant repose sur un mot de passe, qui a pu fuiter ailleurs et être réutilisé.",
            exploit: "L'attaquant achète ou récupère des identifiants issus de fuites, puis les essaie sur les portails d'accès distant de la cible (credential stuffing). Un compte dormant n'a aucun utilisateur légitime pour remarquer une connexion anormale.",
            impact: "Accès initial au réseau interne avec une identité légitime, donc peu suspect, préalable typique au déploiement d'un ransomware.",
            fixes: [
              "Imposer la MFA, idéalement résistante au phishing (FIDO2), sur tout accès distant sans exception.",
              "Relier l'annuaire au processus RH : désactivation automatique au départ, revue trimestrielle des comptes sans connexion depuis 90 jours.",
              "Restreindre l'accès VPN aux groupes qui en ont besoin et aux postes gérés.",
              "Vérifier les mots de passe contre les listes de mots de passe compromis lors de leur définition.",
            ],
            detect: "Alerter sur toute connexion d'un compte inactif depuis longtemps, sur les connexions VPN depuis des pays ou fournisseurs d'hébergement inhabituels, et sur les rafales d'échecs d'authentification.",
            refs: ['CWE-308 : Use of Single-factor Authentication', 'MITRE ATT&CK T1078 : Valid Accounts', 'MITRE ATT&CK T1133 : External Remote Services'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'fondamentaux-menace-interne',
            name: 'Droits excessifs exploités par un initié',
            severity: 'Élevée',
            summary: "Un employé ou prestataire dispose d'accès bien plus larges que ses besoins et peut exfiltrer ou détruire des données sans contrôle.",
            why: "Les droits s'accumulent au fil des changements de poste et ne sont jamais retirés ; aucune alerte ne porte sur les volumes inhabituels consultés ou copiés.",
            exploit: "L'initié utilise ses accès légitimes pour consulter et copier des données sensibles, en général dans les semaines précédant son départ, vers un stockage personnel ou un support amovible.",
            impact: "Fuite de données clients ou de propriété intellectuelle, difficile à distinguer d'une activité normale.",
            fixes: [
              "Attribuer les droits par rôle et les revoir à chaque mobilité ; retirer les accès sensibles dès l'annonce d'un départ.",
              "Restreindre les exports massifs et les supports amovibles ; bloquer les services de stockage personnels.",
              "Déployer une solution de prévention des fuites (DLP) sur les données classifiées.",
              "Encadrer les opérations critiques par la séparation des tâches (deux personnes pour valider).",
            ],
            detect: "Analyse comportementale (UEBA) : volume de téléchargement anormal, accès à des dossiers jamais consultés, activité hors horaires, copie vers USB ou cloud personnel.",
            refs: ['CWE-269 : Improper Privilege Management', 'MITRE ATT&CK T1530 : Data from Cloud Storage', 'MITRE ATT&CK T1052 : Exfiltration Over Physical Medium'],
          },
        },
        {
          type: 'callout',
          variant: 'warn',
          title: 'Cadre légal en France',
          text: "L'**article 323-1 du Code pénal** punit le fait d'accéder ou de se maintenir frauduleusement dans tout ou partie d'un système de traitement automatisé de données (STAD) de trois ans d'emprisonnement et 100 000 € d'amende, et de cinq ans et 150 000 € si des données ont été supprimées ou modifiées ou si le fonctionnement a été altéré. Les articles suivants (323-2 à 323-7) répriment l'entrave au fonctionnement, l'introduction ou la modification de données et la détention d'outils sans motif légitime. Tout test d'intrusion exige une **autorisation écrite** du propriétaire du système, avec un périmètre précis.",
        },
        {
          type: 'check',
          question: {
            q: "Pourquoi la double extorsion rend-elle les sauvegardes insuffisantes face à un ransomware moderne ?",
            options: [
              "Parce que les sauvegardes sont toujours chiffrées par le ransomware",
              "Parce que l'attaquant menace aussi de publier les données volées avant le chiffrement",
              "Parce que la restauration est interdite par la loi",
              "Parce que les ransomwares modernes ne chiffrent plus rien",
            ],
            answer: 1,
            explain: "Les sauvegardes restaurent la disponibilité, mais ne réparent pas la fuite : la menace de publication porte sur la confidentialité. Les sauvegardes hors ligne restent indispensables, mais ne suffisent plus.",
          },
        },
      ],
      keyPoints: [
        "Le cybercrime est une économie spécialisée : développeurs, affiliés, courtiers d'accès, blanchisseurs.",
        "Les acteurs étatiques visent des cibles précises et passent souvent par la chaîne d'approvisionnement.",
        "La menace interne exploite des accès légitimes : moindre privilège et détection comportementale sont les réponses.",
        "Art. 323-1 du Code pénal : accès ou maintien frauduleux dans un STAD ; tout test exige une autorisation écrite.",
      ],
      quiz: [
        {
          q: "Que vend un courtier d'accès initial ?",
          options: ['Des failles inédites (0-day)', 'Des données personnelles volées', 'Des accès déjà obtenus à des réseaux d\'entreprises', 'Des services de DDoS'],
          answer: 2,
          explain: "Le courtier d'accès initial revend des points d'entrée (VPN, RDP, comptes) à des groupes qui mènent la suite de l'attaque. Les 0-day sont un autre marché.",
        },
        {
          q: "Quel élément a permis l'intrusion initiale chez Colonial Pipeline en 2021 ?",
          options: ['Une faille 0-day dans le système industriel', 'Un compte VPN inactif sans MFA', 'Une clé USB piégée', 'Une attaque DDoS'],
          answer: 1,
          explain: "Un compte VPN dormant, protégé par un simple mot de passe, a suffi. Aucune faille sophistiquée n'a été nécessaire.",
        },
        {
          q: "Pourquoi les TTP d'un attaquant sont-ils plus utiles à la défense que ses outils ?",
          options: [
            "Parce que les outils sont toujours open source",
            "Parce que les TTP sont publiés par les attaquants eux-mêmes",
            "Parce que les TTP ne concernent que les APT",
            "Parce que changer de manière d'opérer coûte bien plus cher à l'attaquant que changer d'outil",
          ],
          answer: 3,
          explain: "Un attaquant recompile un outil en quelques minutes, mais modifier ses méthodes lui demande beaucoup d'efforts. Détecter des comportements résiste donc mieux dans le temps.",
        },
        {
          q: "Un auditeur réalise un test d'intrusion sur un serveur que le client ne possède pas (hébergé chez un tiers) sans accord de ce tiers. Quel est le risque ?",
          options: [
            "Aucun, l'accord du client suffit toujours",
            "Une infraction d'accès frauduleux à un STAD vis-à-vis du propriétaire réel",
            "Seulement une rupture de contrat commercial",
            "Un simple avertissement de l'ANSSI",
          ],
          answer: 1,
          explain: "Seul le propriétaire ou l'exploitant légitime d'un système peut autoriser un test. Sans son accord écrit, l'accès peut tomber sous l'article 323-1, quel que soit le contrat avec le client.",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      id: 'kill-chain-attack',
      title: 'Cyber Kill Chain et MITRE ATT&CK',
      minutes: 16,
      objectives: [
        "Décrire les sept étapes de la Cyber Kill Chain et le rôle du défenseur à chacune",
        'Lire la matrice MITRE ATT&CK : tactiques, techniques, sous-techniques',
        'Comprendre pourquoi une détection fondée sur les comportements dure plus longtemps',
      ],
      blocks: [
        {
          type: 'p',
          text: "Une intrusion n'est pas un événement unique mais une suite d'étapes. Les modéliser permet au défenseur de placer des mesures de prévention et de détection à chaque étape : il suffit d'en casser une pour faire échouer l'attaque.",
        },
        {
          type: 'steps',
          title: 'Cyber Kill Chain (Lockheed Martin, 2011)',
          items: [
            { title: '1. Reconnaissance', text: "Collecte d'informations sur la cible : employés, technologies, services exposés. Défense : réduire l'exposition publique, surveiller sa surface d'attaque." },
            { title: '2. Armement (weaponization)', text: "Préparation de la charge : document piégé, exploit associé à une porte dérobée. Se déroule chez l'attaquant, donc invisible pour la cible." },
            { title: '3. Livraison (delivery)', text: "Envoi vers la cible : e-mail, site compromis, clé USB. Défense : filtrage de messagerie, proxy web, contrôle des supports." },
            { title: '4. Exploitation', text: "Déclenchement du code via une faille ou une action de l'utilisateur. Défense : correctifs, durcissement, désactivation des macros." },
            { title: '5. Installation', text: "Mise en place d'une persistance sur la machine. Défense : EDR, contrôle des applications autorisées." },
            { title: '6. Commande et contrôle (C2)', text: "Canal de communication entre la machine compromise et l'attaquant. Défense : filtrage sortant, analyse DNS et proxy." },
            { title: '7. Actions sur objectifs', text: "Vol de données, chiffrement, sabotage. Défense : segmentation, DLP, sauvegardes hors ligne, détection des mouvements latéraux." },
          ],
        },
        {
          type: 'p',
          text: "La Kill Chain est linéaire et centrée sur la phase d'entrée. Une intrusion réelle boucle : après la compromission d'un poste, l'attaquant refait une reconnaissance interne, élève ses privilèges et se déplace. **MITRE ATT&CK** décrit ces comportements de façon beaucoup plus fine.",
        },
        {
          type: 'terms',
          items: [
            { term: 'Tactique', def: "L'objectif de l'attaquant à un moment donné (le « pourquoi ») : obtenir un accès initial, persister, élever ses privilèges, etc. La matrice Enterprise en compte 14." },
            { term: 'Technique', def: "La manière d'atteindre cet objectif (le « comment »), identifiée par un code, par exemple T1566 pour le phishing." },
            { term: 'Sous-technique', def: "Une variante précise d'une technique, notée avec un point : T1566.001 pour une pièce jointe piégée." },
            { term: 'IoC', def: "Indicator of Compromise : trace technique d'une attaque connue (empreinte de fichier, adresse IP, nom de domaine)." },
            { term: 'Mouvement latéral', def: "Progression de l'attaquant d'une machine compromise vers d'autres machines du même réseau." },
          ],
        },
        {
          type: 'table',
          head: ['Tactique ATT&CK', 'Technique fréquente', 'Identifiant'],
          rows: [
            ['Initial Access', 'Phishing', 'T1566'],
            ['Execution', 'Command and Scripting Interpreter (PowerShell, bash)', 'T1059'],
            ['Persistence', 'Scheduled Task/Job', 'T1053'],
            ['Privilege Escalation', 'Exploitation for Privilege Escalation', 'T1068'],
            ['Credential Access', 'OS Credential Dumping (LSASS, SAM)', 'T1003'],
            ['Lateral Movement', 'Remote Services (RDP, SMB, WinRM)', 'T1021'],
            ['Exfiltration', 'Exfiltration Over C2 Channel', 'T1041'],
            ['Impact', 'Data Encrypted for Impact', 'T1486'],
          ],
        },
        {
          type: 'callout',
          variant: 'info',
          title: 'La pyramide de la douleur',
          text: "Proposée par David Bianco en 2013, elle classe les indicateurs selon l'effort qu'ils coûtent à l'attaquant lorsqu'on les bloque : empreintes de fichiers (trivial à changer), adresses IP, noms de domaine, artefacts réseau et système, outils, et au sommet les **TTP** (très coûteux à changer). Une défense mature cherche à détecter les comportements, pas seulement les IoC.",
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'NotPetya, juin 2017 : le mouvement latéral comme arme',
          text: "Diffusé via la mise à jour compromise du logiciel comptable ukrainien M.E.Doc, NotPetya se propageait en interne avec EternalBlue et en réutilisant des identifiants extraits de la mémoire des machines. Se présentant comme un ransomware, il détruisait en réalité les données. Maersk, Merck ou Saint-Gobain ont été paralysés ; le gouvernement américain a estimé les dommages à plus de 10 milliards de dollars.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'fondamentaux-admin-local-partage',
            name: 'Mot de passe administrateur local identique sur tout le parc',
            severity: 'Critique',
            summary: "Toutes les machines partagent le même compte administrateur local avec le même mot de passe, souvent hérité du master de déploiement.",
            why: "Le mot de passe est défini une fois dans l'image système et jamais différencié. Sous Windows, l'empreinte NTLM d'un mot de passe identique est identique sur chaque machine.",
            exploit: "Après avoir compromis un seul poste, l'attaquant extrait l'empreinte du compte administrateur local et la réutilise pour s'authentifier sur les autres machines sans connaître le mot de passe (pass-the-hash).",
            impact: "Un poste compromis équivaut à tout le parc compromis : propagation rapide d'un ransomware ou d'un outil de vol d'identifiants.",
            fixes: [
              "Déployer **Windows LAPS** pour générer un mot de passe administrateur local unique et renouvelé par machine, stocké dans l'annuaire avec des droits de lecture restreints.",
              "Interdire aux comptes locaux l'ouverture de session réseau (stratégie « Refuser l'accès à cet ordinateur à partir du réseau » pour le groupe Compte local).",
              "Appliquer un modèle d'administration en tiers : les comptes d'administration des serveurs ne se connectent jamais aux postes utilisateurs.",
              "Activer la protection de LSASS (RunAsPPL) et Credential Guard pour compliquer l'extraction d'empreintes.",
            ],
            detect: "Événements 4624 de type de connexion 3 (réseau) avec authentification NTLM par un compte administrateur local, surtout entre postes de travail ; accès anormaux au processus LSASS (Sysmon, événement 10).",
            refs: ['MITRE ATT&CK T1550.002 : Pass the Hash', 'MITRE ATT&CK T1003.001 : LSASS Memory', 'CWE-521 : Weak Password Requirements'],
          },
        },
        {
          type: 'code',
          lang: 'yaml',
          caption: "Règle Sigma simplifiée : détection d'un accès en lecture mémoire au processus LSASS (Sysmon, événement 10)",
          code: `title: Accès suspect à la mémoire de LSASS
logsource:
  product: windows
  category: process_access
detection:
  selection:
    TargetImage|endswith: '\\lsass.exe'
    GrantedAccess|contains:
      - '0x1010'
      - '0x1410'
  filter_legit:
    SourceImage|endswith:
      - '\\MsMpEng.exe'
      - '\\wininit.exe'
  condition: selection and not filter_legit
level: high
tags:
  - attack.credential_access
  - attack.t1003.001`,
        },
        {
          type: 'check',
          question: {
            q: "Votre équipe bloque l'empreinte SHA-256 d'un outil de vol d'identifiants. Une semaine plus tard, l'attaquant revient avec le même outil recompilé. Quelle leçon en tirer ?",
            options: [
              "Il faut bloquer davantage d'empreintes",
              "Il faut changer d'antivirus",
              "Il faut détecter le comportement (accès à LSASS) plutôt que le fichier",
              "Il faut bloquer toutes les adresses IP étrangères",
            ],
            answer: 2,
            explain: "Une empreinte est en bas de la pyramide de la douleur : la changer ne coûte rien. Détecter l'accès à la mémoire de LSASS vise la technique T1003.001, quel que soit l'outil.",
          },
        },
      ],
      keyPoints: [
        "La Cyber Kill Chain découpe une intrusion en 7 étapes ; casser une seule étape fait échouer l'attaque.",
        "MITRE ATT&CK décrit tactiques (pourquoi), techniques et sous-techniques (comment) avec des identifiants partagés.",
        "Les détections fondées sur les TTP résistent mieux que celles fondées sur les IoC (pyramide de la douleur).",
        "Un mot de passe administrateur local identique transforme une compromission locale en compromission globale : utiliser LAPS.",
      ],
      quiz: [
        {
          q: "À quelle étape de la Cyber Kill Chain correspond l'envoi d'un e-mail contenant une pièce jointe piégée ?",
          options: ['Armement', 'Livraison', 'Exploitation', 'Installation'],
          answer: 1,
          explain: "L'envoi vers la cible est la livraison. La création du document piégé, elle, relève de l'armement.",
        },
        {
          q: 'Que désigne T1566.001 dans MITRE ATT&CK ?',
          options: ["Une sous-technique : phishing par pièce jointe", 'Une tactique : accès initial', 'Un groupe d\'attaquants', 'Une CVE'],
          answer: 0,
          explain: "Le suffixe .001 indique une sous-technique de T1566 (Phishing). Les tactiques sont identifiées par des codes TA, par exemple TA0001 pour Initial Access.",
        },
        {
          q: "Quelle mesure empêche le plus directement la réutilisation d'une empreinte d'administrateur local d'un poste à l'autre ?",
          options: ['Un antivirus à jour', 'Un mot de passe administrateur plus long mais identique partout', 'Le chiffrement des disques', 'Un mot de passe unique par machine géré par Windows LAPS'],
          answer: 3,
          explain: "Avec LAPS, l'empreinte volée sur un poste ne fonctionne nulle part ailleurs. Un mot de passe plus long mais identique produit toujours la même empreinte partout.",
        },
        {
          q: "Pourquoi l'étape d'armement est-elle difficile à détecter pour la victime ?",
          options: [
            "Parce qu'elle se déroule entièrement dans l'infrastructure de l'attaquant",
            "Parce qu'elle est chiffrée",
            "Parce qu'elle a lieu après l'exfiltration",
            "Parce que les EDR l'ignorent volontairement",
          ],
          answer: 0,
          explain: "La préparation de la charge se fait chez l'attaquant : la victime n'en voit rien. Elle ne peut agir que sur les étapes suivantes, à partir de la livraison.",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      id: 'principes-defense',
      title: 'Défense en profondeur, moindre privilège, Zero Trust',
      minutes: 16,
      objectives: [
        'Construire une défense en couches indépendantes',
        'Appliquer le moindre privilège et la séparation des tâches',
        "Expliquer l'architecture Zero Trust selon le NIST SP 800-207",
      ],
      blocks: [
        {
          type: 'p',
          text: "Aucune mesure n'est infaillible. La **défense en profondeur** empile des couches indépendantes, de sorte que la défaillance de l'une soit rattrapée par une autre. L'important est l'indépendance : deux couches qui reposent sur le même mot de passe ne font qu'une.",
        },
        {
          type: 'table',
          head: ['Couche', 'Exemples de mesures', 'Ce qu\'elle rattrape'],
          rows: [
            ['Humaine et organisationnelle', 'Sensibilisation, procédures, gestion des départs', 'Ingénierie sociale, erreurs'],
            ['Périmètre', 'Pare-feu (firewall), filtrage de messagerie, WAF', 'Attaques opportunistes depuis Internet'],
            ['Réseau interne', 'Segmentation, filtrage entre zones, NAC', 'Propagation après une première compromission'],
            ['Poste et serveur', 'Correctifs, EDR, durcissement, contrôle des applications', 'Exécution de code malveillant'],
            ['Identité', 'MFA, comptes d\'administration dédiés, PAM', "Vol d'identifiants"],
            ['Données', 'Chiffrement, sauvegardes hors ligne et immuables, DLP', 'Fuite, ransomware'],
            ['Détection et réponse', 'SIEM, SOC, plan de réponse à incident', 'Tout ce qui a échappé aux couches précédentes'],
          ],
        },
        {
          type: 'h',
          text: 'Moindre privilège et séparation des tâches',
        },
        {
          type: 'list',
          items: [
            "**Moindre privilège** : chaque utilisateur, service ou processus ne dispose que des droits strictement nécessaires, et seulement pendant le temps nécessaire.",
            "**Juste-à-temps (JIT)** : les droits d'administration sont attribués à la demande, pour une durée limitée, puis retirés automatiquement.",
            "**Séparation des tâches** : une opération sensible (paiement, mise en production) exige au moins deux personnes distinctes.",
            "**Comptes dédiés** : l'administrateur utilise un compte distinct, sur un poste d'administration dédié, jamais pour la messagerie ou la navigation.",
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'fondamentaux-privileges-excessifs',
            name: 'Utilisateurs administrateurs de leur poste',
            severity: 'Élevée',
            summary: "Les utilisateurs travaillent au quotidien avec des droits d'administrateur local sur leur poste.",
            why: "Les droits ont été accordés pour installer un logiciel une fois et jamais retirés, ou par confort pour éviter les demandes au support.",
            exploit: "Tout code exécuté par l'utilisateur (pièce jointe, macro, téléchargement) hérite de ses droits d'administrateur : il peut désactiver l'antivirus, installer une persistance, extraire les identifiants en mémoire.",
            impact: "Une simple erreur de clic se transforme en compromission complète du poste, première marche vers le reste du réseau.",
            fixes: [
              "Retirer les droits d'administrateur local à tous les utilisateurs standards.",
              "Fournir un catalogue de logiciels en libre-service et une élévation ponctuelle tracée (outil de gestion des privilèges sur le poste).",
              "Activer le contrôle des applications (AppLocker ou WDAC) pour n'autoriser que les exécutables approuvés.",
            ],
            detect: "Inventaire régulier des membres du groupe Administrateurs locaux ; alerte sur les ajouts (événement 4732) et sur la désactivation des protections.",
            refs: ['CWE-250 : Execution with Unnecessary Privileges', 'CWE-269 : Improper Privilege Management', 'MITRE ATT&CK T1078.003 : Local Accounts'],
          },
        },
        {
          type: 'h',
          text: 'Zero Trust : ne plus faire confiance au réseau',
        },
        {
          type: 'p',
          text: "Le modèle périmétrique fait confiance à tout ce qui est « à l'intérieur ». Il échoue dès qu'un poste interne est compromis, et ne correspond plus à la réalité du télétravail et du cloud. Le **Zero Trust**, formalisé par le NIST SP 800-207 (2020), supprime la confiance implicite liée à l'emplacement réseau : chaque accès à une ressource est évalué individuellement.",
        },
        {
          type: 'list',
          items: [
            "Chaque requête est authentifiée et autorisée selon l'identité, l'état de l'appareil, la sensibilité de la ressource et le contexte.",
            "L'accès est accordé par session et au plus juste, puis réévalué en continu.",
            "Un **point de décision** (PDP) calcule l'autorisation ; un **point d'application** (PEP), placé devant la ressource, l'applique.",
            "Le réseau est micro-segmenté : une machine compromise ne voit pas les autres ressources.",
          ],
        },
        {
          type: 'terms',
          items: [
            { term: 'Défense en profondeur', def: "Superposition de mesures de sécurité indépendantes, pour qu'aucune défaillance isolée ne suffise à compromettre le système." },
            { term: 'Zero Trust', def: "Modèle où aucune confiance n'est accordée sur la base de l'emplacement réseau ; chaque accès est vérifié selon l'identité et le contexte." },
            { term: 'Micro-segmentation', def: "Découpage du réseau en zones très fines, jusqu'à l'application ou la charge de travail, avec un filtrage explicite entre elles." },
            { term: 'PAM', def: "Privileged Access Management : solution qui contrôle, enregistre et limite dans le temps l'usage des comptes à privilèges." },
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'fondamentaux-reseau-plat',
            name: 'Réseau plat et confiance implicite',
            severity: 'Critique',
            summary: "Tous les postes, serveurs et équipements communiquent librement entre eux, sans filtrage interne.",
            why: "Le réseau a grandi sans architecture ; la sécurité repose uniquement sur le pare-feu périmétrique, en supposant que l'intérieur est sain.",
            exploit: "Une fois un poste compromis, l'attaquant atteint directement les serveurs, les contrôleurs de domaine et les sauvegardes, puis se propage automatiquement par les partages et services d'administration.",
            impact: "Propagation en quelques heures à l'ensemble du système d'information, comme lors de WannaCry et NotPetya en 2017.",
            fixes: [
              "Découper le réseau en zones (utilisateurs, serveurs, administration, sauvegardes, industriel) avec un filtrage explicite des flux entre elles.",
              "Bloquer les flux SMB, RDP et WinRM entre postes de travail (pare-feu Windows géré par stratégie de groupe).",
              "Isoler les sauvegardes sur un réseau dédié, avec des identifiants distincts de l'annuaire principal.",
              "Faire évoluer les accès aux applications vers un modèle Zero Trust (proxy d'accès authentifiant chaque requête).",
            ],
            detect: "Cartographier les flux réels (NetFlow, journaux du pare-feu interne) et alerter sur les connexions poste-à-poste en SMB ou RDP, inhabituelles dans un réseau sain.",
            refs: ['CWE-653 : Improper Isolation or Compartmentalization', 'NIST SP 800-207 : Zero Trust Architecture', 'MITRE ATT&CK T1021 : Remote Services'],
          },
        },
        {
          type: 'callout',
          variant: 'tip',
          title: 'Test rapide de vos couches',
          text: "Pour chaque mesure, posez la question : « si elle échoue, qu'est-ce qui arrête l'attaquant ? ». Si la réponse est « rien », la couche suivante manque. Si deux mesures tombent pour la même raison (même compte, même éditeur, même console), elles ne comptent que pour une.",
        },
        {
          type: 'check',
          question: {
            q: "Dans une architecture Zero Trust, un employé connecté depuis le réseau interne du siège accède à l'application RH. Que se passe-t-il ?",
            options: [
              "Il accède directement, car il est sur le réseau interne",
              "Sa requête est évaluée comme n'importe quelle autre : identité, état de l'appareil, contexte",
              "Il doit obligatoirement passer par le VPN",
              "L'accès est refusé par défaut à tout le réseau interne",
            ],
            answer: 1,
            explain: "Le Zero Trust supprime la confiance liée à l'emplacement : être sur le réseau interne n'apporte aucun droit. Le VPN n'est ni nécessaire ni suffisant dans ce modèle.",
          },
        },
      ],
      keyPoints: [
        "La défense en profondeur exige des couches réellement indépendantes.",
        "Moindre privilège, juste-à-temps et séparation des tâches limitent l'impact de chaque compromission.",
        "Zero Trust (NIST SP 800-207) : aucune confiance liée au réseau, chaque accès est évalué individuellement.",
        "Un réseau plat permet à une compromission locale de devenir globale en quelques heures.",
      ],
      quiz: [
        {
          q: "Pourquoi un administrateur doit-il utiliser un compte distinct de son compte bureautique ?",
          options: [
            "Pour avoir deux boîtes mail",
            "Pour que les journaux soient plus courts",
            "Pour qu'une compromission via la messagerie ou la navigation n'expose pas directement les droits d'administration",
            "Parce que la loi l'impose",
          ],
          answer: 2,
          explain: "Le compte bureautique est exposé au phishing et au web. S'il portait les droits d'administration, une seule pièce jointe ouverte suffirait à compromettre l'infrastructure.",
        },
        {
          q: "Dans le NIST SP 800-207, quel composant applique concrètement la décision d'accès devant la ressource ?",
          options: ['Le PDP (Policy Decision Point)', 'Le SIEM', "L'annuaire", 'Le PEP (Policy Enforcement Point)'],
          answer: 3,
          explain: "Le PEP applique la décision (autoriser, bloquer, couper la session) ; le PDP la calcule. Les confondre est l'erreur la plus courante.",
        },
        {
          q: "Une entreprise a un pare-feu et un VPN gérés par la même console, protégée par un unique compte sans MFA. Que pensez-vous de sa défense en profondeur ?",
          options: [
            "Elle est solide : deux équipements distincts",
            "Elle est fragile : la compromission d'un seul compte fait tomber les deux couches",
            "Elle est suffisante si les équipements sont récents",
            "Elle est conforme au Zero Trust",
          ],
          answer: 1,
          explain: "Deux couches qui dépendent du même point de défaillance n'en font qu'une. Il faut au minimum la MFA et des comptes d'administration distincts.",
        },
        {
          q: "Quelle mesure limite le plus la propagation d'un ransomware entre postes de travail ?",
          options: ['Un antivirus sur le serveur de fichiers', 'Un mot de passe Wi-Fi plus long', 'Bloquer SMB, RDP et WinRM entre postes de travail', 'Un pare-feu périmétrique plus récent'],
          answer: 2,
          explain: "Les postes n'ont presque jamais besoin de communiquer entre eux en SMB ou RDP ; bloquer ces flux coupe les principaux chemins de propagation. Le pare-feu périmétrique ne voit pas le trafic interne.",
        },
      ],
    },
  ],
  exam: [
    {
      q: "Un hôpital subit un ransomware. Les données patients ne sont pas exfiltrées, mais les dossiers sont inaccessibles pendant 4 jours. Le directeur affirme que « la confidentialité est préservée, donc l'incident est mineur ». Que répondez-vous ?",
      options: [
        "Il a raison : seule la confidentialité compte pour des données de santé",
        "La disponibilité est gravement atteinte, avec un impact direct sur la prise en charge des patients",
        "Seule l'intégrité est atteinte, ce qui est mineur",
        "L'incident est mineur si une rançon est payée rapidement",
      ],
      answer: 1,
      explain: "Pour un hôpital, la disponibilité des dossiers conditionne la sécurité des patients. Ne regarder que la confidentialité ignore l'impact principal d'un ransomware.",
    },
    {
      q: "Votre scanner remonte 4 000 vulnérabilités. Vous ne pouvez en corriger que 200 ce mois-ci. Quelle méthode retenez-vous ?",
      options: [
        "Les 200 scores CVSS les plus élevés",
        "Les 200 plus anciennes",
        "D'abord celles présentes dans KEV et exposées à Internet, puis EPSS élevé sur actifs critiques",
        "Celles qui se corrigent le plus vite",
      ],
      answer: 2,
      explain: "Combiner exploitation avérée, probabilité d'exploitation et exposition cible le risque réel. Le CVSS seul trie par gravité théorique et ignore le contexte.",
    },
    {
      q: "Lors d'une investigation, vous découvrez que l'attaquant s'est connecté au VPN avec le compte d'un employé parti il y a 8 mois. Quelles mesures auraient empêché l'intrusion ? (plusieurs réponses)",
      options: [
        'Désactivation automatique du compte au départ, liée au processus RH',
        'MFA obligatoire sur le VPN',
        'Un antivirus sur les postes',
        'Un pare-feu applicatif web (WAF)',
      ],
      answer: [0, 1],
      explain: "Le compte n'aurait pas dû exister, et même valide, un second facteur aurait bloqué la connexion. L'antivirus et le WAF n'interviennent pas sur une authentification VPN légitime en apparence.",
    },
    {
      q: "Un SOC observe un poste de travail qui ouvre des connexions SMB vers 300 autres postes en 10 minutes avec le compte administrateur local. Que se passe-t-il le plus probablement ?",
      options: [
        "Une sauvegarde planifiée",
        "Un déploiement de mise à jour Windows Update",
        "Un mouvement latéral, probablement par réutilisation d'empreinte (pass-the-hash)",
        "Une analyse antivirus réseau",
      ],
      answer: 2,
      explain: "Des postes de travail ne communiquent pas entre eux en SMB, encore moins avec un compte local. C'est la signature d'une propagation, à isoler immédiatement.",
    },
    {
      q: "Quelle affirmation sur MITRE ATT&CK est exacte ?",
      options: [
        "C'est une base de connaissances des comportements d'attaquants, organisée en tactiques et techniques",
        "C'est un score de gravité des vulnérabilités",
        "C'est une norme de certification ISO",
        "C'est un antivirus open source",
      ],
      answer: 0,
      explain: "ATT&CK décrit ce que font les attaquants, observé lors d'incidents réels. La gravité des failles relève du CVSS.",
    },
    {
      q: "Un éditeur vous livre une mise à jour signée avec son certificat officiel. Quelle attaque cela n'empêche-t-il PAS ?",
      options: [
        "La substitution du fichier sur un miroir de téléchargement",
        "La modification du fichier en transit",
        "L'insertion de code malveillant dans le processus de compilation de l'éditeur, comme pour SolarWinds",
        "La livraison d'une version modifiée par un tiers",
      ],
      answer: 2,
      explain: "Si le code est piégé avant la signature, la signature authentifie le code piégé. Elle protège la distribution, pas la chaîne de construction : d'où l'intérêt des builds reproductibles et du contrôle de la chaîne CI/CD.",
    },
    {
      q: "La direction accepte formellement de garder un serveur Windows Server 2012 en production pour 6 mois, isolé dans un VLAN sans accès Internet. Comment qualifier cette décision ?",
      options: [
        "Un évitement du risque",
        "Un transfert du risque",
        "Une faute, car l'acceptation du risque est interdite",
        "Une réduction du risque par isolement, avec acceptation documentée du risque résiduel",
      ],
      answer: 3,
      explain: "L'isolement réduit la vraisemblance, et le risque qui reste est accepté par décision documentée et limitée dans le temps. C'est une gestion de risque légitime.",
    },
    {
      q: "Une analyste bloque le domaine de C2 d'un malware. Deux jours après, l'attaquant utilise un nouveau domaine. Où se situe le domaine dans la pyramide de la douleur ?",
      options: [
        "Au sommet : c'est le plus coûteux à changer",
        "Au milieu-bas : un domaine se remplace en quelques minutes pour un coût faible",
        "Il ne fait pas partie de la pyramide",
        "Au niveau des TTP",
      ],
      answer: 1,
      explain: "Les domaines coûtent peu à remplacer : les bloquer est utile mais temporaire. Seuls les TTP, au sommet, imposent un vrai coût à l'attaquant.",
    },
    {
      q: "Un stagiaire en cybersécurité veut « tester » le site de son ancien lycée pour prouver qu'il est vulnérable, sans demander l'autorisation. Que lui dites-vous ?",
      options: [
        "C'est légal tant qu'il ne vole rien",
        "C'est légal s'il prévient le lycée après coup",
        "Il risque des poursuites pour accès ou maintien frauduleux dans un STAD (art. 323-1 du Code pénal)",
        "C'est légal car le site est public",
      ],
      answer: 2,
      explain: "L'accès frauduleux est puni même sans vol ni dégât. Un site accessible publiquement n'autorise pas pour autant à contourner ses protections ; seule une autorisation écrite préalable rend le test légal.",
    },
    {
      q: "Quelle combinaison illustre le mieux la défense en profondeur face au phishing ?",
      options: [
        "Un filtre anti-spam très strict",
        "Une formation annuelle des employés",
        "Deux filtres anti-spam de deux éditeurs différents",
        "Filtrage de messagerie, MFA résistante au phishing, EDR sur les postes et segmentation réseau",
      ],
      answer: 3,
      explain: "Chaque couche agit à une étape différente : livraison, vol d'identifiants, exécution, propagation. Deux filtres anti-spam agissent à la même étape et partagent les mêmes angles morts.",
    },
    {
      q: "Après une fusion, les comptes d'administration des serveurs servent aussi à se connecter aux postes utilisateurs pour le support. Quel risque principal ?",
      options: [
        "L'exposition des identifiants à privilèges sur des postes plus faciles à compromettre",
        "Un ralentissement des postes",
        "Une perte de disponibilité des serveurs",
        "Aucun, si les mots de passe sont longs",
      ],
      answer: 0,
      explain: "Un identifiant utilisé sur un poste peut y être extrait de la mémoire. Le modèle en tiers interdit qu'un compte de niveau serveur se connecte à un poste de niveau inférieur.",
    },
    {
      q: "Lors d'une analyse EBIOS RM, un sous-traitant de maintenance a un accès VPN permanent au SI. Comment le traitez-vous ?",
      options: [
        "Comme hors périmètre, car il ne fait pas partie de l'entreprise",
        "Comme une partie prenante de l'écosystème, intégrée aux scénarios stratégiques d'attaque",
        "Uniquement dans l'atelier 5",
        "En exigeant simplement une clause de confidentialité",
      ],
      answer: 1,
      explain: "Un prestataire disposant d'un accès est un chemin d'attaque possible : EBIOS RM l'analyse dans l'atelier 3. Une clause contractuelle ne réduit pas le risque technique.",
    },
  ],
};

export default mod;
