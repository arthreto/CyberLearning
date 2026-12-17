import type { Module } from '../types';

const mod: Module = {
  id: 'soc',
  title: 'Détection et SOC',
  tagline: "Organiser la détection, collecter les bons journaux, écrire des règles qui trouvent l'attaquant sans noyer les analystes.",
  description:
    "Fonctionnement d'un SOC (niveaux N1 à N3, CSIRT, MSSP, qualification PDIS), journaux Windows, Sysmon, réseau et cloud, centralisation dans un SIEM, ingénierie de détection avec Sigma, corrélation et réduction des faux positifs, threat hunting guidé par hypothèse, métriques et automatisation SOAR. Les angles morts de la détection sont traités comme des failles à part entière.",
  category: 'Défensif',
  level: 'Intermédiaire',
  icon: 'radar',
  accent: '#34d399',
  order: 15,
  prerequisites: ['Notions de système Windows et Active Directory', 'Connaître les grandes étapes d\'une attaque (module Logiciels malveillants)'],
  lessons: [
    // ------------------------------------------------------------------
    {
      id: 'organisation',
      title: "L'organisation d'un SOC",
      minutes: 13,
      objectives: [
        'Décrire les rôles N1, N2, N3 et leur articulation avec un CSIRT',
        'Choisir entre SOC interne, externalisé ou hybride',
        "Situer les acteurs français : CERT-FR, CSIRT régionaux, prestataires qualifiés PDIS et PRIS",
      ],
      blocks: [
        {
          type: 'p',
          text: "Un **SOC (Security Operations Center)**, ou centre opérationnel de sécurité, réunit des personnes, des processus et des outils pour **détecter et qualifier** les incidents de sécurité, idéalement en continu. Il se distingue du **CSIRT**, qui prend en charge la **réponse** : investigation approfondie, confinement, remédiation. Dans les petites structures, la même équipe porte souvent les deux rôles.",
        },
        {
          type: 'terms',
          items: [
            { term: 'CERT / CSIRT', def: "Computer Emergency Response Team / Computer Security Incident Response Team : équipe de réponse aux incidents. « CERT » est une marque historique ; les deux termes désignent la même fonction." },
            { term: 'MSSP', def: "Managed Security Service Provider : prestataire qui opère tout ou partie de la supervision de sécurité pour le compte de ses clients." },
            { term: 'MDR', def: "Managed Detection and Response : service externalisé centré sur la télémétrie EDR, qui inclut des actions de réponse (isolement, blocage)." },
            { term: 'PDIS', def: "Prestataire de détection des incidents de sécurité : qualification délivrée par l'ANSSI aux SOC externalisés qui respectent son référentiel." },
            { term: 'PRIS', def: "Prestataire de réponse aux incidents de sécurité : qualification ANSSI des équipes d'investigation et de réponse." },
            { term: 'CTI', def: "Cyber Threat Intelligence : renseignement sur les menaces (acteurs, techniques, indicateurs) utilisé pour orienter la détection." },
          ],
        },
        {
          type: 'table',
          head: ['Niveau', 'Missions', 'Livrable'],
          rows: [
            ['N1 : triage', "Prend en charge les alertes, vérifie le contexte, écarte les faux positifs évidents, escalade selon les procédures", 'Alerte qualifiée ou close avec justification'],
            ['N2 : investigation', "Corrèle plusieurs sources, reconstitue la chronologie, propose ou applique un premier confinement", 'Incident documenté et périmètre estimé'],
            ['N3 : expertise', "Threat hunting, analyse de malware, forensic, appui aux crises majeures", 'Conclusions techniques, nouvelles détections'],
            ['Ingénierie de détection', 'Écrit, teste et maintient les règles ; intègre les sources dans le SIEM', 'Règles versionnées et documentées'],
            ['CTI', "Suit les groupes qui ciblent le secteur, traduit leurs TTP en besoins de détection", 'Notes de renseignement, priorités'],
          ],
        },
        {
          type: 'p',
          text: "Un SOC interne connaît finement le métier et l'architecture, mais une permanence 24/7 exige de l'ordre de cinq à six personnes pour un seul poste tenu en continu. Un MSSP mutualise ce coût mais ne connaît pas vos applications. Le modèle **hybride** est le plus répandu : le prestataire assure la nuit et le premier niveau, l'équipe interne garde l'investigation et la décision.",
        },
        {
          type: 'steps',
          title: "Cycle de vie d'une alerte",
          items: [
            { title: 'Génération', text: "Une règle du SIEM ou de l'EDR se déclenche ; l'alerte est enrichie automatiquement (criticité de l'actif, rôle de l'utilisateur)." },
            { title: 'Triage N1', text: "Vérification rapide : l'activité est-elle attendue ? Le contexte suffit-il à conclure ?" },
            { title: 'Qualification', text: 'Vrai positif, vrai positif bénin (activité réelle mais autorisée) ou faux positif.' },
            { title: 'Escalade', text: "Selon une matrice définie à l'avance : N2, astreinte du client, cellule de crise." },
            { title: 'Réponse', text: 'Confinement, éradication et récupération, menés par le CSIRT.' },
            { title: 'Retour', text: "Toute alerte close alimente l'ingénierie de détection : règle à affiner, exclusion à documenter, angle mort à couvrir." },
          ],
        },
        { type: 'h', text: "L'écosystème français" },
        {
          type: 'list',
          items: [
            "**CERT-FR** : CERT gouvernemental, opéré par l'ANSSI ; il publie alertes et avis et traite les incidents des administrations et opérateurs régulés.",
            "**CSIRT régionaux** : créés à partir de 2022 avec le soutien de l'ANSSI, ils orientent les PME, ETI et collectivités de leur région vers des prestataires.",
            "**CERT sectoriels** : par exemple le CERT Santé, opéré par l'Agence du numérique en santé.",
            "**InterCERT France** : association qui fédère les CERT français et favorise l'échange d'informations.",
            "**Cybermalveillance.gouv.fr** : dispositif d'assistance aux particuliers, entreprises et collectivités victimes.",
            "**Qualifications ANSSI** : PDIS (détection), PRIS (réponse), PASSI (audit) ; elles garantissent un niveau de compétence et de confiance vérifié.",
          ],
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Target, 2013 : des alertes vues, pas traitées',
          text: "Fin 2013, des attaquants entrent chez le distributeur américain Target avec les identifiants d'un prestataire de climatisation, puis installent un malware sur les terminaux de paiement. L'outil de détection de l'entreprise génère des alertes que l'équipe de supervision transmet, mais l'équipe de sécurité centrale ne réagit pas. Environ 40 millions de numéros de cartes bancaires sont volés. Détecter ne sert à rien sans procédure d'escalade et sans décision.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'soc-escalade-absente',
            name: "Alertes sans propriétaire ni procédure d'escalade",
            severity: 'Élevée',
            summary: "Le SOC détecte, mais personne n'est désigné pour décider et agir, en particulier hors des heures ouvrées.",
            why: "Le contrat avec le prestataire prévoit l'envoi d'alertes par courriel, sans astreinte côté client ni matrice d'escalade. Le SOC n'a pas le droit d'isoler un poste. Les rôles entre SOC, équipe informatique et RSSI ne sont pas écrits.",
            exploit: "Les opérateurs de ransomware déclenchent volontairement le chiffrement la nuit, le week-end ou un jour férié. Les alertes arrivent dans une boîte aux lettres que personne ne lit avant le lundi.",
            impact: "Le temps de réaction se compte en jours alors que l'attaque se joue en heures : la détection n'a aucune valeur opérationnelle.",
            fixes: [
              "Rédiger une matrice d'escalade : qui est appelé, par quel canal, dans quel délai, pour chaque niveau de sévérité.",
              "Mettre en place une astreinte joignable par téléphone, avec un suppléant.",
              "Autoriser contractuellement le SOC à exécuter des actions de confinement prédéfinies (isolation EDR, désactivation de compte) sans attendre.",
              "Formaliser une convention de service avec des délais de prise en charge mesurés et revus.",
              "Tester l'escalade par des exercices inopinés, y compris de nuit.",
            ],
            detect: "Mesurer le délai entre création et prise en charge des alertes critiques, par tranche horaire ; injecter périodiquement une alerte de test et vérifier qu'elle est traitée dans le délai prévu.",
            refs: ['Référentiel PDIS (ANSSI)', 'NIST SP 800-61'],
          },
        },
        {
          type: 'check',
          question: {
            q: "Votre SOC externalisé détecte à 3 h un comportement de ransomware sur un serveur. Le contrat prévoit seulement une notification par courriel. Quelle évolution du contrat est la plus utile ?",
            options: [
              "Recevoir un rapport mensuel plus détaillé",
              "Autoriser le SOC à isoler les machines selon des critères définis et prévoir une astreinte téléphonique côté client",
              "Augmenter le nombre de règles de détection",
              "Passer le SIEM sur une offre cloud",
            ],
            answer: 1,
            explain: "Le problème n'est pas la détection mais l'absence d'action la nuit. Plus de règles ou un meilleur rapport ne réduisent pas le délai de réaction.",
          },
        },
      ],
      keyPoints: [
        "Le SOC détecte et qualifie ; le CSIRT répond. Les deux doivent être reliés par une procédure d'escalade écrite.",
        "N1 trie, N2 investigue, N3 apporte l'expertise ; l'ingénierie de détection et la CTI alimentent l'ensemble.",
        "Le modèle hybride (prestataire la nuit, équipe interne pour la décision) est le plus courant.",
        "En France : CERT-FR, CSIRT régionaux, CERT sectoriels, et les qualifications ANSSI PDIS et PRIS.",
      ],
      quiz: [
        {
          q: "Quelle est la différence principale entre un SOC et un CSIRT ?",
          options: [
            "Le SOC est forcément externalisé, le CSIRT forcément interne",
            "Le SOC ne traite que les postes de travail, le CSIRT que les serveurs",
            "Il n'y en a aucune, ce sont deux noms du même outil",
            "Le SOC surveille, détecte et qualifie ; le CSIRT conduit la réponse à l'incident",
          ],
          answer: 3,
          explain: "Ce sont deux fonctions complémentaires : supervision d'un côté, réponse de l'autre. Chacune peut être interne ou externalisée.",
        },
        {
          q: "Que garantit la qualification PDIS d'un prestataire ?",
          options: [
            "Qu'il respecte le référentiel de l'ANSSI pour les services de détection d'incidents",
            "Qu'il peut réaliser des tests d'intrusion",
            "Qu'il est certifié ISO 27001",
            "Qu'il est hébergé exclusivement en France",
          ],
          answer: 0,
          explain: "PDIS porte sur la détection ; l'audit et les tests d'intrusion relèvent de PASSI. La qualification ne se confond pas avec une certification ISO.",
        },
        {
          q: "Un analyste N1 reçoit une alerte « exécution de PsExec » sur un serveur. Le service informatique confirme une opération de déploiement planifiée et documentée. Comment qualifier l'alerte ?",
          options: [
            'Faux positif : la règle est mauvaise',
            'Faux négatif',
            "Vrai positif bénin : l'activité détectée est réelle mais autorisée",
            "Vrai positif : déclencher la cellule de crise",
          ],
          answer: 2,
          explain: "La règle a correctement détecté PsExec ; l'usage est légitime. Parler de faux positif conduirait à tort à affaiblir une règle qui fonctionne.",
        },
        {
          q: "Pourquoi le modèle hybride est-il fréquent ?",
          options: [
            "Parce que la réglementation interdit les SOC internes",
            "Parce qu'il combine la permanence mutualisée d'un prestataire et la connaissance métier de l'équipe interne",
            "Parce qu'il supprime le besoin de SIEM",
            "Parce qu'il évite toute procédure d'escalade",
          ],
          answer: 1,
          explain: "Tenir un poste 24/7 en interne coûte cher ; un prestataire seul connaît mal le contexte. Aucun texte n'interdit le SOC interne.",
        },
      ],
    },
    // ------------------------------------------------------------------
    {
      id: 'journaux-siem',
      title: 'Sources de journaux et centralisation',
      minutes: 18,
      objectives: [
        'Connaître les événements Windows et Sysmon indispensables à la détection',
        'Choisir et prioriser les sources réseau, EDR et cloud',
        'Centraliser, conserver et protéger les journaux contre l\'effacement',
      ],
      blocks: [
        {
          type: 'p',
          text: "Une règle ne détecte que ce qui est journalisé. Les questions à trancher sont toujours les mêmes : **quels événements**, **depuis quelles machines**, **conservés combien de temps** et **protégés comment**. La configuration par défaut de Windows ne suffit pas : la ligne de commande des processus n'est pas enregistrée et le journal Security tourne vite.",
        },
        {
          type: 'table',
          head: ['ID', 'Journal', 'Signification', 'Usage en détection'],
          rows: [
            ['4624', 'Security', 'Ouverture de session réussie (avec type de logon)', 'Mouvement latéral, connexions anormales'],
            ['4625', 'Security', "Échec d'ouverture de session", 'Force brute, password spraying'],
            ['4688', 'Security', 'Création de processus', "Exécution d'outils ; activer l'enregistrement de la ligne de commande"],
            ['4720', 'Security', 'Compte utilisateur créé', 'Persistance par création de compte'],
            ['4728 / 4732', 'Security', 'Membre ajouté à un groupe global / local de sécurité', 'Élévation de privilèges'],
            ['4769', 'Security', 'Ticket de service Kerberos demandé', 'Kerberoasting (chiffrement RC4 `0x17`)'],
            ['1102', 'Security', 'Journal de sécurité effacé', 'Effacement de traces'],
            ['7045', 'System', 'Service installé', 'Persistance, PsExec, pilotes malveillants'],
          ],
        },
        {
          type: 'table',
          head: ['Type de logon', 'Signification', 'Exemple'],
          rows: [
            ['2', 'Interactif', 'Saisie au clavier de la machine'],
            ['3', 'Réseau', 'Accès à un partage SMB, PsExec, WinRM'],
            ['4 / 5', 'Batch / service', 'Tâche planifiée, service'],
            ['7', 'Déverrouillage', 'Retour sur une session verrouillée'],
            ['9', 'NewCredentials', '`runas /netonly` : identifiants différents pour le réseau'],
            ['10', 'RemoteInteractive', 'Bureau à distance (RDP)'],
          ],
        },
        { type: 'h', text: 'Sysmon : la télémétrie qui manque à Windows' },
        {
          type: 'p',
          text: "**Sysmon** (System Monitor, Sysinternals) est un pilote gratuit de Microsoft qui enregistre une activité fine dans le journal `Microsoft-Windows-Sysmon/Operational`. Il se pilote par un fichier XML ; partez d'une configuration communautaire éprouvée (par exemple sysmon-modular) puis adaptez-la à votre parc.",
        },
        {
          type: 'list',
          items: [
            "**1 : création de processus**, avec ligne de commande, hash et processus parent.",
            "**3 : connexion réseau**, pour relier un processus à une destination.",
            "**7 : chargement d'image (DLL)**, pour repérer le détournement de DLL.",
            "**8 : CreateRemoteThread** et **10 : accès à un processus**, pour l'injection et le vol d'identifiants dans LSASS.",
            "**11 : création de fichier** et **12/13 : registre**, pour la persistance.",
            "**22 : requête DNS**, pour relier un domaine au processus qui l'a résolu.",
          ],
        },
        {
          type: 'table',
          head: ['Source', 'Ce qu\'elle révèle', 'Priorité'],
          rows: [
            ['Contrôleurs de domaine', 'Authentifications, Kerberos, modifications de groupes', 'Indispensable'],
            ['EDR', 'Télémétrie processus, fichiers, réseau sur chaque machine', 'Indispensable'],
            ['VPN et accès distants', 'Connexions externes, pays, appareils', 'Indispensable'],
            ['Fournisseur d\'identité cloud', "Connexions, MFA, consentements d'applications (journaux de connexion Entra ID, par exemple)", 'Indispensable si cloud'],
            ['Proxy web', 'URL, volumes, user-agent, exfiltration', 'Haute'],
            ['DNS', 'Domaines générés par algorithme, tunnels DNS, C2', 'Haute'],
            ['Pare-feu (firewall)', 'Flux autorisés et refusés, ports inhabituels', 'Haute'],
            ['Cloud IaaS', 'Appels d\'API d\'administration (AWS CloudTrail, journaux d\'activité Azure)', 'Haute si utilisé'],
          ],
        },
        {
          type: 'terms',
          items: [
            { term: 'SIEM', def: "Security Information and Event Management : plateforme qui collecte, normalise, stocke et corrèle les journaux pour produire des alertes et permettre les recherches." },
            { term: 'Normalisation', def: "Conversion des journaux hétérogènes dans un schéma commun (par exemple ECS ou OCSF) pour qu'une même règle s'applique à toutes les sources." },
            { term: 'WEF', def: "Windows Event Forwarding : mécanisme natif qui transfère les événements des machines vers un collecteur central, sans agent supplémentaire." },
            { term: 'Rétention', def: "Durée pendant laquelle les journaux restent consultables ; elle conditionne la capacité à enquêter sur une intrusion ancienne." },
          ],
        },
        {
          type: 'code',
          lang: 'powershell',
          caption: "Activer l'audit des processus avec ligne de commande et agrandir le journal Security (à déployer en pratique par GPO)",
          code: String.raw`# Audit de la création de processus (le nom de sous-catégorie est traduit
# sur un Windows en français : "Création du processus")
auditpol /set /subcategory:"Process Creation" /success:enable

# Inclure la ligne de commande dans l'événement 4688
$cle = 'HKLM\Software\Microsoft\Windows\CurrentVersion\Policies\System\Audit'
reg add $cle /v ProcessCreationIncludeCmdLine_Enabled /t REG_DWORD /d 1 /f

# Porter la taille maximale du journal Security à 1 Go
wevtutil sl Security /ms:1073741824`,
        },
        {
          type: 'vuln',
          vuln: {
            id: 'soc-journaux-non-centralises',
            name: 'Journaux non centralisés et rétention trop courte',
            severity: 'Élevée',
            summary: "Les journaux restent sur chaque machine, avec la taille par défaut, et disparaissent avant qu'on en ait besoin.",
            why: "Sur un contrôleur de domaine actif, un journal Security de quelques dizaines de mégaoctets couvre quelques heures. Une intrusion est souvent découverte des jours ou des semaines après l'accès initial. Les journaux locaux sont en outre à la merci de l'attaquant qui contrôle la machine.",
            exploit: "L'attaquant n'a rien à faire : la rotation efface ses traces à sa place. Au besoin, il vide les journaux des machines compromises ; sans copie centrale, l'information est perdue.",
            impact: "Impossible de reconstituer le vecteur d'entrée, les comptes compromis et les données exfiltrées ; notifications réglementaires imprécises.",
            fixes: [
              "Transférer en quasi temps réel les journaux vers un collecteur ou un SIEM (WEF, agent), en commençant par les contrôleurs de domaine, accès distants, EDR et fournisseur d'identité.",
              "Définir une politique de rétention par source ; viser au moins un an pour les authentifications et l'administration est une pratique courante.",
              "Synchroniser toutes les horloges sur une source NTP commune : une chronologie sans horloge fiable est inexploitable.",
              "Stocker les journaux centralisés sur un support en écriture seule ou à accès restreint, administré hors du domaine de production.",
              "Agrandir les journaux locaux pour couvrir une coupure du transfert.",
            ],
            detect: "Superviser l'ingestion elle-même : alerte quand une source critique cesse d'envoyer ou que son volume chute brutalement.",
            refs: ['ANSSI : recommandations de sécurité pour la journalisation des systèmes Microsoft Windows', 'CWE-778 (Insufficient Logging)'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'soc-effacement-journaux',
            name: 'Effacement des journaux non détecté',
            severity: 'Élevée',
            summary: "Un attaquant efface les journaux ou désactive l'audit sans que le SOC en soit averti.",
            why: "Tout compte administrateur peut vider un journal (`wevtutil cl`, `Clear-EventLog`), modifier la politique d'audit ou arrêter le service de journalisation. Si aucune règle ne surveille ces actions, l'effacement passe inaperçu.",
            exploit: "En fin d'opération, l'attaquant efface Security et System, ou désactive l'audit avant d'agir afin qu'aucun événement ne soit produit.",
            impact: "Perte de preuves, enquête aveugle sur les machines concernées.",
            fixes: [
              "Centraliser en temps réel : l'effacement local ne touche pas la copie déjà transférée.",
              "Alerter sur l'événement 1102 (Security effacé), 104 (journal System effacé) et 4719 (politique d'audit modifiée).",
              "Restreindre le privilège « Gérer le journal d'audit et de sécurité » aux seuls comptes qui en ont besoin.",
              "Alerter sur l'arrêt du service EventLog ou le déchargement du pilote Sysmon.",
            ],
            detect: "Événements 1102, 104 et 4719 ; ligne de commande contenant `wevtutil cl` ou `auditpol /clear` ; arrêt brutal d'une source dans le SIEM.",
            refs: ['MITRE ATT&CK T1070.001 (Clear Windows Event Logs)', 'MITRE ATT&CK T1562.002 (Disable Windows Event Logging)'],
          },
        },
        {
          type: 'callout',
          variant: 'warn',
          title: 'Cadre légal de la supervision',
          text: "Journaliser l'activité des salariés est un traitement de données personnelles : finalité définie, durée de conservation proportionnée, information des personnes et consultation du CSE. Les exercices d'émulation d'attaque qui servent à tester les détections exigent une autorisation écrite ; sans elle, ils tombent sous le coup des articles 323-1 et suivants du Code pénal.",
        },
        {
          type: 'check',
          question: {
            q: "Vous voyez une série d'événements 4624 de type 3 depuis un poste de travail vers une vingtaine de serveurs en cinq minutes, avec le même compte d'administration. Que suggère ce motif ?",
            options: [
              "Un utilisateur qui déverrouille sa session",
              "Des ouvertures de session au clavier dans la salle serveurs",
              "Un mouvement latéral par le réseau (partages SMB, PsExec, WMI) à investiguer",
              "Une mise à jour normale de l'horloge",
            ],
            answer: 2,
            explain: "Le type 3 correspond à une authentification réseau ; vingt serveurs en cinq minutes depuis un poste de travail évoquent une propagation. Un déverrouillage est de type 7 et une saisie au clavier de type 2.",
          },
        },
      ],
      keyPoints: [
        "Événements Windows clés : 4624/4625 (types de logon), 4688 avec ligne de commande, 4720, 4728/4732, 4769, 1102, 7045.",
        "Sysmon comble les manques : processus avec hash et parent, réseau, accès à LSASS, registre, DNS.",
        "Priorité de collecte : contrôleurs de domaine, EDR, accès distants, identité cloud, puis proxy, DNS et pare-feu.",
        "Centraliser en temps réel, synchroniser les horloges et alerter sur l'effacement ou le silence d'une source.",
      ],
      quiz: [
        {
          q: "Quel paramètre faut-il activer pour que l'événement 4688 soit réellement utile en détection ?",
          options: [
            "L'enregistrement de la ligne de commande du processus",
            "La journalisation des ouvertures de session",
            "Le chiffrement du journal Security",
            "La synchronisation NTP",
          ],
          answer: 0,
          explain: "Sans ligne de commande, 4688 indique qu'un `powershell.exe` a démarré, pas ce qu'il a exécuté. NTP est indispensable à la chronologie mais n'enrichit pas l'événement.",
        },
        {
          q: "Quel événement Sysmon permet de repérer un outil qui lit la mémoire du processus LSASS ?",
          options: [
            "Événement 3 (connexion réseau)",
            "Événement 22 (requête DNS)",
            "Événement 11 (création de fichier)",
            "Événement 10 (accès à un processus)",
          ],
          answer: 3,
          explain: "ProcessAccess journalise l'ouverture d'un processus par un autre avec les droits demandés : c'est la trace du vol d'identifiants en mémoire.",
        },
        {
          q: "Une connexion de type 10 apparaît sur un serveur de base de données. De quoi s'agit-il ?",
          options: [
            "D'un accès à un partage réseau",
            "D'une session Bureau à distance (RDP)",
            "D'un service qui démarre",
            "D'un déverrouillage de session",
          ],
          answer: 1,
          explain: "Le type 10 (RemoteInteractive) correspond au RDP. L'accès à un partage est de type 3, le démarrage d'un service de type 5.",
        },
        {
          q: "Un attaquant a vidé le journal Security d'un serveur. Quelle mesure préalable aurait préservé les preuves ?",
          options: [
            "Un journal Security plus petit",
            "La désactivation de l'audit",
            "Le transfert en temps réel des événements vers un SIEM ou un collecteur central",
            "Un antivirus sur le serveur",
          ],
          answer: 2,
          explain: "Les événements déjà transférés échappent à l'effacement local, et l'événement 1102 lui-même parvient au SIEM. Un antivirus ne protège pas les journaux.",
        },
      ],
    },
    // ------------------------------------------------------------------
    {
      id: 'regles-detection',
      title: 'Écrire des règles de détection',
      minutes: 18,
      objectives: [
        'Rédiger une règle Sigma et la convertir pour un SIEM',
        'Construire une corrélation sur plusieurs événements',
        'Réduire les faux positifs sans créer d\'angle mort et mesurer la couverture ATT&CK',
      ],
      blocks: [
        {
          type: 'p',
          text: "L'**ingénierie de détection** traite les règles comme du code : elles sont versionnées, testées, documentées et revues. Une bonne règle cible une **technique** d'attaque, précise les faux positifs attendus et indique à l'analyste quoi vérifier.",
        },
        {
          type: 'terms',
          items: [
            { term: 'Sigma', def: "Format ouvert de règles de détection en YAML, indépendant du SIEM ; un convertisseur le traduit dans le langage de requête cible." },
            { term: 'Faux positif', def: "Alerte déclenchée alors que l'activité visée n'a pas eu lieu, ou que la règle a mal interprété les données." },
            { term: 'Faux négatif', def: "Attaque réelle qui ne déclenche aucune alerte : l'erreur la plus coûteuse, invisible par nature." },
            { term: 'Tuning', def: "Ajustement d'une règle (seuils, exclusions, conditions) pour améliorer son rapport entre détections utiles et bruit." },
            { term: 'Detection as code', def: "Gestion des règles dans un dépôt Git, avec revue, tests automatisés et déploiement continu vers le SIEM." },
          ],
        },
        {
          type: 'code',
          lang: 'yaml',
          caption: 'Règle Sigma : suppression des clichés instantanés, étape fréquente avant un chiffrement',
          code: String.raw`title: Suppression des clichés instantanés via vssadmin ou wmic
id: 6f1c2b7e-3a0d-4c8e-9a51-2d7b0e4f9c13
status: stable
description: Détecte la suppression des clichés instantanés, souvent exécutée juste avant un chiffrement par ransomware.
references:
    - https://attack.mitre.org/techniques/T1490/
author: CyberLearning
date: 2026-12-01
tags:
    - attack.impact
    - attack.t1490
logsource:
    category: process_creation
    product: windows
detection:
    selection_vssadmin:
        Image|endswith: '\vssadmin.exe'
        CommandLine|contains|all:
            - 'delete'
            - 'shadows'
    selection_wmic:
        Image|endswith: '\wmic.exe'
        CommandLine|contains|all:
            - 'shadowcopy'
            - 'delete'
    condition: 1 of selection_*
falsepositives:
    - Scripts de gestion de sauvegarde documentés (à exclure par chemin et compte précis)
level: high`,
        },
        {
          type: 'list',
          items: [
            "`logsource` décrit une **catégorie** de données (création de processus) et non un produit : la même règle s'applique à Sysmon 1, à 4688 ou à la télémétrie d'un EDR.",
            "Les modificateurs `|endswith`, `|contains|all` évitent les comparaisons exactes fragiles.",
            "`condition: 1 of selection_*` combine les deux variantes de la technique.",
            "`falsepositives` et `level` guident l'analyste et la priorisation.",
            "Conversion avec l'outil officiel : `sigma convert -t splunk -p sysmon regle.yml` produit la requête pour Splunk ; d'autres cibles existent (Elastic, Microsoft Sentinel…).",
          ],
        },
        { type: 'h', text: 'Corréler plusieurs événements' },
        {
          type: 'p',
          text: "Un échec de connexion isolé n'a aucune valeur. Vingt échecs sur vingt comptes différents depuis la même adresse, suivis d'une réussite, décrivent un **password spraying réussi**. La corrélation relie des événements par une clé commune (adresse IP, compte, machine) dans une fenêtre de temps.",
        },
        {
          type: 'code',
          lang: 'kql',
          caption: 'Microsoft Sentinel (KQL) : pulvérisation de mots de passe suivie d\'une connexion réussie depuis la même adresse',
          code: `let fenetre = 30m;
let pulverisation = SecurityEvent
    | where TimeGenerated > ago(1d) and EventID == 4625
    | summarize Echecs = count(), Comptes = dcount(TargetUserName),
                Debut = min(TimeGenerated) by IpAddress
    | where Comptes >= 10;
pulverisation
| join kind=inner (
    SecurityEvent
    | where TimeGenerated > ago(1d) and EventID == 4624 and LogonType in (3, 10)
    | project Succes = TimeGenerated, IpAddress, CompteCompromis = TargetUserName
  ) on IpAddress
| where Succes between (Debut .. (Debut + fenetre))`,
        },
        {
          type: 'steps',
          title: 'Réduire les faux positifs sans créer d\'angle mort',
          items: [
            { title: 'Mesurer', text: "Pour chaque règle : volume d'alertes, part de vrais positifs, temps de traitement moyen." },
            { title: 'Comprendre', text: "Identifier précisément ce qui déclenche les faux positifs : quel processus parent, quel chemin, quel compte de service." },
            { title: 'Exclure étroitement', text: "Exclure la combinaison exacte (binaire signé + chemin + compte), jamais un répertoire entier ou un compte d'administration complet." },
            { title: 'Documenter', text: "Chaque exclusion porte une justification, un auteur et une date d'expiration." },
            { title: 'Retester', text: "Rejouer la technique (par exemple avec Atomic Red Team, dans un environnement autorisé) pour vérifier que la règle détecte toujours." },
          ],
        },
        {
          type: 'p',
          text: "La **couverture ATT&CK** relie chaque règle aux techniques qu'elle détecte ; ATT&CK Navigator en donne une carte visuelle. Une case colorée ne prouve pas l'efficacité : seule une émulation montre que la règle se déclenche. Priorisez les techniques employées par les groupes qui visent votre secteur plutôt que de chercher à tout couvrir.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'soc-alert-fatigue',
            name: "Alert fatigue : volume d'alertes ingérable",
            severity: 'Élevée',
            summary: "Les analystes reçoivent tant d'alertes peu fiables qu'ils finissent par clore sans investiguer, y compris les vraies.",
            why: "Règles trop larges jamais ajustées, doublons entre outils, absence d'enrichissement, sévérités gonflées « par précaution ». Le volume dépasse la capacité humaine et la confiance dans les alertes s'effondre.",
            exploit: "L'attaquant n'a qu'à rester dans le bruit : ses actions déclenchent des alertes du même type que des centaines de faux positifs quotidiens. Certains groupes génèrent volontairement du bruit pour masquer l'action réelle.",
            impact: "Vraies alertes ignorées, analystes épuisés et rotation des équipes, faux sentiment de sécurité.",
            fixes: [
              "Suivre le taux de vrais positifs par règle et refondre ou désactiver celles qui restent sous un seuil défini.",
              "Regrouper les alertes en incidents par entité (machine, compte) au lieu de présenter chaque événement séparément.",
              "Enrichir automatiquement chaque alerte : criticité de l'actif, rôle du compte, historique récent.",
              "Adopter une approche fondée sur le risque : chaque signal faible ajoute un score à l'entité, l'alerte ne naît qu'au-delà d'un seuil.",
              "Dimensionner l'équipe à partir du volume réel d'alertes par analyste et par poste.",
            ],
            detect: "Indicateurs : alertes par analyste et par jour, part des alertes closes en moins d'une minute, alertes non traitées en fin de poste, règles qui n'ont jamais produit de vrai positif.",
            refs: ['Incident Target (2013)', 'MITRE ATT&CK Navigator'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'soc-exclusion-trop-large',
            name: 'Exclusion trop large dans une règle de détection',
            severity: 'Moyenne',
            summary: "Pour faire taire une règle bruyante, on exclut un répertoire entier ou un compte d'administration, ce qui crée une zone où l'attaquant est invisible.",
            why: "L'exclusion est rédigée dans l'urgence, sans revue ni date d'expiration. Elle porte sur un critère que l'attaquant peut reproduire : un chemin inscriptible, un nom de processus, un compte qu'il finira par compromettre.",
            exploit: "L'attaquant observe ou devine l'exclusion (par exemple tout ce qui s'exécute depuis `C:\\ProgramData\\Outils\\`) et y dépose ses binaires.",
            impact: 'Faux négatifs durables sur une technique pourtant « couverte ».',
            fixes: [
              "Exclure sur une combinaison de critères difficiles à reproduire : chemin non inscriptible, signataire, processus parent, compte de service précis.",
              "Exiger une revue par un pair et une date d'expiration pour chaque exclusion.",
              "Auditer périodiquement les exclusions et les retester par émulation.",
            ],
            detect: "Revue régulière du dépôt de règles : exclusions sans justification, sans date, ou portant sur un répertoire inscriptible par les utilisateurs.",
            example: {
              lang: 'yaml',
              bad: String.raw`filter_bruit:
    Image|startswith: 'C:\ProgramData\'
condition: selection and not filter_bruit`,
              good: String.raw`filter_sauvegarde:
    Image: 'C:\Program Files\Sauvegarde\agent.exe'
    ParentImage: 'C:\Windows\System32\services.exe'
    User: 'ENTREPRISE\svc-sauvegarde'
condition: selection and not filter_sauvegarde`,
            },
            refs: ['MITRE ATT&CK T1036 (Masquerading)'],
          },
        },
      ],
      keyPoints: [
        "Une règle cible une technique, est versionnée, documente ses faux positifs et se teste par émulation.",
        "Sigma décrit la détection une fois et se convertit vers n'importe quel SIEM.",
        "La corrélation relie des événements par une clé commune dans une fenêtre de temps : c'est elle qui transforme des signaux faibles en alerte fiable.",
        "Le tuning exclut étroitement et temporairement ; une exclusion large est un angle mort.",
        "La couverture ATT&CK se prouve par l'émulation, pas par une case colorée.",
      ],
      quiz: [
        {
          q: "Pourquoi le champ `logsource` d'une règle Sigma décrit-il une catégorie (process_creation) plutôt qu'un produit ?",
          options: [
            "Pour que la même règle puisse être convertie pour Sysmon, l'événement 4688 ou un EDR",
            "Parce que Sigma ne fonctionne qu'avec Sysmon",
            "Pour accélérer la recherche dans le SIEM",
            "Parce que la catégorie fixe le niveau de sévérité",
          ],
          answer: 0,
          explain: "L'abstraction de la source rend la règle portable ; le pipeline de conversion fait la correspondance avec les champs réels. La sévérité est portée par le champ `level`.",
        },
        {
          q: "Une règle génère 300 alertes par jour, toutes liées au même agent de sauvegarde légitime. Quelle exclusion est la plus sûre ?",
          options: [
            "Exclure tous les processus situés sous C:\\ProgramData",
            "Désactiver la règle",
            "Exclure tout le compte « Administrateur »",
            "Exclure la combinaison chemin exact du binaire signé, processus parent et compte de service de l'agent",
          ],
          answer: 3,
          explain: "Une exclusion étroite fait taire le bruit sans ouvrir de zone exploitable. Un répertoire inscriptible ou un compte d'administration entier offrent une cachette à l'attaquant.",
        },
        {
          q: "Quelle combinaison décrit le mieux un password spraying réussi ?",
          options: [
            "Un seul échec de connexion pour un compte",
            "Des connexions réussies réparties sur toute la journée",
            "De nombreux échecs sur des comptes différents depuis une même source, suivis d'une réussite depuis cette source",
            "Un compte qui se connecte depuis son poste habituel",
          ],
          answer: 2,
          explain: "Le spraying teste un mot de passe courant sur beaucoup de comptes ; la réussite qui suit depuis la même adresse signe la compromission. Un échec isolé est du bruit ordinaire.",
        },
        {
          q: "Votre carte ATT&CK montre 70 % de techniques « couvertes ». Qu'est-ce qui prouve réellement l'efficacité de ces détections ?",
          options: [
            "Le nombre de règles importées",
            "Des tests d'émulation qui rejouent les techniques et vérifient le déclenchement des alertes",
            "Le pourcentage affiché par le fournisseur du SIEM",
            "La date de la dernière mise à jour du SIEM",
          ],
          answer: 1,
          explain: "Une règle peut être mal écrite ou dépendre d'une source qui n'est pas collectée : seule l'émulation le révèle. Un pourcentage théorique ne mesure rien de concret.",
        },
      ],
    },
    // ------------------------------------------------------------------
    {
      id: 'threat-hunting',
      title: 'Threat hunting',
      minutes: 15,
      objectives: [
        'Conduire une chasse à partir d\'une hypothèse',
        'Utiliser la Pyramid of Pain pour choisir ce qu\'on cherche',
        'Transformer chaque chasse en détection ou en amélioration de visibilité',
      ],
      blocks: [
        {
          type: 'p',
          text: "Le **threat hunting** (chasse aux menaces) part du principe qu'un attaquant est peut-être déjà présent sans avoir déclenché d'alerte. L'analyste formule une **hypothèse**, cherche des traces dans les données, puis conclut. Une chasse réussie ne trouve pas forcément d'intrus : elle produit au minimum une nouvelle règle ou révèle une donnée manquante.",
        },
        {
          type: 'terms',
          items: [
            { term: 'Hypothèse de chasse', def: "Affirmation vérifiable sur un comportement d'attaquant, par exemple « un outil de prise de main à distance non approuvé est utilisé sur nos serveurs »." },
            { term: 'Pyramid of Pain', def: "Modèle de David Bianco (2013) qui classe les indicateurs selon la difficulté, pour l'attaquant, de les changer quand ils sont détectés." },
            { term: 'Stacking', def: "Analyse de fréquence : on regroupe une caractéristique (binaire, tâche, service) sur tout le parc et on examine les valeurs rares." },
            { term: 'Baseline', def: "Référence du comportement normal d'un système ou d'un compte, sans laquelle aucune anomalie n'est repérable." },
            { term: 'Honeytoken', def: "Leurre (compte, fichier, identifiant) qu'aucun usage légitime ne touche : toute interaction produit une alerte très fiable." },
          ],
        },
        {
          type: 'table',
          head: ['Niveau de la pyramide', 'Exemple', "Coût pour l'attaquant s'il est détecté"],
          rows: [
            ['Hash', 'SHA-256 d\'un chiffreur', 'Trivial : recompiler'],
            ['Adresse IP', 'Serveur C2', 'Facile : changer de serveur'],
            ['Nom de domaine', 'Domaine d\'exfiltration', 'Simple : en enregistrer un autre'],
            ['Artefacts réseau ou système', 'User-agent, nom de tâche planifiée, mutex', 'Gênant : modifier l\'outil'],
            ['Outils', 'Mimikatz, Cobalt Strike, rclone', 'Difficile : trouver ou développer un équivalent'],
            ['TTP', 'Vol d\'identifiants dans LSASS, exfiltration avant chiffrement', 'Très difficile : changer sa façon d\'opérer'],
          ],
        },
        {
          type: 'steps',
          title: 'Déroulé d\'une chasse',
          items: [
            { title: 'Hypothèse', text: "Issue du renseignement, d'un incident récent, d'une technique ATT&CK non couverte." },
            { title: 'Données', text: "Lister les sources nécessaires et vérifier qu'elles sont collectées sur le périmètre visé." },
            { title: 'Analyse', text: 'Requêtes, stacking, comparaison à la baseline, visualisation des valeurs rares.' },
            { title: 'Investigation', text: 'Chaque anomalie est expliquée : légitime, suspecte ou malveillante (escalade en incident).' },
            { title: 'Capitalisation', text: "Règle de détection, documentation de la baseline, demande de collecte pour combler un manque." },
          ],
        },
        {
          type: 'list',
          items: [
            "**Outils de prise de main non approuvés** : exécution d'AnyDesk, ScreenConnect ou équivalents hors de la liste autorisée (Sysmon 1, requêtes DNS vers leurs domaines).",
            "**Kerberoasting** : un même compte demande en peu de temps des tickets de service chiffrés en RC4 pour de nombreux SPN (4769, type de chiffrement `0x17`).",
            "**Persistance discrète** : tâches planifiées créées hors des heures ouvrées ou exécutant un binaire depuis un répertoire utilisateur (4698).",
            "**Accès à LSASS** : processus qui ne sont ni l'EDR ni des composants système et ouvrent LSASS (Sysmon 10).",
          ],
        },
        {
          type: 'code',
          lang: 'spl',
          caption: 'Splunk : stacking des exécutables rares sur le parc (Sysmon 1), puis recherche de Kerberoasting (4769)',
          code: `index=sysmon EventCode=1
| stats count AS executions dc(host) AS postes values(ParentImage) AS parents BY Image
| where postes <= 2
| sort postes, executions

index=wineventlog EventCode=4769 Ticket_Encryption_Type=0x17 Service_Name!="*$"
| stats dc(Service_Name) AS spn_distincts values(Service_Name) AS spn BY Account_Name, Client_Address
| where spn_distincts >= 5`,
        },
        {
          type: 'vuln',
          vuln: {
            id: 'soc-comptes-kerberoastables',
            name: 'Comptes de service exposés au Kerberoasting',
            severity: 'Élevée',
            summary: "Des comptes de service avec SPN ont un mot de passe faible et acceptent le chiffrement RC4 : n'importe quel utilisateur du domaine peut tenter de casser leur mot de passe hors ligne.",
            why: "Kerberos chiffre le ticket de service avec une clé dérivée du mot de passe du compte qui porte le SPN. Tout utilisateur authentifié peut demander ce ticket. Si le mot de passe est court et que RC4 est accepté, le ticket se casse rapidement hors ligne.",
            exploit: "Avec un simple compte utilisateur, l'attaquant demande des tickets pour tous les SPN du domaine, les extrait et lance une attaque par dictionnaire hors ligne. Aucune tentative d'authentification échouée n'est générée sur le domaine.",
            impact: "Obtention du mot de passe de comptes de service souvent très privilégiés (parfois administrateurs du domaine).",
            fixes: [
              "Remplacer les comptes de service par des gMSA (group Managed Service Accounts), dont le mot de passe de 240 caractères est géré automatiquement.",
              "À défaut, imposer des mots de passe aléatoires d'au moins 25 caractères aux comptes portant un SPN.",
              "Restreindre ces comptes à AES (`msDS-SupportedEncryptionTypes`) et réduire l'usage de RC4 dans le domaine.",
              "Supprimer les SPN inutiles et retirer les comptes de service des groupes d'administration.",
            ],
            detect: "Événements 4769 en RC4 (`0x17`) pour de nombreux SPN depuis un même compte ; compte leurre doté d'un SPN fictif dont toute demande de ticket déclenche une alerte.",
            refs: ['MITRE ATT&CK T1558.003 (Kerberoasting)', 'CWE-521 (Weak Password Requirements)'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'SolarWinds, 2020 : une anomalie qui révèle une campagne mondiale',
          text: "En décembre 2020, FireEye enquête sur sa propre compromission. Un signal anodin attire l'attention : un nouvel appareil enregistré pour la MFA d'un salarié, sans demande de sa part. L'enquête remonte jusqu'à une mise à jour piégée du logiciel SolarWinds Orion (porte dérobée SUNBURST), installée par des milliers d'organisations. La porte dérobée restait dormante environ deux semaines et imitait le trafic légitime d'Orion : seule une approche par anomalie pouvait la faire émerger.",
        },
        {
          type: 'check',
          question: {
            q: "Après une chasse de deux jours sur l'hypothèse « usage d'outils de prise de main non approuvés », l'équipe ne trouve aucune activité malveillante. La chasse est-elle un échec ?",
            options: [
              "Oui, car aucun incident n'a été trouvé",
              "Oui, car il aurait fallu chercher des hash connus",
              "Non, si elle produit une règle de détection, une baseline documentée ou révèle une source manquante",
              "Non, mais il faut supprimer les requêtes utilisées",
            ],
            answer: 2,
            explain: "La valeur d'une chasse tient aussi à ce qu'elle laisse derrière elle : détection automatisée, connaissance du normal, amélioration de la collecte. Chercher des hash se situe au bas de la Pyramid of Pain.",
          },
        },
      ],
      keyPoints: [
        "La chasse part d'une hypothèse vérifiable et suppose que l'attaquant a pu échapper aux alertes.",
        "Plus on monte dans la Pyramid of Pain (outils, TTP), plus la détection coûte cher à contourner.",
        "Le stacking et la baseline font émerger les valeurs rares sur l'ensemble du parc.",
        "Chaque chasse se conclut par une capitalisation : règle, baseline ou demande de collecte.",
      ],
      quiz: [
        {
          q: "Selon la Pyramid of Pain, quel indicateur est le plus coûteux à changer pour un attaquant ?",
          options: [
            "Le hash de son malware",
            "L'adresse IP de son serveur C2",
            "Son nom de domaine",
            "Sa façon d'opérer (TTP)",
          ],
          answer: 3,
          explain: "Changer de méthode impose de nouveaux outils, de nouvelles compétences et de nouveaux processus. Un hash se change en recompilant.",
        },
        {
          q: "Qu'est-ce que le stacking en threat hunting ?",
          options: [
            "Regrouper une caractéristique sur tout le parc et examiner les valeurs les plus rares",
            "Empiler plusieurs EDR sur un même poste",
            "Superposer des règles Sigma identiques",
            "Stocker les journaux sur plusieurs disques",
          ],
          answer: 0,
          explain: "Un binaire présent sur 2 machines sur 5 000 mérite un examen ; celui présent partout est probablement légitime. Le terme n'a rien à voir avec le stockage.",
        },
        {
          q: "Un compte utilisateur demande en trois minutes des tickets de service RC4 pour 40 SPN différents. Quelle technique suspectez-vous ?",
          options: [
            "Pass-the-ticket",
            "Kerberoasting",
            "Password spraying",
            "Golden ticket",
          ],
          answer: 1,
          explain: "Demander massivement des tickets de service pour les casser hors ligne est la signature du Kerberoasting. Le password spraying produit des échecs d'authentification, pas des demandes de tickets.",
        },
        {
          q: "Pourquoi un compte leurre (honeytoken) produit-il des alertes très fiables ?",
          options: [
            "Parce qu'il possède les droits d'administrateur du domaine",
            "Parce qu'il est surveillé par l'ANSSI",
            "Parce qu'aucun usage légitime ne le touche : toute interaction est suspecte",
            "Parce qu'il bloque automatiquement l'attaquant",
          ],
          answer: 2,
          explain: "Un leurre n'a pas de baseline à apprendre : son utilisation normale est nulle. Il ne doit surtout pas disposer de vrais privilèges.",
        },
      ],
    },
    // ------------------------------------------------------------------
    {
      id: 'metriques-automatisation',
      title: 'Métriques et automatisation',
      minutes: 14,
      objectives: [
        'Choisir des métriques qui reflètent la capacité réelle de détection et de réponse',
        'Concevoir un playbook SOAR avec des garde-fous',
        'Distinguer ce qui doit être automatisé de ce qui doit rester une décision humaine',
      ],
      blocks: [
        {
          type: 'p',
          text: "Ce qui est mesuré oriente le comportement. Compter les alertes closes pousse à clore vite, pas à bien investiguer. Les métriques utiles mesurent la **vitesse** de détection et de réponse, la **qualité** des règles et la **couverture** de la collecte.",
        },
        {
          type: 'terms',
          items: [
            { term: 'MTTD', def: "Mean Time To Detect : délai moyen entre le début d'une activité malveillante et sa détection." },
            { term: 'MTTA', def: "Mean Time To Acknowledge : délai moyen entre la création d'une alerte et sa prise en charge par un analyste." },
            { term: 'MTTR', def: "Mean Time To Respond (ou Remediate) : délai moyen entre la détection et le confinement ou la résolution ; la définition retenue doit être écrite." },
            { term: 'Dwell time', def: "Temps de présence de l'attaquant dans le système avant sa découverte." },
            { term: 'SOAR', def: "Security Orchestration, Automation and Response : plateforme qui enchaîne automatiquement enrichissement, création de tickets et actions de réponse via les API des outils." },
            { term: 'Playbook', def: "Scénario de traitement d'un type d'incident, décrivant étapes, décisions et actions ; il peut être manuel ou automatisé." },
          ],
        },
        {
          type: 'table',
          head: ['Métrique', 'Ce qu\'elle révèle', 'Piège'],
          rows: [
            ['MTTD', 'Efficacité de la détection', 'Le début réel de l\'attaque n\'est connu qu\'après investigation'],
            ['MTTA', 'Réactivité, dimensionnement de l\'équipe', 'Se dégrade la nuit si on ne mesure qu\'une moyenne globale'],
            ['MTTR', 'Capacité à confiner', 'Une définition floue rend les chiffres incomparables'],
            ['Taux de vrais positifs par règle', 'Qualité des détections', 'Une règle à 0 % peut couvrir un événement rare mais grave'],
            ['Sources actives / attendues', 'Couverture de la collecte', 'Une source active peut envoyer des champs vides'],
            ['Techniques validées par émulation', 'Couverture réelle', 'Ne mesure que ce qui a été testé'],
          ],
        },
        {
          type: 'callout',
          variant: 'info',
          title: 'Le dwell time a fortement baissé',
          text: "Le rapport annuel M-Trends de Mandiant mesure le temps médian de présence des attaquants. Il dépassait 400 jours au début des années 2010 et se compte désormais en jours à quelques semaines. Une partie de cette baisse vient des ransomwares, qui se révèlent d'eux-mêmes : la mesure progresse, sans que toutes les détections soient meilleures.",
        },
        { type: 'h', text: 'Automatiser avec un SOAR' },
        {
          type: 'p',
          text: "Automatisez ce qui est **répétitif et sans risque** : extraction des observables, enrichissement, recherche dans les journaux, création du ticket. Gardez une **validation humaine** pour les actions à fort impact : isoler un serveur de production, désactiver un compte de direction, bloquer un domaine utilisé par un partenaire.",
        },
        {
          type: 'steps',
          title: 'Playbook « courriel suspect signalé »',
          items: [
            { title: 'Réception', text: "Le signalement d'un utilisateur crée automatiquement un ticket." },
            { title: 'Extraction', text: 'URL, pièces jointes (hash), expéditeur, chemin de retour, en-têtes d\'authentification (SPF, DKIM, DMARC).' },
            { title: 'Enrichissement', text: 'Réputation des URL et domaines, recherche du hash, analyse en sandbox privée.' },
            { title: 'Portée', text: 'Recherche des autres destinataires du même message et des clics dans les journaux du proxy.' },
            { title: 'Décision', text: "Si malveillant : purge des boîtes après validation N2, blocage des domaines, réinitialisation et révocation des sessions pour qui a saisi ses identifiants." },
            { title: 'Clôture', text: "Réponse à l'utilisateur qui a signalé, mise à jour des indicateurs, statistiques." },
          ],
        },
        {
          type: 'code',
          lang: 'yaml',
          caption: 'Description simplifiée du même playbook (format générique)',
          code: `playbook: courriel-suspect-signale
declencheur: boite:signalement@entreprise.fr
etapes:
  - extraire: [urls, pieces_jointes_sha256, expediteur, return_path]
  - enrichir:
      urls: [reputation, sandbox_privee]
      pieces_jointes_sha256: [recherche_renseignement]
  - rechercher_boites: { expediteur: "{{expediteur}}", depuis: 72h }
  - decision:
      si: verdict == "malveillant"
      alors:
        - purger_messages: { validation: analyste_n2 }
        - bloquer_domaines: { liste: "{{domaines_malveillants}}", expiration: 30j }
        - chercher_clics_proxy: { urls: "{{urls_malveillantes}}" }
      sinon:
        - clore: { motif: "benin", informer_signaleur: true }`,
        },
        {
          type: 'vuln',
          vuln: {
            id: 'soc-automatisation-sans-garde-fou',
            name: 'Réponse automatisée sans garde-fou',
            severity: 'Moyenne',
            summary: "Le SOAR bloque ou isole automatiquement à partir de données que l'attaquant peut influencer, jusqu'à provoquer lui-même une interruption de service.",
            why: "Les playbooks ont été écrits pour aller vite, sans liste d'actifs protégés, sans validation pour les actions lourdes ni limite de volume. Une adresse IP, un domaine ou un nom de machine tiré d'un journal est traité comme fiable.",
            exploit: "L'attaquant provoque des échecs d'authentification en usurpant l'adresse d'un serveur critique, ou envoie un courriel piégé citant le domaine d'un partenaire : le SOAR bloque lui-même le contrôleur de domaine ou le partenaire.",
            impact: "Déni de service auto-infligé, perte de confiance dans l'automatisation qui finit désactivée.",
            fixes: [
              "Maintenir une liste d'actifs et de domaines qui ne sont jamais bloqués automatiquement (contrôleurs de domaine, passerelles, partenaires critiques).",
              "Exiger une validation humaine pour toute action à fort impact ; automatiser l'enrichissement, pas la décision.",
              "Plafonner le nombre d'actions automatiques par heure et donner une durée d'expiration aux blocages.",
              "Tester chaque playbook en environnement de recette et journaliser toutes ses actions.",
            ],
            detect: "Suivi des actions du SOAR : pics de blocages, blocage d'un actif critique, actions annulées manuellement.",
            refs: ['CWE-20 (Improper Input Validation)'],
          },
        },
        {
          type: 'check',
          question: {
            q: "Quelle action d'un playbook de phishing est la plus adaptée à une exécution entièrement automatique ?",
            options: [
              "L'enrichissement des URL et la recherche des autres destinataires",
              "La désactivation du compte du directeur financier",
              "Le blocage permanent du domaine d'un fournisseur",
              "L'isolement réseau de tous les serveurs",
            ],
            answer: 0,
            explain: "L'enrichissement et la recherche ne modifient rien et font gagner du temps. Les trois autres actions ont un impact métier fort et doivent être validées par un humain.",
          },
        },
      ],
      keyPoints: [
        "MTTD, MTTA et MTTR doivent avoir une définition écrite et être suivis par tranche horaire.",
        "La qualité se mesure par règle (taux de vrais positifs) et la couverture par émulation.",
        "Automatiser l'enrichissement et la recherche ; garder une validation humaine pour les actions à fort impact.",
        "Un playbook automatisé a besoin de garde-fous : actifs protégés, plafonds, expiration des blocages.",
      ],
      quiz: [
        {
          q: "Un SOC affiche un MTTA moyen de 6 minutes, mais un incident survenu un dimanche à 3 h a été pris en charge après 9 heures. Quel est le problème de mesure ?",
          options: [
            "Le MTTA n'a aucun rapport avec la prise en charge",
            "La moyenne globale masque les écarts selon les tranches horaires",
            "Il faudrait mesurer le MTTD à la place",
            "Les incidents du week-end ne comptent pas",
          ],
          answer: 1,
          explain: "Une moyenne écrase les cas extrêmes ; mesurer par tranche horaire, et regarder les percentiles, révèle l'absence de couverture la nuit. Le MTTD mesure autre chose : le délai de détection.",
        },
        {
          q: "Que mesure le MTTD ?",
          options: [
            "Le temps de traitement d'un ticket",
            "Le délai entre la détection et la résolution",
            "Le délai entre le début de l'activité malveillante et sa détection",
            "Le nombre de détections par jour",
          ],
          answer: 2,
          explain: "Mean Time To Detect porte sur la phase avant détection. Le délai entre détection et résolution relève du MTTR.",
        },
        {
          q: "Un playbook SOAR bloque automatiquement toute adresse IP qui produit plus de 50 échecs d'authentification. Quel risque introduit-il ?",
          options: [
            "Aucun, c'est la meilleure pratique",
            "Il ralentit le SIEM",
            "Il empêche la journalisation des échecs",
            "Un attaquant peut provoquer le blocage d'un serveur légitime en usurpant ou en provoquant ses échecs d'authentification",
          ],
          answer: 3,
          explain: "Sans liste d'actifs protégés, l'automatisation devient une arme de déni de service. Il faut exclure les systèmes critiques et faire valider les blocages lourds.",
        },
        {
          q: "Pourquoi le nombre d'alertes closes par analyste est-il une mauvaise métrique principale ?",
          options: [
            "Il incite à clore vite plutôt qu'à investiguer correctement",
            "Il est impossible à calculer",
            "Il est imposé par la réglementation",
            "Il mesure uniquement le travail du N3",
          ],
          answer: 0,
          explain: "Une métrique de volume récompense la rapidité au détriment de la qualité et favorise les clôtures sans analyse. Elle se calcule facilement, d'où sa popularité.",
        },
      ],
    },
  ],
  exam: [
    {
      q: "Un lundi matin, vous découvrez que des serveurs ont été chiffrés pendant le week-end. Le SIEM contenait des alertes critiques dès le samedi 22 h, jamais traitées. Quelle est la cause racine à corriger en priorité ?",
      options: [
        "Le manque de règles de détection",
        "L'absence d'astreinte et de procédure d'escalade hors des heures ouvrées",
        "La taille du journal Security",
        "L'absence de Sysmon sur les serveurs",
      ],
      answer: 1,
      explain: "La détection a fonctionné ; c'est la chaîne de décision qui a échoué. Ajouter des règles produirait seulement plus d'alertes non lues.",
    },
    {
      q: "Lors d'une enquête, vous constatez que les événements du contrôleur de domaine ne remontent qu'à 9 heures alors que l'intrusion date d'il y a trois semaines. Qu'est-ce qui aurait évité cette perte ?",
      options: [
        "Un antivirus sur le contrôleur de domaine",
        "Un mot de passe administrateur plus long",
        "La centralisation en temps réel des journaux avec une rétention adaptée",
        "Le passage du journal en mode circulaire",
      ],
      answer: 2,
      explain: "Le journal local tourne en quelques heures sur un contrôleur actif. Le mode circulaire est précisément ce qui écrase les anciens événements.",
    },
    {
      q: "Un événement 1102 arrive dans le SIEM pour un serveur applicatif, sans opération de maintenance prévue. Quelle est la bonne réaction ?",
      options: [
        "Traiter comme un incident probable : un attaquant efface ses traces sur ce serveur",
        "Ignorer : la rotation normale du journal génère cet événement",
        "Agrandir le journal du serveur et clore",
        "Redémarrer le serveur pour relancer la journalisation",
      ],
      answer: 0,
      explain: "1102 signale un effacement volontaire du journal Security, pas une rotation. Les événements déjà centralisés permettent d'analyser ce qui précède l'effacement.",
    },
    {
      q: "Vous devez détecter l'usage de Mimikatz. Quelle approche est la plus durable ?",
      options: [
        "Bloquer le hash de la dernière version publique",
        "Rechercher le nom de fichier mimikatz.exe",
        "Bloquer l'adresse IP du site de téléchargement",
        "Détecter l'accès en lecture à la mémoire de LSASS par des processus non autorisés (Sysmon 10, télémétrie EDR)",
      ],
      answer: 3,
      explain: "Le comportement (lire LSASS) reste le même quels que soient l'outil, son nom ou son hash. Un fichier renommé ou recompilé échappe aux trois autres approches.",
    },
    {
      q: "Une règle Sigma sur PsExec génère 200 alertes par jour, toutes dues à l'outil de déploiement de l'équipe informatique. Que faites-vous ?",
      options: [
        "Désactiver la règle car elle ne produit que du bruit",
        "Exclure tous les comptes du groupe « Admins du domaine »",
        "Exclure précisément le serveur de déploiement, son compte de service et le binaire signé, documenter l'exclusion avec une date de revue",
        "Baisser la sévérité de la règle à « informational »",
      ],
      answer: 2,
      explain: "L'exclusion étroite conserve la détection de PsExec partout ailleurs. Exclure un groupe d'administration entier crée précisément l'angle mort qu'un attaquant exploitera après avoir volé un tel compte.",
    },
    {
      q: "Le SIEM ne reçoit plus aucun événement d'un serveur de fichiers depuis 40 minutes, alors que le serveur répond normalement au réseau. Quelle hypothèse ne faut-il pas écarter ?",
      options: [
        "Le serveur est éteint",
        "Le service de journalisation a été arrêté ou l'agent neutralisé par un attaquant",
        "Le SIEM a atteint sa capacité maximale pour toutes les sources",
        "Il n'y a eu aucune activité sur le serveur",
      ],
      answer: 1,
      explain: "Un serveur actif produit toujours des événements ; un silence soudain alors qu'il répond est un signal d'aveuglement volontaire. Un serveur éteint ne répondrait pas au réseau.",
    },
    {
      q: "Dans les journaux d'un serveur, vous observez un 4624 de type 9 pour un compte d'administration. Que signifie ce type ?",
      options: [
        "Une session RDP",
        "Un déverrouillage d'écran",
        "Un service qui démarre",
        "Une session lancée avec d'autres identifiants pour les accès réseau (`runas /netonly`), technique aussi utilisée pour réutiliser des identifiants volés",
      ],
      answer: 3,
      explain: "Le type 9 (NewCredentials) apparaît avec `runas /netonly` et certains outils d'attaque qui injectent des identifiants volés. Le RDP correspond au type 10.",
    },
    {
      q: "Votre équipe veut démarrer le threat hunting. Quelle hypothèse est formulée correctement ?",
      options: [
        "« Il y a peut-être des pirates »",
        "« Un attaquant utilise des tâches planifiées créées hors des heures ouvrées pour lancer des binaires depuis des répertoires utilisateurs sur nos serveurs »",
        "« Il faut vérifier tous les journaux »",
        "« Notre antivirus est-il à jour ? »",
      ],
      answer: 1,
      explain: "Une hypothèse de chasse est précise et vérifiable : elle désigne un comportement, un périmètre et donc les données à examiner. Les autres formulations ne peuvent pas être confirmées ni infirmées.",
    },
    {
      q: "Un éditeur vous présente une carte ATT&CK avec 85 % de couverture. Quelle question posez-vous en premier ?",
      options: [
        "Quelles sources de données ces règles exigent-elles, sont-elles collectées chez nous, et quelles techniques ont été validées par émulation ?",
        "Quelle est la couleur utilisée pour les techniques non couvertes ?",
        "Combien de règles sont livrées au total ?",
        "La carte est-elle exportable en PDF ?",
      ],
      answer: 0,
      explain: "Une règle sans la donnée qu'elle attend ne détecte rien, et seule l'émulation prouve le déclenchement. Le nombre de règles ne dit rien de leur efficacité.",
    },
    {
      q: "Un analyste N1 clôt en moyenne 180 alertes par poste de 8 heures, dont 70 % en moins de 30 secondes. Que révèle cette situation ?",
      options: [
        "Une équipe très efficace qu'il faut récompenser",
        "Un SIEM sous-dimensionné",
        "Une alert fatigue : règles trop bruyantes, clôtures sans investigation, risque de manquer une vraie attaque",
        "Une rétention de journaux insuffisante",
      ],
      answer: 2,
      explain: "Moins de 30 secondes ne permet pas d'investiguer : les alertes sont closes par réflexe. Il faut refondre les règles à faible taux de vrais positifs et regrouper les alertes en incidents.",
    },
    {
      q: "Un playbook SOAR isole automatiquement tout poste sur lequel l'EDR détecte un outil de prise de main à distance. Un lundi, 300 postes du support informatique sont isolés. Quel garde-fou manquait ?",
      options: [
        "Un SIEM plus rapide",
        "Un EDR d'un autre éditeur",
        "Un MTTD plus court",
        "La prise en compte des outils et populations autorisés, un plafond d'actions automatiques et une validation humaine au-delà d'un seuil",
      ],
      answer: 3,
      explain: "Le playbook a agi sans contexte métier ni limite de volume : il a provoqué l'interruption de service. Un outil plus rapide n'aurait fait qu'accélérer l'erreur.",
    },
    {
      q: "Pour tester vos nouvelles règles, un collègue propose de lancer des outils d'attaque sur le réseau de production un vendredi soir, sans prévenir personne. Que répondez-vous ?",
      options: [
        "Il faut une autorisation écrite, un périmètre défini et une information des équipes concernées ; sinon l'action est illégale et peut déclencher une crise",
        "C'est une bonne idée car le test sera réaliste",
        "Il suffit de prévenir le SOC par messagerie instantanée",
        "Il faut le faire uniquement sur les postes de la direction",
      ],
      answer: 0,
      explain: "Sans autorisation écrite, le test relève des articles 323-1 et suivants du Code pénal et peut être pris pour une vraie attaque. Un message informel ne vaut pas mandat.",
    },
  ],
};

export default mod;
