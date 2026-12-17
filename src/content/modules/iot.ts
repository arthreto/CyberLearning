import type { Module } from '../types';

const mod: Module = {
  id: 'iot',
  title: 'IoT et systèmes embarqués',
  tagline: "Ouvrir un objet connecté, lire sa mémoire, comprendre pourquoi il tombe, et le concevoir pour qu'il résiste.",
  description:
    "Caméras, box, serrures, capteurs industriels : des milliards d'objets exécutent un micrologiciel souvent conçu au moindre coût. Ce module suit le chemin d'un auditeur, de l'anatomie matérielle aux interfaces de débogage, de l'extraction du micrologiciel aux botnets comme Mirai, puis les mesures de conception et les obligations européennes (ETSI EN 303 645, Cyber Resilience Act).",
  category: 'Systèmes embarqués',
  level: 'Intermédiaire',
  icon: 'chip',
  accent: '#10b981',
  order: 9,
  prerequisites: ['Bases de Linux en ligne de commande', 'Notions de réseau TCP/IP'],
  lessons: [
    // ------------------------------------------------------------------
    {
      id: 'anatomie-objet-connecte',
      title: "Anatomie d'un objet connecté",
      minutes: 14,
      objectives: [
        "Identifier les composants matériels et logiciels d'un objet connecté",
        "Situer les surfaces d'attaque de l'écosystème : objet, application, cloud",
        "Comprendre les protocoles MQTT et CoAP et leurs erreurs de configuration courantes",
      ],
      blocks: [
        {
          type: 'p',
          text: "Un objet connecté n'est pas un appareil isolé : c'est un **écosystème** formé de l'objet, d'une application mobile, d'un service cloud et souvent d'une passerelle locale. L'attaquant choisit le maillon le plus faible, qui est rarement la cryptographie et presque toujours la configuration ou le cycle de vie.",
        },
        {
          type: 'terms',
          items: [
            { term: 'MCU (microcontrôleur)', def: "Puce intégrant processeur, mémoire flash et RAM, sans système d'exploitation complet ou avec un RTOS. Exemples : familles STM32, ESP32, nRF52." },
            { term: 'SoC (System on Chip)', def: "Puce plus puissante (souvent ARM ou MIPS) qui exécute un Linux embarqué, avec une mémoire flash externe. Typique des box, caméras et routeurs." },
            { term: 'Firmware (micrologiciel)', def: "Logiciel stocké en mémoire non volatile qui fait fonctionner l'objet : chargeur de démarrage, noyau, système de fichiers, applications." },
            { term: 'RTOS', def: "Système d'exploitation temps réel léger (FreeRTOS, Zephyr) adapté aux microcontrôleurs." },
            { term: 'Broker MQTT', def: "Serveur central qui reçoit les messages publiés sur des sujets (topics) et les redistribue aux abonnés." },
          ],
        },
        {
          type: 'table',
          head: ['Composant', 'Rôle', 'Ce que cherche un attaquant'],
          rows: [
            ['MCU ou SoC', 'Exécute le micrologiciel', 'Ports de débogage actifs, protection de lecture absente'],
            ['Flash (SPI NOR, NAND, eMMC)', 'Stocke le micrologiciel et la configuration', 'Lecture directe : identifiants, clés, certificats en clair'],
            ['Interfaces série (UART)', 'Console de développement', 'Shell root sans mot de passe'],
            ['Radio (Wi-Fi, BLE, Zigbee, LoRa)', 'Connectivité', 'Appairage faible, trafic en clair'],
            ['Application mobile', 'Configuration et commande', 'Clés et URL d\'API embarquées, contrôles faits côté client'],
            ['Cloud du fabricant', 'Comptes, télémétrie, commandes', 'Autorisation par numéro de série, interfaces d\'administration exposées'],
          ],
        },
        { type: 'h', text: 'MQTT et CoAP' },
        {
          type: 'table',
          head: ['Protocole', 'Transport', 'Modèle', 'Version sécurisée', 'Erreur fréquente'],
          rows: [
            ['MQTT', 'TCP 1883', 'Publication / abonnement via un broker', 'MQTT sur TLS, port 8883, authentification par certificat client', "Broker exposé sur Internet avec accès anonyme ; abonnement au sujet générique `#`"],
            ['CoAP', 'UDP 5683', 'Requête / réponse façon REST, pour objets très contraints', 'DTLS (port 5684) ou OSCORE', 'Service ouvert utilisé comme amplificateur de déni de service par réflexion'],
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'iot-mqtt-anonymous',
            name: 'Broker MQTT exposé sans authentification',
            severity: 'Élevée',
            summary: "Un broker MQTT joignable depuis Internet accepte des clients anonymes et ne restreint pas les sujets.",
            why: "MQTT a été conçu pour des réseaux de supervision fermés et des liaisons peu fiables ; l'authentification et les listes de contrôle d'accès sont optionnelles. Les configurations de démonstration, laissées en production, n'en activent aucune.",
            exploit: "L'attaquant se connecte, s'abonne à `#` pour recevoir tous les messages (positions, mesures, identifiants), puis publie sur les sujets de commande pour actionner des équipements.",
            impact: "Fuite de données personnelles ou industrielles, commande à distance d'objets (serrures, relais, vannes), injection de fausses mesures.",
            fixes: [
              "Désactiver l'accès anonyme (`allow_anonymous false` sous Mosquitto, comportement par défaut depuis la version 2.0) et exiger une authentification par certificat client.",
              "Chiffrer avec TLS sur le port 8883 et fermer le port 1883 vers l'extérieur.",
              "Définir des ACL par client : chaque objet ne publie que sur son propre sujet et ne lit que ses propres commandes.",
              "Ne pas exposer le broker sur Internet si les objets peuvent s'y connecter par un réseau privé ou un VPN.",
            ],
            detect: "Recenser les ports 1883 et 8883 exposés sur vos plages d'adresses ; journaliser les connexions et les abonnements à `#` ou à des sujets étrangers au client.",
            example: {
              lang: 'conf',
              bad: `# mosquitto.conf : listener ouvert à tous, sans authentification
listener 1883 0.0.0.0
allow_anonymous true`,
              good: `# mosquitto.conf : TLS, certificats clients, ACL
listener 8883
cafile   /etc/mosquitto/ca.crt
certfile /etc/mosquitto/server.crt
keyfile  /etc/mosquitto/server.key
require_certificate true
use_identity_as_username true
allow_anonymous false
acl_file /etc/mosquitto/acl   # ex. : pattern readwrite devices/%u/#`,
            },
            refs: ['CWE-306', 'CWE-284', 'MITRE ATT&CK T1190'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Caméras Verkada, mars 2021',
          text: "Un groupe accède aux flux d'environ 150 000 caméras de vidéosurveillance de l'entreprise Verkada (hôpitaux, prisons, écoles, entreprises) grâce à des identifiants d'un compte « super administrateur » trouvés exposés sur Internet. Aucune faille de l'objet lui-même : c'est le cloud du fabricant, avec un compte unique aux droits sur tout le parc, qui a cédé. Le maillon cloud fait partie de la surface d'attaque de chaque objet.",
        },
        {
          type: 'check',
          question: {
            q: "Un audit trouve un broker MQTT sur le port 1883 avec `allow_anonymous true`. Quelle action réduit le plus vite le risque, sans couper le service ?",
            options: [
              "Renommer les sujets avec des identifiants aléatoires difficiles à deviner",
              "Filtrer 1883 depuis Internet, puis activer authentification et TLS sur 8883",
              "Migrer le broker de MQTT 3.1.1 vers MQTT 5 et ses codes de raison",
              "Désactiver la persistance et les messages retenus (retain) du broker",
            ],
            answer: 1,
            explain: "Fermer l'exposition est immédiat ; l'authentification et le chiffrement suivent. Des noms de sujets obscurs n'empêchent pas un abonnement à `#`, MQTT 5 n'impose pas d'authentification et la persistance ne change rien à l'exposition.",
          },
        },
      ],
      keyPoints: [
        "Un objet connecté est un écosystème : objet, application, cloud, passerelle.",
        "MCU et SoC exposent des interfaces matérielles et une mémoire flash qui contiennent souvent des secrets.",
        "MQTT et CoAP n'imposent pas de sécurité : TLS ou DTLS, authentification et ACL sont à activer explicitement.",
        "Le cloud du fabricant est souvent le maillon le plus rentable pour un attaquant (Verkada, 2021).",
      ],
      quiz: [
        {
          q: "Que permet l'abonnement au sujet `#` sur un broker MQTT sans ACL ?",
          options: [
            "Modifier la configuration et les comptes du broker",
            "Recevoir uniquement les messages des sujets de premier niveau",
            "Recevoir tous les messages publiés sur tous les sujets",
            "Rejouer l'historique complet des messages déjà publiés",
          ],
          answer: 2,
          explain: "`#` est le joker multiniveau : il couvre tous les sujets, alors que `+` ne couvre qu'un niveau. Il ne donne aucun droit d'administration, et seuls les messages retenus sont livrés à l'abonnement, pas l'historique.",
        },
        {
          q: "Quelle différence fondamentale sépare un MCU d'un SoC dans un objet connecté ?",
          options: [
            "Le MCU exécute un RTOS sur sa flash interne ; le SoC, un Linux sur flash externe",
            "Le MCU intègre un élément sécurisé, absent des SoC du marché grand public",
            "Le SoC exécute son code depuis sa ROM, le MCU depuis une flash externe",
            "Le MCU ne gère aucune radio, contrairement au SoC qui intègre Wi-Fi et Bluetooth",
          ],
          answer: 0,
          explain: "Ces deux architectures dictent la méthode d'audit : lecture de la flash interne protégée pour un MCU, extraction d'un système de fichiers Linux pour un SoC. Aucune n'est sûre par nature, et de nombreux MCU intègrent une radio.",
        },
        {
          q: "Pourquoi un service CoAP ouvert sur Internet est-il dangereux même s'il ne commande rien de sensible ?",
          options: [
            "Il expose la clé Wi-Fi du réseau local dans ses réponses de découverte",
            "Sur UDP, il peut servir d'amplificateur pour une attaque par réflexion",
            "Il permet d'ouvrir un shell distant sur l'objet par le port 5683",
            "Il désactive DTLS pour tous les autres services UDP exposés par l'objet",
          ],
          answer: 1,
          explain: "UDP permet d'usurper l'adresse source : de petites requêtes génèrent de grosses réponses vers la victime. Le service n'a pas besoin d'être sensible pour être abusé.",
        },
        {
          q: "Dans l'affaire Verkada (2021), quelle mesure aurait le plus limité l'impact ?",
          options: [
            "Mettre à jour le micrologiciel de toutes les caméras du parc",
            "Faire passer les flux vidéo en MQTT sur TLS de bout en bout",
            "Allumer une LED d'enregistrement pendant chaque consultation des flux",
            "Supprimer les comptes globaux et imposer la MFA aux administrateurs",
          ],
          answer: 3,
          explain: "Un seul compte à privilèges sur tout le parc, protégé par des identifiants exposés, a tout ouvert. Les caméras elles-mêmes n'étaient pas compromises, et chiffrer les flux n'aurait rien changé à un accès par la console d'administration.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: 'interfaces-debug',
      title: 'Interfaces matérielles de débogage',
      minutes: 16,
      objectives: [
        "Reconnaître UART, JTAG et SWD sur une carte électronique",
        "Comprendre comment un auditeur lit une mémoire flash SPI",
        "Savoir verrouiller ces interfaces en production",
      ],
      blocks: [
        {
          type: 'p',
          text: "Les interfaces de débogage servent au développement et à la production : programmer la puce, afficher les journaux, tester la carte. Elles restent souvent présentes et actives sur le produit vendu, parce que les retirer coûte une révision de carte ou complique le service après-vente.",
        },
        {
          type: 'terms',
          items: [
            { term: 'UART', def: "Liaison série asynchrone (broches TX, RX, GND) qui fournit souvent une console texte : journaux de démarrage, invite du chargeur, parfois un shell." },
            { term: 'JTAG', def: "Interface de test et de débogage normalisée (IEEE 1149.1) : broches TDI, TDO, TCK, TMS. Elle permet d'arrêter le processeur, lire et écrire la mémoire." },
            { term: 'SWD (Serial Wire Debug)', def: "Équivalent ARM du JTAG sur deux broches (SWDIO, SWCLK), présent sur la plupart des microcontrôleurs Cortex-M." },
            { term: 'Flash SPI', def: "Mémoire externe très répandue (boîtier à 8 broches) lue par un bus SPI ; elle contient le micrologiciel complet des SoC." },
            { term: 'Protection de lecture', def: "Mécanisme du microcontrôleur qui interdit la lecture de la flash par le débogueur (par exemple niveaux RDP 0, 1, 2 sur STM32)." },
          ],
        },
        {
          type: 'steps',
          title: "Démarche d'audit matériel",
          items: [
            { title: 'Identifier', text: "Relever les références des puces, chercher leurs fiches techniques, repérer les rangées de pastilles ou de broches non peuplées (souvent 4 pour l'UART, 10 ou 20 pour le JTAG)." },
            { title: 'Mesurer', text: "Au multimètre et à l'analyseur logique : masse, alimentation, ligne TX qui s'agite au démarrage, débit en bauds." },
            { title: 'Se connecter', text: "Adaptateur USB-série en 3,3 V pour l'UART ; sonde JTAG/SWD (et OpenOCD) pour le débogage ; pince SOIC-8 et programmateur pour la flash SPI." },
            { title: 'Extraire', text: "Copier la mémoire, vérifier la cohérence de l'image (deux lectures identiques) et la conserver comme preuve." },
          ],
        },
        {
          type: 'code',
          lang: 'bash',
          caption: 'Commandes usuelles, sur votre propre matériel',
          code: `# Console série à 115200 bauds
picocom -b 115200 /dev/ttyUSB0

# Lire une flash SPI avec un programmateur CH341A et une pince SOIC-8
flashrom -p ch341a_spi -r dump1.bin
flashrom -p ch341a_spi -r dump2.bin
sha256sum dump1.bin dump2.bin      # deux lectures identiques = lecture fiable

# Se connecter en SWD à un STM32F1 avec une sonde ST-Link
openocd -f interface/stlink.cfg -f target/stm32f1x.cfg`,
        },
        {
          type: 'callout',
          variant: 'warn',
          title: 'Cadre légal',
          text: "Ouvrir et analyser un objet que vous possédez est en général licite ; en revanche, accéder sans droit à un système d'information ou au compte cloud d'un tiers relève des articles 323-1 et suivants du Code pénal. Pour un audit professionnel, une **autorisation écrite** précisant le périmètre est indispensable, et les vulnérabilités se signalent au fabricant de manière coordonnée.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'iot-uart-root-shell',
            name: 'Console UART donnant un shell root',
            severity: 'Élevée',
            summary: "Le port série de développement, accessible sur la carte, ouvre une console root sans mot de passe ou permet d'interrompre le chargeur de démarrage.",
            why: "La console sert au débogage en usine et au service après-vente. La désactiver demande une configuration de production distincte que de nombreux fabricants ne maintiennent pas.",
            exploit: "L'auditeur ouvre le boîtier, soude trois fils, obtient un shell root ou interrompt U-Boot pour modifier les arguments du noyau (par exemple `init=/bin/sh`), puis lit les clés et identifiants stockés.",
            impact: "Compromission complète d'un exemplaire, extraction de secrets communs à toute la gamme, mise au point d'attaques à distance.",
            fixes: [
              "Désactiver la console en production ou la protéger par mot de passe propre à chaque appareil.",
              "Verrouiller le chargeur de démarrage : délai d'interruption nul, variables d'environnement en lecture seule, secure boot.",
              "Ne jamais stocker de secret commun à toute la gamme sur l'appareil.",
              "Retirer les pastilles de test inutiles sur la carte de série.",
            ],
            detect: "Revue de la configuration de production (fichier inittab ou unité systemd du getty série, options du chargeur) et test d'audit matériel avant mise sur le marché.",
            refs: ['CWE-1191', 'CWE-306', 'ETSI EN 303 645 (5.6)'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'iot-debug-unlocked',
            name: 'Port JTAG/SWD actif et flash lisible',
            severity: 'Élevée',
            summary: "Le microcontrôleur est livré avec le débogage ouvert et sans protection de lecture : toute la mémoire se copie en une commande.",
            why: "Activer la protection de lecture est souvent irréversible (au niveau le plus élevé) et empêche l'analyse des retours clients. Par prudence ou par oubli, la production reste au niveau d'usine.",
            exploit: "Connexion d'une sonde SWD, arrêt du processeur, lecture de la flash et de la RAM : micrologiciel, clés de chiffrement, certificats. Sur certaines puces, même une protection partielle peut être contournée par injection de fautes (perturbation de tension ou d'horloge).",
            impact: "Rétro-ingénierie complète, clonage, extraction de clés partagées, modification du micrologiciel.",
            fixes: [
              "Activer la protection de lecture au niveau maximal adapté au produit (RDP niveau 2 sur STM32, APPROTECT sur nRF52, fusibles de désactivation JTAG sur ESP32).",
              "Programmer les fusibles (eFuses) dans le processus de fabrication et le vérifier en contrôle qualité.",
              "Prévoir un débogage authentifié (déverrouillage par défi-réponse) si le service après-vente en a besoin.",
              "Pour les produits exposés à un attaquant motivé, choisir une puce avec contre-mesures contre l'injection de fautes.",
            ],
            detect: "Test systématique en fin de chaîne : une sonde doit être refusée. Inventaire des références de puces et de leur état de verrouillage.",
            refs: ['CWE-1191', 'CWE-1244'],
          },
        },
        {
          type: 'check',
          question: {
            q: "Vous trouvez quatre pastilles alignées près du SoC ; l'une oscille au démarrage, une autre est reliée à la masse. Que testez-vous en premier ?",
            options: [
              "Un port JTAG, en identifiant les broches TCK, TMS, TDI et TDO",
              "Une UART, en cherchant le débit qui donne un texte lisible",
              "Une antenne Wi-Fi, en mesurant l'émission à 2,4 GHz",
              "Une flash SPI, en la lisant directement avec une pince SOIC-8",
            ],
            answer: 1,
            explain: "Quatre broches (VCC, GND, TX, RX) dont une ligne active au démarrage évoquent une UART. Le JTAG compte plus de broches et ne transmet rien spontanément, et une flash SPI en compte huit.",
          },
        },
      ],
      keyPoints: [
        "UART, JTAG et SWD sont des interfaces de développement souvent laissées actives en production.",
        "Une flash SPI externe se lit avec une pince SOIC-8 et un programmateur : tout ce qui y est stocké en clair est exposé.",
        "Verrouillage : console désactivée, protection de lecture maximale, fusibles programmés en usine, débogage authentifié.",
        "Aucun secret commun à toute une gamme ne doit se trouver sur l'appareil.",
      ],
      quiz: [
        {
          q: "Que permet un accès JTAG ou SWD non protégé ?",
          options: [
            "Lire les journaux de démarrage de la console série",
            "Arrêter le processeur, lire et écrire la mémoire",
            "Modifier la fréquence d'émission du module radio",
            "Lire la flash, mais sans pouvoir la modifier",
          ],
          answer: 1,
          explain: "Ces interfaces donnent un contrôle total du cœur : arrêt, lecture et écriture de la mémoire et de la flash. Les journaux de démarrage relèvent plutôt de l'UART.",
        },
        {
          q: "Pourquoi lire deux fois une flash SPI et comparer les empreintes ?",
          options: [
            "Pour détecter les secteurs chiffrés, qui changent à chaque lecture",
            "Pour contourner la protection de lecture du microcontrôleur",
            "Pour vérifier que la lecture est fiable (contacts, alimentation)",
            "Pour obtenir séparément les deux partitions d'un schéma A/B",
          ],
          answer: 2,
          explain: "Une pince mal posée ou un processeur actif sur le bus produisent des lectures corrompues ; deux empreintes identiques confirment la copie. Un contenu chiffré reste identique d'une lecture à l'autre.",
        },
        {
          q: "Un fabricant refuse d'activer RDP niveau 2 car il veut analyser les retours clients. Que proposez-vous ?",
          options: [
            "Laisser le débogage ouvert mais retirer les pastilles du circuit",
            "Retirer toute mention du port de débogage de la fiche technique",
            "Activer RDP niveau 1, qui bloque définitivement la lecture et le débogage",
            "Un débogage authentifié par défi-réponse, clé propre à chaque appareil",
          ],
          answer: 3,
          explain: "Le déverrouillage authentifié concilie analyse des retours et sécurité. Le niveau 1 est réversible (au prix d'un effacement de la flash) et n'interdit pas la connexion du débogueur ; retirer les pastilles ou masquer l'information dans la documentation n'empêche aucun accès.",
        },
        {
          q: "En interrompant U-Boot, un auditeur ajoute `init=/bin/sh` aux arguments du noyau. Quelle protection l'en aurait empêché ?",
          options: [
            "Un chargeur verrouillé, sans interruption, et le secure boot",
            "Un mot de passe root robuste dans `/etc/shadow` de l'objet",
            "Le chiffrement TLS de toutes les communications avec le cloud",
            "Un pare-feu bloquant tout accès réseau aux ports de l'objet",
          ],
          answer: 0,
          explain: "La manipulation a lieu avant le démarrage du système : seules des protections du chargeur (pas d'interruption, environnement en lecture seule) et de la chaîne de démarrage s'appliquent. Le mot de passe root est ignoré puisque `init=/bin/sh` court-circuite l'ouverture de session, et les mesures réseau n'interviennent pas.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: 'analyse-firmware',
      title: 'Analyse de micrologiciel',
      minutes: 16,
      objectives: [
        "Obtenir et extraire un micrologiciel",
        "Rechercher identifiants en dur, clés et services dangereux",
        "Comprendre les risques des mises à jour non signées et des composants tiers",
      ],
      blocks: [
        {
          type: 'p',
          text: "L'analyse de micrologiciel est la méthode la plus rentable d'un audit IoT : une seule image révèle les secrets et les failles de tous les exemplaires vendus. Elle se fait sans le matériel, à partir d'un fichier téléchargé, intercepté lors d'une mise à jour ou lu dans la flash.",
        },
        {
          type: 'list',
          items: [
            "**Site du fabricant** : images de mise à jour souvent publiques.",
            "**Interception de la mise à jour** : si elle transite en HTTP ou sans vérification de certificat.",
            "**Lecture de la flash** : voir la leçon précédente.",
            "**Depuis un shell** sur l'appareil : copie des partitions (`/dev/mtd*`).",
          ],
        },
        {
          type: 'code',
          lang: 'bash',
          caption: 'Extraction et première analyse',
          code: `# Identifier les composants de l'image (en-têtes, noyau, systèmes de fichiers)
binwalk firmware.bin

# Extraire récursivement
binwalk -eM firmware.bin
cd _firmware.bin.extracted/squashfs-root

# Rechercher des secrets
grep -rniE "passw|secret|api[_-]?key|token" etc/ www/ usr/ 2>/dev/null
cat etc/shadow etc/passwd
find . -name "*.pem" -o -name "*.key" -o -name "*.crt"

# Services lancés au démarrage et binaires suspects
ls etc/init.d/ ; grep -rn "telnetd" etc/
strings -n 8 usr/bin/cloud_agent | grep -iE "http|mqtt"`,
        },
        {
          type: 'terms',
          items: [
            { term: 'binwalk', def: "Outil qui repère dans un fichier binaire les signatures connues (compression, systèmes de fichiers, en-têtes) et les extrait." },
            { term: 'SquashFS', def: "Système de fichiers compressé en lecture seule, très utilisé dans les micrologiciels Linux embarqués." },
            { term: 'Émulation', def: "Exécution du micrologiciel dans QEMU (outils FirmAE, EMBA) pour tester ses services web sans matériel." },
            { term: 'SBOM (Software Bill of Materials)', def: "Inventaire des composants logiciels et de leurs versions présents dans un produit, base de la gestion des vulnérabilités." },
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'iot-hardcoded-credentials',
            name: 'Identifiants et clés en dur dans le micrologiciel',
            severity: 'Critique',
            summary: "Le micrologiciel contient des mots de passe, clés privées ou jetons d'API identiques sur tous les appareils.",
            why: "Un compte de maintenance ou une clé commune simplifient le support et la production. Le développeur suppose que personne ne lira l'image.",
            exploit: "Extraction de l'image, recherche de chaînes et de fichiers de clés, puis connexion à tous les appareils exposés avec le compte trouvé, ou usurpation de l'appareil auprès du cloud avec le certificat commun.",
            impact: "Compromission de l'ensemble du parc, usurpation d'appareils, déchiffrement du trafic.",
            fixes: [
              "Aucun compte ni mot de passe commun : identifiants uniques générés en usine ou définis à la première mise en service.",
              "Clés et certificats propres à chaque appareil, provisionnés en fabrication et stockés dans un élément sécurisé ou une zone protégée.",
              "Analyse automatique des images avant publication (recherche de secrets, outils de type EMBA) dans la chaîne de compilation.",
              "Supprimer les services de maintenance (telnetd, dropbear avec compte fixe) des images de production.",
            ],
            detect: "Recherche de secrets dans chaque image produite ; côté cloud, un même certificat d'appareil vu depuis de multiples adresses.",
            example: {
              lang: 'c',
              bad: `/* Compte de service identique sur tous les appareils */
if (strcmp(user, "support") == 0 && strcmp(pass, "Sup0rt!2019") == 0)
    grant_admin();`,
              good: `/* Mot de passe unique par appareil, dérivé et stocké (hash) en usine */
if (strcmp(user, "admin") == 0 &&
    pbkdf2_verify(pass, factory_salt(), factory_hash(), 100000))
    grant_admin();`,
            },
            refs: ['CWE-798', 'CWE-321', 'ETSI EN 303 645 (5.1, 5.4)'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'iot-unsigned-update',
            name: 'Mise à jour non signée ou non authentifiée',
            severity: 'Critique',
            summary: "L'appareil installe une image de micrologiciel sans vérifier sa signature, parfois téléchargée en HTTP.",
            why: "Une somme de contrôle (CRC, MD5) détecte une corruption, pas une falsification. La gestion d'une clé de signature et d'une infrastructure dédiée est perçue comme coûteuse.",
            exploit: "L'attaquant modifie une image (porte dérobée) et la fait installer : par la page d'administration, en interceptant le téléchargement sur le réseau, ou en compromettant le serveur de mise à jour.",
            impact: "Implantation persistante d'un code malveillant qui survit aux redémarrages et aux réinitialisations.",
            fixes: [
              "Signer chaque image (ECDSA ou Ed25519) et vérifier la signature avant écriture, avec la clé publique en mémoire non modifiable.",
              "Télécharger en HTTPS avec vérification du certificat, sans considérer TLS comme un substitut à la signature.",
              "Refuser les versions antérieures (compteur anti-retour arrière) et conserver une partition de secours (schéma A/B).",
              "Protéger la clé privée de signature dans un HSM, hors de la chaîne de compilation courante.",
            ],
            detect: "Vérifier que l'appareil refuse une image modifiée d'un seul octet et une image plus ancienne ; journaliser chaque mise à jour.",
            refs: ['CWE-494', 'CWE-347', 'CWE-1328', 'ETSI EN 303 645 (5.3)'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Ripple20 (2020) : la faille est dans la bibliothèque',
          text: "En juin 2020, JSOF publie 19 vulnérabilités dans la pile TCP/IP de Treck, intégrée depuis des années dans des imprimantes, pompes à perfusion, onduleurs et équipements industriels de nombreux fabricants. Certaines permettent l'exécution de code à distance (CVE-2020-11896). La difficulté majeure n'était pas de corriger la bibliothèque, mais de savoir **quels produits la contenaient**, souvent via plusieurs niveaux de sous-traitance. D'où l'importance du SBOM.",
        },
        {
          type: 'check',
          question: {
            q: "Une mise à jour est téléchargée en HTTPS et vérifiée par MD5. Un attaquant contrôle le serveur de mise à jour. L'appareil est-il protégé ?",
            options: [
              "Oui : le HTTPS empêche toute modification de l'image en transit",
              "Oui : le MD5 garantit que l'image n'a pas été altérée",
              "Non : ni HTTPS ni MD5 ne prouvent l'origine de l'image",
              "Non, mais remplacer MD5 par SHA-256 suffirait à le protéger",
            ],
            answer: 2,
            explain: "TLS authentifie le serveur, qui est ici compromis, et le MD5 peut être recalculé par l'attaquant ; il en irait de même avec SHA-256. Seule une signature vérifiée avec une clé hors de portée du serveur protège.",
          },
        },
      ],
      keyPoints: [
        "Une image de micrologiciel révèle les secrets de tous les exemplaires : binwalk, recherche de chaînes et émulation suffisent souvent.",
        "Identifiants et clés communs à une gamme sont une faille de parc entier ; ils doivent être uniques par appareil.",
        "Seule une signature vérifiée avec une clé protégée authentifie une mise à jour ; CRC, MD5 et TLS ne suffisent pas.",
        "Les composants tiers (Ripple20) imposent un SBOM pour savoir quels produits corriger.",
      ],
      quiz: [
        {
          q: "Que fait `binwalk -eM firmware.bin` ?",
          options: [
            "Déchiffre l'image avec les clés connues du fabricant",
            "Repère et extrait récursivement les composants de l'image",
            "Émule l'image dans QEMU pour en observer le comportement réseau",
            "Compare l'image à une base CVE et liste les failles",
          ],
          answer: 1,
          explain: "`-e` extrait les composants repérés (archives, systèmes de fichiers), `-M` relance l'analyse sur les fichiers extraits. binwalk ne vérifie aucune signature, ne déchiffre rien sans clé et n'émule pas le système.",
        },
        {
          q: "Vous trouvez dans l'image une clé privée TLS utilisée par tous les appareils pour s'authentifier auprès du cloud. Conséquence principale ?",
          options: [
            "Seul l'appareil audité est compromis, les autres restent sûrs",
            "Aucune, puisque la clé privée est protégée par la session TLS",
            "Tout détenteur de l'image peut usurper n'importe quel appareil",
            "Le cloud ne peut plus déchiffrer les données des autres appareils",
          ],
          answer: 2,
          explain: "Une identité commune ne permet pas de distinguer les appareils : un attaquant usurpe tout le parc. Elle doit être unique et provisionnée en usine.",
        },
        {
          q: "Pourquoi le SBOM est-il devenu central après Ripple20 ?",
          options: [
            "Il signe les bibliothèques tierces intégrées au micrologiciel",
            "Il corrige automatiquement les composants vulnérables qu'il détecte",
            "Il remplace les tests d'intrusion pour les composants tiers",
            "Il indique vite quels produits embarquent un composant vulnérable",
          ],
          answer: 3,
          explain: "Ripple20 a montré qu'identifier les produits concernés était le plus difficile. Le SBOM est un inventaire ; il ne corrige rien par lui-même.",
        },
        {
          q: "Quel mécanisme empêche un attaquant de réinstaller une ancienne version signée mais vulnérable ?",
          options: [
            "Un compteur de version anti-retour arrière",
            "Un schéma de partitions A/B avec reprise",
            "Un téléchargement imposé en HTTPS avec TLS 1.3",
            "Une vérification SHA-256 de l'image complète",
          ],
          answer: 0,
          explain: "Une ancienne image reste correctement signée et intègre ; seul un compteur monotone permet de la refuser. Le schéma A/B sert à la reprise en cas d'échec, pas à l'anti-retour, et le transport HTTPS ne dit rien de la version.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: 'botnets-iot',
      title: 'Botnets IoT : Mirai et ses successeurs',
      minutes: 14,
      objectives: [
        "Expliquer le fonctionnement de Mirai, de la propagation à l'attaque",
        "Comprendre pourquoi les identifiants par défaut suffisent à bâtir un botnet mondial",
        "Détecter et prévenir l'enrôlement d'objets dans un botnet",
      ],
      blocks: [
        {
          type: 'p',
          text: "Un objet connecté a peu de valeur individuelle, mais des centaines de milliers d'objets coordonnés forment une arme de déni de service distribué (DDoS) considérable. Ils sont allumés en permanence, rarement surveillés et presque jamais mis à jour.",
        },
        {
          type: 'terms',
          items: [
            { term: 'Botnet', def: "Réseau de machines compromises (bots) pilotées par un serveur de commande et de contrôle (C2)." },
            { term: 'DDoS', def: "Déni de service distribué : saturation d'une cible par le trafic de nombreuses sources simultanées." },
            { term: 'C2 (Command and Control)', def: "Infrastructure par laquelle l'opérateur du botnet envoie ses ordres aux bots." },
          ],
        },
        {
          type: 'steps',
          title: 'Cycle de vie de Mirai',
          items: [
            { title: 'Balayage', text: "Chaque bot balaie au hasard des adresses IPv4 sur les ports Telnet 23 et 2323." },
            { title: 'Force brute', text: "Il essaie une liste d'une soixantaine de couples identifiant/mot de passe par défaut (caméras, enregistreurs vidéo, routeurs) et signale les succès à un serveur de collecte." },
            { title: 'Chargement', text: "Un chargeur se connecte, identifie l'architecture (ARM, MIPS…) et dépose le binaire adapté." },
            { title: 'Persistance limitée', text: "Le binaire s'exécute en mémoire, tue les services concurrents (Telnet, SSH) et les autres logiciels malveillants. Un redémarrage le supprime, mais l'objet est réinfecté en quelques minutes s'il reste exposé." },
            { title: 'Attaque', text: "Sur ordre du C2 : inondations UDP, SYN, GRE, requêtes HTTP ou DNS sur sous-domaines aléatoires (« water torture »)." },
          ],
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Mirai, automne 2016',
          text: "En septembre 2016, Mirai frappe le site du journaliste Brian Krebs (environ 620 Gbit/s) puis l'hébergeur OVH. Le code source est publié fin septembre. Le 21 octobre 2016, une attaque contre le fournisseur DNS Dyn rend inaccessibles pendant plusieurs heures des services comme Twitter, Netflix, Reddit ou GitHub pour une partie des internautes, surtout aux États-Unis. En novembre 2016, une variante exploitant une interface de gestion à distance met hors service environ 900 000 box de Deutsche Telekom. Les trois auteurs initiaux plaident coupables aux États-Unis en 2017.",
        },
        {
          type: 'p',
          text: "Après la publication du code, de nombreuses variantes ont ajouté à la force brute l'exploitation de failles connues des routeurs et caméras, notamment des injections de commandes dans leurs interfaces web. Changer le mot de passe ne suffit donc plus : un objet non mis à jour reste une cible.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'iot-default-credentials',
            name: 'Identifiants par défaut universels',
            severity: 'Critique',
            summary: "Tous les exemplaires d'un modèle sont livrés avec le même identifiant et le même mot de passe, souvent sur un service Telnet ou SSH exposé.",
            why: "Simplifier l'installation et le support ; l'utilisateur n'est pas forcé de changer le mot de passe, et certains comptes sont même codés en dur, sans moyen de les modifier.",
            exploit: "Balayage automatisé d'Internet et essai d'une courte liste de couples connus : aucune vulnérabilité logicielle n'est nécessaire.",
            impact: "Enrôlement massif dans des botnets, espionnage (caméras), rebond vers le réseau interne.",
            fixes: [
              "Mot de passe unique par appareil (imprimé sur l'étiquette) ou défini obligatoirement à la première mise en service : exigence 5.1 de l'ETSI EN 303 645, imposée au Royaume-Uni depuis avril 2024 et par le Cyber Resilience Act.",
              "Pas de Telnet ; SSH désactivé par défaut et réservé à des clés.",
              "Limiter les tentatives d'authentification et journaliser les échecs.",
              "Côté réseau : ne pas exposer les interfaces d'administration sur Internet, filtrer les ports 23 et 2323.",
            ],
            detect: "Trafic sortant vers les ports 23/2323 de nombreuses adresses (l'objet balaie), connexions vers des C2 connus, hausse soudaine du débit montant.",
            refs: ['CWE-1393', 'CWE-798', 'MITRE ATT&CK T1110.001', 'ETSI EN 303 645 (5.1)'],
          },
        },
        {
          type: 'table',
          head: ['Indicateur réseau', 'Interprétation'],
          rows: [
            ['Connexions sortantes vers des milliers d\'adresses sur 23/2323', "L'objet balaie Internet : il est probablement infecté"],
            ['Requêtes DNS vers des domaines inconnus à intervalles réguliers', 'Communication avec un C2'],
            ['Débit montant soudain et soutenu', "Participation à une attaque DDoS"],
            ['Disparition du service Telnet ou SSH de l\'objet', 'Mirai tue les services concurrents après infection'],
          ],
        },
        {
          type: 'callout',
          variant: 'tip',
          title: 'Segmenter les objets',
          text: "Placez les objets connectés dans un réseau (VLAN) dédié, sans accès au réseau bureautique, avec un filtrage sortant limité aux services du fabricant. Un objet compromis ne peut alors ni balayer Internet librement ni rebondir vers vos postes.",
        },
        {
          type: 'check',
          question: {
            q: "Pourquoi Mirai tuait-il les services Telnet et SSH de l'objet après l'avoir infecté ?",
            options: [
              "Pour libérer la mémoire nécessaire au module d'attaque DDoS",
              "Pour masquer sa présence aux outils de supervision du fabricant",
              "Pour persister après redémarrage en remplaçant le service Telnet",
              "Pour garder l'objet à l'abri des botnets concurrents",
            ],
            answer: 3,
            explain: "Les botnets se disputent les mêmes objets vulnérables : fermer la porte d'entrée garde l'objet pour soi. Cela ne corrige rien, puisque le binaire disparaît au redémarrage.",
          },
        },
      ],
      keyPoints: [
        "Mirai s'est propagé sans exploiter de faille logicielle : Telnet exposé et identifiants par défaut suffisaient.",
        "Automne 2016 : Krebs, OVH, Dyn (21 octobre) ; le code publié a engendré de nombreuses variantes.",
        "Le correctif de fond est un mot de passe unique par appareil ; la détection repose sur le trafic sortant anormal.",
        "Segmenter les objets et filtrer leur trafic sortant limite l'enrôlement et le rebond.",
      ],
      quiz: [
        {
          q: "Comment Mirai obtenait-il l'accès aux objets ?",
          options: [
            "En exploitant une faille du noyau Linux embarqué",
            "En cassant la clé WPA2 du réseau Wi-Fi local",
            "En essayant des identifiants par défaut sur Telnet",
            "Par un micrologiciel piégé diffusé par le fabricant",
          ],
          answer: 2,
          explain: "Une liste d'une soixantaine de couples par défaut suffisait. Aucune faille du noyau n'était nécessaire.",
        },
        {
          q: "Pourquoi un simple redémarrage ne suffit-il pas à se débarrasser de Mirai ?",
          options: [
            "Le binaire se recopie dans la flash et se relance au démarrage",
            "L'objet, toujours exposé, est réinfecté en quelques minutes",
            "Mirai bloque la commande de redémarrage sur l'objet infecté",
            "Mirai remplace le chargeur de démarrage par une version piégée",
          ],
          answer: 1,
          explain: "Mirai réside en mémoire et disparaît au redémarrage, mais la cause (identifiants par défaut exposés) demeure : l'objet est réinfecté dès le balayage suivant.",
        },
        {
          q: "Pourquoi l'attaque contre Dyn a-t-elle touché de nombreux sites ?",
          options: [
            "Dyn hébergeait les serveurs web de ces services",
            "Mirai avait infecté les serveurs de ces services",
            "Dyn fournissait le CDN qui servait leurs pages",
            "Dyn assurait la résolution DNS de ces services",
          ],
          answer: 3,
          explain: "Saturer un fournisseur DNS commun rend inaccessibles tous ses clients, même si leurs serveurs fonctionnent : leurs noms ne se résolvaient plus.",
        },
        {
          q: "Un pare-feu voit une caméra ouvrir des connexions vers des milliers d'adresses sur le port 23. Que faites-vous en premier ?",
          options: [
            "Isoler la caméra, puis la réinitialiser avec un mot de passe unique",
            "Redémarrer la caméra pour effacer le binaire en mémoire",
            "Changer le mot de passe Wi-Fi du bureau et des invités",
            "Bloquer le port 23 sortant sur le pare-feu et laisser la caméra en place",
          ],
          answer: 0,
          explain: "Ce comportement de balayage signe une infection : on confine d'abord, puis on corrige la cause. Bloquer le seul port 23 laisse la caméra infectée participer aux attaques, un redémarrage efface le binaire mais l'objet est réinfecté, et le mot de passe Wi-Fi n'est pas celui de la caméra.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: 'securisation-iot',
      title: 'Concevoir un objet sûr et conforme',
      minutes: 16,
      objectives: [
        "Mettre en place secure boot, chiffrement de la flash et désactivation du débogage",
        "Connaître les 13 provisions de l'ETSI EN 303 645",
        "Comprendre les obligations du Cyber Resilience Act européen et leur calendrier",
      ],
      blocks: [
        {
          type: 'p',
          text: "La sécurité d'un objet se décide à la conception : choix de la puce, provisionnement des clés en usine, chaîne de mise à jour. Ajouter ces éléments après la mise sur le marché est coûteux, parfois impossible.",
        },
        {
          type: 'table',
          head: ['Mesure', 'Ce qu\'elle protège', 'Mise en œuvre typique'],
          rows: [
            ['Secure boot', "Exécution d'un code non autorisé", 'Empreinte de la clé publique en fusibles OTP ; chaque étage vérifie la signature du suivant'],
            ['Chiffrement de la flash', 'Lecture des secrets et du code par copie de la mémoire', 'Clé unique générée dans la puce, inaccessible au logiciel (ex. flash encryption de l\'ESP32)'],
            ['Débogage désactivé', "Lecture et contrôle par JTAG/SWD", 'Fusibles programmés en fin de fabrication'],
            ['Identité unique', 'Usurpation, attaques de parc', 'Clé privée et certificat par appareil dans un élément sécurisé'],
            ['Mise à jour signée et anti-retour', 'Implantation de code, réintroduction de failles', 'Signature, compteur monotone, partitions A/B'],
            ['Surface minimale', 'Exploitation de services inutiles', 'Pas de Telnet, ports fermés par défaut, services en moindre privilège'],
          ],
        },
        {
          type: 'terms',
          items: [
            { term: 'Élément sécurisé (Secure Element)', def: "Puce dédiée, résistante aux attaques physiques, qui stocke les clés et effectue la cryptographie sans les exposer." },
            { term: 'Fusibles OTP / eFuses', def: "Bits programmables une seule fois, utilisés pour graver l'empreinte de clé de démarrage et verrouiller définitivement des options." },
            { term: 'Période de support', def: "Durée pendant laquelle le fabricant s'engage à fournir des mises à jour de sécurité." },
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'iot-plaintext-flash-secrets',
            name: 'Secrets stockés en clair dans la flash',
            severity: 'Élevée',
            summary: "Mots de passe Wi-Fi, jetons cloud et clés privées sont écrits en clair dans une partition de la flash.",
            why: "Le chiffrement de la flash et les éléments sécurisés ajoutent coût et complexité ; le stockage en clair « fonctionne » et l'attaque physique semble improbable.",
            exploit: "Lecture de la flash (pince SOIC-8 ou débogueur) sur un appareil acheté, jeté ou volé, puis réutilisation des secrets : accès au réseau Wi-Fi de la victime, usurpation de son compte cloud.",
            impact: "Compromission du réseau domestique ou d'entreprise de l'ancien propriétaire, usurpation de l'appareil.",
            fixes: [
              "Activer le chiffrement de la flash avec une clé générée dans la puce et non exportable.",
              "Stocker les clés privées dans un élément sécurisé ou une zone de stockage protégée (TrustZone, coffre de la puce).",
              "Fournir une réinitialisation qui efface réellement les secrets de l'utilisateur (provision 5.11 de l'ETSI EN 303 645).",
              "Utiliser des jetons révocables et de courte durée plutôt que des secrets permanents.",
            ],
            detect: "Test d'audit : lire la flash d'un appareil configuré et y rechercher le SSID et le mot de passe Wi-Fi saisis.",
            refs: ['CWE-312', 'CWE-922', 'ETSI EN 303 645 (5.4)'],
          },
        },
        { type: 'h', text: "ETSI EN 303 645 : la base commune" },
        {
          type: 'list',
          ordered: true,
          items: [
            'Pas de mot de passe par défaut universel.',
            'Mettre en place un moyen de gérer les signalements de vulnérabilités.',
            'Maintenir le logiciel à jour.',
            'Stocker de manière sécurisée les paramètres de sécurité sensibles.',
            'Communiquer de manière sécurisée.',
            "Réduire au minimum les surfaces d'attaque exposées.",
            "Garantir l'intégrité du logiciel.",
            'Assurer la sécurité des données personnelles.',
            'Rendre les systèmes résilients aux pannes.',
            'Examiner les données de télémétrie du système.',
            "Permettre aux utilisateurs d'effacer facilement leurs données.",
            "Faciliter l'installation et la maintenance.",
            'Valider les données en entrée.',
          ],
        },
        { type: 'h', text: 'Cadre réglementaire européen' },
        {
          type: 'table',
          head: ['Texte', 'Contenu', 'Calendrier'],
          rows: [
            ['Acte délégué de la directive RED (2022/30)', 'Exigences de cybersécurité pour les équipements radio connectés (normes EN 18031)', 'Applicable depuis le 1er août 2025'],
            ['Cyber Resilience Act (règlement 2024/2847)', "Exigences essentielles pour tout produit comportant des éléments numériques : sécurité dès la conception, absence de vulnérabilité exploitable connue à la mise sur le marché, mises à jour de sécurité pendant la période de support, marquage CE", 'Entré en vigueur le 10 décembre 2024 ; signalement obligatoire depuis le 11 septembre 2026 ; application complète le 11 décembre 2027'],
            ['PSTI Act (Royaume-Uni)', 'Interdiction des mots de passe par défaut, politique de signalement, période de support affichée', 'En vigueur depuis le 29 avril 2024'],
          ],
        },
        {
          type: 'callout',
          variant: 'info',
          title: 'Signaler sous 24 heures',
          text: "Depuis le 11 septembre 2026, le fabricant d'un produit soumis au CRA doit signaler toute vulnérabilité activement exploitée et tout incident grave affectant la sécurité de son produit, via la plateforme unique de l'ENISA : alerte précoce sous 24 heures, notification sous 72 heures, puis rapport final. En France, le CSIRT coordinateur est le CERT-FR de l'ANSSI.",
        },
        {
          type: 'check',
          question: {
            q: "Un fabricant active le secure boot mais pas le chiffrement de la flash. Quelle attaque reste possible ?",
            options: [
              "Exécuter un micrologiciel modifié écrit dans la flash",
              "Lire le mot de passe Wi-Fi de l'utilisateur dans la flash",
              "Démarrer sur un noyau Linux recompilé non signé",
              "Remplacer le chargeur de second niveau par une version non signée",
            ],
            answer: 1,
            explain: "Le secure boot garantit l'intégrité du code exécuté, pas la confidentialité des données stockées. Les trois autres attaques sont bloquées par la vérification de signature.",
          },
        },
      ],
      keyPoints: [
        "Secure boot (intégrité), chiffrement de la flash (confidentialité) et débogage verrouillé sont complémentaires.",
        "Chaque appareil reçoit une identité et des secrets uniques, provisionnés en usine.",
        "L'ETSI EN 303 645 définit 13 provisions, dont l'interdiction des mots de passe par défaut universels.",
        "Le Cyber Resilience Act impose le signalement des vulnérabilités exploitées depuis septembre 2026 et s'applique pleinement en décembre 2027.",
      ],
      quiz: [
        {
          q: "Quel mécanisme garantit que seul un code signé par le fabricant s'exécute au démarrage ?",
          options: [
            "Le chiffrement flash",
            "Le secure boot",
            "Le measured boot",
            "La protection RDP",
          ],
          answer: 1,
          explain: "Le secure boot vérifie la signature de chaque étage et refuse le code non signé. Le measured boot se contente de mesurer et de consigner ce qui démarre, le chiffrement de la flash protège la confidentialité, et la protection RDP bloque la lecture par le débogueur.",
        },
        {
          q: "Un objet vendu dans l'UE fin 2026 présente une vulnérabilité activement exploitée. Que doit faire le fabricant au titre du CRA ?",
          options: [
            "Rien : les obligations du CRA s'appliquent en décembre 2027",
            "Publier un correctif, sans obligation de signalement",
            "Notifier ses clients professionnels par courrier sous 7 jours",
            "Alerter sous 24 heures via la plateforme de signalement de l'ENISA",
          ],
          answer: 3,
          explain: "Les obligations de signalement s'appliquent depuis le 11 septembre 2026, avant le reste du règlement. Le correctif reste nécessaire, mais ne dispense pas du signalement.",
        },
        {
          q: "Laquelle de ces mesures correspond à la provision « pas de mot de passe par défaut universel » ?",
          options: [
            "Mot de passe unique imprimé sur l'étiquette de chaque appareil",
            "Mot de passe commun communiqué uniquement aux installateurs",
            "Mot de passe identique mais long de 20 caractères aléatoires",
            "Mot de passe commun, stocké chiffré dans le micrologiciel",
          ],
          answer: 0,
          explain: "Un mot de passe identique sur tous les appareils, même long, chiffré ou réservé aux installateurs, reste universel. Il doit être unique ou défini par l'utilisateur.",
        },
        {
          q: "Pourquoi une réinitialisation d'usine doit-elle effacer réellement les secrets ?",
          options: [
            "Pour libérer la mémoire flash avant la prochaine mise à jour",
            "Pour réactiver le secure boot désactivé par l'utilisateur",
            "Pour que le détenteur suivant n'hérite pas des accès précédents",
            "Pour remettre à zéro le compteur de version anti-retour arrière",
          ],
          answer: 2,
          explain: "Un appareil revendu ou jeté peut révéler le mot de passe Wi-Fi ou les jetons cloud de l'ancien propriétaire. C'est l'objet de la provision 5.11. Remettre à zéro le compteur anti-retour ouvrirait au contraire la porte aux anciennes versions.",
        },
      ],
    },
  ],

  exam: [
    {
      q: "Lors de l'audit d'une caméra, vous obtenez un shell root par UART et trouvez un certificat client commun à tous les appareils. Quel risque prioritaire signalez-vous ?",
      options: [
        "La console UART, car elle donne root sur cet exemplaire",
        "Le certificat commun, qui permet d'usurper toute caméra du parc",
        "L'absence de secure boot, qui permet de modifier cette caméra",
        "Le service Telnet que le shell permet d'activer sur cet appareil",
      ],
      answer: 1,
      explain: "La console et les modifications locales compromettent un exemplaire avec accès physique ; le certificat commun compromet tout le parc à distance auprès du cloud. Tout est à corriger, mais l'impact de masse prime.",
    },
    {
      q: "Une serrure connectée vérifie ses mises à jour par CRC32 et les télécharge en HTTP. Quelle attaque est la plus réaliste ?",
      options: [
        "Substituer l'image en HTTP et recalculer son CRC32",
        "Retrouver par force brute la clé qui protège le CRC32",
        "Attaquer le secure boot de la serrure par le port JTAG",
        "Saturer le broker MQTT pour bloquer les mises à jour",
      ],
      answer: 0,
      explain: "Le CRC n'a pas de clé : l'attaquant qui intercepte le téléchargement le recalcule. Sans signature, l'image substituée est acceptée.",
    },
    {
      q: "Vous devez choisir une puce pour un capteur médical connecté. Quels critères de sécurité sont déterminants ? (plusieurs réponses)",
      options: [
        "Secure boot ancré dans le matériel (ROM)",
        "Protection de lecture et débogage authentifié",
        "Fréquence d'horloge maximale et nombre de cœurs",
        "Stockage protégé des clés (élément sécurisé)",
      ],
      answer: [0, 1, 3],
      explain: "Intégrité du démarrage, verrouillage du débogage et protection des clés forment la base matérielle. La fréquence d'horloge et le nombre de cœurs ne sont pas des critères de sécurité.",
    },
    {
      q: "Un SOC observe un pic de trafic sortant UDP depuis le VLAN des caméras pendant une attaque DDoS visant un tiers. Quelle mesure de fond évite la récidive ?",
      options: [
        "Bloquer tout le trafic UDP sortant de l'ensemble de l'entreprise",
        "Doubler la bande passante du lien Internet de l'entreprise",
        "Redémarrer chaque nuit les caméras pour effacer le binaire",
        "Supprimer les identifiants par défaut et filtrer la sortie du VLAN",
      ],
      answer: 3,
      explain: "La cause est l'enrôlement des caméras ; on supprime le vecteur (identifiants par défaut, Telnet) et on limite leurs flux sortants aux seuls services nécessaires. Un redémarrage nettoie la mémoire mais l'objet est réinfecté, et bloquer tout UDP casserait le DNS sans corriger la cause.",
    },
    {
      q: "Pourquoi le chiffrement TLS d'une mise à jour ne remplace-t-il pas sa signature ?",
      options: [
        "TLS est trop lent pour les microcontrôleurs à faible mémoire",
        "TLS ne protège que l'en-tête HTTP, pas le corps de l'image",
        "Si le serveur est compromis, TLS livre fidèlement l'image piégée",
        "La signature chiffre l'image, ce que TLS ne fait qu'en transit",
      ],
      answer: 2,
      explain: "La signature prouve l'origine de l'image indépendamment du serveur de distribution. Une signature n'apporte pas de confidentialité.",
    },
    {
      q: "Une société achète d'occasion des passerelles IoT et y trouve, en lisant la flash, les identifiants Wi-Fi de l'ancien propriétaire. Quelles provisions de l'ETSI EN 303 645 sont en défaut ?",
      options: [
        "Stockage sécurisé des paramètres (5.4) et effacement des données (5.11)",
        "Validation des données d'entrée (5.13) et installation facile (5.12)",
        "Mises à jour logicielles (5.3) et communications sécurisées (5.5)",
        "Aucune : l'acheteur dispose d'un accès physique légitime à la flash",
      ],
      answer: 0,
      explain: "Les secrets étaient stockés en clair (5.4) et la réinitialisation ne les effaçait pas (5.11). L'accès physique légitime ne justifie pas la fuite des données d'un tiers.",
    },
    {
      q: "Un fabricant de caméras publie ses images de micrologiciel sur son site. Un chercheur y trouve un compte `support` avec mot de passe fixe. Quelle est la bonne réponse du fabricant ?",
      options: [
        "Retirer les images du site pour empêcher toute nouvelle analyse",
        "Remplacer le mot de passe fixe par un autre, plus long et complexe",
        "Supprimer le compte par mise à jour signée et informer les clients",
        "Poursuivre le chercheur pour rétro-ingénierie non autorisée",
      ],
      answer: 2,
      explain: "La correction supprime la cause pour tout le parc ; prévenir les clients et accueillir le signalement relèvent de la divulgation coordonnée (ETSI 5.2, CRA). Retirer les images ou changer de mot de passe fixe ne fait que masquer la faille.",
    },
    {
      q: "Quelle combinaison décrit correctement Mirai ?",
      options: [
        "Zero-day OpenSSL, persistance en flash, minage de cryptomonnaie",
        "Hameçonnage, rançongiciel, chiffrement des enregistrements vidéo",
        "Balayage SSH, faille du noyau, rootkit persistant, vol de données personnelles",
        "Balayage Telnet, identifiants par défaut, binaire en mémoire, DDoS",
      ],
      answer: 3,
      explain: "Mirai balayait Telnet, essayait des identifiants par défaut, résidait en mémoire et lançait des DDoS sur ordre du C2. Il ne s'appuyait sur aucun zero-day, ne persistait pas dans la flash et ne chiffrait rien.",
    },
    {
      q: "Un objet dispose du secure boot mais accepte d'installer une ancienne version signée contenant une faille connue. Quel est le défaut ?",
      options: [
        "Absence de compteur de version anti-retour arrière",
        "Absence de chiffrement de la flash de l'objet",
        "Signature vérifiée seulement au premier démarrage",
        "Absence de vérification du certificat TLS du serveur",
      ],
      answer: 0,
      explain: "L'ancienne image est authentique ; seule une politique de version minimale, appuyée sur un compteur monotone, la refuse. Le chiffrement de la flash et TLS ne jouent aucun rôle ici.",
    },
    {
      q: "Pendant un audit, vous pouvez lire la flash d'un microcontrôleur par SWD alors que la fiche technique annonce une protection de lecture. Quelle explication est la plus probable ?",
      options: [
        "Le SWD ignore la protection de lecture sur ce modèle",
        "Les fusibles de protection n'ont pas été programmés en usine",
        "La flash est chiffrée, ce qui désactive la protection de lecture",
        "La protection ne couvre que la RAM, pas la mémoire flash",
      ],
      answer: 1,
      explain: "La protection existe dans la puce mais doit être activée en production ; un oubli dans le processus de fabrication est fréquent. Un SWD correctement verrouillé refuse la lecture.",
    },
    {
      q: "Un fabricant demande à partir de quand il doit garantir des mises à jour de sécurité pendant une période de support au titre du CRA. Que répondez-vous ?",
      options: [
        "Depuis l'entrée en vigueur du règlement, le 10 décembre 2024",
        "Depuis le 11 septembre 2026, comme les obligations de signalement",
        "Pour les produits mis sur le marché dès le 11 décembre 2027",
        "Jamais : le CRA ne couvre que les logiciels, pas le matériel",
      ],
      answer: 2,
      explain: "Les exigences essentielles, dont la gestion des vulnérabilités sur la période de support, s'appliquent au 11 décembre 2027 ; seules les obligations de signalement s'appliquent dès septembre 2026. Le CRA couvre matériel et logiciel.",
    },
  ],
};

export default mod;
