import type { Module } from '../types';

const mod: Module = {
  id: 'ics',
  title: 'Systèmes industriels (ICS/SCADA)',
  tagline: "Quand une cyberattaque ouvre des disjoncteurs, détruit des centrifugeuses ou neutralise un système de sûreté.",
  description:
    "Les systèmes de contrôle industriels pilotent l'électricité, l'eau, la chimie et les usines. Conçus pour la disponibilité et la sûreté, longtemps isolés, ils reposent sur des protocoles sans authentification et des équipements qui durent des décennies. Ce module couvre l'architecture (modèle de Purdue), les protocoles, les attaques qui ont fait date (Stuxnet, Ukraine, Triton, Colonial Pipeline), les contraintes propres à l'OT et la défense selon l'IEC 62443 et le cadre français.",
  category: 'Systèmes embarqués',
  level: 'Avancé',
  icon: 'factory',
  accent: '#fb923c',
  order: 11,
  prerequisites: ['Réseaux TCP/IP et segmentation', 'Notions de gestion des risques'],
  lessons: [
    // ------------------------------------------------------------------
    {
      id: 'architecture-ics',
      title: "Architecture d'un système industriel",
      minutes: 16,
      objectives: [
        "Identifier les composants d'un système de contrôle industriel et leur rôle",
        "Situer chaque composant dans le modèle de Purdue",
        "Comprendre les risques de la convergence IT/OT",
      ],
      blocks: [
        {
          type: 'p',
          text: "Un système de contrôle industriel (ICS) mesure un procédé physique, décide et agit : ouvrir une vanne, démarrer une pompe, déclencher un disjoncteur. L'informatique de gestion (IT) manipule des données ; la technologie opérationnelle (OT) manipule de la matière et de l'énergie. Une erreur ou une attaque y a des conséquences physiques.",
        },
        {
          type: 'terms',
          items: [
            { term: 'PLC / automate programmable', def: "Calculateur industriel robuste qui exécute en boucle un programme de commande : lecture des entrées, calcul, écriture des sorties, en quelques millisecondes." },
            { term: 'RTU (Remote Terminal Unit)', def: "Équipement de terrain distant qui remonte mesures et états et exécute les ordres d'un centre de conduite, typique des réseaux électriques, gaziers ou d'eau." },
            { term: 'HMI (Human-Machine Interface)', def: "Interface de supervision où l'opérateur visualise le procédé et envoie des commandes." },
            { term: 'SCADA', def: "Supervisory Control and Data Acquisition : système de supervision et d'acquisition de données à l'échelle d'un site ou d'un réseau étendu." },
            { term: 'DCS', def: "Distributed Control System : système de contrôle-commande intégré d'un procédé continu (raffinerie, centrale)." },
            { term: 'Historian', def: "Base de données temporelle qui archive les mesures du procédé ; souvent répliquée vers l'IT pour l'analyse." },
            { term: "Station d'ingénierie", def: "Poste qui programme et configure les automates. C'est la cible la plus précieuse pour un attaquant." },
            { term: 'SIS (Safety Instrumented System)', def: "Système instrumenté de sécurité, indépendant du contrôle, qui met le procédé en état sûr en cas de dérive dangereuse." },
          ],
        },
        { type: 'h', text: 'Le modèle de Purdue' },
        {
          type: 'table',
          head: ['Niveau', 'Contenu', 'Exemples'],
          rows: [
            ['4-5 : Entreprise', 'Informatique de gestion, Internet', 'ERP, messagerie, postes bureautiques'],
            ['3,5 : DMZ industrielle', 'Zone tampon entre IT et OT', "Réplique de l'historian, serveur de rebond, serveur de mises à jour"],
            ['3 : Opérations du site', 'Gestion de production', 'Historian, MES, serveurs de domaine OT'],
            ['2 : Supervision', 'Conduite du procédé', 'HMI, serveurs SCADA, stations d\'ingénierie'],
            ['1 : Contrôle de base', 'Commande en temps réel', 'Automates, RTU, contrôleurs du DCS, SIS'],
            ['0 : Procédé', 'Monde physique', 'Capteurs, actionneurs, variateurs, vannes'],
          ],
        },
        {
          type: 'p',
          text: "Le modèle de Purdue, issu des travaux de l'université Purdue dans les années 1990 et repris par l'ISA-95, sert de référence pour segmenter : aucun flux direct entre les niveaux 4 et 2, tout passe par la DMZ du niveau 3,5. Les usages modernes (cloud, maintenance à distance, IIoT) le bousculent, mais son principe de couches reste la base de la défense.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'ics-flat-it-ot',
            name: 'Réseau IT et OT non séparés',
            severity: 'Critique',
            summary: "Les postes bureautiques peuvent joindre directement les HMI, stations d'ingénierie ou automates, sans DMZ ni filtrage.",
            why: "Les besoins de remontée de données (production, qualité, facturation) ont été satisfaits par des liaisons directes ajoutées au fil des années. Le réseau OT, d'abord isolé, s'est connecté sans que l'architecture soit repensée.",
            exploit: "L'attaquant compromet un poste bureautique par hameçonnage (phishing), découvre le réseau industriel et l'atteint directement : prise de contrôle d'une HMI, téléversement d'un programme dans un automate, ou propagation d'un rançongiciel (ransomware) jusqu'aux serveurs SCADA.",
            impact: "Arrêt de production, manipulation du procédé, dégâts matériels, risques pour les personnes.",
            fixes: [
              "Créer une DMZ industrielle (niveau 3,5) : aucun flux direct entre IT et OT, uniquement des services relais (réplique d'historian, serveur de rebond).",
              "Pare-feu en liste blanche entre zones, flux documentés et justifiés ; diode de données pour les remontées à sens unique quand le niveau de criticité l'exige.",
              "Comptes et domaine Active Directory distincts pour l'OT, sans relation d'approbation vers le domaine IT.",
              "Cartographier les flux réels avant toute segmentation pour ne pas interrompre la production.",
            ],
            detect: "Sonde passive qui repère des connexions d'adresses IT vers des protocoles industriels ; revue régulière des règles des pare-feu.",
            refs: ['IEC 62443-3-2', 'MITRE ATT&CK for ICS T0886', 'CWE-923'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Aciérie allemande, rapport du BSI, 2014',
          text: "Le rapport annuel 2014 de l'office fédéral allemand de la sécurité de l'information (BSI) décrit une attaque contre une aciérie : hameçonnage ciblé sur le réseau bureautique, puis progression vers le réseau de production. Des composants de contrôle tombent en panne, un haut-fourneau ne peut pas être arrêté de manière contrôlée, ce qui entraîne d'importants dégâts matériels. C'est l'un des premiers cas publics de dommage physique dû à une attaque partie de l'IT.",
        },
        {
          type: 'check',
          question: {
            q: "Dans quel niveau du modèle de Purdue placer un serveur de rebond utilisé par les mainteneurs externes ?",
            options: [
              "Niveau 1, au plus près des automates",
              "Niveau 3,5, dans la DMZ industrielle",
              "Niveau 4, sur le réseau bureautique",
              "Niveau 3, avec les serveurs SCADA",
            ],
            answer: 1,
            explain: "La DMZ industrielle accueille les services d'échange entre IT, extérieur et OT. Au niveau 1, le serveur exposerait directement les automates ; au niveau 3, il ouvrirait un accès externe au cœur de l'exploitation ; au niveau 4, il dépendrait du réseau bureautique.",
          },
        },
      ],
      keyPoints: [
        "Un ICS combine capteurs et actionneurs (niveau 0), automates et RTU (1), supervision (2), opérations (3).",
        "La station d'ingénierie et le SIS sont les cibles les plus critiques.",
        "Le modèle de Purdue impose une DMZ entre IT et OT : aucun flux direct.",
        "La convergence IT/OT fait de l'hameçonnage bureautique une porte vers le procédé physique.",
      ],
      quiz: [
        {
          q: "Quel composant exécute en boucle la logique de commande d'une machine ?",
          options: [
            "L'historian de production",
            "La HMI de l'opérateur",
            "L'automate programmable",
            "Le serveur SCADA",
          ],
          answer: 2,
          explain: "L'automate programmable (PLC) lit ses entrées, calcule et écrit ses sorties en continu. La HMI et le serveur SCADA supervisent et transmettent les ordres de l'opérateur, l'historian archive les mesures.",
        },
        {
          q: "Pourquoi la station d'ingénierie est-elle une cible prioritaire ?",
          options: [
            "Elle stocke les données de paie et de production du site",
            "Elle peut modifier et téléverser le programme des automates",
            "Elle est exposée sur Internet pour la télémaintenance",
            "Elle héberge le SIS et l'ensemble de sa logique de mise en sécurité",
          ],
          answer: 1,
          explain: "Depuis la station d'ingénierie, on téléverse et modifie la logique des automates. Elle n'héberge pas le SIS, qui est un système distinct, et n'a pas vocation à être exposée sur Internet.",
        },
        {
          q: "Quel est le rôle d'un SIS ?",
          options: [
            "Archiver les mesures pour les analyses de sûreté",
            "Optimiser la régulation pour éviter les dérives du procédé",
            "Afficher les alarmes de sûreté à l'opérateur en salle",
            "Mettre le procédé en état sûr, indépendamment du contrôle",
          ],
          answer: 3,
          explain: "Le SIS est la dernière barrière instrumentée contre l'accident : il met le procédé en état sûr en cas de dérive dangereuse. Son indépendance vis-à-vis du contrôle, qui assure la régulation, est essentielle.",
        },
        {
          q: "Une usine réplique son historian vers l'IT par une connexion directe du réseau bureautique au serveur du niveau 3. Quelle amélioration proposez-vous ?",
          options: [
            "Placer une réplique de l'historian en DMZ, alimentée depuis l'OT",
            "Chiffrer la connexion directe de l'IT vers l'historian en TLS",
            "Ajouter un antivirus et un EDR sur le serveur hébergeant l'historian",
            "Déplacer l'historian au niveau 1, au plus près des automates",
          ],
          answer: 0,
          explain: "La réplique en DMZ supprime tout flux entrant de l'IT vers l'OT ; l'IT ne consulte que la réplique. Chiffrer ou protéger le serveur laisse subsister le flux entrant, et rapprocher l'historian des automates aggraverait l'exposition.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: 'protocoles-industriels',
      title: 'Protocoles industriels sans sécurité',
      minutes: 16,
      objectives: [
        "Comprendre pourquoi Modbus, DNP3 et S7 n'authentifient pas les commandes",
        "Lire une requête Modbus/TCP",
        "Savoir ce qu'apporte OPC UA et comment le configurer correctement",
      ],
      blocks: [
        {
          type: 'p',
          text: "La plupart des protocoles industriels datent d'une époque où les liaisons étaient série, isolées et physiquement protégées. Ils ont été portés sur TCP/IP sans ajout de sécurité : **toute machine qui peut joindre l'automate peut lui donner des ordres**.",
        },
        {
          type: 'table',
          head: ['Protocole', 'Origine', 'Port', 'Authentification native', 'Évolution sécurisée'],
          rows: [
            ['Modbus/TCP', 'Modicon, 1979 (série)', 'TCP 502', 'Aucune', 'Modbus/TCP Security (TLS, port 802), peu déployé'],
            ['DNP3', 'Années 1990, distribution électrique et eau en Amérique du Nord', 'TCP 20000', 'Aucune à l\'origine', 'Secure Authentication (IEEE 1815)'],
            ['IEC 60870-5-104', 'Réseaux électriques (Europe)', 'TCP 2404', 'Aucune', 'IEC 62351'],
            ['S7comm', 'Siemens', 'TCP 102', 'Protection par mot de passe optionnelle, longtemps faible', 'S7comm-plus avec protections renforcées sur les gammes récentes'],
            ['EtherNet/IP (CIP)', 'ODVA', 'TCP 44818', 'Aucune', 'CIP Security'],
            ['OPC UA', 'OPC Foundation, IEC 62541', 'TCP 4840', 'Oui : certificats, signature, chiffrement', 'Conçu avec la sécurité'],
          ],
        },
        {
          type: 'code',
          lang: 'text',
          caption: "Requête Modbus/TCP « écrire un registre » (code fonction 0x06) : aucun champ d'authentification",
          code: `En-tête MBAP                         | PDU
Transaction | Protocole | Longueur | Unité | Fonction | Registre | Valeur
  00 01     |  00 00    |  00 06   |  01   |   06     |  00 0A   | 01 F4

Signification : écrire 500 (0x01F4) dans le registre 10 de l'esclave 1.
Codes fonction usuels : 0x01 lire bobines, 0x03 lire registres,
0x05 écrire une bobine, 0x06 écrire un registre, 0x10 écrire plusieurs registres.`,
        },
        {
          type: 'callout',
          variant: 'danger',
          title: "Ne jamais balayer activement un réseau OT en production",
          text: "Un balayage de ports agressif ou une requête mal formée peut figer un automate ancien et arrêter un procédé. L'inventaire se fait par écoute passive ou avec des outils prévus pour l'OT, en accord avec l'exploitant et en fenêtre de maintenance. Les tests d'intrusion exigent une autorisation écrite (articles 323-1 et suivants du Code pénal) et, idéalement, un banc de test représentatif.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'ics-modbus-no-auth',
            name: "Commandes industrielles non authentifiées (Modbus, DNP3, S7…)",
            severity: 'Critique',
            summary: "Un automate exécute toute commande d'écriture ou de programmation reçue par le réseau, quelle que soit la machine émettrice.",
            why: "Ces protocoles ont été conçus pour des liaisons série fermées où seul le maître légitime était physiquement raccordé. Le passage à Ethernet a supprimé l'isolement sans ajouter d'authentification, et les automates installés ne prennent souvent pas en charge les versions sécurisées.",
            exploit: "Depuis n'importe quelle machine du segment (poste compromis, ordinateur portable d'un prestataire), l'attaquant écrit des registres (consignes, seuils), force des sorties, arrête l'automate ou téléverse un nouveau programme.",
            impact: "Manipulation du procédé, arrêt de production, dégâts matériels, risque pour les personnes si le SIS est contourné.",
            fixes: [
              "Segmenter : seuls les serveurs SCADA et stations d'ingénierie autorisés peuvent joindre les automates (pare-feu en liste blanche par adresse et protocole).",
              "Pare-feu industriel à inspection protocolaire qui n'autorise que les codes fonction de lecture depuis certaines sources et bloque l'écriture et la programmation.",
              "Activer les protections disponibles sur l'automate : mot de passe de programmation, mode « RUN » verrouillé, sélecteur physique sur la position d'exploitation.",
              "Migrer vers les versions sécurisées (OPC UA, DNP3-SA, CIP Security) lors du renouvellement des équipements.",
            ],
            detect: "Sonde passive qui alerte sur toute écriture ou téléversement de programme depuis une source inattendue ou hors fenêtre de maintenance.",
            refs: ['CWE-306', 'MITRE ATT&CK for ICS T0855', 'MITRE ATT&CK for ICS T0843', 'MITRE ATT&CK for ICS T0836'],
          },
        },
        { type: 'h', text: 'OPC UA : la sécurité, à condition de la configurer' },
        {
          type: 'list',
          items: [
            "**Modes de sécurité** : None, Sign, SignAndEncrypt. Seuls les deux derniers protègent les échanges.",
            "**Politiques** : préférer Basic256Sha256 ou les politiques plus récentes ; les politiques Basic128Rsa15 et Basic256 sont dépréciées.",
            "**Certificats d'application** : chaque client et serveur possède un certificat X.509 ; la liste de confiance doit être gérée, pas acceptée automatiquement.",
            "**Authentification des utilisateurs** : refuser les sessions anonymes, utiliser nom d'utilisateur et mot de passe ou certificats, et des rôles.",
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'ics-opcua-security-none',
            name: 'Serveur OPC UA configuré sans sécurité',
            severity: 'Élevée',
            summary: "Le serveur OPC UA accepte le mode de sécurité None, les sessions anonymes ou tout certificat client présenté.",
            why: "La mise en service est plus simple sans gestion de certificats ; les valeurs par défaut de démonstration restent en production, ou les certificats sont acceptés automatiquement pour éviter des interruptions.",
            exploit: "Un client quelconque se connecte, parcourt l'espace d'adresses et lit ou écrit des variables du procédé, ou intercepte et modifie des échanges non signés.",
            impact: "Le protocole censé apporter la sécurité se comporte comme Modbus : lecture et écriture libres.",
            fixes: [
              "Désactiver le mode None et n'exposer que des points de terminaison SignAndEncrypt avec une politique non dépréciée.",
              "Gérer explicitement la liste des certificats de confiance ; désactiver l'acceptation automatique.",
              "Interdire les sessions anonymes et attribuer des rôles en moindre privilège.",
            ],
            detect: "Inventaire des points de terminaison annoncés par chaque serveur (GetEndpoints) et alerte sur toute session anonyme ou en mode None.",
            refs: ['CWE-1188', 'CWE-306', 'IEC 62541'],
          },
        },
        {
          type: 'check',
          question: {
            q: "Une sonde observe des requêtes Modbus de code fonction 0x10 depuis un poste bureautique vers un automate. Que signifient-elles ?",
            options: [
              "Une lecture de plusieurs registres de maintien",
              "Une écriture de plusieurs registres de maintien",
              "Une écriture d'un seul registre de maintien",
              "Une lecture de l'identification de l'équipement",
            ],
            answer: 1,
            explain: "0x10 (Write Multiple Registers) écrit plusieurs registres : modification de consignes ou de paramètres, donc alerte majeure depuis un poste bureautique. 0x03 lit des registres de maintien, 0x06 écrit un seul registre, 0x2B lit l'identification de l'équipement.",
          },
        },
      ],
      keyPoints: [
        "Modbus, DNP3, IEC 104, S7comm et EtherNet/IP ont été conçus sans authentification : joindre l'automate suffit pour le commander.",
        "En OT, le balayage actif peut arrêter un procédé : inventaire passif et autorisation écrite.",
        "Segmentation et pare-feu à inspection protocolaire compensent l'absence de sécurité des protocoles.",
        "OPC UA apporte certificats, signature et chiffrement, mais seulement s'il est configuré en SignAndEncrypt sans session anonyme.",
      ],
      quiz: [
        {
          q: "Quel port TCP est associé à Modbus/TCP ?",
          options: [
            "TCP 102",
            "TCP 502",
            "TCP 4840",
            "TCP 20000",
          ],
          answer: 1,
          explain: "Modbus/TCP utilise le port 502. Le port 102 correspond à S7comm, 4840 à OPC UA, 20000 à DNP3.",
        },
        {
          q: "Pourquoi l'ajout d'un pare-feu classique filtrant par port ne suffit-il pas toujours à protéger un automate Modbus ?",
          options: [
            "Il ne peut pas analyser le trafic Modbus, qui est chiffré",
            "Il ajoute une latence incompatible avec la boucle de commande des automates",
            "Il autorise ou bloque tout le port 502, lecture comme écriture",
            "Il ne filtre que l'UDP, alors que Modbus/TCP utilise TCP",
          ],
          answer: 2,
          explain: "Un pare-feu à inspection protocolaire peut autoriser la lecture et bloquer l'écriture ; un filtrage par port est tout ou rien. Modbus circule en clair, et un pare-feu classique filtre bien TCP.",
        },
        {
          q: "Un serveur OPC UA annonce trois points de terminaison : None, Sign, SignAndEncrypt. Que faites-vous ?",
          options: [
            "Supprimer None et n'accepter que SignAndEncrypt, certificats gérés",
            "Rien : les clients négocient d'eux-mêmes le mode le plus sûr",
            "Supprimer SignAndEncrypt, qui ralentit les échanges cycliques",
            "Garder None mais restreindre l'accès par adresse IP source",
          ],
          answer: 0,
          explain: "Tant que None existe, un attaquant peut l'utiliser. Laisser le choix au client revient à laisser le choix à l'attaquant, et un filtrage par adresse se contourne depuis un poste autorisé.",
        },
        {
          q: "Pourquoi les automates installés ne passent-ils pas simplement aux versions sécurisées des protocoles ?",
          options: [
            "Elles imposent un chiffrement que la réglementation interdit en OT",
            "Elles allongent le temps de cycle au-delà de celui de la boucle de commande",
            "Elles n'existent que pour OPC UA, ni pour Modbus ni pour DNP3",
            "Le parc ancien ne les gère pas, et son remplacement prend des décennies",
          ],
          answer: 3,
          explain: "Le parc installé dure des décennies ; la migration se fait au renouvellement. D'où l'importance des mesures compensatoires réseau. Des versions sécurisées existent (Modbus/TCP Security, DNP3 Secure Authentication, OPC UA) et aucune réglementation n'interdit le chiffrement.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: 'attaques-majeures',
      title: 'Les attaques qui ont fait date',
      minutes: 20,
      objectives: [
        "Reconstituer les chaînes d'attaque de Stuxnet, de l'Ukraine 2015 et 2016, de Triton et de Colonial Pipeline",
        "Identifier pour chacune la faiblesse exploitée et la mesure qui l'aurait limitée",
      ],
      blocks: [
        {
          type: 'p',
          text: "Ces cas forment la culture commune de la sécurité industrielle. Ils montrent une progression : du sabotage d'un procédé précis à l'attaque d'un réseau électrique, puis à la neutralisation d'un système de sûreté, et enfin à l'arrêt d'une infrastructure par simple précaution après une attaque informatique classique.",
        },
        {
          type: 'steps',
          title: 'Stuxnet (découvert en 2010)',
          items: [
            { title: 'Introduction', text: "Propagation par clés USB et réseaux locaux dans un environnement isolé d'Internet, avec quatre vulnérabilités Windows inconnues (zero-day), dont la faille des raccourcis LNK (CVE-2010-2568), et des pilotes signés avec des certificats volés." },
            { title: 'Ciblage', text: "Recherche des stations équipées des logiciels Siemens Step 7 et WinCC et d'une configuration précise : automates S7-315 et S7-417 pilotant des variateurs de fréquence en cascade." },
            { title: 'Sabotage', text: "Modification du programme des automates pour faire varier la vitesse des centrifugeuses d'enrichissement d'uranium de Natanz (Iran) hors de leur plage nominale, provoquant usure et casse." },
            { title: 'Dissimulation', text: "Un rootkit (code de dissimulation) sur l'automate masquait le code modifié aux outils d'ingénierie, et des valeurs normales enregistrées étaient rejouées aux opérateurs et aux protections." },
          ],
        },
        {
          type: 'p',
          text: "Stuxnet est découvert en juin 2010 par la société biélorusse VirusBlokAda. Il est largement attribué par la presse aux États-Unis et à Israël, sans reconnaissance officielle. Sa leçon : l'isolement d'Internet (air gap) ne protège pas d'un attaquant qui passe par les supports amovibles et la chaîne d'approvisionnement.",
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Ukraine, 23 décembre 2015',
          text: "Trois distributeurs d'électricité ukrainiens subissent une attaque coordonnée : environ 225 000 clients privés de courant pendant une à six heures. Les attaquants, attribués au groupe Sandworm, étaient entrés des mois plus tôt par des documents Office piégés (BlackEnergy 3), avaient volé des identifiants, puis utilisé le VPN et les outils de conduite existants pour ouvrir les disjoncteurs à distance. Ils ont ensuite effacé des postes (KillDisk), rendu inutilisables des convertisseurs série-Ethernet par un micrologiciel corrompu et saturé le centre d'appels pour gêner la reprise.",
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Ukraine, 17 décembre 2016 : Industroyer',
          text: "Une sous-station de transport près de Kiev est mise hors tension pendant environ une heure. Le logiciel malveillant Industroyer (aussi appelé CrashOverride), analysé par ESET et Dragos en 2017, parle directement les protocoles du réseau électrique : IEC 60870-5-101, IEC 60870-5-104, IEC 61850 et OPC DA. Il comprenait un module de déni de service contre des relais de protection Siemens SIPROTEC (CVE-2015-5374). Une variante, Industroyer2, a été déjouée en Ukraine en avril 2022.",
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Triton / Trisis, 2017',
          text: "Dans une usine pétrochimique en Arabie saoudite, des attaquants atteignent la station d'ingénierie du système de sûreté Triconex de Schneider Electric. Ils utilisent le protocole TriStation pour implanter un code malveillant dans les contrôleurs, en exploitant une faille du micrologiciel. Une erreur de leur part déclenche la mise en sécurité de l'usine, ce qui révèle l'attaque. C'est la première attaque publique visant délibérément un **SIS**, la barrière qui protège des vies. FireEye l'a reliée en 2018 à un institut de recherche russe, le CNIIHM.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'ics-sis-program-mode',
            name: 'Système de sûreté accessible et modifiable depuis le réseau',
            severity: 'Critique',
            summary: "Le SIS est relié au réseau de contrôle et son sélecteur reste en position de programmation, ce qui permet de modifier sa logique à distance.",
            why: "Pour faciliter la maintenance et le diagnostic, le SIS a été interconnecté au réseau de contrôle et le sélecteur physique laissé sur « PROGRAM ». L'indépendance entre contrôle et sûreté, principe de base de l'IEC 61511, n'est plus garantie.",
            exploit: "Depuis une station d'ingénierie compromise, l'attaquant téléverse une logique modifiée dans le SIS pour qu'il ne déclenche plus, puis agit sur le procédé via le système de contrôle.",
            impact: "Perte de la dernière barrière contre l'explosion, l'incendie ou la fuite toxique : risque pour les vies humaines.",
            fixes: [
              "Laisser le sélecteur physique des contrôleurs SIS en position « RUN » et n'autoriser la programmation que pendant une intervention encadrée.",
              "Isoler le réseau SIS du contrôle et de l'IT ; ne remonter que des informations de lecture par un canal contrôlé ou unidirectionnel.",
              "Station d'ingénierie SIS dédiée, hors domaine, éteinte ou déconnectée hors intervention.",
              "Surveiller toute communication TriStation ou équivalente et alerter sur chaque changement de logique.",
            ],
            detect: "Alerte sur la position du sélecteur, sur toute session de programmation du SIS et sur les déclenchements inexpliqués (l'incident Triton a été repéré par des arrêts intempestifs).",
            refs: ['MITRE ATT&CK for ICS T0880', 'MITRE ATT&CK for ICS T0843', 'IEC 61511', 'IEC 62443-3-3'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Colonial Pipeline, mai 2021',
          text: "Le rançongiciel DarkSide chiffre une partie de l'informatique de gestion de Colonial Pipeline, qui transporte une part importante des carburants de la côte Est des États-Unis. L'accès initial : le mot de passe d'un ancien compte VPN, sans authentification multifacteur. Les systèmes OT n'ont pas été chiffrés, mais l'entreprise arrête l'oléoduc pendant environ cinq jours, faute de pouvoir facturer et par crainte d'une propagation. Une rançon de 75 bitcoins est versée ; le département de la Justice en récupère une partie. Pénuries et achats de panique touchent plusieurs États.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'ics-remote-access-no-mfa',
            name: "Accès distant sans authentification multifacteur",
            severity: 'Critique',
            summary: "Un VPN ou un outil de prise de main à distance donnant accès au réseau d'entreprise ou industriel n'exige qu'un mot de passe.",
            why: "Comptes de prestataires et comptes anciens jamais désactivés, mots de passe réutilisés et retrouvés dans des fuites, multifacteur jugé contraignant pour les astreintes.",
            exploit: "L'attaquant obtient un mot de passe (fuite, hameçonnage, achat auprès d'un courtier d'accès), se connecte au VPN comme un utilisateur légitime, puis se propage vers les systèmes critiques.",
            impact: "Rançongiciel, prise de main sur les HMI (Ukraine 2015), arrêt d'activité (Colonial Pipeline).",
            fixes: [
              "Authentification multifacteur résistante à l'hameçonnage (FIDO2) sur tout accès distant.",
              "Revue trimestrielle des comptes VPN ; désactivation automatique des comptes inactifs et des comptes de prestataires hors mission.",
              "Accès des mainteneurs OT via un bastion en DMZ, sessions enregistrées, ouvertes à la demande et limitées dans le temps.",
              "Vérifier les mots de passe des comptes contre les bases de fuites connues.",
            ],
            detect: "Connexions VPN depuis des pays ou horaires inhabituels, comptes dormants qui se réactivent, sessions simultanées d'un même compte.",
            refs: ['MITRE ATT&CK T1133', 'MITRE ATT&CK T1078', 'MITRE ATT&CK for ICS T0822'],
          },
        },
        {
          type: 'table',
          head: ['Cas', 'Vecteur initial', 'Faiblesse clé', 'Mesure qui aurait limité'],
          rows: [
            ['Stuxnet 2010', 'Supports amovibles', 'Confiance dans l\'air gap, intégrité des automates non vérifiée', 'Contrôle des supports, vérification du code des automates'],
            ['Ukraine 2015', 'Hameçonnage, puis VPN', 'Accès distant sans multifacteur, outils de conduite accessibles', 'MFA, segmentation, plans de reprise manuelle'],
            ['Industroyer 2016', 'Intrusion dans le réseau du gestionnaire', 'Protocoles électriques non authentifiés', 'Détection protocolaire, IEC 62351'],
            ['Triton 2017', 'Réseau IT puis OT', 'SIS interconnecté, sélecteur en programmation', 'Isolement du SIS, sélecteur en RUN'],
            ['Colonial 2021', 'Mot de passe VPN', 'Compte ancien sans multifacteur', 'MFA, revue des comptes, indépendance OT vis-à-vis de l\'IT'],
          ],
        },
        {
          type: 'check',
          question: {
            q: "Lors de Colonial Pipeline, l'OT n'a pas été chiffrée. Pourquoi l'oléoduc a-t-il quand même été arrêté ?",
            options: [
              "Le rançongiciel avait chiffré les serveurs SCADA de l'oléoduc",
              "Ses opérations dépendaient de l'IT, et l'OT risquait d'être touchée",
              "Le gouvernement fédéral avait ordonné l'arrêt immédiat de l'oléoduc",
              "Les automates des pompes avaient été reprogrammés à distance",
            ],
            answer: 1,
            explain: "La dépendance de l'exploitation à l'IT (facturation, suivi) et l'incertitude sur le périmètre de l'attaque ont conduit l'entreprise à un arrêt préventif. Aucun automate ni serveur SCADA n'a été chiffré ou modifié.",
          },
        },
      ],
      keyPoints: [
        "Stuxnet (2010) : supports amovibles, quatre zero-day, automates Siemens reprogrammés, valeurs normales rejouées aux opérateurs.",
        "Ukraine 2015 : hameçonnage, VPN, ouverture des disjoncteurs depuis les outils de conduite ; 2016 : Industroyer parle les protocoles électriques.",
        "Triton (2017) : première attaque publique contre un système de sûreté (SIS).",
        "Colonial Pipeline (2021) : un mot de passe VPN sans multifacteur suffit à arrêter une infrastructure, sans toucher l'OT.",
      ],
      quiz: [
        {
          q: "Comment Stuxnet trompait-il les opérateurs pendant le sabotage ?",
          options: [
            "En désactivant les alarmes de la HMI par un correctif WinCC",
            "En chiffrant les écrans de supervision pendant toute la durée de l'attaque",
            "En rejouant des mesures normales et en masquant le code modifié",
            "En falsifiant les journaux de l'historian après coup",
          ],
          answer: 2,
          explain: "Le rootkit d'automate et le rejeu de mesures normales enregistrées empêchaient de voir l'anomalie : les opérateurs voyaient des valeurs plausibles. Aucun chiffrement n'était en jeu.",
        },
        {
          q: "Qu'a révélé l'attaque Triton de spécifique ?",
          options: [
            "Que des attaquants visaient le SIS, qui protège des vies",
            "Que les rançongiciels ciblaient désormais directement l'OT",
            "Que Modbus pouvait transporter du code malveillant chiffré",
            "Que l'air gap suffisait à arrêter une attaque sur un site",
          ],
          answer: 0,
          explain: "Viser un SIS, c'est accepter un risque d'accident grave. Triton n'était pas un rançongiciel.",
        },
        {
          q: "En Ukraine en 2015, comment les disjoncteurs ont-ils été ouverts ?",
          options: [
            "Par un ver dans les automates, à la manière de Stuxnet",
            "Par brouillage des liaisons radio vers les sous-stations",
            "Par Industroyer, qui pilotait les protocoles IEC 104",
            "Par les attaquants, via les outils de conduite légitimes",
          ],
          answer: 3,
          explain: "Munis d'identifiants volés, les attaquants ont « conduit » le réseau avec les outils des opérateurs. Industroyer, en 2016, a automatisé l'action par les protocoles.",
        },
        {
          q: "Quelle mesure aurait le plus probablement empêché l'accès initial de Colonial Pipeline ?",
          options: [
            "Une diode de données entre le réseau IT et le réseau OT",
            "La MFA sur le VPN et la désactivation des comptes inutilisés",
            "Un antivirus sur les automates et les postes de conduite",
            "Le chiffrement des flux de supervision avec OPC UA",
          ],
          answer: 1,
          explain: "L'accès s'est fait par un mot de passe sur un compte ancien sans MFA. Une diode protège l'OT, qui n'était pas la cible directe.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: 'contraintes-ot',
      title: "Les contraintes de l'OT",
      minutes: 14,
      objectives: [
        "Comprendre pourquoi les priorités de sécurité de l'OT diffèrent de celles de l'IT",
        "Gérer des systèmes anciens impossibles à corriger rapidement",
        "Choisir des mesures compensatoires adaptées",
      ],
      blocks: [
        {
          type: 'p',
          text: "En informatique de gestion, on privilégie souvent la confidentialité ; en OT, la **disponibilité** et la **sûreté de fonctionnement** passent avant tout. Un redémarrage pour appliquer un correctif peut coûter des jours de production ou mettre un procédé dans un état dangereux.",
        },
        {
          type: 'table',
          head: ['Critère', 'IT', 'OT'],
          rows: [
            ['Priorité', 'Confidentialité, intégrité, disponibilité', 'Sûreté des personnes, disponibilité, intégrité, puis confidentialité'],
            ['Durée de vie', '3 à 5 ans', '15 à 30 ans, parfois plus'],
            ['Correctifs', 'Mensuels, automatisés', 'Validés par le fournisseur, appliqués en arrêt programmé, parfois jamais'],
            ['Redémarrage', 'Banal', 'Arrêt de production, risque sur le procédé'],
            ['Temps de réponse', 'Secondes acceptables', 'Millisecondes, déterministe'],
            ['Antivirus, EDR', 'Généralisés', 'Souvent non certifiés par le fournisseur du système'],
            ['Tests de sécurité', 'Balayage actif courant', 'Écoute passive, banc de test'],
          ],
        },
        {
          type: 'terms',
          items: [
            { term: 'Sûreté de fonctionnement (safety)', def: "Absence de risque inacceptable pour les personnes et l'environnement. À distinguer de la sûreté au sens « sécurité contre la malveillance » (security)." },
            { term: 'Arrêt programmé', def: "Période planifiée, parfois annuelle, pendant laquelle l'installation est arrêtée pour maintenance : seule fenêtre pour certains correctifs." },
            { term: 'Mesure compensatoire', def: "Mesure qui réduit un risque qu'on ne peut pas traiter directement, par exemple isoler un système qu'on ne peut pas mettre à jour." },
          ],
        },
        {
          type: 'p',
          text: "Sécurité et sûreté interagissent : une mesure de cybersécurité mal pensée peut créer un accident. Le verrouillage automatique d'un compte après plusieurs mots de passe erronés, banal en IT, est à proscrire sur un pupitre de conduite qui doit rester utilisable en situation d'urgence. Toute règle de filtrage ou d'authentification en OT s'analyse donc avec les responsables de la sûreté de fonctionnement.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'ics-legacy-unpatched',
            name: "Postes de supervision sous systèmes d'exploitation obsolètes",
            severity: 'Élevée',
            summary: "HMI et stations d'ingénierie fonctionnent sous des versions de Windows qui ne reçoivent plus de correctifs.",
            why: "Le logiciel de supervision n'est certifié par son fournisseur que sur une version précise de l'OS ; la migration coûte un projet complet et un arrêt. Le poste reste donc en service tant que le procédé fonctionne.",
            exploit: "Un logiciel malveillant ou un attaquant qui atteint le réseau OT exploite des failles publiques connues depuis longtemps (par exemple la faille RDP BlueKeep, CVE-2019-0708, ou EternalBlue utilisée par WannaCry et NotPetya en 2017).",
            impact: "Prise de contrôle de la supervision, propagation rapide d'un ver ou d'un rançongiciel dans tout le réseau OT.",
            fixes: [
              "Isoler les postes obsolètes dans une zone dédiée, sans accès Internet ni messagerie, avec des flux limités au strict nécessaire.",
              "Durcir : désactiver les services inutiles (SMBv1, RDP si non nécessaire), comptes locaux uniques, liste blanche d'applications.",
              "Appliquer les correctifs exceptionnels que les éditeurs publient parfois pour des systèmes hors support, après validation sur banc.",
              "Inscrire la migration dans le plan de renouvellement et l'exiger dans les contrats avec les fournisseurs.",
            ],
            detect: "Inventaire passif des versions d'OS et des services exposés ; alerte sur les tentatives d'exploitation SMB ou RDP connues.",
            refs: ['CVE-2019-0708', 'CVE-2017-0144', 'CWE-1104', 'IEC 62443-2-3'],
          },
        },
        {
          type: 'steps',
          title: "Gérer une vulnérabilité qu'on ne peut pas corriger tout de suite",
          items: [
            { title: 'Évaluer', text: "La faille est-elle exploitable depuis l'endroit où se trouve l'équipement ? Quelles conséquences sur le procédé ?" },
            { title: 'Compenser', text: "Filtrer le service vulnérable, restreindre les sources autorisées, désactiver la fonction concernée, surveiller les tentatives." },
            { title: 'Valider', text: "Tester le correctif sur un banc représentatif ou obtenir la validation du fournisseur." },
            { title: 'Planifier', text: "Appliquer pendant le prochain arrêt programmé, avec un plan de retour arrière." },
            { title: 'Tracer', text: "Documenter le risque résiduel accepté et sa date de revue." },
          ],
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'NotPetya, juin 2017',
          text: "Diffusé via la mise à jour piégée d'un logiciel de comptabilité ukrainien, NotPetya se propage avec EternalBlue et des identifiants volés, et détruit les données sous l'apparence d'un rançongiciel. Des industriels et logisticiens (Maersk, Merck, Saint-Gobain…) voient leurs sites et leurs chaînes logistiques paralysés. Sans viser l'OT, il a montré la vitesse de propagation d'un ver dans des réseaux peu segmentés où cohabitent des Windows non corrigés.",
        },
        {
          type: 'check',
          question: {
            q: "Un éditeur publie un correctif critique pour le logiciel SCADA d'une station d'épuration. Quelle démarche est la plus adaptée ?",
            options: [
              "Installer immédiatement en production, en pleine exploitation",
              "Ne rien faire, puisque l'OT est isolée du réseau Internet",
              "Compenser, tester sur banc, puis déployer en fenêtre de maintenance",
              "Attendre le prochain renouvellement complet du système SCADA du site",
            ],
            answer: 2,
            explain: "La démarche concilie disponibilité et sécurité : mesures compensatoires, test sur banc ou validation du fournisseur, puis déploiement en fenêtre de maintenance. L'isolement de l'OT est rarement total, Stuxnet l'a montré, et attendre le renouvellement laisse la faille ouverte des années.",
          },
        },
      ],
      keyPoints: [
        "En OT, sûreté des personnes et disponibilité passent avant la confidentialité.",
        "Durées de vie de 15 à 30 ans, correctifs validés par les fournisseurs et appliqués en arrêt programmé.",
        "Les systèmes obsolètes se protègent par isolement, durcissement et surveillance, en attendant leur renouvellement.",
        "Toute vulnérabilité non corrigée doit avoir une mesure compensatoire et un risque résiduel documenté.",
      ],
      quiz: [
        {
          q: "Pourquoi un antivirus n'est-il pas toujours installé sur une HMI ?",
          options: [
            "Parce que l'OT est rarement visée par des logiciels malveillants",
            "Parce qu'il est souvent non certifié et peut perturber le temps réel",
            "Parce que la directive NIS2 interdit les antivirus sur les HMI",
            "Parce que les HMI tournent en général sous Linux, sans antivirus",
          ],
          answer: 1,
          explain: "Certification par le fournisseur du système et performances sont les obstacles habituels ; la liste blanche d'applications est souvent une alternative. Les logiciels malveillants touchent bien l'OT, et la plupart des HMI tournent sous Windows.",
        },
        {
          q: "Quel ordre de priorité caractérise l'OT ?",
          options: [
            "Confidentialité, puis intégrité, puis disponibilité",
            "Sûreté, puis confidentialité, puis intégrité, puis disponibilité",
            "Disponibilité, puis confidentialité, puis intégrité",
            "Sûreté, disponibilité, puis intégrité, puis confidentialité",
          ],
          answer: 3,
          explain: "Un arrêt ou un accident coûte bien plus qu'une fuite de données de procédé. La confidentialité n'est pas ignorée, mais vient après.",
        },
        {
          q: "Une HMI sous un Windows hors support ne peut pas être migrée avant deux ans. Quelle mesure est la plus efficace à court terme ?",
          options: [
            "L'isoler dans une zone dédiée aux flux minimaux, et la surveiller",
            "La connecter à Internet pour récupérer les mises à jour",
            "La redémarrer chaque nuit pour purger un éventuel code en mémoire",
            "Désactiver son pare-feu local pour éviter les blocages",
          ],
          answer: 0,
          explain: "Réduire l'exposition (zone dédiée, flux minimaux, ni Internet ni messagerie) et surveiller est la principale mesure compensatoire. La connecter à Internet augmenterait le risque sans apporter de correctifs, et un redémarrage ne supprime pas la faille.",
        },
        {
          q: "Que retenir de NotPetya pour l'industrie ?",
          options: [
            "Il visait spécifiquement les automates Siemens des usines",
            "Il se propageait par Bluetooth entre les postes de conduite",
            "Il a traversé très vite des réseaux plats et non corrigés",
            "Il n'a touché que des entreprises établies sur le sol ukrainien",
          ],
          answer: 2,
          explain: "NotPetya a paralysé des groupes mondiaux en quelques heures, même sans viser l'OT. Il ne ciblait pas les automates et se propageait par le réseau (EternalBlue, identifiants volés).",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: 'defense-ics',
      title: 'Défendre un système industriel',
      minutes: 18,
      objectives: [
        "Appliquer la démarche zones et conduits de l'IEC 62443 et ses niveaux de sécurité",
        "Choisir entre pare-feu, diode de données et surveillance passive",
        "Connaître les obligations françaises et européennes : LPM et OIV, NIS2",
      ],
      blocks: [
        {
          type: 'p',
          text: "La série IEC 62443 est la référence internationale pour la sécurité des systèmes d'automatisation. Elle répartit les responsabilités entre l'exploitant, l'intégrateur et le fabricant de composants, et organise la défense autour de **zones** et de **conduits**.",
        },
        {
          type: 'terms',
          items: [
            { term: 'Zone', def: "Ensemble d'équipements partageant les mêmes exigences de sécurité (par exemple : automates d'une ligne, SIS, supervision)." },
            { term: 'Conduit', def: "Canal de communication entre zones, sur lequel s'appliquent les contrôles (pare-feu, diode, chiffrement)." },
            { term: 'SL (Security Level)', def: "Niveau de sécurité de 1 à 4 selon l'attaquant visé : SL1 erreur ou acte occasionnel, SL2 attaquant simple aux moyens limités, SL3 attaquant compétent aux moyens modérés, SL4 attaquant aux moyens étendus." },
            { term: 'Diode de données', def: "Équipement qui n'autorise physiquement la circulation des données que dans un sens, par exemple de l'OT vers l'IT." },
            { term: 'OIV', def: "Opérateur d'importance vitale, désigné par l'État, soumis en France à des règles de cybersécurité renforcées depuis la loi de programmation militaire de 2013." },
          ],
        },
        {
          type: 'steps',
          title: 'Démarche zones et conduits (IEC 62443-3-2)',
          items: [
            { title: 'Inventorier', text: "Recenser les équipements, logiciels et flux réels, de préférence par écoute passive." },
            { title: 'Évaluer le risque initial', text: "Identifier les conséquences les plus graves (sûreté, environnement, production) pour le système considéré." },
            { title: 'Découper en zones', text: "Regrouper les équipements selon leur criticité et leur fonction ; le SIS forme toujours une zone à part." },
            { title: 'Définir les conduits', text: "Lister les flux nécessaires entre zones, tout le reste est interdit." },
            { title: 'Fixer les SL cibles', text: "Choisir pour chaque zone et conduit le niveau de sécurité visé, selon le risque détaillé." },
            { title: 'Appliquer et vérifier', text: "Mettre en place les exigences de l'IEC 62443-3-3 correspondant au SL cible, puis vérifier l'écart entre SL atteint et SL cible." },
          ],
        },
        {
          type: 'table',
          head: ['Mesure', 'Usage', 'Limite'],
          rows: [
            ['Pare-feu industriel', 'Filtrage par protocole et code fonction entre zones', 'Configuration et maintenance des règles ; logiciel lui-même attaquable'],
            ['Diode de données', "Remontée vers l'IT (historian, journaux) sans aucun flux retour possible", 'Interdit les échanges bidirectionnels : à réserver aux flux qui le permettent'],
            ['Surveillance passive', 'Inventaire, détection d\'écritures et de téléversements anormaux', 'Détecte sans bloquer ; nécessite une équipe pour traiter les alertes'],
            ['Bastion d\'accès distant', 'Maintenance encadrée et tracée', 'Point de passage critique à protéger fortement'],
            ['Contrôle des supports amovibles', 'Station blanche de décontamination des clés USB', 'Discipline d\'usage nécessaire'],
          ],
        },
        {
          type: 'code',
          lang: 'text',
          caption: "Exemple de règle de détection pour une sonde passive (logique, indépendante de l'outil)",
          code: `SI   protocole = Modbus/TCP
ET   code_fonction ∈ {0x05, 0x06, 0x0F, 0x10}        # écritures
ET   source ∉ {SCADA-01, SCADA-02, ING-01}            # émetteurs autorisés
ALORS alerte CRITIQUE « écriture Modbus depuis une source non autorisée »

SI   protocole = S7comm ET opération = téléversement de programme
ET   hors fenêtre de maintenance déclarée
ALORS alerte CRITIQUE « modification de programme automate »`,
        },
        {
          type: 'vuln',
          vuln: {
            id: 'ics-removable-media',
            name: 'Supports amovibles non contrôlés dans la zone OT',
            severity: 'Élevée',
            summary: "Clés USB et ordinateurs portables de prestataires sont branchés directement sur les postes et réseaux industriels.",
            why: "Les mises à jour, sauvegardes et projets d'automates circulent physiquement, surtout dans les réseaux isolés d'Internet. Aucun point de contrôle n'est imposé aux intervenants.",
            exploit: "Un logiciel malveillant présent sur le support s'exécute ou se propage au branchement, comme Stuxnet avec la faille LNK ; un portable infecté rejoint le réseau de contrôle.",
            impact: "Contournement de l'isolement réseau, introduction d'un logiciel malveillant au cœur du procédé.",
            fixes: [
              "Station blanche de décontamination obligatoire pour tout support entrant, avec plusieurs moteurs d'analyse.",
              "Désactiver ou bloquer les ports USB des postes OT (politique de groupe, bloqueurs physiques), sauf périphériques autorisés.",
              "Postes de maintenance fournis et gérés par l'exploitant, interdiction de brancher le matériel personnel des prestataires.",
              "Clauses contractuelles et sensibilisation des intervenants.",
            ],
            detect: "Journalisation des branchements USB sur les postes OT, alertes sur nouveaux périphériques et nouvelles adresses MAC dans les zones de contrôle.",
            refs: ['MITRE ATT&CK for ICS T0847', 'CVE-2010-2568', 'IEC 62443-2-1'],
          },
        },
        { type: 'h', text: 'Le cadre français et européen' },
        {
          type: 'list',
          items: [
            "**LPM et OIV** : depuis la loi de programmation militaire de 2013, les opérateurs d'importance vitale appliquent sur leurs systèmes d'information d'importance vitale (SIIV) des règles fixées par arrêtés sectoriels : cartographie, homologation, détection, déclaration des incidents à l'ANSSI, audits par des prestataires qualifiés.",
            "**Méthode de classification de l'ANSSI** pour les systèmes industriels (2014) : classes 1 à 3 selon les conséquences possibles ; en classe 3, les interconnexions vers des systèmes de classe inférieure doivent être unidirectionnelles.",
            "**NIS 1** (2016), transposée en France en 2018 : opérateurs de services essentiels (OSE).",
            "**NIS2** (directive (UE) 2022/2555) : élargit fortement le périmètre à des milliers d'entités « essentielles » et « importantes », impose des mesures de gestion des risques, la notification des incidents significatifs (alerte précoce sous 24 heures) et engage la responsabilité des dirigeants. En France, sa transposition passe par le projet de loi relatif à la résilience des infrastructures critiques, présenté en 2024, qui confie la supervision à l'ANSSI.",
          ],
        },
        {
          type: 'check',
          question: {
            q: "Un exploitant de classe 3 (méthode ANSSI) veut remonter les mesures de l'historian vers l'IT. Quelle solution respecte l'exigence ?",
            options: [
              "Un pare-feu autorisant l'historian IT à interroger l'historian OT",
              "Une diode de données qui pousse les mesures de l'OT vers l'IT",
              "Un VPN chiffré entre l'historian OT et l'historian IT",
              "Un partage de fichiers en lecture seule pour l'IT",
            ],
            answer: 1,
            explain: "La classe 3 exige une interconnexion unidirectionnelle vers les systèmes moins sensibles ; la diode le garantit physiquement. Un pare-feu, un VPN ou un partage de fichiers laissent par nature un flux de retour possible.",
          },
        },
      ],
      keyPoints: [
        "IEC 62443 : zones et conduits, niveaux de sécurité SL1 à SL4, responsabilités réparties entre exploitant, intégrateur et fabricant.",
        "Diodes de données pour les remontées à sens unique, pare-feu à inspection protocolaire, surveillance passive des écritures et téléversements.",
        "Supports amovibles et accès distants sont les vecteurs historiques : station blanche, bastion, MFA.",
        "En France : LPM et OIV depuis 2013, classes ANSSI, NIS2 qui étend fortement le périmètre réglementé.",
      ],
      quiz: [
        {
          q: "Quel niveau de sécurité IEC 62443 vise un attaquant compétent disposant de moyens modérés ?",
          options: ['SL1', 'SL2', 'SL3', 'SL4'],
          answer: 2,
          explain: "SL3 couvre les attaquants aux moyens sophistiqués mais modérés, propres aux systèmes spécifiques. SL4 vise des moyens étendus (acteurs étatiques).",
        },
        {
          q: "Dans la démarche IEC 62443, qu'est-ce qu'un conduit ?",
          options: [
            "Un regroupement d'actifs partageant les mêmes exigences",
            "Un canal de communication entre zones, porteur des contrôles",
            "Un câble blindé reliant les automates d'une même zone",
            "Un compte de service utilisé pour les échanges inter-zones",
          ],
          answer: 1,
          explain: "Les conduits regroupent les flux entre zones ; c'est là qu'on place pare-feu, diodes ou chiffrement. Un regroupement d'actifs aux exigences communes est une zone.",
        },
        {
          q: "Quelle est la principale limite d'une surveillance passive du réseau OT ?",
          options: [
            "Elle peut perturber les automates en leur envoyant des requêtes",
            "Elle exige l'installation d'un agent logiciel sur chaque automate du site",
            "Elle détecte sans bloquer, d'où le besoin d'une équipe d'analyse",
            "Elle ne décode pas les protocoles industriels comme Modbus",
          ],
          answer: 2,
          explain: "Une sonde passive écoute une copie du trafic, sans agent ni risque pour le procédé, et décode les protocoles industriels, mais n'empêche rien d'elle-même : il faut une organisation pour traiter les alertes.",
        },
        {
          q: "Qu'impose NIS2 aux entités concernées, en plus de mesures de gestion des risques ?",
          options: [
            "Une alerte précoce sous 24 h et la responsabilité des dirigeants",
            "L'usage exclusif de matériels et de logiciels d'origine européenne",
            "Le chiffrement de tous les protocoles industriels des sites",
            "La suppression de tout accès distant aux systèmes industriels",
          ],
          answer: 0,
          explain: "NIS2 impose la notification des incidents significatifs (alerte précoce sous 24 heures) et la responsabilité des dirigeants. Elle ne prescrit pas de technologie précise.",
        },
      ],
    },
  ],

  exam: [
    {
      q: "Une sonde passive détecte un téléversement de programme vers un automate S7 depuis le poste d'un comptable, un samedi à 3 h. Quelle est la première action ?",
      options: [
        "Attendre lundi pour en parler à l'automaticien du site",
        "Redémarrer immédiatement tous les automates pour effacer la modification",
        "Isoler le poste source et vérifier l'automate avec l'exploitation",
        "Désactiver la sonde, qui génère sans doute un faux positif",
      ],
      answer: 2,
      explain: "Une modification de programme depuis une source non autorisée, hors maintenance, est une alerte critique : on ouvre un incident, on confine le poste et on vérifie avec l'exploitation l'état du procédé et l'intégrité du programme. Redémarrer sans analyse peut aggraver la situation et n'efface pas un programme téléversé.",
    },
    {
      q: "Un audit trouve un pare-feu entre IT et OT avec la règle « IT vers OT : tout autorisé sur le port 502 » pour un tableau de bord de production. Quelle recommandation ?",
      options: [
        "Répliquer les données en DMZ depuis l'OT, sans flux Modbus entrant",
        "Garder la règle, Modbus ne sert qu'à la lecture des valeurs",
        "Passer le tableau de bord en Wi-Fi sur un SSID dédié à la production",
        "Chiffrer le flux sur le port 502 dans un tunnel TLS de bout en bout",
      ],
      answer: 0,
      explain: "Modbus permet aussi l'écriture, et le flux entrant expose les automates à tout poste IT. Une réplique en DMZ alimentée depuis l'OT supprime le chemin direct ; chiffrer ou changer de support le laisse en place.",
    },
    {
      q: "Dans Stuxnet, quel élément illustre le mieux qu'un système isolé d'Internet n'est pas protégé ?",
      options: [
        "L'utilisation de certificats volés pour signer ses pilotes",
        "Sa propagation par clés USB jusqu'à des automates hors ligne",
        "Le rejeu de valeurs normales aux opérateurs de la HMI",
        "Son attribution à des services de renseignement étatiques",
      ],
      answer: 1,
      explain: "L'air gap a été franchi par des clés USB, les réseaux locaux et la chaîne des intervenants. Les certificats volés servaient à paraître légitime, et le rejeu de valeurs concerne la dissimulation, pas l'accès.",
    },
    {
      q: "Pourquoi Triton a-t-il été découvert ?",
      options: [
        "Un antivirus a détecté le code sur les contrôleurs Triconex",
        "Les attaquants ont revendiqué l'attaque sur un forum",
        "L'IDS réseau a signalé des écritures TriStation suspectes",
        "Une erreur des attaquants a déclenché l'arrêt de sûreté",
      ],
      answer: 3,
      explain: "Une erreur des attaquants a déclenché la mise en sécurité de l'usine, et ces arrêts intempestifs ont conduit à l'enquête. D'où l'importance d'analyser tout déclenchement inexpliqué d'un SIS.",
    },
    {
      q: "Un industriel veut appliquer la méthode IEC 62443 à une nouvelle ligne. Quelles étapes font partie de la démarche ? (plusieurs réponses)",
      options: [
        "Découper le système en zones et définir les conduits",
        "Fixer un niveau de sécurité cible par zone et conduit",
        "Balayer activement la ligne en production pour l'inventaire",
        "Placer le SIS dans une zone distincte du contrôle",
      ],
      answer: [0, 1, 3],
      explain: "Zones, conduits, SL cibles et isolement du SIS sont au cœur de la démarche. L'inventaire se fait de préférence par écoute passive, pas par balayage en production.",
    },
    {
      q: "Une entreprise de distribution d'eau, entité essentielle au titre de NIS2, subit un rançongiciel sur son IT qui menace la conduite des stations. Quelle obligation réglementaire s'applique d'abord ?",
      options: [
        "Aucune tant que l'OT n'est pas touchée par l'attaque",
        "Prévenir son assureur, seul destinataire obligatoire",
        "Payer la rançon sous 72 heures pour limiter l'arrêt",
        "Notifier l'autorité sous 24 heures (alerte précoce)",
      ],
      answer: 3,
      explain: "NIS2 impose une alerte précoce sous 24 heures pour tout incident significatif, qu'il touche l'IT ou l'OT, puis une notification sous 72 heures, en parallèle de la gestion de crise. Aucune obligation de payer n'existe, et l'assureur ne remplace pas l'autorité.",
    },
    {
      q: "Un serveur OPC UA est configuré en SignAndEncrypt mais accepte automatiquement tout nouveau certificat client. Quel risque subsiste ?",
      options: [
        "Aucun : SignAndEncrypt suffit à authentifier les clients",
        "N'importe quel client à certificat auto-signé est accepté",
        "Les échanges repassent en clair pour les nouveaux clients",
        "Le serveur refusera les certificats renouvelés à l'échéance",
      ],
      answer: 1,
      explain: "Le canal est chiffré, mais avec n'importe qui : l'authentification des applications est vidée de son sens. La liste de confiance doit être gérée explicitement.",
    },
    {
      q: "Pendant l'attaque ukrainienne de 2015, pourquoi les attaquants ont-ils corrompu le micrologiciel des convertisseurs série-Ethernet ?",
      options: [
        "Pour exfiltrer les données de comptage et de facturation",
        "Pour empêcher la reprise à distance des sous-stations",
        "Pour chiffrer les communications avec les sous-stations",
        "Pour se propager depuis l'OT vers le réseau bureautique",
      ],
      answer: 1,
      explain: "Les convertisseurs inutilisables coupaient le lien avec les sous-stations et forçaient des interventions manuelles sur site, ce qui ralentissait le rétablissement. D'où l'importance de plans de conduite manuelle.",
    },
    {
      q: "Un prestataire demande un accès TeamViewer permanent à une HMI pour la maintenance. Quelle réponse est conforme aux bonnes pratiques ?",
      options: [
        "Accepter, à condition d'imposer un mot de passe fort",
        "Refuser, et ouvrir à la demande un accès RDP direct",
        "Refuser, au profit d'un bastion en DMZ avec MFA",
        "Accepter, via un VPN direct vers le réseau de la HMI",
      ],
      answer: 2,
      explain: "L'accès distant direct et permanent à une HMI a servi en Ukraine en 2015. Le bastion en DMZ encadre, trace et limite l'accès : MFA, ouverture à la demande, session limitée et enregistrée.",
    },
    {
      q: "Une station d'épuration ne peut pas migrer avant 18 mois une HMI sous un Windows hors support. Quel ensemble de mesures compensatoires est le plus cohérent ?",
      options: [
        "Zone dédiée, flux minimaux, durcissement, liste blanche, surveillance",
        "Connexion à Internet pour obtenir les dernières mises à jour",
        "Désactivation du pare-feu local et de l'antivirus pour éviter les blocages",
        "Aucune mesure particulière, puisque la migration est planifiée",
      ],
      answer: 0,
      explain: "On réduit l'exposition (zone dédiée, flux minimaux, SMBv1 et services inutiles désactivés), on bloque l'exécution non prévue (liste blanche d'applications) et on surveille les tentatives d'exploitation en attendant la migration, en documentant le risque résiduel. Exposer davantage le poste n'apporterait aucun correctif.",
    },
    {
      q: "Pourquoi une diode de données est-elle préférée à un pare-feu pour les systèmes les plus critiques ?",
      options: [
        "Elle chiffre de bout en bout les données transmises vers l'IT",
        "Elle filtre mieux les codes fonction Modbus en écriture",
        "Elle offre un débit supérieur pour les historians répliqués",
        "Son sens unique est garanti physiquement, sans logiciel exploitable",
      ],
      answer: 3,
      explain: "Un pare-feu peut être mal configuré ou compromis ; une diode ne peut physiquement pas laisser passer de flux retour, et ne dépend d'aucune configuration. Elle ne chiffre rien et ne fait pas d'inspection protocolaire.",
    },
  ],
};

export default mod;
