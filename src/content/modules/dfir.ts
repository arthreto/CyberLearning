import type { Module } from '../types';

const mod: Module = {
  id: 'dfir',
  title: 'Forensic et réponse à incident',
  tagline: "Mener une réponse à incident de bout en bout : collecter sans détruire, faire parler les artefacts, reconstituer la chronologie, notifier dans les délais.",
  description:
    "Cycle de réponse à incident selon le NIST SP 800-61, ordre de volatilité et acquisition (mémoire, disque, chaîne de traçabilité, hash d'intégrité), artefacts Windows et Linux (Prefetch, Amcache, ShimCache, registre, EVTX, MFT, LNK, Jump Lists), analyse mémoire avec Volatility, super timeline, puis gestion de crise et obligations légales : CNIL sous 72 h, NIS2, DORA, plainte.",
  category: 'Défensif',
  level: 'Avancé',
  icon: 'search',
  accent: '#22c55e',
  order: 16,
  prerequisites: ['Module Détection et SOC', 'Bonne connaissance de Windows (registre, NTFS, journaux)'],
  lessons: [
    // ------------------------------------------------------------------
    {
      id: 'cycle-reponse',
      title: 'Le cycle de réponse à incident',
      minutes: 15,
      objectives: [
        'Décrire les quatre phases du cycle NIST SP 800-61',
        'Choisir une stratégie de confinement adaptée',
        'Éviter les erreurs qui mènent à une réinfection',
      ],
      blocks: [
        {
          type: 'p',
          text: "Le guide **NIST SP 800-61** (révision 2, 2012) structure la réponse à incident en quatre phases qui bouclent sur elles-mêmes. La révision 3, publiée en avril 2025, réorganise les recommandations autour des fonctions du NIST Cybersecurity Framework 2.0 ; le cycle en quatre phases reste la référence opérationnelle la plus utilisée.",
        },
        {
          type: 'steps',
          title: 'Les quatre phases',
          items: [
            { title: 'Préparation', text: "Tout ce qui doit exister avant l'incident : équipe et rôles, contrats, outils de collecte, journaux centralisés, procédures, exercices." },
            { title: 'Détection et analyse', text: "Qualifier l'événement, établir le périmètre (machines, comptes, données), comprendre le vecteur et estimer l'impact." },
            { title: 'Confinement, éradication et récupération', text: "Stopper la progression, retirer toutes les traces de l'attaquant, restaurer et surveiller le retour à la normale." },
            { title: "Activité post-incident", text: "Retour d'expérience sans recherche de coupable, mise à jour des détections, des procédures et du plan d'investissement." },
          ],
        },
        {
          type: 'terms',
          items: [
            { term: 'Événement', def: "Toute occurrence observable dans un système : une connexion, une alerte, un redémarrage." },
            { term: 'Incident', def: "Événement qui porte atteinte, ou menace de porter atteinte, à la confidentialité, l'intégrité ou la disponibilité, ou qui viole une politique de sécurité." },
            { term: 'Confinement', def: "Ensemble des mesures qui empêchent l'attaquant d'étendre son emprise ou de provoquer de nouveaux dégâts." },
            { term: 'Éradication', def: "Suppression de tous les accès de l'attaquant : malwares, persistances, comptes créés, identifiants volés." },
            { term: "Retour d'expérience (RETEX)", def: "Analyse structurée de l'incident et de sa gestion, qui aboutit à un plan d'actions suivi." },
          ],
        },
        {
          type: 'table',
          head: ['Préparation', 'Contenu concret'],
          rows: [
            ['Annuaire de crise', 'Imprimé et hors ligne : direction, astreintes, prestataire de réponse, assureur, avocat, autorités'],
            ['Contrats', 'Prestataire de réponse (idéalement qualifié PRIS) sous contrat-cadre, activable en quelques heures'],
            ['Outils', 'Kits de collecte prêts, licences, supports de stockage chiffrés, postes d\'analyse'],
            ['Comptes de secours', 'Comptes d\'urgence (break glass) hors annuaire de production, testés'],
            ['Connaissance du SI', 'Cartographie, inventaire des actifs critiques, schéma des flux, sauvegardes hors ligne'],
            ['Exercices', 'Simulation sur table au moins annuelle, avec la direction'],
          ],
        },
        { type: 'h', text: 'Choisir sa stratégie de confinement' },
        {
          type: 'table',
          head: ['Option', 'Avantage', 'Inconvénient'],
          rows: [
            ['Isolation EDR', 'Immédiate, réversible, conserve la mémoire', "Inopérante si l'agent est neutralisé"],
            ['Coupure réseau (port, VLAN)', 'Fiable même sans agent', 'Peut couper des services métier'],
            ['Désactivation de comptes', "Coupe l'accès de l'attaquant aux identités volées", "Inutile s'il dispose d'autres comptes ou de tickets Kerberos forgés"],
            ['Blocage au pare-feu', 'Coupe le C2 et l\'exfiltration', "L'attaquant change d'infrastructure"],
            ['Observation discrète', "Cartographie complète de l'attaquant avant d'agir", 'Risque accepté pendant la période d\'observation'],
            ['Extinction', 'Arrête tout', 'Détruit la mémoire ; à éviter sauf destruction en cours sans autre moyen'],
          ],
        },
        {
          type: 'callout',
          variant: 'warn',
          title: "Ne pas alerter l'attaquant trop tôt",
          text: "Si l'attaquant contrôle encore des comptes d'administration et voit ses accès tomber un par un, il peut déclencher immédiatement le chiffrement ou la destruction. Face à un acteur installé, préparez une **éviction coordonnée** : toutes les mesures (réinitialisations, blocages, isolements) exécutées dans la même fenêtre, après avoir établi le périmètre.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'dfir-eradication-partielle',
            name: 'Éradication partielle et réinfection',
            severity: 'Critique',
            summary: "L'équipe supprime le malware visible et change quelques mots de passe, mais l'attaquant conserve d'autres accès.",
            why: "Le périmètre n'a pas été établi avant d'agir. Les persistances secondaires (tâches, comptes créés, outils de prise de main installés) et les secrets du domaine, en particulier la clé du compte `krbtgt` qui signe tous les tickets Kerberos, n'ont pas été renouvelés.",
            exploit: "L'attaquant revient par une porte qu'il avait préparée ou forge un **Golden Ticket** avec la clé `krbtgt` volée : il obtient à nouveau des droits d'administration du domaine sans aucun mot de passe.",
            impact: "Réinfection quelques jours après la « fin » de l'incident, souvent avec un chiffrement plus destructeur.",
            fixes: [
              "Établir le périmètre complet (machines, comptes, persistances, accès externes) avant toute éradication.",
              "Exécuter l'éviction de façon coordonnée, dans une même fenêtre.",
              "Réinitialiser deux fois le mot de passe du compte `krbtgt`, en laissant la réplication se terminer entre les deux opérations, puis tous les comptes privilégiés et de service.",
              "Reconstruire les machines compromises à partir de sources saines plutôt que de les « nettoyer ».",
              "Renforcer la surveillance pendant plusieurs semaines après l'incident, avec des règles ciblées sur les indicateurs observés.",
            ],
            detect: "Réapparition d'indicateurs connus, tickets Kerberos dont la durée de vie ou les attributs sont anormaux, connexions depuis l'infrastructure de l'attaquant après la remédiation.",
            refs: ['MITRE ATT&CK T1558.001 (Golden Ticket)', 'NIST SP 800-61'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'dfir-crise-sur-si-compromis',
            name: 'Coordination de crise sur la messagerie compromise',
            severity: 'Élevée',
            summary: "La cellule de crise échange par la messagerie et la visioconférence de l'entreprise, que l'attaquant contrôle encore.",
            why: "Aucun canal de secours n'a été préparé. Un attaquant administrateur du domaine ou de l'environnement cloud peut lire toutes les boîtes, y compris celles de l'équipe de réponse.",
            exploit: "L'attaquant lit le plan de remédiation, anticipe les réinitialisations et déclenche son action finale juste avant l'éviction, ou ajuste ses demandes de rançon aux échanges internes.",
            impact: "Perte de l'effet de surprise, échec de l'éviction, fuite des informations de négociation.",
            fixes: [
              "Préparer avant toute crise un moyen de communication hors du SI (environnement collaboratif séparé, téléphones dédiés), testé lors des exercices.",
              "Tenir un annuaire de crise imprimé.",
              "Ne jamais discuter de la stratégie de remédiation par des canaux potentiellement compromis.",
            ],
            detect: "Journaux d'audit des boîtes aux lettres (accès aux messages par des sessions inhabituelles), création de règles de transfert ou de redirection.",
            refs: ['MITRE ATT&CK T1114 (Email Collection)'],
          },
        },
        {
          type: 'check',
          question: {
            q: "Vous découvrez un attaquant présent depuis trois semaines, administrateur du domaine. La direction veut réinitialiser immédiatement le mot de passe du compte compromis identifié. Quel est le principal risque ?",
            options: [
              'Bloquer la réplication Active Directory du domaine',
              "Alerter l'attaquant sans couper ses autres accès",
              'Invalider les tickets Kerberos de tous les utilisateurs',
              'Rendre la notification à la CNIL juridiquement inutile',
            ],
            answer: 1,
            explain: "Un attaquant installé dispose presque toujours de plusieurs accès. Une action isolée le prévient sans l'évincer et peut même déclencher une action destructrice ; il faut d'abord établir le périmètre puis agir de façon coordonnée. Réinitialiser un mot de passe n'invalide pas les tickets des autres comptes et ne touche pas à la réplication.",
          },
        },
      ],
      keyPoints: [
        "Préparation, détection et analyse, confinement-éradication-récupération, activité post-incident : le cycle NIST SP 800-61.",
        "La préparation se juge à l'annuaire hors ligne, aux contrats activables, aux outils prêts et aux exercices.",
        "Face à un attaquant installé, établir le périmètre puis mener une éviction coordonnée.",
        "Éradiquer, c'est aussi renouveler les secrets du domaine (krbtgt deux fois) et reconstruire plutôt que nettoyer.",
        "La crise se pilote sur un canal hors du SI compromis.",
      ],
      quiz: [
        {
          q: "Dans quelle phase du cycle NIST se situe la mise en place d'un contrat avec un prestataire de réponse ?",
          options: [
            'Confinement',
            'Éradication',
            'Préparation',
            'Post-incident',
          ],
          answer: 2,
          explain: "Un contrat se négocie avant l'incident ; pendant la crise, les délais juridiques et d'achat feraient perdre des jours. Le retour d'expérience peut révéler son absence, mais il relève bien de la préparation.",
        },
        {
          q: "Pourquoi faut-il réinitialiser deux fois le compte krbtgt après une compromission du domaine ?",
          options: [
            "Le domaine accepte aussi l'ancienne clé, connue de l'attaquant",
            "La première réinitialisation n'est appliquée qu'au redémarrage des DC",
            "Une réinitialisation ne se réplique qu'à un seul contrôleur à la fois",
            'La seconde force les postes à renouveler leur compte machine',
          ],
          answer: 0,
          explain: "Active Directory accepte la clé courante et la précédente pour éviter de casser les tickets en circulation ; deux réinitialisations espacées éliminent la clé connue de l'attaquant. La réinitialisation se réplique normalement, sans redémarrage, et ne touche pas les comptes machines.",
        },
        {
          q: "Quelle option de confinement préserve à la fois la machine et sa mémoire ?",
          options: [
            "L'extinction de la machine",
            "La réinstallation du système",
            "L'analyse antivirus complète puis le redémarrage",
            "L'isolation réseau par l'EDR",
          ],
          answer: 3,
          explain: "L'isolation coupe les communications tout en laissant la machine allumée, donc la mémoire intacte. Extinction et redémarrage détruisent les preuves volatiles.",
        },
        {
          q: "Quel est l'objectif d'un retour d'expérience bien mené ?",
          options: [
            "Identifier la personne responsable de l'incident pour la sanctionner",
            "Produire un plan d'actions suivi pour éviter la récidive",
            "Valider la clôture du ticket et l'archivage des preuves",
            'Rédiger le communiqué de presse destiné aux clients',
          ],
          answer: 1,
          explain: 'Un RETEX sans recherche de coupable favorise la transparence et produit des actions concrètes qui améliorent détection, réponse et prévention. Chercher un responsable pousse chacun à masquer ses erreurs.',
        },
      ],
    },
    // ------------------------------------------------------------------
    {
      id: 'acquisition',
      title: 'Ordre de volatilité et acquisition',
      minutes: 16,
      objectives: [
        "Appliquer l'ordre de volatilité de la RFC 3227",
        "Acquérir mémoire et disque en garantissant l'intégrité par hash",
        'Tenir une chaîne de traçabilité recevable',
      ],
      blocks: [
        {
          type: 'p',
          text: "Toute action sur un système modifie son état. L'acquisition forensique cherche donc à **collecter d'abord ce qui disparaît le plus vite**, à **modifier le moins possible** et à **documenter chaque geste** pour que l'analyse soit reproductible et, si nécessaire, recevable en justice.",
        },
        {
          type: 'table',
          head: ['Rang', 'Élément (RFC 3227)', 'Durée de vie'],
          rows: [
            ['1', 'Registres et cache du processeur', 'Nanosecondes'],
            ['2', 'Table de routage, cache ARP, table des processus, statistiques du noyau, mémoire vive', 'Jusqu\'à l\'extinction'],
            ['3', 'Systèmes de fichiers temporaires', 'Jusqu\'au redémarrage'],
            ['4', 'Disque', 'Jusqu\'à l\'écrasement'],
            ['5', 'Journalisation distante et données de supervision', 'Selon la rétention'],
            ['6', 'Configuration physique et topologie réseau', 'Longue'],
            ['7', "Supports d'archives", 'Très longue'],
          ],
        },
        {
          type: 'terms',
          items: [
            { term: 'Image forensique', def: "Copie bit à bit d'un support, espace non alloué compris, qui permet de retrouver des fichiers supprimés." },
            { term: "Bloqueur d'écriture (write blocker)", def: "Dispositif matériel ou logiciel qui empêche toute écriture sur le support source pendant la copie." },
            { term: 'E01', def: "Format d'image EnCase (Expert Witness) : compressé, segmenté, avec métadonnées et contrôle d'intégrité intégrés." },
            { term: 'Hash d\'intégrité', def: "Empreinte cryptographique (SHA-256) calculée à l'acquisition puis recalculée à chaque usage pour prouver que la copie n'a pas changé." },
            { term: 'Chaîne de traçabilité (chain of custody)', def: "Registre qui retrace qui a eu chaque pièce entre les mains, quand, pourquoi et comment, depuis la collecte." },
            { term: 'Collecte de triage', def: "Collecte ciblée des artefacts les plus utiles (journaux, registre, MFT, Prefetch) plutôt qu'une image complète, pour aller vite sur de nombreuses machines." },
          ],
        },
        {
          type: 'steps',
          title: 'Sur une machine Windows allumée et suspecte',
          items: [
            { title: 'Observer et noter', text: "Photographier l'écran, noter l'heure système et l'écart avec une horloge de référence. Ne pas ouvrir de fichiers ni lancer d'analyse antivirus." },
            { title: 'Mémoire vive en premier', text: "Capture avec un outil dédié (WinPmem, DumpIt, FTK Imager) vers un support externe ou un partage réseau dédié, jamais sur le disque de la machine." },
            { title: 'Clés de chiffrement', text: "Si le disque est chiffré par BitLocker, récupérer la clé de récupération ou faire une acquisition logique tant que le volume est déverrouillé." },
            { title: 'Triage', text: "Collecte des artefacts avec un outil éprouvé : DFIR ORC (publié en source ouverte par l'ANSSI), KAPE ou Velociraptor." },
            { title: 'Image disque si nécessaire', text: "Via un bloqueur d'écriture, au format E01 ou brut, sur un support stérile." },
            { title: 'Hash et scellés', text: "Calculer le SHA-256 de chaque pièce, le reporter dans le registre de traçabilité, stocker les supports sous scellé." },
          ],
        },
        {
          type: 'code',
          lang: 'bash',
          caption: 'Acquisition sur un serveur Linux : mémoire avec AVML, disque avec dc3dd, vérification par hash',
          code: `# Mémoire vive (AVML, outil open source de Microsoft, binaire statique)
sudo ./avml /mnt/preuves/srv-web01-memoire.lime

# Disque source /dev/sdb connecté via un bloqueur d'écriture
sudo dc3dd if=/dev/sdb of=/mnt/preuves/srv-web01-sdb.dd hash=sha256 log=/mnt/preuves/srv-web01-sdb.log

# Empreinte de la capture mémoire, conservée à côté de la preuve
sha256sum /mnt/preuves/srv-web01-memoire.lime | tee /mnt/preuves/srv-web01-memoire.lime.sha256`,
        },
        {
          type: 'callout',
          variant: 'tip',
          title: 'Machines virtuelles et cloud',
          text: "Pour une VM, un instantané incluant la mémoire (fichier `.vmem` sous VMware, par exemple) capture l'état complet sans rien exécuter dans l'invité. Dans le cloud, l'instantané du volume et l'export des journaux de la plateforme se font par l'API du fournisseur : préparez les droits et les procédures avant l'incident.",
        },
        {
          type: 'table',
          head: ['Champ du registre de traçabilité', 'Exemple'],
          rows: [
            ['Identifiant de la pièce', 'PIECE-2026-014'],
            ['Description', 'Disque NVMe 512 Go, numéro de série, extrait du portable PC-COMPTA-07'],
            ['Collecte', 'Date, heure et fuseau, nom de l\'intervenant, outil et version utilisés'],
            ['Intégrité', 'SHA-256 à la collecte, puis à chaque vérification'],
            ['Transferts', 'De qui, à qui, quand, pourquoi, signature des deux parties'],
            ['Stockage', 'Lieu, coffre, numéro de scellé'],
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'dfir-preuves-detruites',
            name: 'Preuves détruites par la première réaction',
            severity: 'Élevée',
            summary: "Les premiers intervenants éteignent, redémarrent, réinstallent ou se connectent en administrateur du domaine sur la machine compromise.",
            why: "Sans procédure réflexe écrite, chacun applique ses habitudes de support : redémarrer pour « voir si ça repart », lancer un scan antivirus complet, ouvrir une session interactive avec le compte le plus puissant pour aller vite.",
            exploit: "L'attaquant n'a rien à faire : la mémoire disparaît avec les malwares fileless et les connexions actives. Pire, une ouverture de session interactive avec un compte d'administration du domaine laisse ses identifiants dans la mémoire d'une machine que l'attaquant contrôle.",
            impact: "Vecteur et périmètre impossibles à établir, compromission d'un compte supplémentaire très privilégié.",
            fixes: [
              "Diffuser une fiche réflexe : isoler, ne pas éteindre, ne rien supprimer, appeler l'équipe de réponse.",
              "Collecter à distance avec des outils et des comptes dédiés à la réponse, sans session interactive privilégiée sur la machine suspecte.",
              "Préparer des kits de collecte et former les équipes de support à leur usage.",
              "Pour les VM, privilégier l'instantané avec mémoire avant toute autre action.",
            ],
            detect: "Revue de la main courante de l'incident et des journaux d'authentification : ouvertures de session de comptes privilégiés sur des machines suspectes après la détection.",
            refs: ['RFC 3227 (Guidelines for Evidence Collection and Archiving)', 'ISO/IEC 27037'],
          },
        },
        {
          type: 'check',
          question: {
            q: "Un serveur suspect est allumé. Dans quel ordre collectez-vous ?",
            options: [
              "Image disque, puis mémoire, puis journaux distants",
              "Journaux distants, puis disque, puis mémoire",
              "Mémoire vive, puis artefacts de triage, puis image disque",
              "Image disque d'abord, pour figer l'état du système",
            ],
            answer: 2,
            explain: "La mémoire disparaît à l'extinction et évolue à chaque seconde ; le disque et les journaux centralisés persistent. L'image disque peut prendre des heures pendant lesquelles la mémoire change.",
          },
        },
      ],
      keyPoints: [
        "RFC 3227 : collecter du plus volatil (mémoire) au moins volatil (disque, archives).",
        "Ne jamais écrire sur le support analysé : outils externes, bloqueur d'écriture, stockage dédié.",
        "SHA-256 à l'acquisition et à chaque usage ; registre de traçabilité pour chaque pièce.",
        "La collecte de triage (DFIR ORC, KAPE, Velociraptor) permet de couvrir beaucoup de machines rapidement.",
        "Une session interactive d'administrateur du domaine sur une machine compromise offre ses identifiants à l'attaquant.",
      ],
      quiz: [
        {
          q: "Pourquoi calcule-t-on le hash SHA-256 d'une image au moment de l'acquisition ?",
          options: [
            "Pour chiffrer l'image avant son transfert au laboratoire",
            "Pour compresser l'image sans perte avant son archivage",
            'Pour indexer le contenu et accélérer les recherches',
            'Pour prouver ensuite que la copie analysée est intacte',
          ],
          answer: 3,
          explain: "Recalculer le hash avant chaque usage démontre que la copie analysée est identique à celle collectée. Un hash ne chiffre, ne compresse ni n'indexe quoi que ce soit.",
        },
        {
          q: "Un portable chiffré par BitLocker est allumé et déverrouillé. Que risquez-vous en l'éteignant avant toute collecte ?",
          options: [
            "Rien, l'image disque reste exploitable sans la clé",
            "Perdre l'accès aux données, faute de clé de récupération",
            "Déclencher l'effacement automatique du volume chiffré",
            'Corrompre le volume, car BitLocker exige un arrêt propre',
          ],
          answer: 1,
          explain: "Une fois éteint, le volume redevient illisible sans clé, et la mémoire est perdue ; une acquisition logique ou la récupération de la clé doit précéder l'extinction. BitLocker n'efface ni ne corrompt le disque à l'arrêt.",
        },
        {
          q: "Quel outil de collecte d'artefacts a été publié en source ouverte par l'ANSSI ?",
          options: [
            "DFIR ORC",
            "Volatility",
            "Wireshark",
            "Autopsy",
          ],
          answer: 0,
          explain: "DFIR ORC est l'outil de collecte de l'ANSSI. Volatility analyse la mémoire, Wireshark le réseau, Autopsy est une suite d'analyse indépendante.",
        },
        {
          q: "Que doit contenir un registre de traçabilité pour chaque transfert d'une pièce ?",
          options: [
            "Le nom du dernier détenteur et l'emplacement actuel",
            'Le hash de la pièce et le résultat de son analyse',
            'Remettant, destinataire, date, motif et signatures',
            "La date d'acquisition et l'outil utilisé pour la copie",
          ],
          answer: 2,
          explain: "La traçabilité doit être continue : chaque changement de main est documenté (qui remet, qui reçoit, quand, pourquoi, avec signature). Les résultats d'analyse figurent dans le rapport, et les conditions d'acquisition sont décrites une fois, au moment de la collecte.",
        },
      ],
    },
    // ------------------------------------------------------------------
    {
      id: 'artefacts',
      title: 'Artefacts Windows et Linux',
      minutes: 20,
      objectives: [
        "Savoir quel artefact prouve une exécution, une présence ou un accès",
        'Exploiter registre, journaux EVTX et métadonnées NTFS',
        'Retrouver les traces essentielles sur un serveur Linux',
      ],
      blocks: [
        {
          type: 'p',
          text: "Un **artefact** est une trace laissée par le fonctionnement normal du système. Chacun répond à une question précise : un programme a-t-il été **exécuté**, ou seulement **présent** ? Quel utilisateur a **ouvert** quel fichier ? Les conclusions solides reposent sur **plusieurs artefacts concordants**, jamais sur un seul.",
        },
        {
          type: 'table',
          head: ['Artefact', 'Emplacement', 'Ce qu\'il apporte', 'Limites'],
          rows: [
            ['Prefetch', '`C:\\Windows\\Prefetch\\*.pf`', "Exécution, nombre d'exécutions, jusqu'à 8 dernières dates, fichiers chargés", 'Désactivé par défaut sur Windows Server'],
            ['Amcache', '`C:\\Windows\\AppCompat\\Programs\\Amcache.hve`', 'Chemin et SHA-1 des exécutables, éditeur', 'Présence ne vaut pas toujours exécution'],
            ['ShimCache (AppCompatCache)', 'Ruche SYSTEM', "Fichiers vus par le système, date de modification", "Écrit à l'arrêt ; n'atteste pas l'exécution sur les Windows récents"],
            ['UserAssist', 'NTUSER.DAT', "Programmes lancés depuis l'interface graphique, compteur, dernière exécution", 'Noms encodés en ROT13'],
            ['BAM', 'Ruche SYSTEM, clé `bam`', 'Dernière exécution par utilisateur (SID)', 'Windows 10 et suivants'],
            ['ShellBags', 'NTUSER.DAT et UsrClass.dat', 'Dossiers consultés, y compris supprimés ou sur clé USB', 'Pas de détail fichier par fichier'],
            ['Fichiers LNK', '`%APPDATA%\\Microsoft\\Windows\\Recent`', 'Fichier ouvert, chemin, volume, horodatages de la cible', 'Écrasés à chaque nouvelle ouverture'],
            ['Jump Lists', '`Recent\\AutomaticDestinations`', 'Fichiers récents par application', 'Format propre à chaque application'],
            ['$MFT et $UsnJrnl', 'Racine du volume NTFS', 'Création, renommage, suppression ; horodatages MACB', 'Le journal USN tourne'],
            ['EVTX', '`C:\\Windows\\System32\\winevt\\Logs`', 'Authentifications, services, PowerShell, RDP', 'Rotation, effacement possible'],
            ['SRUM', '`C:\\Windows\\System32\\sru\\SRUDB.dat`', 'Octets envoyés et reçus par application', 'Historique de quelques semaines'],
          ],
        },
        {
          type: 'terms',
          items: [
            { term: 'MACB', def: "Les quatre horodatages d'un fichier : Modified, Accessed, Changed (métadonnées modifiées), Born (création)." },
            { term: '$STANDARD_INFORMATION et $FILE_NAME', def: "Deux attributs NTFS qui portent chacun des horodatages ; le premier est modifiable par une API standard, le second beaucoup plus difficilement." },
            { term: 'Timestomping', def: "Modification volontaire des horodatages d'un fichier pour le fondre dans les fichiers système." },
            { term: 'Ruche (hive)', def: "Fichier qui contient une partie du registre : SAM, SYSTEM, SOFTWARE, SECURITY, NTUSER.DAT, UsrClass.dat." },
          ],
        },
        { type: 'h', text: 'Le registre' },
        {
          type: 'list',
          items: [
            "Ruches système dans `C:\\Windows\\System32\\config\\` ; ruches utilisateur dans chaque profil. Collectez aussi les fichiers `.LOG1` et `.LOG2` : ils contiennent des modifications pas encore écrites dans la ruche.",
            "**Persistance** : clés `Run`, `RunOnce`, `Services`, `Winlogon`.",
            "**Périphériques USB** : `SYSTEM\\CurrentControlSet\\Enum\\USBSTOR` et `MountedDevices` relient une clé USB à une lettre de lecteur.",
            "**Activité utilisateur** : `RecentDocs`, `TypedPaths` (chemins saisis dans l'Explorateur), `RunMRU` (commandes de la boîte Exécuter).",
          ],
        },
        {
          type: 'code',
          lang: 'powershell',
          caption: "Traitement d'une collecte de triage avec les outils d'Eric Zimmerman (sortie CSV pour la chronologie)",
          code: String.raw`PECmd.exe -d C:\Collecte\Windows\Prefetch --csv C:\Analyse\prefetch
AmcacheParser.exe -f C:\Collecte\Windows\AppCompat\Programs\Amcache.hve --csv C:\Analyse\amcache
AppCompatCacheParser.exe -f C:\Collecte\Windows\System32\config\SYSTEM --csv C:\Analyse\shimcache
MFTECmd.exe -f 'C:\Collecte\C\$MFT' --csv C:\Analyse\mft
EvtxECmd.exe -d C:\Collecte\Windows\System32\winevt\Logs --csv C:\Analyse\evtx`,
        },
        {
          type: 'vuln',
          vuln: {
            id: 'dfir-powershell-non-journalise',
            name: 'PowerShell non journalisé',
            severity: 'Élevée',
            summary: "Les scripts PowerShell exécutés par l'attaquant ne laissent aucune trace exploitable dans les journaux.",
            why: "Par défaut, seuls certains blocs jugés suspects sont journalisés. La journalisation des modules et la transcription sont désactivées, et PowerShell 2.0, qui ne connaît ni la journalisation des blocs de script ni AMSI, reste parfois installé.",
            exploit: "L'attaquant exécute des scripts encodés en base64 ou chargés directement en mémoire ; au besoin, il lance `powershell -version 2` pour échapper aux mécanismes récents.",
            impact: "Impossible de savoir ce qui a été exécuté : vol d'identifiants, reconnaissance, téléchargement de charges.",
            fixes: [
              "Activer par GPO la journalisation des blocs de script (événement 4104), qui enregistre le code après désobfuscation.",
              "Activer la journalisation des modules (4103) et la transcription vers un partage protégé en écriture seule.",
              "Supprimer la fonctionnalité Windows PowerShell 2.0.",
              "Centraliser le journal `Microsoft-Windows-PowerShell/Operational` dans le SIEM.",
              "Restreindre PowerShell en mode de langage contraint via App Control pour les utilisateurs standard.",
            ],
            detect: "Événements 4104 contenant des appels de téléchargement ou d'injection ; processus `powershell.exe` lancé avec `-version 2` ou `-enc` ; absence d'événements 4104 sur une machine où PowerShell s'exécute.",
            refs: ['MITRE ATT&CK T1059.001 (PowerShell)', 'MITRE ATT&CK T1562.010 (Downgrade Attack)'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'dfir-horodatage-unique',
            name: 'Conclusions fondées sur un seul horodatage',
            severity: 'Moyenne',
            summary: "L'analyste date l'arrivée d'un malware d'après la date de création affichée par l'Explorateur, que l'attaquant a falsifiée.",
            why: "L'attribut `$STANDARD_INFORMATION`, celui qu'affichent les outils courants, se modifie avec une simple API Windows. Un attaquant peut copier les dates d'un fichier système sur son binaire.",
            exploit: "Le malware déposé hier affiche une date de création de 2019 ; l'analyste l'écarte comme fichier ancien et légitime, ou se trompe sur le début de l'intrusion.",
            impact: "Chronologie fausse, périmètre temporel erroné, sauvegarde « saine » restaurée alors qu'elle contient déjà le malware.",
            fixes: [
              "Comparer systématiquement les horodatages de `$STANDARD_INFORMATION` et de `$FILE_NAME` dans la MFT.",
              "Recouper avec le journal USN, Prefetch, Amcache et les journaux d'événements.",
              "Se méfier des horodatages aux fractions de seconde nulles, typiques de certains outils de falsification.",
            ],
            detect: "Date de création `$STANDARD_INFORMATION` antérieure à celle de `$FILE_NAME`, ou incohérente avec l'entrée du journal USN qui enregistre la création réelle.",
            refs: ['MITRE ATT&CK T1070.006 (Timestomp)'],
          },
        },
        { type: 'h', text: 'Sous Linux' },
        {
          type: 'table',
          head: ['Artefact', 'Emplacement', 'Usage'],
          rows: [
            ['Authentifications', '`/var/log/auth.log` (Debian, Ubuntu) ou `/var/log/secure` (RHEL)', 'Connexions SSH, sudo, échecs'],
            ['Journal systemd', '`journalctl`, `/var/log/journal/`', 'Services, démarrages, messages du noyau'],
            ['Sessions', '`/var/log/wtmp`, `btmp`, `lastlog` (commandes `last`, `lastb`)', 'Historique des connexions et des échecs'],
            ['Historique shell', '`~/.bash_history`', 'Commandes saisies ; peu fiable, facile à désactiver'],
            ['Persistance', 'crontab, unités systemd, `authorized_keys`, `/etc/ld.so.preload`', 'Accès durable'],
            ['Répertoires temporaires', '`/tmp`, `/var/tmp`, `/dev/shm`', 'Outils déposés, souvent exécutables'],
            ['auditd', '`/var/log/audit/audit.log`', 'Appels système, exécutions, accès aux fichiers sensibles si configuré'],
          ],
        },
        {
          type: 'check',
          question: {
            q: "Un exécutable suspect apparaît dans Amcache mais pas dans Prefetch, sur un serveur Windows. Que pouvez-vous conclure ?",
            options: [
              "Le fichier n'a pas été exécuté, faute d'entrée Prefetch",
              'Le fichier a été exécuté une fois, puis supprimé',
              'Le Prefetch est désactivé par défaut sur Windows Server',
              "Amcache suffit à prouver l'exécution, le Prefetch est inutile",
            ],
            answer: 2,
            explain: 'Sur Windows Server, le Prefetch est désactivé par défaut : son absence ne prouve rien. Amcache atteste la présence du fichier mais ne suffit pas à prouver son exécution. Il faut recouper avec les événements 4688 ou Sysmon 1, BAM ou la télémétrie EDR.',
          },
        },
      ],
      keyPoints: [
        "Distinguer preuve d'exécution (Prefetch, BAM, UserAssist, 4688) et preuve de présence (Amcache, ShimCache).",
        "Le registre révèle persistance, périphériques USB et activité utilisateur ; collectez les ruches avec leurs fichiers .LOG.",
        "Comparer $STANDARD_INFORMATION et $FILE_NAME démasque le timestomping.",
        "Sous Linux : auth.log ou secure, journald, wtmp/btmp, crontab, systemd, authorized_keys, /dev/shm.",
        "Une conclusion solide repose sur plusieurs artefacts concordants.",
      ],
      quiz: [
        {
          q: "Quel artefact permet d'estimer le volume de données envoyées par une application, utile pour soupçonner une exfiltration ?",
          options: [
            'BAM',
            'SRUM',
            'LNK',
            'Amcache',
          ],
          answer: 1,
          explain: "SRUM enregistre la consommation réseau par application sur plusieurs semaines. BAM et Amcache concernent l'exécution ou la présence d'un programme, les fichiers LNK l'ouverture de fichiers.",
        },
        {
          q: "Que permettent de démontrer les ShellBags ?",
          options: [
            "Qu'un utilisateur a consulté un dossier, même supprimé depuis",
            "Qu'un fichier précis a été ouvert, avec son contenu exact",
            "Qu'un programme a été exécuté, avec le nombre et la date de lancements",
            "Qu'un processus a ouvert des connexions réseau sortantes",
          ],
          answer: 0,
          explain: "Les ShellBags mémorisent l'affichage des dossiers dans l'Explorateur, y compris sur une clé USB ou après suppression. Ils ne contiennent ni contenu de fichier, ni compteur d'exécution (Prefetch, UserAssist), ni activité réseau.",
        },
        {
          q: "Quel événement Windows enregistre le contenu désobfusqué des scripts PowerShell lorsque la journalisation adéquate est activée ?",
          options: [
            "4624",
            "7045",
            "1102",
            "4104",
          ],
          answer: 3,
          explain: "L'événement 4104 (Script Block Logging) contient le code tel qu'il est réellement exécuté. 4624 concerne les ouvertures de session, 7045 les installations de services.",
        },
        {
          q: "Sur un serveur Ubuntu, où cherchez-vous en premier les connexions SSH réussies et échouées ?",
          options: [
            "/etc/passwd",
            "/var/log/syslog uniquement",
            "/var/log/auth.log",
            "~/.ssh/known_hosts",
          ],
          answer: 2,
          explain: "Sur les distributions Debian et Ubuntu, sshd journalise dans auth.log (et dans journald). known_hosts liste les serveurs auxquels l'utilisateur s'est connecté, pas les connexions reçues.",
        },
      ],
    },
    // ------------------------------------------------------------------
    {
      id: 'memoire-chronologie',
      title: 'Analyse mémoire et chronologie',
      minutes: 18,
      objectives: [
        'Repérer processus anormaux, connexions et injections avec Volatility',
        'Connaître la filiation normale des processus Windows',
        'Construire et exploiter une super timeline',
      ],
      blocks: [
        {
          type: 'p',
          text: "La mémoire vive contient ce que le disque ne montre pas : code injecté, malwares sans fichier, connexions réseau actives, lignes de commande complètes, parfois des clés de chiffrement. **Volatility 3**, cadriciel open source de référence, reconstruit ces structures à partir d'une image mémoire brute.",
        },
        {
          type: 'terms',
          items: [
            { term: 'Image mémoire', def: "Copie du contenu de la RAM à un instant donné, au format brut, LiME ou issue d'un fichier d'hibernation ou de VM." },
            { term: 'Volatility 3', def: "Cadriciel d'analyse mémoire en Python ; il s'appuie sur des tables de symboles du noyau analysé pour interpréter les structures." },
            { term: 'Injection de code', def: "Écriture et exécution de code dans l'espace mémoire d'un autre processus, souvent légitime, pour s'y cacher." },
            { term: 'Super timeline', def: "Chronologie unique qui fusionne les horodatages de centaines de types d'artefacts (fichiers, registre, journaux, navigateur)." },
          ],
        },
        {
          type: 'table',
          head: ['Plugin Volatility 3', 'Question à laquelle il répond'],
          rows: [
            ['`windows.pstree`', 'Quelle est la filiation des processus ? Un parent est-il incohérent ?'],
            ['`windows.psscan`', 'Existe-t-il des processus terminés ou cachés, absents de la liste officielle ?'],
            ['`windows.cmdline`', 'Avec quels arguments chaque processus a-t-il été lancé ?'],
            ['`windows.netscan`', 'Quelles connexions et quels ports en écoute, pour quel processus ?'],
            ['`windows.malfind`', 'Quelles zones mémoire sont exécutables et modifiables sans fichier associé (signe d\'injection) ?'],
            ['`windows.dlllist` / `windows.svcscan`', 'Quelles DLL sont chargées, quels services existent ?'],
            ['`linux.pslist` / `linux.bash`', "Processus et historique bash récupéré en mémoire sur un système Linux"],
          ],
        },
        {
          type: 'code',
          lang: 'bash',
          caption: "Première passe d'analyse d'une image mémoire Windows",
          code: `vol -f srv-app01.raw windows.pstree
vol -f srv-app01.raw windows.cmdline
vol -f srv-app01.raw windows.netscan
vol -f srv-app01.raw windows.malfind --pid 4316
vol -f srv-app01.raw -o ./extraits windows.malfind --pid 4316 --dump   # extraire pour analyse YARA`,
        },
        {
          type: 'table',
          head: ['Processus', 'Parent attendu', 'Anomalies typiques'],
          rows: [
            ['`smss.exe`', '`System`', 'Plusieurs instances persistantes'],
            ['`wininit.exe`', '`smss.exe` (terminé ensuite)', 'Lancé depuis un autre répertoire que System32'],
            ['`services.exe`', '`wininit.exe`', 'Plus d\'une instance'],
            ['`svchost.exe`', '`services.exe`', "Autre parent, absence d'argument `-k`, chemin hors System32"],
            ['`lsass.exe`', '`wininit.exe`', 'Plus d\'une instance, processus enfants'],
            ['`explorer.exe`', '`userinit.exe` (terminé ensuite)', 'Connexions réseau directes vers Internet'],
          ],
        },
        {
          type: 'steps',
          title: "Démarche d'analyse mémoire",
          items: [
            { title: 'Processus', text: "Comparer pslist et psscan, vérifier filiation, chemins et nombre d'instances." },
            { title: 'Lignes de commande', text: 'Repérer encodage base64, chemins temporaires, outils d\'administration détournés.' },
            { title: 'Réseau', text: 'Relier chaque connexion sortante à son processus ; une connexion depuis `lsass.exe` ou `notepad.exe` est anormale.' },
            { title: 'Injections', text: 'Examiner les résultats de malfind : un en-tête `MZ` dans une zone privée exécutable est un signal fort.' },
            { title: 'Extraction', text: 'Extraire les zones suspectes, les analyser avec YARA, en tirer des indicateurs pour la chasse sur le parc.' },
          ],
        },
        { type: 'h', text: 'Construire la chronologie' },
        {
          type: 'p',
          text: "La chronologie répond à la question centrale : **que s'est-il passé, dans quel ordre ?** Partez d'un **point pivot** certain (alerte, fichier malveillant, connexion), examinez ce qui l'entoure, puis élargissez. Les outils **plaso** (log2timeline) produisent une super timeline ; **Timesketch** permet de l'analyser à plusieurs.",
        },
        {
          type: 'code',
          lang: 'bash',
          caption: 'Super timeline avec plaso, puis filtrage sur la fenêtre de l\'incident',
          code: `log2timeline.py --storage-file pc-compta-07.plaso /mnt/preuves/pc-compta-07.E01
psort.py -o l2tcsv -w pc-compta-07.csv pc-compta-07.plaso \\
  "date > datetime('2026-11-02T00:00:00') AND date < datetime('2026-11-04T00:00:00')"`,
        },
        {
          type: 'vuln',
          vuln: {
            id: 'dfir-horloges-desynchronisees',
            name: 'Horloges désynchronisées et fuseaux mélangés',
            severity: 'Moyenne',
            summary: "Les sources d'une enquête n'ont pas la même heure de référence : la chronologie place des effets avant leurs causes.",
            why: "Certaines machines dérivent faute de synchronisation NTP ; certains équipements journalisent en heure locale, d'autres en UTC ; le changement d'heure d'été crée des doublons ou des trous d'une heure.",
            exploit: "Pas d'exploitation directe, mais l'attaquant profite de la confusion : un mouvement latéral paraît antérieur à l'accès initial, un compte innocent est soupçonné, une sauvegarde compromise est jugée saine.",
            impact: "Conclusions fausses, périmètre mal établi, rapport contestable en justice.",
            fixes: [
              "Synchroniser toute l'infrastructure sur une hiérarchie NTP commune (dans un domaine, l'émulateur PDC synchronisé sur une source fiable).",
              "Journaliser en UTC ou au format ISO 8601 avec décalage explicite.",
              "Relever à la collecte l'heure de chaque système et son écart avec une horloge de référence, et documenter le fuseau de chaque source.",
              "Normaliser toutes les sources en UTC avant de construire la chronologie.",
            ],
            detect: "Comparer une même action vue par deux sources (authentification sur le contrôleur de domaine et sur le serveur cible) : un écart constant révèle une dérive.",
            refs: ['ISO 8601', 'RFC 5905 (NTPv4)'],
          },
        },
        {
          type: 'check',
          question: {
            q: "Volatility montre un `svchost.exe` dont le parent est `explorer.exe` et qui maintient une connexion vers une adresse IP étrangère. Que faites-vous ?",
            options: [
              "L'ignorer : svchost.exe est un processus système légitime",
              'Le traiter comme suspect : ligne de commande, chemin, malfind',
              "Redémarrer la machine pour voir s'il réapparaît au démarrage",
              'Terminer le processus puis supprimer son exécutable du disque',
            ],
            answer: 1,
            explain: 'Un svchost.exe légitime est toujours lancé par services.exe ; un parent explorer.exe trahit un usurpateur ou une injection, à examiner (ligne de commande, chemin, zones mémoire avec malfind). Terminer le processus ou redémarrer détruirait les preuves en mémoire.',
          },
        },
      ],
      keyPoints: [
        "La mémoire révèle injections, malwares sans fichier, connexions et lignes de commande que le disque ne montre pas.",
        "pstree, psscan, cmdline, netscan et malfind forment la première passe de Volatility 3.",
        "Connaître la filiation normale (services.exe → svchost.exe, wininit.exe → lsass.exe) permet de repérer les imposteurs.",
        "Une chronologie se construit à partir d'un point pivot, sur des sources normalisées en UTC.",
      ],
      quiz: [
        {
          q: "Pourquoi comparer les résultats de windows.pslist et windows.psscan ?",
          options: [
            'Pour distinguer les processus 32 bits des processus 64 bits',
            'Pour retrouver les connexions réseau ouvertes par chaque processus',
            'Pour trouver des processus terminés ou cachés par un rootkit',
            'Pour extraire les condensats de mots de passe des utilisateurs',
          ],
          answer: 2,
          explain: "psscan recherche les structures de processus dans toute la mémoire ; un processus détaché de la liste chaînée par un rootkit n'apparaît que là. Les connexions relèvent de netscan, les condensats de hashdump, et l'architecture n'a rien à voir.",
        },
        {
          q: "Quel est le parent attendu de lsass.exe sur un Windows moderne ?",
          options: [
            "wininit.exe",
            "explorer.exe",
            "services.exe",
            "svchost.exe",
          ],
          answer: 0,
          explain: "lsass.exe est lancé par wininit.exe et n'existe qu'en une seule instance. services.exe est le parent des svchost.exe, pas de lsass.",
        },
        {
          q: "Que signale typiquement le plugin malfind ?",
          options: [
            'Des fichiers supprimés encore présents dans la corbeille',
            'Des ports en écoute ouverts par des processus inconnus',
            'Des DLL chargées depuis un chemin inhabituel sur le disque',
            'Des zones mémoire exécutables et modifiables sans fichier',
          ],
          answer: 3,
          explain: "Des zones mémoire privées, exécutables et modifiables, sans fichier sur disque associé correspondent à du code injecté. Les ports relèvent de netscan, les DLL au chemin inhabituel de dlllist ou ldrmodules, et les fichiers supprimés de l'analyse du disque.",
        },
        {
          q: "Deux sources donnent des heures différentes d'une heure exactement pour le même événement. Quelle est l'explication la plus probable ?",
          options: [
            "Un attaquant a falsifié l'horodatage de l'une des sources",
            "Un mélange d'heure locale et d'UTC, ou l'heure d'été",
            "Une dérive progressive de l'horloge du serveur",
            "Un délai d'ingestion des événements par le SIEM",
          ],
          answer: 1,
          explain: "Un écart rond d'une ou deux heures signale presque toujours un problème de fuseau. Une dérive ou un délai d'ingestion produisent des écarts irréguliers. Il faut normaliser en UTC avant de soupçonner une falsification.",
        },
      ],
    },
    // ------------------------------------------------------------------
    {
      id: 'crise-obligations',
      title: 'Communication de crise et obligations',
      minutes: 16,
      objectives: [
        'Connaître les délais de notification : RGPD, NIS2, DORA, OIV',
        'Organiser la cellule de crise et sa communication',
        "Savoir à qui s'adresser : CNIL, ANSSI, forces de l'ordre",
      ],
      blocks: [
        {
          type: 'p',
          text: "Un incident majeur est autant une affaire juridique et de communication qu'une affaire technique. Les délais réglementaires courent à partir du moment où l'organisation **prend connaissance** de l'incident, pas de la fin de l'enquête : la notification se fait souvent en plusieurs étapes, avec des informations complétées au fil de l'investigation.",
        },
        {
          type: 'table',
          head: ['Obligation', 'Texte', 'Qui', 'Délai', 'Destinataire'],
          rows: [
            ['Violation de données personnelles', 'RGPD, article 33', 'Tout responsable de traitement, sauf risque improbable pour les personnes', '72 h après en avoir pris connaissance', 'CNIL'],
            ['Information des personnes', 'RGPD, article 34', 'Responsable de traitement, si risque élevé', 'Dans les meilleurs délais', 'Personnes concernées'],
            ['Incident important', 'NIS2, article 23', 'Entités essentielles et importantes', 'Alerte précoce 24 h, notification 72 h, rapport final sous un mois', 'CSIRT ou autorité nationale (ANSSI en France)'],
            ['Incident majeur lié aux TIC', 'DORA', 'Entités financières', 'Notification initiale 4 h après classification comme majeur et au plus tard 24 h après la détection, rapport intermédiaire 72 h, rapport final sous un mois', 'Autorité financière compétente (ACPR, AMF en France)'],
            ['Incident sur un SIIV', 'Code de la défense (LPM 2013)', "Opérateurs d'importance vitale", 'Sans délai', 'ANSSI'],
            ['Indemnisation d\'une rançon', 'Code des assurances (LOPMI 2023)', 'Toute victime assurée', 'Plainte sous 72 h', 'Police, gendarmerie ou procureur'],
          ],
        },
        {
          type: 'callout',
          variant: 'info',
          title: 'Notifier sans tout savoir',
          text: "L'article 33 du RGPD autorise explicitement une notification par étapes lorsque toutes les informations ne sont pas disponibles. Attendre la fin de l'enquête pour notifier est une erreur fréquente : documentez l'heure de prise de connaissance et notifiez ce que vous savez, en signalant que des compléments suivront.",
        },
        {
          type: 'terms',
          items: [
            { term: 'Violation de données personnelles', def: "Incident entraînant la destruction, la perte, l'altération, la divulgation ou l'accès non autorisé à des données personnelles." },
            { term: 'Alerte précoce', def: "Première notification NIS2 sous 24 heures : elle indique notamment si l'incident semble malveillant ou peut avoir un effet transfrontière." },
            { term: 'Cellule de crise', def: "Structure temporaire qui réunit décideurs et experts pour piloter la crise, avec des rôles et un rythme définis à l'avance." },
            { term: 'Main courante', def: "Journal horodaté de toutes les décisions, actions et informations reçues pendant la crise." },
          ],
        },
        {
          type: 'steps',
          title: 'Organiser la crise',
          items: [
            { title: 'Cellule décisionnelle', text: "Direction générale, juridique, DPO, communication, RSSI : arbitre et assume les décisions (arrêt d'activité, notification, paiement ou non)." },
            { title: 'Cellule opérationnelle', text: "Équipe de réponse, exploitation, prestataire : investigation, confinement, reconstruction." },
            { title: 'Rythme', text: "Points de situation à heures fixes, synthèse écrite après chaque point." },
            { title: 'Traçabilité', text: 'Main courante tenue par une personne dédiée.' },
            { title: 'Durée', text: "Organiser des relèves : une crise cyber dure des semaines, l'épuisement des équipes est un risque majeur." },
          ],
        },
        {
          type: 'list',
          items: [
            "**Un porte-parole unique** et des éléments de langage validés par la cellule décisionnelle.",
            "**Des faits vérifiés uniquement** : ni spéculation sur l'attribution, ni promesse de date de reprise non maîtrisée.",
            "**L'ordre d'information** : salariés, clients et partenaires concernés avant la presse, qui l'apprendra de toute façon.",
            "**Anticiper la double extorsion** : préparer la réponse à une publication des données avant qu'elle n'arrive.",
            "**Se coordonner** avec l'assureur, l'avocat, les autorités et, le cas échéant, l'autorité de contrôle sectorielle.",
          ],
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Maersk et NotPetya, 2017',
          text: "Après NotPetya, le transporteur Maersk a dû reconstruire en une dizaine de jours des milliers de serveurs et de postes. La reconstruction de l'Active Directory n'a été possible que grâce à un contrôleur de domaine au Ghana, resté hors ligne à cause d'une coupure de courant au moment de l'attaque. L'entreprise a communiqué publiquement et régulièrement sur la crise, ce qui a contribué à préserver la confiance de ses clients.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'dfir-notification-tardive',
            name: 'Notification tardive faute de procédure',
            severity: 'Élevée',
            summary: "L'organisation dépasse les délais de notification parce que personne ne sait qui qualifie l'incident, qui décide et comment notifier.",
            why: "Le DPO et le juridique sont informés tardivement, l'heure de prise de connaissance n'est pas consignée, les modèles et accès aux portails de notification n'existent pas, et l'on attend la fin de l'enquête pour « notifier quelque chose de complet ».",
            exploit: "Pas d'exploitation technique : le préjudice vient de la sanction et de la perte de confiance. Les groupes d'extorsion jouent d'ailleurs sur ce levier en menaçant d'informer eux-mêmes les autorités ou les clients.",
            impact: "Sanctions administratives (RGPD : jusqu'à 20 millions d'euros ou 4 % du chiffre d'affaires mondial ; NIS2 : jusqu'à 10 millions d'euros ou 2 % pour les entités essentielles), mise en cause des dirigeants, perte de confiance.",
            fixes: [
              "Intégrer le DPO et le juridique à la cellule de crise dès la qualification de l'incident.",
              "Consigner dans la main courante l'heure de prise de connaissance et chaque décision de qualification.",
              "Préparer des modèles de notification (CNIL, ANSSI, autorité sectorielle) et vérifier les accès aux portails.",
              "Rédiger une matrice : type d'incident, obligation applicable, délai, responsable.",
              "Tester la chaîne de notification lors des exercices de crise.",
            ],
            detect: "Exercices chronométrés : mesurer le délai entre la détection et la décision de notifier.",
            refs: ['RGPD articles 33 et 34', 'Directive (UE) 2022/2555 (NIS2), article 23', 'Règlement (UE) 2022/2554 (DORA)'],
          },
        },
        {
          type: 'callout',
          variant: 'warn',
          title: 'Plainte et cadre légal',
          text: "Déposez plainte auprès de la police ou de la gendarmerie, ou adressez-vous directement au procureur ; joignez la chronologie, les indicateurs et l'estimation du préjudice. Ne tentez jamais de « contre-attaquer » l'infrastructure de l'attaquant : accéder à un système sans autorisation reste une infraction (articles 323-1 et suivants du Code pénal), quelle que soit la cible.",
        },
        {
          type: 'check',
          question: {
            q: "Mardi 9 h, l'équipe confirme qu'une base clients a été exfiltrée. L'enquête durera encore deux semaines. Quand notifier la CNIL ?",
            options: [
              "À la fin de l'enquête, avec un dossier complet",
              'Avant vendredi 9 h, quitte à compléter ensuite',
              'Avant mercredi 9 h, soit 24 heures après la découverte',
              "Dans un mois, une fois l'impact évalué",
            ],
            answer: 1,
            explain: "Le délai de 72 heures court à partir de la prise de connaissance ; le RGPD prévoit une notification par étapes. Le délai de 24 heures est celui de l'alerte précoce NIS2 ; attendre la fin de l'enquête dépasserait le délai.",
          },
        },
      ],
      keyPoints: [
        "RGPD : notification à la CNIL sous 72 h, information des personnes si risque élevé.",
        "NIS2 : alerte précoce 24 h, notification 72 h, rapport final sous un mois ; DORA impose un rythme propre au secteur financier.",
        "Notifier par étapes plutôt qu'attendre la fin de l'enquête ; consigner l'heure de prise de connaissance.",
        "Cellule décisionnelle et cellule opérationnelle, porte-parole unique, main courante, relèves.",
        "Déposer plainte ; ne jamais contre-attaquer.",
      ],
      quiz: [
        {
          q: "Une entité essentielle au sens de NIS2 détecte un incident important. Quel est son premier délai à respecter ?",
          options: [
            "Une alerte précoce sous 24 heures",
            "Un rapport final sous 72 heures",
            "Une notification sous un mois",
            "Aucun délai, la notification est volontaire",
          ],
          answer: 0,
          explain: "NIS2 impose une alerte précoce sous 24 h, une notification sous 72 h et un rapport final sous un mois. La notification n'est pas facultative pour les entités régulées.",
        },
        {
          q: "Une violation de données ne présente aucun risque pour les personnes (données chiffrées, clé non compromise). Que prévoit le RGPD ?",
          options: [
            'Une notification à la CNIL sous 72 heures, même sans risque',
            "L'information individuelle de toutes les personnes",
            'Aucune notification CNIL, mais une documentation interne',
            'Un dépôt de plainte obligatoire sous 72 heures',
          ],
          answer: 3,
          explain: "L'article 33 exempte de notification les violations dont le risque est improbable ; le registre interne des violations reste obligatoire. L'information des personnes n'est due qu'en cas de risque élevé, et le RGPD n'impose aucune plainte.",
        },
        {
          q: "Pourquoi tenir une main courante pendant la crise ?",
          options: [
            "Pour remplacer le rapport d'investigation technique final",
            'Pour répondre à une obligation de la CNIL sur chaque incident',
            'Pour tracer et horodater décisions et actions de la cellule',
            'Pour alimenter en temps réel la communication à la presse',
          ],
          answer: 2,
          explain: "La main courante prouve qui a décidé quoi et quand, y compris l'heure de prise de connaissance utile aux notifications, et nourrit le retour d'expérience. Elle complète le rapport technique sans le remplacer.",
        },
        {
          q: "Un administrateur propose de pénétrer le serveur de l'attaquant pour supprimer les données volées. Que répondez-vous ?",
          options: [
            "C'est légal puisqu'il s'agit de nos propres données",
            "C'est interdit : un accès non autorisé reste une infraction pénale",
            "C'est possible avec l'accord écrit de la direction générale",
            "C'est autorisé au titre de la légitime défense numérique",
          ],
          answer: 1,
          explain: "Les articles 323-1 et suivants du Code pénal s'appliquent quelle que soit la cible ; ce serveur appartient souvent à une victime tierce, et l'action peut nuire à l'enquête judiciaire. L'accord de la direction ne crée aucune autorisation légale, et aucune « légitime défense numérique » n'existe en droit français.",
        },
      ],
    },
  ],
  exam: [
    {
      q: "Une alerte EDR signale l'exécution de Mimikatz sur un serveur de fichiers. L'administrateur de garde veut ouvrir une session RDP avec son compte d'administrateur du domaine pour « regarder ». Que lui répondez-vous ?",
      options: [
        'Oui, à condition de fermer la session dès la vérification',
        "Non : redémarrer d'abord le serveur pour arrêter Mimikatz",
        'Non : isoler et collecter à distance avec un compte de réponse dédié',
        'Oui, mais avec le compte administrateur local du serveur',
      ],
      answer: 2,
      explain: "Une session interactive privilégiée laisse ses identifiants dans la mémoire d'une machine où un outil de vol d'identifiants s'exécute : même brève, elle offre le compte à l'attaquant, et un compte local partagé l'expose aussi. L'isolement et la collecte à distance avec un compte de réponse limité évitent cette aggravation ; redémarrer détruirait la mémoire.",
    },
    {
      q: "Vous devez collecter des preuves sur 400 postes potentiellement touchés en moins de 24 heures. Quelle approche choisissez-vous ?",
      options: [
        'Un triage à distance, puis des images des postes prioritaires',
        'Une image disque complète de chaque poste, lancée en parallèle',
        "Une analyse antivirus complète sur l'ensemble des postes",
        'Une réinstallation des postes avant toute analyse',
      ],
      answer: 0,
      explain: 'Le triage à distance (DFIR ORC, KAPE, Velociraptor) collecte en minutes les artefacts décisifs et permet de prioriser ; 400 images complètes prendraient des jours, même en parallèle. Un antivirus ne collecte rien et réinstaller détruirait toutes les preuves.',
    },
    {
      q: "Dans une MFT, un binaire suspect a une date de création $STANDARD_INFORMATION en 2018 et une date de création $FILE_NAME du 3 novembre 2026. Que concluez-vous ?",
      options: [
        'Le fichier date de 2018 et est probablement légitime',
        'La MFT est corrompue et donc inexploitable en justice',
        'Le fichier a été restauré depuis une sauvegarde de 2018',
        'Un timestomping : $SI falsifié, fichier arrivé récemment',
      ],
      answer: 3,
      explain: "$FILE_NAME est bien plus difficile à modifier ; une date $SI antérieure à $FN est le signe classique du timestomping. Une copie depuis une sauvegarde ne produit pas cette incohérence.",
    },
    {
      q: "L'analyse mémoire révèle deux processus lsass.exe, dont l'un est lancé depuis C:\\Users\\Public. Que signifie cette observation ?",
      options: [
        'Un comportement normal sur un contrôleur de domaine',
        'Un processus malveillant qui usurpe le nom de lsass.exe',
        'Une instance LSA isolée créée par Credential Guard',
        'Un lsass.exe de secours lancé par une mise à jour Windows',
      ],
      answer: 1,
      explain: "Il n'existe qu'une instance légitime de lsass.exe, lancée depuis System32 par wininit.exe, y compris sur un contrôleur de domaine. Credential Guard ajoute LsaIso.exe, pas un second lsass.exe. Un chemin dans un répertoire utilisateur trahit l'imposture.",
    },
    {
      q: "Après une compromission du domaine, l'équipe a supprimé les malwares et réinitialisé les mots de passe des utilisateurs. Une semaine plus tard, l'attaquant est de nouveau administrateur du domaine sans aucune authentification visible. Quelle étape a été omise ?",
      options: [
        'La réinitialisation, deux fois, du compte krbtgt',
        "La notification de l'incident à la CNIL sous 72 h",
        'La désactivation du protocole NTLM sur le domaine',
        'Le renouvellement du certificat TLS du webmail',
      ],
      answer: 0,
      explain: "Avec la clé krbtgt volée, l'attaquant forge des Golden Tickets Kerberos valides sans mot de passe : désactiver NTLM n'y change rien. Seule une double réinitialisation espacée invalide cette clé.",
    },
    {
      q: "Sur un serveur Windows, aucun fichier Prefetch n'existe pour un outil d'exfiltration trouvé dans C:\\ProgramData. Comment démontrer qu'il a été exécuté ?",
      options: [
        "C'est impossible sans Prefetch sur ce serveur",
        'En lisant la date de modification du fichier',
        "En recoupant 4688 ou Sysmon 1, l'EDR, BAM et SRUM",
        "Par sa présence dans ShimCache, qui prouve l'exécution",
      ],
      answer: 2,
      explain: "Le Prefetch est désactivé par défaut sur Windows Server ; d'autres sources prouvent l'exécution et SRUM peut même quantifier le volume envoyé. ShimCache n'atteste pas l'exécution sur les Windows récents.",
    },
    {
      q: "Une entreprise de transport, entité essentielle au sens de NIS2, subit un ransomware qui expose aussi des données de salariés. Quelles notifications doit-elle préparer ?",
      options: [
        "Uniquement la CNIL, sous un mois après l'incident",
        "Uniquement l'ANSSI, sous 72 heures, pour les deux volets",
        "Aucune tant que l'enquête technique n'est pas terminée",
        'Alerte NIS2 sous 24 h et notification CNIL sous 72 h',
      ],
      answer: 3,
      explain: "Les deux régimes s'appliquent en parallèle : NIS2 pour l'incident (alerte précoce à l'autorité nationale sous 24 h), RGPD pour les données personnelles (CNIL sous 72 h). Attendre la fin de l'enquête ferait dépasser les deux délais.",
    },
    {
      q: "Un analyste construit une chronologie : l'exécution du malware sur le poste semble précéder de 58 minutes la réception du courriel piégé. Quelle vérification s'impose d'abord ?",
      options: [
        "Le fuseau horaire et la dérive d'horloge de chaque source",
        'La signature numérique et la date de compilation du malware',
        "La version de Volatility utilisée pour l'analyse",
        'Le nombre de destinataires ayant reçu le courriel',
      ],
      answer: 0,
      explain: "Un effet avant sa cause, avec un écart proche d'une heure, signale un problème de fuseau ou de dérive. Il faut normaliser en UTC avant toute conclusion.",
    },
    {
      q: "Le serveur à analyser est une machine virtuelle VMware toujours en cours d'exécution. Quelle première action de collecte est la plus pertinente ?",
      options: [
        'Arrêter la VM proprement, puis copier son disque virtuel',
        "Installer un outil d'analyse dans la VM pour l'examiner",
        'Prendre un instantané avec mémoire, puis copier ses fichiers',
        "Lancer une analyse antivirus complète depuis l'intérieur de la VM",
      ],
      answer: 2,
      explain: "L'instantané avec mémoire capture l'état complet sans rien exécuter dans l'invité. Arrêter la VM détruit la mémoire ; installer un outil modifie le système analysé.",
    },
    {
      q: "La cellule de crise organise ses échanges par la messagerie de l'entreprise. L'attaquant semble anticiper chaque action de remédiation. Quelle est l'hypothèse la plus probable et la réponse adaptée ?",
      options: [
        'Une coïncidence : poursuivre le plan sans le modifier',
        "L'attaquant lit la messagerie : basculer sur un canal hors bande",
        "Un membre de la cellule est complice : l'écarter sur-le-champ",
        'Le pare-feu est mal configuré : le redémarrer en urgence',
      ],
      answer: 1,
      explain: "Un attaquant administrateur accède aux boîtes aux lettres ; c'est la raison d'être d'un canal de crise hors du SI, préparé à l'avance, et il faut revoir le plan d'éviction. Accuser un membre de l'équipe sans preuve est à la fois injuste et inefficace.",
    },
    {
      q: "Lors d'une investigation sur un serveur Linux compromis, `.bash_history` de root est vide. Qu'en déduisez-vous ?",
      options: [
        "Personne ne s'est connecté en root : l'accès est passé par sudo",
        "Le serveur n'a pas été compromis par un accès shell interactif",
        'Un effacement probable : chercher dans auditd, journald, la mémoire',
        "Le système de fichiers est corrompu : refaire l'image disque",
      ],
      answer: 2,
      explain: "L'historique shell se désactive (HISTFILE) ou s'efface trivialement ; son absence n'est pas une preuve d'innocence. auth.log, journald, auditd et l'analyse mémoire (linux.bash) peuvent retracer les connexions et récupérer les commandes.",
    },
    {
      q: "Un dirigeant demande de retarder la notification CNIL d'une semaine pour « ne pas inquiéter les clients avant le salon professionnel ». Que lui rappelez-vous ?",
      options: [
        "Que les 72 heures courent déjà et qu'un retard expose à des sanctions",
        'Que la CNIL accepte un retard justifié par un motif commercial',
        "Qu'une notification à l'ANSSI suffit à remplacer celle à la CNIL",
        'Que la notification est facultative sous 250 salariés',
      ],
      answer: 0,
      explain: "Aucun motif commercial ne suspend le délai de l'article 33 ; notifier l'ANSSI ne remplace pas la CNIL. La notification initiale peut être incomplète et précisée ensuite.",
    },
  ],
};

export default mod;
