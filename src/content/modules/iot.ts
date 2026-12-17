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
              "Changer le nom des sujets pour les rendre difficiles à deviner",
              "Filtrer le port 1883 depuis Internet, puis activer l'authentification et TLS sur 8883",
              "Passer de MQTT 3.1.1 à MQTT 5",
              "Désactiver la persistance des messages",
            ],
            answer: 1,
            explain: "Fermer l'exposition est immédiat ; l'authentification et le chiffrement suivent. Des noms de sujets obscurs n'empêchent pas un abonnement à `#`.",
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
            "Supprimer tous les messages",
            "Changer le mot de passe du broker",
            "Recevoir tous les messages publiés sur tous les sujets",
            "Chiffrer les échanges",
          ],
          answer: 2,
          explain: "`#` est le joker multiniveau : il couvre tous les sujets. Il ne donne aucun droit d'administration.",
        },
        {
          q: "Quelle différence fondamentale sépare un MCU d'un SoC dans un objet connecté ?",
          options: [
            "Le MCU exécute en général un RTOS ou du code sans OS avec sa flash intégrée ; le SoC exécute souvent un Linux embarqué avec une flash externe",
            "Le MCU est toujours plus sûr",
            "Le SoC n'a pas de mémoire flash",
            "Le MCU ne peut pas communiquer en radio",
          ],
          answer: 0,
          explain: "Ces deux architectures dictent la méthode d'audit : lecture de la flash interne protégée pour un MCU, extraction d'un système de fichiers Linux pour un SoC. Aucune n'est sûre par nature.",
        },
        {
          q: "Pourquoi un service CoAP ouvert sur Internet est-il dangereux même s'il ne commande rien de sensible ?",
          options: [
            "Il expose la clé Wi-Fi",
            "Reposant sur UDP, il peut servir d'amplificateur dans une attaque par réflexion",
            "Il ralentit le microcontrôleur",
            "Il désactive DTLS",
          ],
          answer: 1,
          explain: "UDP permet d'usurper l'adresse source : de petites requêtes génèrent de grosses réponses vers la victime. Le service n'a pas besoin d'être sensible pour être abusé.",
        },
        {
          q: "Dans l'affaire Verkada (2021), quelle mesure aurait le plus limité l'impact ?",
          options: [
            "Changer le micrologiciel des caméras",
            "Utiliser du MQTT sur TLS",
            "Ajouter une LED d'enregistrement",
            "Supprimer les comptes aux droits globaux et imposer une authentification forte aux comptes d'administration",
          ],
          answer: 3,
          explain: "Un seul compte à privilèges sur tout le parc, protégé par des identifiants exposés, a tout ouvert. Les caméras elles-mêmes n'étaient pas compromises.",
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
              "Un port JTAG à 20 broches",
              "Une liaison UART, en cherchant le débit qui donne un texte lisible",
              "Une antenne Wi-Fi",
              "Une flash SPI",
            ],
            answer: 1,
            explain: "Quatre broches (VCC, GND, TX, RX) dont une ligne active au démarrage évoquent une UART. Le JTAG compte plus de broches et ne transmet rien spontanément.",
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
            "Seulement lire les journaux de démarrage",
            "Arrêter le processeur, lire et écrire la mémoire",
            "Changer la fréquence radio",
            "Rien sans le mot de passe Wi-Fi",
          ],
          answer: 1,
          explain: "Ces interfaces donnent un contrôle total du cœur : arrêt, lecture et écriture de la mémoire. Les journaux de démarrage relèvent plutôt de l'UART.",
        },
        {
          q: "Pourquoi lire deux fois une flash SPI et comparer les empreintes ?",
          options: [
            "Pour chiffrer l'image",
            "Pour contourner la protection de lecture",
            "Pour s'assurer que la lecture est fiable (contacts de la pince, alimentation)",
            "Pour accélérer l'analyse",
          ],
          answer: 2,
          explain: "Une pince mal posée ou un processeur actif sur le bus produisent des lectures corrompues ; deux empreintes identiques confirment la copie.",
        },
        {
          q: "Un fabricant refuse d'activer RDP niveau 2 car il veut analyser les retours clients. Que proposez-vous ?",
          options: [
            "Laisser le débogage ouvert",
            "Supprimer le port de débogage de la fiche technique",
            "Chiffrer uniquement l'application mobile",
            "Un débogage authentifié par défi-réponse, avec une clé propre à chaque appareil",
          ],
          answer: 3,
          explain: "Le déverrouillage authentifié concilie analyse des retours et sécurité. Masquer l'information dans la documentation n'empêche aucun accès.",
        },
        {
          q: "En interrompant U-Boot, un auditeur ajoute `init=/bin/sh` aux arguments du noyau. Quelle protection l'en aurait empêché ?",
          options: [
            "Un chargeur verrouillé (pas d'interruption, environnement en lecture seule) associé au secure boot",
            "Un mot de passe Wi-Fi robuste",
            "Le chiffrement TLS du MQTT",
            "Un pare-feu sur l'objet",
          ],
          answer: 0,
          explain: "La manipulation a lieu avant le démarrage du système : seules des protections du chargeur et de la chaîne de démarrage s'appliquent. Les mesures réseau n'interviennent pas.",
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
              "Oui, grâce au HTTPS",
              "Oui, grâce au MD5",
              "Non : ni le HTTPS ni le MD5 ne prouvent que l'image vient du fabricant",
              "Oui, si l'appareil redémarre après installation",
            ],
            answer: 2,
            explain: "TLS authentifie le serveur, qui est ici compromis, et le MD5 peut être recalculé par l'attaquant. Seule une signature vérifiée avec une clé hors de portée du serveur protège.",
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
            "Chiffre l'image",
            "Repère et extrait récursivement les composants (archives, systèmes de fichiers) de l'image",
            "Flashe l'image sur l'appareil",
            "Vérifie la signature du fabricant",
          ],
          answer: 1,
          explain: "`-e` extrait, `-M` relance l'analyse sur les fichiers extraits. binwalk ne vérifie aucune signature.",
        },
        {
          q: "Vous trouvez dans l'image une clé privée TLS utilisée par tous les appareils pour s'authentifier auprès du cloud. Conséquence principale ?",
          options: [
            "Aucune, la clé est chiffrée par TLS",
            "Seul l'appareil audité est compromis",
            "N'importe qui peut se faire passer pour n'importe quel appareil auprès du cloud",
            "La mise à jour est bloquée",
          ],
          answer: 2,
          explain: "Une identité commune ne permet pas de distinguer les appareils : un attaquant usurpe tout le parc. Elle doit être unique et provisionnée en usine.",
        },
        {
          q: "Pourquoi le SBOM est-il devenu central après Ripple20 ?",
          options: [
            "Il chiffre les bibliothèques",
            "Il remplace les tests d'intrusion",
            "Il supprime les composants vulnérables",
            "Il permet de savoir rapidement quels produits embarquent un composant vulnérable",
          ],
          answer: 3,
          explain: "Ripple20 a montré qu'identifier les produits concernés était le plus difficile. Le SBOM est un inventaire ; il ne corrige rien par lui-même.",
        },
        {
          q: "Quel mécanisme empêche un attaquant de réinstaller une ancienne version signée mais vulnérable ?",
          options: [
            "Un compteur de version anti-retour arrière",
            "Le schéma de partitions A/B",
            "Le téléchargement en HTTPS",
            "Une somme CRC32",
          ],
          answer: 0,
          explain: "Une ancienne image reste correctement signée ; seul un compteur monotone permet de la refuser. Le schéma A/B sert à la reprise en cas d'échec, pas à l'anti-retour.",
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
              "Pour économiser la mémoire de l'objet",
              "Pour masquer sa présence au fabricant",
              "Pour mettre à jour l'objet",
              "Pour empêcher d'autres botnets de prendre le contrôle du même objet",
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
            "En exploitant une faille du noyau Linux",
            "Par hameçonnage des utilisateurs",
            "En essayant des identifiants par défaut sur Telnet",
            "En cassant le chiffrement Wi-Fi",
          ],
          answer: 2,
          explain: "Une liste d'une soixantaine de couples par défaut suffisait. Aucune faille du noyau n'était nécessaire.",
        },
        {
          q: "Pourquoi un simple redémarrage ne suffit-il pas à se débarrasser de Mirai ?",
          options: [
            "Le binaire se réécrit dans la flash",
            "L'objet reste exposé avec les mêmes identifiants et est réinfecté en quelques minutes",
            "Le redémarrage est bloqué par Mirai",
            "Mirai modifie le chargeur de démarrage",
          ],
          answer: 1,
          explain: "Mirai réside en mémoire et disparaît au redémarrage, mais la cause (identifiants par défaut exposés) demeure.",
        },
        {
          q: "Pourquoi l'attaque contre Dyn a-t-elle touché de nombreux sites ?",
          options: [
            "Dyn hébergeait tous les serveurs web",
            "Mirai avait infecté les serveurs de Twitter",
            "Les sites utilisaient le même mot de passe",
            "Dyn fournissait la résolution DNS de ces services : sans elle, leurs noms ne se résolvaient plus",
          ],
          answer: 3,
          explain: "Saturer un fournisseur DNS commun rend inaccessibles tous ses clients, même si leurs serveurs fonctionnent.",
        },
        {
          q: "Un pare-feu voit une caméra ouvrir des connexions vers des milliers d'adresses sur le port 23. Que faites-vous en premier ?",
          options: [
            "Isoler la caméra du réseau, puis analyser et réinitialiser avec un mot de passe unique",
            "Ignorer : c'est une mise à jour",
            "Augmenter la bande passante",
            "Changer le mot de passe Wi-Fi du bureau",
          ],
          answer: 0,
          explain: "Ce comportement de balayage signe une infection : on confine d'abord, puis on corrige la cause. Changer le mot de passe Wi-Fi ne touche pas les identifiants de la caméra.",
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
              "Exécuter un micrologiciel modifié",
              "Lire le mot de passe Wi-Fi de l'utilisateur dans la flash",
              "Installer une ancienne version non signée",
              "Démarrer sur un noyau non signé",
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
          options: ['Le chiffrement de la flash', 'Le secure boot', 'Le TLS', 'Le pare-feu'],
          answer: 1,
          explain: "Le secure boot vérifie la signature de chaque étage. Le chiffrement de la flash protège la confidentialité, pas l'authenticité du code.",
        },
        {
          q: "Un objet vendu dans l'UE fin 2026 présente une vulnérabilité activement exploitée. Que doit faire le fabricant au titre du CRA ?",
          options: [
            "Rien avant décembre 2027",
            "Seulement publier un correctif",
            "Prévenir uniquement ses clients professionnels",
            "La signaler via la plateforme de l'ENISA avec une alerte précoce sous 24 heures",
          ],
          answer: 3,
          explain: "Les obligations de signalement s'appliquent depuis le 11 septembre 2026, avant le reste du règlement. Le correctif reste nécessaire, mais ne dispense pas du signalement.",
        },
        {
          q: "Laquelle de ces mesures correspond à la provision « pas de mot de passe par défaut universel » ?",
          options: [
            "Mot de passe unique imprimé sur l'étiquette de chaque appareil",
            "Mot de passe « admin » documenté dans la notice",
            "Mot de passe identique mais long",
            "Mot de passe chiffré dans le micrologiciel",
          ],
          answer: 0,
          explain: "Un mot de passe identique sur tous les appareils, même long ou chiffré, reste universel. Il doit être unique ou défini par l'utilisateur.",
        },
        {
          q: "Pourquoi une réinitialisation d'usine doit-elle effacer réellement les secrets ?",
          options: [
            "Pour libérer de la mémoire",
            "Pour accélérer le démarrage",
            "Pour que le prochain détenteur de l'appareil ne récupère pas les accès de l'ancien propriétaire",
            "Pour désactiver le secure boot",
          ],
          answer: 2,
          explain: "Un appareil revendu ou jeté peut révéler le mot de passe Wi-Fi ou les jetons cloud de l'ancien propriétaire. C'est l'objet de la provision 5.11.",
        },
      ],
    },
  ],

  exam: [
    {
      q: "Lors de l'audit d'une caméra, vous obtenez un shell root par UART et trouvez un certificat client commun à tous les appareils. Quel risque prioritaire signalez-vous ?",
      options: [
        "La console UART, car elle donne root sur cet exemplaire",
        "Le certificat commun, car il permet d'usurper n'importe quelle caméra du parc auprès du cloud",
        "L'absence de LED d'activité",
        "Le débit de la console",
      ],
      answer: 1,
      explain: "La console compromet un exemplaire avec accès physique ; le certificat commun compromet tout le parc à distance. Les deux sont à corriger, mais l'impact de masse prime.",
    },
    {
      q: "Une serrure connectée vérifie ses mises à jour par CRC32 et les télécharge en HTTP. Quelle attaque est la plus réaliste ?",
      options: [
        "Intercepter le téléchargement sur le réseau et substituer une image modifiée avec un CRC recalculé",
        "Casser le CRC32 par force brute",
        "Attaquer le secure boot par JTAG",
        "Saturer le broker MQTT",
      ],
      answer: 0,
      explain: "Le CRC n'a pas de clé : l'attaquant le recalcule. Sans signature, l'image substituée est acceptée.",
    },
    {
      q: "Vous devez choisir une puce pour un capteur médical connecté. Quels critères de sécurité sont déterminants ? (plusieurs réponses)",
      options: [
        "Secure boot ancré dans le matériel",
        "Protection de lecture verrouillable et débogage authentifié",
        "Fréquence d'horloge maximale",
        "Stockage protégé des clés (élément sécurisé ou équivalent)",
      ],
      answer: [0, 1, 3],
      explain: "Intégrité du démarrage, verrouillage du débogage et protection des clés forment la base matérielle. La fréquence d'horloge n'est pas un critère de sécurité.",
    },
    {
      q: "Un SOC observe un pic de trafic sortant UDP depuis le VLAN des caméras pendant une attaque DDoS visant un tiers. Quelle mesure de fond évite la récidive ?",
      options: [
        "Bloquer tout le trafic UDP de l'entreprise",
        "Augmenter la bande passante",
        "Redémarrer les caméras chaque nuit",
        "Remplacer les identifiants par défaut, couper Telnet, filtrer le trafic sortant du VLAN aux seuls services nécessaires",
      ],
      answer: 3,
      explain: "La cause est l'enrôlement des caméras ; on supprime le vecteur et on limite leurs flux sortants. Un redémarrage nettoie la mémoire mais l'objet est réinfecté.",
    },
    {
      q: "Pourquoi le chiffrement TLS d'une mise à jour ne remplace-t-il pas sa signature ?",
      options: [
        "TLS est trop lent pour l'embarqué",
        "TLS n'existe pas sur les microcontrôleurs",
        "TLS protège le transport depuis le serveur, mais si le serveur est compromis l'image malveillante est livrée chiffrée et acceptée",
        "La signature chiffre l'image",
      ],
      answer: 2,
      explain: "La signature prouve l'origine de l'image indépendamment du serveur de distribution. Une signature n'apporte pas de confidentialité.",
    },
    {
      q: "Une société achète d'occasion des passerelles IoT et y trouve, en lisant la flash, les identifiants Wi-Fi de l'ancien propriétaire. Quelles provisions de l'ETSI EN 303 645 sont en défaut ?",
      options: [
        "Stockage sécurisé des paramètres sensibles et effacement facile des données utilisateur",
        "Uniquement « valider les données en entrée »",
        "Uniquement « faciliter l'installation »",
        "Aucune, l'acheteur a un accès physique légitime",
      ],
      answer: 0,
      explain: "Les secrets étaient stockés en clair (5.4) et la réinitialisation ne les effaçait pas (5.11). L'accès physique légitime ne justifie pas la fuite des données d'un tiers.",
    },
    {
      q: "Un fabricant de caméras publie ses images de micrologiciel sur son site. Un chercheur y trouve un compte `support` avec mot de passe fixe. Quelle est la bonne réponse du fabricant ?",
      options: [
        "Retirer les images du site",
        "Poursuivre le chercheur",
        "Supprimer le compte dans une mise à jour signée, prévenir les clients, et accueillir le signalement via sa politique de divulgation",
        "Changer le mot de passe fixe pour un autre mot de passe fixe",
      ],
      answer: 2,
      explain: "La correction supprime la cause pour tout le parc et la divulgation coordonnée est une exigence (ETSI 5.2, CRA). Retirer les images ne fait que masquer la faille.",
    },
    {
      q: "Quelle combinaison décrit correctement Mirai ?",
      options: [
        "Exploitation d'un zero-day dans OpenSSL, persistance dans la flash",
        "Rançongiciel chiffrant les caméras",
        "Botnet visant uniquement Windows",
        "Balayage de Telnet, identifiants par défaut, binaire en mémoire, attaques DDoS sur ordre du C2",
      ],
      answer: 3,
      explain: "Mirai ne s'appuyait sur aucun zero-day et ne persistait pas dans la flash. Il ciblait des systèmes Linux embarqués.",
    },
    {
      q: "Un objet dispose du secure boot mais accepte d'installer une ancienne version signée contenant une faille connue. Quel est le défaut ?",
      options: [
        "Absence de protection anti-retour arrière (compteur de version monotone)",
        "Absence de chiffrement de la flash",
        "Absence de Telnet",
        "Clé de signature trop longue",
      ],
      answer: 0,
      explain: "L'ancienne image est authentique ; seule une politique de version minimale la refuse. Le chiffrement de la flash ne joue aucun rôle ici.",
    },
    {
      q: "Pendant un audit, vous pouvez lire la flash d'un microcontrôleur par SWD alors que la fiche technique annonce une protection de lecture. Quelle explication est la plus probable ?",
      options: [
        "La protection est contournée par le Wi-Fi",
        "Les fusibles de protection n'ont pas été programmés en fin de fabrication",
        "Le SWD ignore toujours la protection",
        "La flash est chiffrée",
      ],
      answer: 1,
      explain: "La protection existe dans la puce mais doit être activée en production ; un oubli dans le processus de fabrication est fréquent. Un SWD correctement verrouillé refuse la lecture.",
    },
    {
      q: "Un fabricant demande à partir de quand il doit garantir des mises à jour de sécurité pendant une période de support au titre du CRA. Que répondez-vous ?",
      options: [
        "Depuis le 10 décembre 2024",
        "Depuis le 11 septembre 2026",
        "Pour les produits mis sur le marché à partir du 11 décembre 2027, date d'application complète",
        "Jamais, le CRA ne concerne que les logiciels",
      ],
      answer: 2,
      explain: "Les exigences essentielles, dont la gestion des vulnérabilités sur la période de support, s'appliquent au 11 décembre 2027 ; seules les obligations de signalement s'appliquent dès septembre 2026. Le CRA couvre matériel et logiciel.",
    },
  ],
};

export default mod;
