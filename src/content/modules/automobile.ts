import type { Module } from '../types';

const mod: Module = {
  id: 'automobile',
  title: 'Cybersécurité automobile',
  tagline: "Du bus CAN au cloud constructeur : comprendre, attaquer et défendre le véhicule connecté.",
  description:
    "Une voiture moderne est un réseau de calculateurs relié à Internet. Ce module part de l'architecture électronique et du bus CAN, conçu sans aucune notion d'attaquant, puis remonte toutes les surfaces d'attaque : clés mains libres, télématique, applications, diagnostic, mises à jour, recharge, capteurs. Chaque faille est expliquée par son origine, son exploitation et sa correction, jusqu'à la réglementation UN R155 et la méthode TARA de l'ISO/SAE 21434.",
  category: 'Systèmes embarqués',
  level: 'Avancé',
  icon: 'car',
  accent: '#f43f5e',
  order: 8,
  prerequisites: ['Notions de réseau (trame, adresse, protocole)', 'Bases de cryptographie : MAC, signature, clé symétrique'],
  lessons: [
    // ------------------------------------------------------------------
    // a. Architecture
    // ------------------------------------------------------------------
    {
      id: 'architecture-electronique',
      title: "Architecture électronique d'un véhicule",
      minutes: 16,
      objectives: [
        "Identifier les calculateurs et les domaines fonctionnels d'un véhicule",
        "Comparer les bus embarqués (CAN, CAN FD, LIN, FlexRay, Automotive Ethernet) et leurs propriétés de sécurité",
        "Expliquer le rôle de la passerelle et l'évolution vers les architectures zonales et le véhicule défini par logiciel",
      ],
      blocks: [
        {
          type: 'p',
          text: "Un véhicule récent embarque plusieurs dizaines de calculateurs, et plus de 100 sur certains modèles haut de gamme. Chacun pilote une fonction (injection, freinage, airbags, vitres) et échange en permanence des messages avec les autres. Attaquer une voiture, c'est donc attaquer un **réseau informatique distribué** dont certains nœuds commandent des actionneurs physiques.",
        },
        {
          type: 'widget',
          id: 'vehicle3d',
          caption: "Cliquez sur chaque zone du véhicule pour afficher la surface d'attaque correspondante, son vecteur d'accès et le module qui la traite.",
        },
        {
          type: 'terms',
          items: [
            { term: 'ECU (Electronic Control Unit)', def: "Calculateur embarqué : microcontrôleur, mémoire, logiciel et interfaces vers capteurs, actionneurs et bus. Chaque ECU remplit une ou plusieurs fonctions du véhicule." },
            { term: 'Domaine', def: "Regroupement fonctionnel de calculateurs (groupe motopropulseur, châssis, carrosserie, infodivertissement, ADAS) partageant souvent un même bus." },
            { term: 'Passerelle (gateway)', def: "Calculateur qui relie les différents bus et décide quels messages passent d'un domaine à l'autre. C'est le principal point de filtrage du réseau interne." },
            { term: 'TCU (Telematics Control Unit)', def: "Calculateur doté d'un modem cellulaire qui relie le véhicule au cloud du constructeur (appel d'urgence, services connectés, mises à jour)." },
            { term: 'ADAS (Advanced Driver Assistance Systems)', def: "Aides à la conduite : régulateur adaptatif, freinage d'urgence, maintien dans la voie. Elles s'appuient sur caméras, radars, LiDAR et ultrasons." },
            { term: 'SDV (Software-Defined Vehicle)', def: "Véhicule dont les fonctions sont principalement assurées par du logiciel exécuté sur quelques ordinateurs centraux puissants, mis à jour à distance tout au long de sa vie." },
          ],
        },
        { type: 'h', text: 'Les domaines fonctionnels' },
        {
          type: 'table',
          head: ['Domaine', "Exemples d'ECU", 'Criticité pour la sûreté', 'Bus typique'],
          rows: [
            ['Groupe motopropulseur', 'Contrôle moteur, boîte de vitesses, gestion batterie (BMS) sur électrique', 'Très élevée', 'CAN / CAN FD'],
            ['Châssis', 'ABS/ESP, direction assistée électrique, airbags', 'Très élevée', 'CAN FD, FlexRay'],
            ['Carrosserie', 'BCM (Body Control Module), portes, éclairage, immobiliseur, accès sans clé', 'Moyenne (vol, accès)', 'CAN, LIN'],
            ['Infodivertissement', 'Unité centrale (head unit), combiné d\'instruments, TCU', 'Faible en soi, mais très exposé', 'Automotive Ethernet, CAN'],
            ['ADAS', 'Caméra avant, radars, calculateur de fusion de capteurs', 'Très élevée (agit sur frein et direction)', 'Automotive Ethernet, CAN FD'],
          ],
        },
        {
          type: 'p',
          text: "Le danger tient à la combinaison de deux colonnes : les domaines les plus **exposés** (infodivertissement, télématique) ne sont pas les plus **critiques** (freinage, direction). Toute la sécurité du réseau interne consiste à empêcher un attaquant de passer des premiers aux seconds.",
        },
        { type: 'h', text: 'Les bus embarqués' },
        {
          type: 'table',
          head: ['Bus', 'Débit', 'Topologie et accès', 'Usage', 'Sécurité native'],
          rows: [
            ['CAN', "Jusqu'à 1 Mbit/s (souvent 500 kbit/s)", 'Bus partagé, diffusion, arbitrage par priorité', 'Moteur, châssis, carrosserie', 'Aucune'],
            ['CAN FD', 'Phase de données de plusieurs Mbit/s, 64 octets utiles', 'Identique au CAN', 'Successeur du CAN, place pour un MAC', 'Aucune'],
            ['LIN', "Jusqu'à 20 kbit/s", 'Un maître, des esclaves, un seul fil', 'Vitres, sièges, rétroviseurs', 'Aucune'],
            ['FlexRay', '10 Mbit/s par canal', 'Accès temporel déterministe (TDMA), deux canaux redondants', 'Châssis haut de gamme', 'Aucune'],
            ['Automotive Ethernet', '10 Mbit/s (10BASE-T1S) à plusieurs Gbit/s', 'Commuté, paire torsadée unique', 'Infodivertissement, ADAS, dorsale', 'Possible : MACsec, IPsec, TLS'],
          ],
        },
        {
          type: 'p',
          text: "Cette mosaïque s'explique par l'histoire et le coût : un LIN coûte quelques centimes par nœud, le CAN est éprouvé depuis 1991 en série, FlexRay garantit un temps de réponse fixe. Aucun de ces bus de terrain n'a été conçu avec un modèle d'attaquant ; seul Ethernet hérite de mécanismes de sécurité issus du monde informatique.",
        },
        { type: 'h', text: 'La passerelle, pivot de la sécurité' },
        {
          type: 'list',
          items: [
            "**Routage** : elle recopie certaines trames d'un bus vers un autre (par exemple la vitesse du véhicule vers l'infodivertissement).",
            "**Filtrage** : elle bloque par défaut tout identifiant non prévu par la matrice de communication du constructeur.",
            "**Contrôle du diagnostic** : elle n'autorise les requêtes de diagnostic venant de la prise OBD qu'après authentification, ou seulement à l'arrêt.",
            "**Point de détection** : voyant tout le trafic inter-domaines, c'est l'emplacement naturel d'un système de détection d'intrusion (IDS) embarqué.",
          ],
        },
        {
          type: 'callout',
          variant: 'info',
          title: 'Architectures zonales et véhicule défini par logiciel',
          text: "Les constructeurs remplacent progressivement les dizaines d'ECU par quelques **ordinateurs centraux** (HPC, High-Performance Computers) et des **contrôleurs de zone** qui regroupent les capteurs et actionneurs par emplacement physique (avant gauche, arrière droit), reliés par une dorsale Automotive Ethernet. Moins de câblage, des mises à jour globales à distance, mais une conséquence de sécurité majeure : un seul calculateur central héberge désormais des fonctions de criticités très différentes, d'où le recours à l'**isolation par hyperviseur** et au chiffrement des liens Ethernet.",
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Universités de Washington et de Californie à San Diego, 2010-2011',
          text: "En 2010, l'équipe de Koscher et al. montre qu'un accès au bus CAN d'une berline de série permet de couper le moteur, de désactiver les freins ou d'afficher de fausses informations, sans aucune authentification. En 2011, Checkoway et al. obtiennent le même accès **sans contact physique** : par un CD audio piégé, la liaison Bluetooth et le modem cellulaire. Ces travaux fondent la discipline : la surface d'attaque externe mène au réseau interne, qui fait entièrement confiance à ce qu'il reçoit.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'automobile-flat-network',
            name: 'Réseau interne plat, sans segmentation entre domaines',
            severity: 'Critique',
            summary: "Les calculateurs exposés (infodivertissement, télématique) partagent un bus ou une route non filtrée avec les calculateurs de sûreté (freinage, direction).",
            why: "Historiquement, chaque fonction ajoutée a été branchée sur le bus existant le plus pratique. Les passerelles de première génération se contentaient de router pour des raisons de compatibilité, sans politique de filtrage, car le réseau était supposé fermé.",
            exploit: "L'attaquant compromet le calculateur le plus exposé (navigateur de l'unité centrale, pile Bluetooth, modem), puis l'utilise comme tremplin pour émettre des trames vers les domaines critiques, qui les acceptent puisqu'aucun contrôle de provenance n'existe.",
            impact: "Passage d'une vulnérabilité « de confort » à une action physique sur le véhicule : freinage, direction, coupure moteur, ouverture des portes.",
            fixes: [
              "Isoler les domaines par une passerelle centrale en liste blanche : seuls les identifiants et sens de circulation de la matrice de communication sont routés, tout le reste est rejeté.",
              "Interdire à l'infodivertissement et à la TCU d'émettre vers les domaines châssis et motopropulseur, sauf messages explicitement nécessaires et authentifiés (SecOC).",
              "Signer le micrologiciel (firmware) de la passerelle et le vérifier au démarrage pour que sa politique de filtrage ne puisse pas être réécrite.",
              "Placer un IDS sur la passerelle et remonter ses alertes vers le centre de supervision de sécurité de la flotte (VSOC, Vehicle Security Operations Center).",
            ],
            detect: "Revue de la matrice de communication : tout chemin entre un calculateur exposé et un calculateur de sûreté doit être justifié. En test, injecter depuis l'infodivertissement des identifiants du domaine châssis et vérifier qu'ils sont bloqués à la passerelle.",
            refs: ['CWE-923', 'UN R155 annexe 5', 'ISO/SAE 21434 (TARA)'],
          },
        },
        {
          type: 'check',
          question: {
            q: "Dans une architecture zonale, pourquoi l'hyperviseur devient-il une brique de sécurité centrale ?",
            options: [
              "Parce qu'il chiffre les échanges Ethernet entre les calculateurs de zone",
              "Parce qu'il cloisonne des fonctions de criticités différentes sur un même calculateur",
              "Parce qu'il convertit les trames CAN des zones en paquets Ethernet pour la dorsale",
              "Parce que l'ISO/SAE 21434 impose un hyperviseur certifié dans chaque zone",
            ],
            answer: 1,
            explain: "L'hyperviseur sépare sur un même processeur, par exemple, l'infodivertissement sous Android et le combiné d'instruments temps réel. Il ne chiffre rien par lui-même, la conversion des trames revient au calculateur de zone, et aucune norme n'impose d'hyperviseur.",
          },
        },
      ],
      keyPoints: [
        "Un véhicule est un réseau de dizaines voire plus de 100 calculateurs répartis en domaines.",
        "Les bus de terrain (CAN, LIN, FlexRay) n'ont aucune sécurité native ; seul Automotive Ethernet peut s'appuyer sur MACsec, IPsec ou TLS.",
        "La passerelle est le pivot de la segmentation : filtrage en liste blanche, contrôle du diagnostic, détection.",
        "Les architectures zonales concentrent les fonctions sur quelques ordinateurs centraux, ce qui exige une isolation logicielle forte.",
      ],
      quiz: [
        {
          q: "Quel bus est typiquement utilisé pour commander un lève-vitre ou un réglage de siège ?",
          options: [
            "Le bus FlexRay",
            "Le bus MOST",
            "Le bus LIN",
            "Le bus CAN FD",
          ],
          answer: 2,
          explain: "LIN est un bus lent et très bon marché, à un seul maître, adapté aux fonctions de confort. FlexRay est réservé aux fonctions de châssis exigeant un temps de réponse déterministe, MOST au multimédia.",
        },
        {
          q: "Un chercheur prend le contrôle du navigateur web de l'unité centrale. Quelle mesure limite le plus l'impact sur le freinage ?",
          options: [
            "Une passerelle filtrant en liste blanche les messages vers le domaine châssis",
            "Un antivirus temps réel installé sur l'unité centrale d'infodivertissement",
            "Le passage du bus châssis de CAN classique à CAN FD, plus rapide",
            "Le chiffrement TLS de la connexion entre l'unité centrale et le cloud",
          ],
          answer: 0,
          explain: "La segmentation par la passerelle empêche le calculateur compromis d'atteindre le domaine critique. Un antivirus ne bloque pas un code déjà exécuté avec les droits du navigateur, TLS ne protège que le transport, et passer en CAN FD augmente le débit sans apporter d'authentification.",
        },
        {
          q: "Pourquoi les travaux de Checkoway et al. (2011) ont-ils marqué la discipline ?",
          options: [
            "Ils ont montré qu'on pouvait chiffrer le bus CAN sans perte de débit",
            "Ils ont atteint le réseau interne à distance : CD, Bluetooth, cellulaire",
            "Ils ont rédigé les exigences qui ont servi de base à l'ISO/SAE 21434",
            "Ils ont publié la première attaque par relais sur clé mains libres",
          ],
          answer: 1,
          explain: "Checkoway et al. ont démontré des points d'entrée sans contact physique menant au bus CAN. L'attaque par relais sur clé mains libres a été publiée par une autre équipe (ETH Zurich, 2011), et l'ISO/SAE 21434 date de 2021.",
        },
        {
          q: "Quel est le principal compromis de sécurité introduit par le véhicule défini par logiciel (SDV) ?",
          options: [
            "Il supprime la passerelle, chaque calculateur parlant directement à Internet",
            "Il interdit les mises à jour à distance pour garantir l'homologation",
            "Il impose le bus LIN comme dorsale entre les calculateurs de zone",
            "Il concentre des fonctions critiques sur quelques calculateurs connectés",
          ],
          answer: 3,
          explain: "Le SDV augmente la valeur de chaque calculateur central et la dépendance à la chaîne de mise à jour. Il repose au contraire sur les mises à jour à distance et sur une dorsale Ethernet, et conserve une segmentation entre domaines.",
        },
      ],
    },

    // ------------------------------------------------------------------
    // b. Bus CAN
    // ------------------------------------------------------------------
    {
      id: 'bus-can',
      title: "Le bus CAN : pourquoi il n'est pas sécurisé",
      minutes: 20,
      objectives: [
        "Décrire la structure d'une trame CAN et le mécanisme d'arbitrage",
        "Expliquer pourquoi le CAN n'offre ni authentification ni confidentialité",
        "Analyser les attaques par injection, rejeu, déni de service et bus-off",
        "Connaître les contre-mesures : SecOC, filtrage, IDS, CAN XL avec CANsec",
      ],
      blocks: [
        {
          type: 'p',
          text: "Bosch commence à développer le CAN (Controller Area Network) en 1983 et le présente publiquement en 1986. L'objectif : remplacer des kilomètres de câbles point à point par un bus unique, robuste aux perturbations électriques, déterministe et bon marché. Normalisé dans l'ISO 11898, il équipe une voiture de série dès 1991 et reste aujourd'hui le bus le plus répandu du véhicule.",
        },
        {
          type: 'p',
          text: "Son modèle de menace d'origine se limite aux **pannes** : bruit électromagnétique, fil coupé, calculateur défaillant. Personne n'imaginait qu'un nœud du bus puisse être malveillant, ni que le bus soit un jour relié à Internet.",
        },
        { type: 'h', text: "Anatomie d'une trame" },
        {
          type: 'code',
          lang: 'text',
          caption: 'Trame CAN classique au format standard (identifiant de 11 bits)',
          code: `| SOF | Identifiant | RTR | IDE | r0 | DLC  | Données     | CRC     | ACK | EOF    |
|  1  |   11 bits   |  1  |  1  |  1 | 4    | 0 à 8 oct.  | 15 + 1  | 1+1 | 7 bits |

Format étendu : identifiant de 29 bits (11 + 18), signalé par IDE = 1.
CAN FD : jusqu'à 64 octets de données, débit plus élevé pendant la phase de données.

Exemple lu sur un bus (format candump) :
  can0  0C4   [8]  1A 2B 00 00 7F 00 00 3C
        └ ID  └ DLC └ 8 octets de données (signification propre au constructeur)`,
        },
        {
          type: 'terms',
          items: [
            { term: "Identifiant (ID d'arbitrage)", def: "Nombre de 11 ou 29 bits qui désigne le type de message (par exemple « régime moteur »), pas l'émetteur. Plus il est petit, plus le message est prioritaire." },
            { term: 'DLC (Data Length Code)', def: "Champ de 4 bits indiquant le nombre d'octets de données (0 à 8 en CAN classique, jusqu'à 64 en CAN FD)." },
            { term: 'CRC', def: "Somme de contrôle de 15 bits qui détecte les erreurs de transmission. Elle ne protège pas contre une modification volontaire : n'importe qui peut la recalculer." },
            { term: 'Bit dominant / récessif', def: "Un 0 (dominant) écrase toujours un 1 (récessif) sur le bus. Cette propriété électrique sert à l'arbitrage et à la signalisation d'erreurs." },
            { term: 'Compteur d\'erreurs (TEC/REC)', def: "Compteurs d'erreurs en émission et en réception tenus par chaque contrôleur CAN. Au-delà de 255 en émission, le contrôleur passe en état bus-off et se tait." },
          ],
        },
        { type: 'h', text: 'Pourquoi le CAN est structurellement vulnérable' },
        {
          type: 'table',
          head: ['Propriété', 'Intention de conception', 'Conséquence pour la sécurité'],
          rows: [
            ['Diffusion à tous', "Chaque ECU lit ce dont il a besoin sans configuration d'adresses", "Tout nœud compromis entend tout le trafic du segment"],
            ["Pas d'adresse source", "Économiser des bits ; le sens d'un message suffit", "Impossible de savoir qui a émis une trame : l'usurpation est triviale"],
            ["Pas d'authentification", 'Simplicité, latence minimale, calculateurs à quelques MHz', "Un message injecté est traité comme légitime"],
            ['Pas de chiffrement', 'Trames de 8 octets, aucun secret supposé', 'Rétro-ingénierie aisée des messages par simple écoute'],
            ["Arbitrage par priorité d'ID", 'Garantir que les messages urgents passent en premier', "Un nœud qui émet sans arrêt l'ID 0x000 monopolise le bus"],
            ["Confinement d'erreurs", "Isoler automatiquement un nœud défaillant", "Un attaquant peut provoquer des erreurs ciblées pour faire taire un ECU légitime"],
          ],
        },
        {
          type: 'widget',
          id: 'can-bus',
          caption: "Observez l'arbitrage, injectez une trame usurpée, saturez le bus avec un ID prioritaire, puis activez SecOC pour voir les trames forgées rejetées.",
        },
        {
          type: 'code',
          lang: 'bash',
          caption: 'Observer un bus sur banc de test : outils can-utils sous Linux (SocketCAN) avec une interface USB-CAN',
          code: `# Activer l'interface à 500 kbit/s
sudo ip link set can0 type can bitrate 500000
sudo ip link set can0 up

# Journaliser tout le trafic dans un fichier
candump -l can0

# Afficher les identifiants et mettre en évidence les octets qui changent
cansniffer -c can0

# Émettre une trame : ID 0x123, données DE AD BE EF
cansend can0 123#DEADBEEF

# Rejouer un journal enregistré
canplayer -I candump-2026-01-15_101500.log`,
        },
        {
          type: 'callout',
          variant: 'warn',
          title: 'Cadre légal et sécurité physique',
          text: "En France, accéder ou se maintenir frauduleusement dans un système de traitement automatisé de données, ou en entraver le fonctionnement, est réprimé par les articles 323-1 et suivants du Code pénal ; un calculateur de véhicule en fait partie. Ne testez que votre propre matériel ou un véhicule pour lequel vous disposez d'une **autorisation écrite**, jamais sur la voie publique : une trame injectée peut déclencher un freinage ou couper la direction assistée.",
        },
        {
          type: 'steps',
          title: 'Les cinq attaques fondamentales sur le CAN',
          items: [
            { title: 'Écoute et rétro-ingénierie', text: "L'attaquant enregistre le trafic, actionne une fonction (verrouillage, clignotant) et repère avec `cansniffer` l'identifiant et l'octet qui changent. Aucun chiffrement ne s'y oppose." },
            { title: 'Injection (usurpation)', text: "Il émet une trame portant l'identifiant d'un autre calculateur, par exemple « clé valide » ou « porte déverrouillée ». Le récepteur ne peut pas distinguer l'émetteur." },
            { title: 'Rejeu', text: "Il réémet une séquence enregistrée. Sans compteur de fraîcheur, une trame capturée hier reste valide aujourd'hui." },
            { title: 'Déni de service par priorité', text: "Il émet en continu l'identifiant 0x000, qui gagne tous les arbitrages : plus aucun autre message ne passe sur le segment." },
            { title: 'Attaque bus-off', text: "Il émet en même temps qu'un ECU cible, avec le même identifiant, et force un bit dominant là où la cible émet un bit récessif. La cible détecte une erreur de bit et incrémente son compteur de 8 ; après une trentaine de répétitions, elle passe en bus-off et se tait, laissant l'attaquant parler à sa place (Cho et Shin, 2016)." },
          ],
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Vol par injection CAN via le phare, Toyota RAV4 (analyse publiée en 2023)',
          text: "En 2022, à Londres, le RAV4 du chercheur Ian Tabor est volé après que des malfaiteurs ont démonté le pare-chocs et accédé au faisceau du phare avant. L'analyse de Ken Tindell (Canis Automotive Labs), publiée en avril 2023, montre que les voleurs utilisaient un **injecteur CAN** vendu clés en main, dissimulé dans une enceinte Bluetooth : branché sur le bus accessible par le phare, il émettait des trames imitant le calculateur d'accès sans clé pour annoncer « clé valide ». Le véhicule déverrouillait puis autorisait le démarrage. Aucun message n'étant authentifié, le récepteur ne pouvait pas détecter la supercherie ; Tindell conclut que seule une authentification cryptographique des messages corrige ce type d'attaque.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'automobile-can-no-auth',
            name: "Absence d'authentification des messages CAN",
            severity: 'Critique',
            summary: "Tout nœud connecté au bus peut émettre n'importe quel identifiant et être cru par les récepteurs.",
            why: "Le protocole, conçu en 1986 pour un réseau fermé, ne transporte ni adresse source ni code d'authentification ; le CRC ne détecte que les erreurs accidentelles. Les trames de 8 octets laissaient peu de place pour un MAC et les calculateurs de l'époque n'avaient pas la puissance de calcul nécessaire.",
            exploit: "Accès physique au bus (prise OBD, faisceau d'un phare, d'un rétroviseur) ou calculateur compromis à distance, puis émission de trames usurpant un calculateur légitime : déverrouillage, autorisation de démarrage, commande d'actionneur.",
            impact: "Vol de véhicule, commande d'organes de sécurité, fausses informations au conducteur, désactivation de fonctions.",
            fixes: [
              "Authentifier les messages sensibles avec **AUTOSAR SecOC** : MAC (souvent AES-CMAC) calculé sur l'identifiant, les données et un compteur de fraîcheur, tronqué pour tenir dans la trame.",
              "Gérer les clés SecOC dans un module matériel de sécurité (HSM) ou un module SHE, avec des clés propres à chaque véhicule.",
              "Ne jamais faire transiter une décision de sécurité (clé valide, autorisation de démarrage) en clair sur un bus accessible depuis l'extérieur de l'habitacle.",
              "Filtrer à la passerelle et déployer un IDS capable de repérer des trames dupliquées ou hors cadence.",
              "À terme, migrer vers CAN XL avec CANsec, qui authentifie (et peut chiffrer) au niveau de la couche liaison.",
            ],
            detect: "Un IDS repère les anomalies de périodicité (un message cyclique à 10 ms qui arrive deux fois plus souvent), les identifiants inconnus sur un segment, ou l'apparition de codes défaut sur plusieurs ECU juste avant un vol.",
            example: {
              lang: 'c',
              bad: `/* Le calculateur moteur accepte l'autorisation sur simple réception */
if (frame.id == 0x2F0 && frame.data[0] == 0x01) {
    immobilizer_release();   /* n'importe qui peut émettre 0x2F0 */
}`,
              good: `/* Vérification SecOC : fraîcheur puis MAC tronqué (clé dans le HSM) */
if (frame.id == 0x2F0
    && secoc_freshness_ok(&ctx, frame.fv)
    && hsm_cmac_verify(KEY_SLOT_IMMO, &frame, MAC_LEN_24_BITS)) {
    immobilizer_release();
} else {
    ids_report(EVT_SECOC_FAIL, frame.id);
}`,
            },
            refs: ['CWE-306', 'CWE-290', 'AUTOSAR SecOC', 'UN R155 annexe 5'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'automobile-can-busoff',
            name: 'Attaque bus-off (abus du confinement d\'erreurs)',
            severity: 'Élevée',
            summary: "Un attaquant provoque volontairement des erreurs de bit sur les trames d'un ECU pour le faire passer en état bus-off.",
            why: "Le mécanisme de confinement d'erreurs suppose que l'émetteur qui voit une erreur est lui-même défaillant. Il ne distingue pas une panne d'une interférence volontaire.",
            exploit: "L'attaquant se synchronise sur un message périodique de la victime, émet au même instant le même identifiant et force un bit dominant dans le champ de données. Chaque collision ajoute 8 au compteur d'erreurs de la victime, qui devient passive puis se déconnecte. L'attaquant émet ensuite les messages de la victime sans concurrence.",
            impact: "Neutralisation sélective d'un calculateur (perte d'une fonction) et usurpation sans trames en double, ce qui trompe les IDS fondés sur la seule périodicité.",
            fixes: [
              "Surveiller les compteurs d'erreurs et les passages en bus-off : une succession d'erreurs sur un même identifiant est un signal d'attaque, pas de panne.",
              "Limiter le nombre de redémarrages automatiques après bus-off et alerter le VSOC.",
              "Utiliser des transceivers CAN récents capables de détecter et bloquer certaines émissions illégitimes.",
              "Authentifier les messages (SecOC) pour que l'usurpation qui suit le bus-off échoue.",
            ],
            detect: "Pics de trames d'erreur synchronisés avec un identifiant donné, transitions error-passive puis bus-off d'un ECU sain.",
            refs: ['CWE-400', 'Cho et Shin, ACM CCS 2016'],
          },
        },
        { type: 'h', text: 'Corriger sans casser le temps réel' },
        {
          type: 'code',
          lang: 'text',
          caption: 'Exemple de PDU sécurisée SecOC dans une trame CAN classique de 8 octets',
          code: `| Données utiles (4 oct.) | Fraîcheur tronquée (1 oct.) | MAC tronqué (3 oct.) |

MAC = AES-CMAC(clé, ID du message || données || fraîcheur complète)
Le récepteur reconstruit la fraîcheur complète à partir de son compteur local,
recalcule le MAC et rejette la trame si les 24 bits ne correspondent pas
ou si la fraîcheur n'est pas strictement croissante (anti-rejeu).`,
        },
        {
          type: 'table',
          head: ['Contre-mesure', 'Ce qu\'elle apporte', 'Limite'],
          rows: [
            ['AUTOSAR SecOC', 'Authenticité et anti-rejeu par MAC tronqué et compteur de fraîcheur', "MAC court (24 à 64 bits), gestion et synchronisation des clés, pas de confidentialité"],
            ['Filtrage à la passerelle', 'Bloque les ID non prévus entre domaines', "N'aide pas sur le segment où l'attaquant est branché"],
            ['IDS embarqué', 'Détecte injections, rejeux, saturation', 'Détecte sans empêcher ; faux positifs à maîtriser'],
            ['CAN XL et CANsec', "Trames jusqu'à 2 048 octets, sécurité au niveau liaison inspirée de MACsec", 'Nouveau matériel : déploiement progressif'],
          ],
        },
        {
          type: 'check',
          question: {
            q: "Pourquoi un MAC SecOC tronqué à 24 bits reste-t-il acceptable sur un bus CAN ?",
            options: [
              "Parce que le débit du bus limite les essais et que chaque échec est détectable",
              "Parce que le MAC est calculé avec AES-128, dont la clé fait 128 bits",
              "Parce que le CRC de 15 bits complète le MAC pour atteindre 39 bits",
              "Parce que le compteur de fraîcheur est secret et inconnu de l'attaquant",
            ],
            answer: 0,
            explain: "La recherche en ligne d'un MAC de 24 bits demande en moyenne des millions d'essais, impossibles à cacher sur un bus à 500 kbit/s surveillé. La taille de la clé ne change rien à la probabilité de deviner un MAC tronqué, le CRC n'apporte aucune sécurité et le compteur de fraîcheur n'est pas secret.",
          },
        },
      ],
      keyPoints: [
        "Le CAN est un bus à diffusion sans adresse source, sans authentification ni chiffrement : il a été conçu en 1986 contre les pannes, pas contre les attaquants.",
        "L'identifiant désigne le contenu et la priorité, jamais l'émetteur : l'usurpation est triviale.",
        "Attaques fondamentales : écoute, injection, rejeu, déni de service par ID prioritaire, bus-off.",
        "AUTOSAR SecOC ajoute un MAC tronqué et un compteur de fraîcheur ; CAN XL apporte CANsec au niveau liaison.",
      ],
      quiz: [
        {
          q: "Deux ECU commencent à émettre au même instant, l'un l'ID 0x0A0, l'autre l'ID 0x3F2. Que se passe-t-il ?",
          options: [
            "Collision : les deux ECU réémettent après un délai aléatoire",
            "0x3F2 gagne car son identifiant comporte plus de bits à 1",
            "0x0A0 gagne l'arbitrage, l'autre ECU réessaie ensuite",
            "La passerelle arbitre selon l'ordre d'arrivée des trames",
          ],
          answer: 2,
          explain: "Lors de l'arbitrage bit à bit, le 0 dominant l'emporte : l'identifiant numériquement le plus petit gagne sans corruption ni délai aléatoire (ce mécanisme-là est celui de l'Ethernet partagé). C'est pourquoi l'ID 0x000 permet un déni de service.",
        },
        {
          q: "Un garagiste dit qu'un CRC de 15 bits « protège la trame contre la falsification ». Que répondez-vous ?",
          options: [
            "Exact : le CRC joue le rôle d'un MAC sur les trames CAN classiques",
            "Faux : sans clé, le CRC ne détecte que les erreurs accidentelles",
            "Exact, mais seulement en CAN FD, dont le CRC passe à 17 ou 21 bits",
            "Faux : il faudrait un CRC de 32 bits pour résister à la falsification",
          ],
          answer: 1,
          explain: "Un CRC est une fonction publique sans secret : n'importe qui le recalcule après modification, quelle que soit sa taille. Seul un MAC calculé avec une clé (comme dans SecOC) prouve l'origine et l'intégrité.",
        },
        {
          q: "Qu'apporte le compteur de fraîcheur dans SecOC ?",
          options: [
            "La confidentialité des données utiles de la trame",
            "La priorité de la trame lors de l'arbitrage du bus",
            "La détection des erreurs de transmission sur le bus CAN",
            "La protection contre le rejeu des trames authentiques",
          ],
          answer: 3,
          explain: "Le MAC couvre une valeur qui croît à chaque message : une trame rejouée porte une fraîcheur périmée et est rejetée. SecOC n'apporte pas de confidentialité ; la détection des erreurs relève du CRC et la priorité de l'identifiant.",
        },
        {
          q: "Dans l'affaire du Toyota RAV4, pourquoi l'accès par le phare suffisait-il ?",
          options: [
            "Ce bus portait aussi les messages d'accès sans clé, non authentifiés",
            "Le calculateur du phare stockait la clé cryptographique de l'immobiliseur",
            "Le phare était relié à la TCU, donc au réseau cellulaire du véhicule",
            "Débrancher le phare désactivait l'alarme et l'immobiliseur",
          ],
          answer: 0,
          explain: "Le faisceau du phare donnait accès à un bus CAN partagé ; l'injecteur y usurpait le calculateur d'accès sans clé. Aucun secret n'était stocké dans le phare, et l'attaque n'avait rien de distant.",
        },
      ],
    },

    // ------------------------------------------------------------------
    // c. Accès sans clé
    // ------------------------------------------------------------------
    {
      id: 'acces-sans-cle',
      title: 'Accès sans clé et immobiliseur',
      minutes: 18,
      objectives: [
        "Distinguer télécommande (RKE), accès mains libres (PKES) et immobiliseur",
        "Expliquer l'attaque par relais et l'attaque RollJam",
        "Comprendre pourquoi les transpondeurs à cryptographie propriétaire ont été cassés",
        "Choisir les contre-mesures adaptées : UWB et mesure de distance, détection de mouvement, PIN de démarrage",
      ],
      blocks: [
        {
          type: 'p',
          text: "Trois systèmes distincts cohabitent dans une clé de voiture. Les confondre mène à de mauvaises protections : une pochette anti-ondes protège contre le relais du système mains libres, pas contre le clonage d'un transpondeur d'immobiliseur.",
        },
        {
          type: 'terms',
          items: [
            { term: 'RKE (Remote Keyless Entry)', def: "Télécommande à bouton : la clé émet un code en UHF (433 MHz en Europe, 315 MHz aux États-Unis) quand on appuie." },
            { term: 'PKES (Passive Keyless Entry and Start)', def: "Accès et démarrage mains libres : la voiture interroge la clé à proximité et ouvre sans action de l'utilisateur." },
            { term: 'Immobiliseur', def: "Fonction qui interdit l'injection ou le démarrage tant qu'un transpondeur autorisé n'a pas répondu correctement à un défi cryptographique." },
            { term: 'Transpondeur', def: "Puce passive en basse fréquence (environ 125 kHz), alimentée par le champ du lecteur, logée dans la tête de clé." },
            { term: 'Rolling code (code tournant)', def: "Code à usage unique dérivé d'un compteur et d'une clé secrète ; le récepteur accepte une fenêtre de valeurs à venir." },
            { term: 'Distance bounding', def: "Protocole qui borne la distance entre deux équipements en mesurant le temps de vol d'un échange, que la vitesse de la lumière empêche de raccourcir." },
            { term: 'UWB (Ultra-Wideband)', def: "Radio à très large bande dont les impulsions brèves permettent de mesurer un temps de vol à la nanoseconde près, donc une distance à quelques dizaines de centimètres." },
          ],
        },
        { type: 'h', text: 'PKES : la proximité supposée' },
        {
          type: 'steps',
          title: "Déroulement d'une ouverture mains libres",
          items: [
            { title: 'Détection', text: "La poignée détecte la main (capteur capacitif) ou le véhicule émet périodiquement." },
            { title: 'Défi en basse fréquence', text: "Le véhicule émet un défi en LF (environ 125 kHz), dont la portée utile ne dépasse pas un à deux mètres." },
            { title: 'Réponse en UHF', text: "La clé calcule une réponse avec sa clé secrète et la renvoie en UHF, avec une portée de plusieurs dizaines de mètres." },
            { title: 'Décision', text: "Le véhicule vérifie la réponse et déverrouille. Il en **déduit** que la clé est proche, puisqu'elle a reçu le signal LF." },
          ],
        },
        {
          type: 'widget',
          id: 'keyless-relay',
          caption: "Suivez les deux complices : l'un près de la voiture, l'autre près de la porte d'entrée de la victime. Le défi et la réponse sont simplement transportés.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'automobile-pkes-relay',
            name: 'Attaque par relais sur clé mains libres',
            severity: 'Élevée',
            summary: "Deux équipements radio prolongent la portée entre le véhicule et la clé pour faire croire que la clé est à côté.",
            why: "Le protocole prouve que la **bonne clé** répond, pas qu'elle est **proche**. La proximité est déduite de la faible portée du signal LF, une hypothèse physique qu'un relais annule sans toucher à la cryptographie.",
            exploit: "Un complice place une antenne près de la voiture, l'autre approche un récepteur de la clé (dans la maison, dans une poche). Le défi est relayé à la clé, la réponse authentique revient au véhicule : ouverture puis démarrage en quelques secondes. Aucun secret n'est cassé ni copié.",
            impact: "Vol du véhicule sans effraction ni trace électronique ; la voiture ne pourra en général pas être redémarrée une fois éteinte, mais elle est souvent démontée ou reprogrammée.",
            fixes: [
              "Mesurer réellement la distance : PKES en **UWB** avec mesure de temps de vol (distance bounding), comme dans la spécification Digital Key 3.0 du Car Connectivity Consortium.",
              "Clé avec accéléromètre qui cesse d'émettre après quelques dizaines de secondes d'immobilité.",
              "Permettre à l'utilisateur de désactiver le mode mains libres ou d'activer un code PIN de démarrage.",
              "Contrôles de cohérence côté véhicule : rejeter une réponse dont la latence dépasse la fenêtre attendue (protection partielle, un relais rapide passe).",
            ],
            detect: "Latences de réponse anormalement longues, ouverture sans présence d'un téléphone associé, démarrage suivi d'un trajet atypique remonté par la télématique.",
            refs: ['CWE-923', 'CWE-294', 'Francillon, Danev, Capkun, NDSS 2011'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'ETH Zurich, 2011',
          text: "Francillon, Danev et Capkun démontrent l'attaque par relais sur 10 modèles de 8 constructeurs, avec un relais filaire puis sans fil. Ils montrent aussi qu'une fois démarrés, les véhicules testés ne s'arrêtent pas quand la clé disparaît, pour des raisons de sûreté. Depuis, les assureurs et la police au Royaume-Uni attribuent une part importante des vols de véhicules mains libres à cette technique.",
        },
        { type: 'h', text: 'Codes tournants et RollJam' },
        {
          type: 'p',
          text: "Une télécommande à code fixe se rejoue après une simple capture. Les codes tournants (par exemple KeeLoq) chiffrent un compteur incrémenté à chaque appui ; le récepteur accepte un code jamais vu situé dans une fenêtre en avant de son propre compteur. Le rejeu simple échoue, mais un code **capturé et jamais reçu** par la voiture reste valide.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'automobile-rolljam',
            name: 'RollJam : brouillage et capture de codes tournants',
            severity: 'Moyenne',
            summary: "L'attaquant brouille la réception du véhicule tout en enregistrant les codes émis par la télécommande, puis en rejoue un plus tard.",
            why: "Un code tournant n'a pas de durée de validité : il reste acceptable tant que le récepteur ne l'a pas vu et qu'il est dans la fenêtre. Le récepteur ne peut pas savoir qu'un code a été émis sans lui parvenir.",
            exploit: "Démontré par Samy Kamkar en 2015 : premier appui brouillé et enregistré, la victime réappuie ; second code brouillé et enregistré, l'équipement rejoue le premier pour que la voiture s'ouvre. L'attaquant conserve le second, toujours valide.",
            impact: "Ouverture ultérieure du véhicule (vol d'objets, accès à l'habitacle et à la prise OBD).",
            fixes: [
              "Protocole à défi-réponse bidirectionnel plutôt qu'un code émis à sens unique.",
              "Code horodaté ou à durée de validité courte, avec horloge dans la clé.",
              "Invalider les codes antérieurs dès qu'un code plus récent est reçu et détecter le brouillage (niveau de bruit anormal sur la bande).",
            ],
            detect: "Le récepteur mesure un bruit large bande pendant un appui, ou reçoit un code « ancien » juste après un code plus récent.",
            refs: ['CWE-294', 'CVE-2022-27254 (code fixe rejouable, Honda Civic)'],
          },
        },
        { type: 'h', text: "Transpondeurs d'immobiliseur : la sécurité par l'obscurité" },
        {
          type: 'table',
          head: ['Algorithme', 'Fabricant', 'Clé', 'Attaque publiée', 'Cause'],
          rows: [
            ['DST40', 'Texas Instruments', '40 bits', 'Bono et al., 2005 : clé retrouvée par force brute après rétro-ingénierie', 'Clé trop courte, algorithme secret'],
            ['Hitag2', 'NXP', '48 bits', 'Verdult, Garcia, Balasch, USENIX Security 2012 : clé retrouvée en quelques minutes', 'Faiblesses du chiffrement par flot propriétaire'],
            ['Megamos Crypto', 'EM Microelectronic', '96 bits', 'Verdult, Garcia, Ege : article bloqué par une injonction judiciaire au Royaume-Uni en 2013, publié en 2015', 'Faiblesses de l\'algorithme et des implémentations (clés faibles)'],
          ],
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Clonage de clé Tesla Model S, COSIC (KU Leuven), 2018',
          text: "Lennert Wouters et ses collègues montrent que la clé mains libres du Model S, fournie par Pektron, repose sur DST40. En écoutant deux réponses de la clé à des défis choisis, puis en consultant une table précalculée de plusieurs téraoctets, ils retrouvent la clé en quelques secondes et clonent la télécommande. Tesla déploie des clés utilisant DST80 et ajoute le **PIN to Drive**, un code exigé avant de rouler. En 2020, la même équipe compromet la clé du Model X par une mise à jour de micrologiciel Bluetooth Low Energy non vérifiée, corrigée par une mise à jour à distance.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'automobile-weak-transponder',
            name: 'Cryptographie propriétaire faible dans les transpondeurs',
            severity: 'Élevée',
            summary: "Des transpondeurs d'immobiliseur ou de clé utilisent des algorithmes secrets à clé courte, cassables par rétro-ingénierie puis force brute.",
            why: "Contraintes de coût et d'énergie (puce passive alimentée par le champ), conception dans les années 1990 et pari sur le secret de l'algorithme plutôt que sur des primitives publiques éprouvées. Les clés de 40 ou 48 bits étaient déjà insuffisantes contre du matériel spécialisé.",
            exploit: "Écoute ou interrogation de la clé à courte distance pour obtenir quelques couples défi-réponse, puis recherche exhaustive ou table précalculée pour retrouver la clé secrète et émuler le transpondeur.",
            impact: "Clonage de la clé, démarrage du véhicule sans laisser de trace.",
            fixes: [
              "Utiliser AES-128 ou une primitive publique équivalente, avec des clés propres à chaque véhicule.",
              "Combiner l'immobiliseur avec un second facteur : PIN de démarrage, téléphone associé.",
              "Prévoir dès la conception la possibilité de remplacer la clé physique et de révoquer les anciennes clés.",
              "Faire évaluer les algorithmes par des tiers plutôt que de compter sur leur confidentialité.",
            ],
            detect: "Difficile côté véhicule ; la télématique peut signaler un démarrage sans appareil associé ou une clé inconnue.",
            refs: ['CWE-326', 'CWE-327', 'Principe de Kerckhoffs'],
          },
        },
        {
          type: 'callout',
          variant: 'tip',
          title: "Côté propriétaire",
          text: "Rangez la clé mains libres dans une pochette blindée (cage de Faraday) ou loin de la porte d'entrée, désactivez le mode mains libres quand le constructeur le permet, et activez le code PIN de démarrage s'il existe. Ces mesures ne valent que contre le relais : elles ne protègent pas d'une injection CAN.",
        },
        {
          type: 'check',
          question: {
            q: "Une clé UWB mesure le temps de vol du signal. Pourquoi cela met-il en échec le relais ?",
            options: [
              "Parce que l'UWB est chiffré en AES, contrairement au signal LF",
              "Parce qu'un relais ajoute du délai, donc la distance mesurée augmente",
              "Parce que la portée de l'UWB est limitée à une dizaine de centimètres",
              "Parce que l'UWB change de canal à chaque échange, ce qui empêche l'écoute",
            ],
            answer: 1,
            explain: "Aucun signal ne va plus vite que la lumière : un relais ne peut qu'allonger le temps de vol, donc la distance calculée. Le chiffrement seul n'aide pas, puisque le relais transporte des messages authentiques ; la portée de l'UWB atteint plusieurs dizaines de mètres.",
          },
        },
      ],
      keyPoints: [
        "RKE, PKES et immobiliseur sont trois systèmes différents, aux attaques et contre-mesures différentes.",
        "Le relais réussit parce que le PKES prouve l'identité de la clé, pas sa proximité.",
        "RollJam exploite l'absence de durée de validité des codes tournants à sens unique.",
        "DST40, Hitag2 et Megamos Crypto illustrent l'échec de la cryptographie propriétaire à clé courte.",
        "Contre-mesures : UWB avec mesure de distance, détection de mouvement, PIN de démarrage, primitives publiques comme AES.",
      ],
      quiz: [
        {
          q: "Une voiture mains libres est volée devant une maison alors que la clé était dans l'entrée. Aucune trace d'effraction. Quelle attaque est la plus probable ?",
          options: [
            "Attaque RollJam",
            "Attaque par relais",
            "Clonage de clé DST40",
            "Attaque bus-off",
          ],
          answer: 1,
          explain: "Le relais transporte le défi et la réponse entre la voiture et la clé restée dans la maison. RollJam suppose que la victime appuie sur sa télécommande pendant que l'attaquant brouille.",
        },
        {
          q: "Pourquoi le clonage de la clé Tesla Model S en 2018 était-il possible ?",
          options: [
            "La clé transmettait son secret en clair à chaque ouverture",
            "Le véhicule acceptait les réponses sans défi aléatoire",
            "Le chiffre DST40 n'utilisait qu'une clé de 40 bits",
            "La clé utilisait AES-128 avec un vecteur d'initialisation fixe",
          ],
          answer: 2,
          explain: "Le protocole reposait bien sur un défi-réponse, mais avec DST40 : avec deux couples défi-réponse et une table précalculée, la clé de 40 bits tombe en quelques secondes. Le secret n'était pas transmis en clair : c'est la longueur de clé qui était insuffisante.",
        },
        {
          q: "Que conserve l'attaquant à l'issue d'une attaque RollJam ?",
          options: [
            "Un code tournant valide que le véhicule n'a jamais reçu",
            "La clé secrète partagée entre la télécommande et la voiture",
            "Une copie du transpondeur d'immobiliseur de la clé",
            "Le code tournant déjà utilisé pour la dernière ouverture",
          ],
          answer: 0,
          explain: "Il rejoue le premier code, aussitôt consommé, et garde le second, encore dans la fenêtre d'acceptation. La clé secrète n'est jamais récupérée et le transpondeur n'est pas touché.",
        },
        {
          q: "Laquelle de ces mesures protège à la fois contre le relais et contre le clonage de la clé ?",
          options: [
            "Une pochette anti-ondes pour ranger la clé",
            "Une clé qui se met en veille une fois immobile",
            "Un passage du LF 125 kHz à l'UHF 433 MHz",
            "Un code PIN exigé avant de pouvoir rouler",
          ],
          answer: 3,
          explain: "Le PIN de démarrage est un second facteur que ni le relais ni le clone ne fournissent. La pochette et la veille sur immobilité ne protègent que contre le relais, et changer de fréquence ne protège contre aucune des deux attaques.",
        },
      ],
    },

    // ------------------------------------------------------------------
    // d. Surfaces d'attaque à distance
    // ------------------------------------------------------------------
    {
      id: 'attaques-a-distance',
      title: "Surfaces d'attaque à distance",
      minutes: 18,
      objectives: [
        "Recenser les surfaces d'attaque à distance d'un véhicule connecté",
        "Reconstituer la chaîne d'attaque du Jeep Cherokee (2015) et celle de Keen Lab sur Tesla (2016)",
        "Comprendre les failles d'API des services connectés et leur correction",
      ],
      blocks: [
        {
          type: 'p',
          text: "Une attaque à distance ne demande ni accès au véhicule ni présence sur place. Elle peut viser **toute une flotte** d'un coup : c'est ce changement d'échelle qui a fait de la cybersécurité automobile un sujet réglementaire.",
        },
        {
          type: 'table',
          head: ['Surface', 'Portée', 'Exemple de faiblesse', 'Accès obtenu'],
          rows: [
            ['TCU et modem cellulaire', 'Mondiale', 'Service réseau exposé, pile de protocoles du modem vulnérable', 'Calculateur souvent relié au bus interne'],
            ["Unité centrale d'infodivertissement", 'Wi-Fi, USB, médias, navigateur', 'Navigateur ou lecteur multimédia non à jour, système Linux ou Android', 'Pivot vers la passerelle'],
            ['Bluetooth', 'Une dizaine de mètres', 'Pile Bluetooth vulnérable, appairage trop permissif', "Exécution de code sur l'unité centrale"],
            ['Wi-Fi', 'Parking, atelier', 'Point d\'accès piégé auquel le véhicule se connecte automatiquement', "Accès au réseau de l'unité centrale"],
            ['Application mobile et API constructeur', 'Mondiale', 'Autorisation fondée sur le seul VIN, comptes mal protégés', 'Commandes à distance : ouverture, démarrage, localisation'],
          ],
        },
        {
          type: 'terms',
          items: [
            { term: 'Head unit (unité centrale)', def: "Calculateur d'infodivertissement : écran, navigation, multimédia, téléphonie. Il fonctionne souvent sous Linux, QNX ou Android Automotive." },
            { term: 'D-Bus', def: "Mécanisme de communication entre processus sous Linux. Exposé sur le réseau sans authentification, il permet d'appeler les services internes à distance." },
            { term: 'VIN (Vehicle Identification Number)', def: "Numéro d'identification de 17 caractères, visible à travers le pare-brise. Ce n'est pas un secret et ne doit jamais servir d'authentifiant." },
            { term: 'BOLA / IDOR', def: "Broken Object Level Authorization : l'API exécute une action sur un objet (ici un véhicule) désigné par l'appelant sans vérifier qu'il en a le droit." },
          ],
        },
        { type: 'h', text: 'Jeep Cherokee, 2015 : la chaîne complète' },
        {
          type: 'steps',
          title: "Chaîne d'attaque de Miller et Valasek",
          items: [
            { title: 'Exposition réseau', text: "L'unité centrale Uconnect, connectée au réseau cellulaire Sprint, expose un service D-Bus sur le port TCP 6667, joignable depuis n'importe quel appareil du réseau Sprint, sans authentification." },
            { title: "Exécution de code", text: "Les méthodes D-Bus exposées permettent d'exécuter des commandes sur le processeur applicatif de l'unité centrale." },
            { title: 'Pivot vers le CAN', text: "L'unité centrale contient un second microcontrôleur (Renesas V850) qui, lui, est relié aux bus CAN. Son micrologiciel peut être reprogrammé depuis le processeur applicatif sans vérification de signature." },
            { title: 'Action physique', text: "Le micrologiciel modifié émet des trames CAN : coupure de la transmission, désactivation des freins à basse vitesse, action sur la direction en marche arrière, essuie-glaces, climatisation, affichage." },
          ],
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Conséquences du piratage du Jeep Cherokee (juillet 2015)',
          text: "Charlie Miller et Chris Valasek publient leurs travaux avec une démonstration filmée sur autoroute pour le magazine Wired, puis les présentent à Black Hat 2015. Fiat Chrysler Automobiles rappelle **1,4 million de véhicules** et envoie des clés USB de mise à jour ; Sprint bloque le trafic vers le port concerné sur son réseau. C'est le premier rappel de véhicules de cette ampleur pour une faille de cybersécurité.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'automobile-exposed-service',
            name: 'Service interne exposé sur le réseau cellulaire',
            severity: 'Critique',
            summary: "Un service de débogage ou de communication interne de l'unité centrale est joignable depuis le réseau de l'opérateur sans authentification.",
            why: "Le service était conçu pour l'usage interne entre composants. Le réseau cellulaire a été considéré comme privé, alors que d'autres abonnés de l'opérateur pouvaient joindre les véhicules.",
            exploit: "Balayage des adresses du réseau de l'opérateur, découverte du port ouvert, appel des méthodes exposées pour exécuter des commandes, puis pivot vers le bus interne.",
            impact: "Prise de contrôle à distance de véhicules en circulation, à l'échelle d'une flotte.",
            fixes: [
              "N'écouter que sur l'interface locale (loopback) pour les services internes ; aucune écoute sur l'interface cellulaire.",
              "Pare-feu (firewall) sur la TCU en refus par défaut, en entrée comme en sortie, et APN privé dédié du constructeur sans joignabilité entre véhicules.",
              "Toute commande à distance passe par une connexion sortante vers le back-end du constructeur, authentifiée mutuellement (TLS avec certificats).",
              "Tests d'intrusion sur l'interface cellulaire avant mise en production.",
            ],
            detect: "Balayage de ports de la TCU depuis le réseau de l'opérateur pendant la validation ; côté opérateur, surveillance des connexions entrantes vers les véhicules.",
            refs: ['CWE-306', 'CWE-668', 'MITRE ATT&CK T1133'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'automobile-unsigned-firmware',
            name: 'Reprogrammation sans signature du calculateur relié au CAN',
            severity: 'Critique',
            summary: "Le micrologiciel d'un calculateur à la frontière entre infodivertissement et bus interne peut être remplacé sans vérification cryptographique.",
            why: "La reprogrammation était prévue pour l'usine et les mises à jour, avec la confiance implicite que seul le processeur voisin, lui-même jugé sûr, y accédait.",
            exploit: "Après compromission du processeur applicatif, l'attaquant charge un micrologiciel modifié dans le contrôleur relié au CAN, qui émet alors les trames de son choix en contournant les restrictions logicielles d'origine.",
            impact: "Le seul point de contrôle entre le monde connecté et le réseau du véhicule disparaît.",
            fixes: [
              "Signature de chaque image de micrologiciel et vérification par un secure boot ancré dans le matériel (clé publique en ROM ou en mémoire OTP).",
              "Protection anti-retour arrière (rollback) par numéro de version de sécurité monotone.",
              "Restreindre l'interface de reprogrammation : désactivée en fonctionnement normal, autorisée seulement dans une session de diagnostic authentifiée.",
            ],
            detect: "Mesure d'intégrité au démarrage remontée vers le back-end (attestation), comparaison des versions déclarées avec la base du constructeur.",
            example: {
              lang: 'c',
              bad: `/* Chargeur : accepte toute image reçue */
flash_write(APP_BASE, image, len);
jump_to(APP_BASE);`,
              good: `/* Chargeur : signature et version vérifiées avant écriture */
if (!ecdsa_p256_verify(OEM_PUBKEY_OTP, image, len, sig)) return ERR_SIG;
if (hdr->security_version < otp_read_min_version()) return ERR_ROLLBACK;
flash_write(APP_BASE, image, len);
otp_bump_min_version(hdr->security_version);`,
            },
            refs: ['CWE-347', 'CWE-494', 'UN R156'],
          },
        },
        { type: 'h', text: 'Tesla Model S, Keen Lab, 2016' },
        {
          type: 'callout',
          variant: 'case',
          title: 'Prise de contrôle à distance par le navigateur',
          text: "En septembre 2016, le Keen Security Lab de Tencent montre une attaque à distance sur un Model S : le véhicule se connecte à un point d'accès Wi-Fi piégé, le navigateur de l'unité centrale charge une page malveillante qui exploite une faille du moteur web, puis une élévation de privilèges et la modification de la passerelle permettent d'envoyer des commandes sur le CAN, jusqu'à actionner les freins en roulant. Tesla publie un correctif par mise à jour à distance en une dizaine de jours et renforce la signature du micrologiciel de la passerelle. L'épisode illustre la valeur d'une chaîne OTA rapide.",
        },
        { type: 'h', text: 'Le maillon cloud : applications et API' },
        {
          type: 'callout',
          variant: 'case',
          title: 'Sam Curry et al., 2022-2024',
          text: "En novembre 2022, Sam Curry et ses collègues montrent qu'un service télématique utilisé par plusieurs marques permet d'ouvrir, de démarrer et de localiser un véhicule en ne connaissant que son **VIN**. En janvier 2023, ils publient des failles d'API et de comptes chez plus d'une quinzaine de constructeurs et prestataires : prise de contrôle de comptes clients, accès à des outils internes, commandes à distance. En 2024, ils montrent qu'une plaque d'immatriculation suffisait à prendre la main sur certains véhicules Kia via le portail des concessionnaires. Toutes ces failles ont été corrigées après signalement.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'automobile-api-bola',
            name: "Commande à distance autorisée sur le seul identifiant du véhicule",
            severity: 'Critique',
            summary: "L'API du constructeur exécute une commande (ouverture, démarrage, localisation) pour un VIN fourni par l'appelant sans vérifier que celui-ci est le propriétaire.",
            why: "Le VIN est traité comme un secret alors qu'il est public. Les API mobiles sont souvent développées par des équipes web, hors du périmètre de sécurité du véhicule, et testées seulement avec l'application officielle.",
            exploit: "L'attaquant intercepte le trafic de l'application, remplace le VIN par celui d'un autre véhicule et rejoue la requête. Sans contrôle d'autorisation au niveau de l'objet, la commande est exécutée.",
            impact: "Ouverture, démarrage, suivi de position et accès aux données personnelles de n'importe quel client, à distance et en masse.",
            fixes: [
              "Vérifier à chaque requête, côté serveur, le lien entre l'utilisateur authentifié et le véhicule visé (autorisation au niveau de l'objet).",
              "Ne jamais utiliser le VIN, la plaque ou l'adresse e-mail comme preuve d'identité.",
              "Authentification forte des comptes, jetons (tokens) courts et liés à l'appareil, limitation de débit sur les commandes sensibles.",
              "Inclure les API, portails concessionnaires et outils internes dans le périmètre de la TARA et des tests d'intrusion.",
            ],
            detect: "Un même compte qui commande plusieurs véhicules non associés, des pics d'appels sur des VIN séquentiels, des commandes depuis des adresses IP inhabituelles.",
            example: {
              lang: 'ts',
              bad: `app.post('/api/vehicles/:vin/unlock', auth, async (req, res) => {
  await telematics.send(req.params.vin, 'UNLOCK');   // aucun contrôle de propriété
  res.sendStatus(202);
});`,
              good: `app.post('/api/vehicles/:vin/unlock', auth, async (req, res) => {
  const owned = await db.ownership.exists({ userId: req.user.id, vin: req.params.vin });
  if (!owned) return res.sendStatus(404);           // ne révèle pas l'existence du VIN
  await audit.log(req.user.id, req.params.vin, 'UNLOCK');
  await telematics.send(req.params.vin, 'UNLOCK');
  res.sendStatus(202);
});`,
            },
            refs: ['CWE-639', 'OWASP API Security Top 10 : API1 BOLA'],
          },
        },
        {
          type: 'check',
          question: {
            q: "Dans la chaîne du Jeep Cherokee, quel maillon, s'il avait été protégé, aurait empêché l'action sur les freins même après compromission de l'unité centrale ?",
            options: [
              "Le chiffrement WPA2 du point d'accès Wi-Fi de l'habitacle",
              "La signature du micrologiciel du contrôleur relié au CAN",
              "Un mot de passe sur l'application mobile du constructeur",
              "Un cloisonnement du navigateur web de l'unité centrale",
            ],
            answer: 1,
            explain: "Si le V850 n'avait accepté que du micrologiciel signé, l'attaquant serait resté bloqué sur le processeur applicatif, sans pouvoir émettre de trames arbitraires. Ni le Wi-Fi ni le navigateur n'intervenaient dans l'attaque par le réseau cellulaire.",
          },
        },
      ],
      keyPoints: [
        "Les surfaces à distance (cellulaire, Wi-Fi, Bluetooth, API) permettent d'attaquer une flotte entière.",
        "Jeep 2015 : service D-Bus exposé sur le réseau Sprint, reprogrammation sans signature du contrôleur relié au CAN, rappel de 1,4 million de véhicules.",
        "Keen Lab 2016 : navigateur de l'unité centrale, puis passerelle ; le correctif OTA rapide a limité l'exposition.",
        "Le VIN n'est pas un secret : toute API de commande doit contrôler l'autorisation au niveau de l'objet.",
      ],
      quiz: [
        {
          q: "Pourquoi l'exposition du port D-Bus sur le réseau Sprint était-elle si grave ?",
          options: [
            "D-Bus chiffrait les échanges avec un algorithme obsolète",
            "Le port 6667 donnait un accès direct au bus CAN châssis",
            "Le service n'était joignable qu'en Wi-Fi, depuis le parking",
            "Tout abonné Sprint pouvait l'appeler sans authentification",
          ],
          answer: 3,
          explain: "Le réseau de l'opérateur n'était pas un réseau de confiance, et le service n'exigeait aucune authentification. Il donnait accès à l'unité centrale, pas directement au bus CAN : il a fallu ensuite reprogrammer le V850.",
        },
        {
          q: "Une API reçoit `POST /vehicles/{vin}/start` avec un jeton valide de l'utilisateur A et le VIN du véhicule de B. Quel contrôle manque si la commande s'exécute ?",
          options: [
            "L'authentification de l'utilisateur par un second facteur",
            "La vérification de la signature et de l'expiration du jeton",
            "Le contrôle d'autorisation sur l'objet demandé",
            "La validation du format du VIN transmis dans l'URL",
          ],
          answer: 2,
          explain: "A est bien authentifié et son jeton est valide ; ce qui manque, c'est la vérification de son droit sur l'objet visé (BOLA). Un second facteur ou un VIN bien formé n'y changent rien.",
        },
        {
          q: "Quel facteur a permis à Tesla de corriger la faille Keen Lab de 2016 en une dizaine de jours ?",
          options: [
            "Un rappel accéléré des véhicules dans les centres de service",
            "Une chaîne de mise à jour à distance (OTA) opérationnelle",
            "L'envoi de clés USB de mise à jour à tous les clients",
            "Le remplacement du bus CAN par Ethernet sur les modèles visés",
          ],
          answer: 1,
          explain: "La mise à jour à distance a évité le rappel en atelier. Le Jeep, à l'inverse, a nécessité l'envoi de clés USB aux propriétaires.",
        },
        {
          q: "Quelle mesure réseau sur la TCU aurait empêché l'attaque initiale du Jeep ?",
          options: [
            "Bloquer les connexions entrantes cellulaires, via un APN privé",
            "Faire passer la liaison cellulaire de la 3G à la 4G LTE",
            "Chiffrer les échanges CAN entre la TCU et l'unité centrale",
            "Désactiver le Bluetooth et le Wi-Fi de l'unité centrale",
          ],
          answer: 0,
          explain: "Sans écoute sur l'interface cellulaire ni joignabilité depuis les autres abonnés, le service D-Bus n'était plus accessible. Ni la génération du réseau ni le chiffrement du CAN ne ferment cet accès, et le Bluetooth n'était pas le vecteur utilisé.",
        },
      ],
    },

    // ------------------------------------------------------------------
    // e. Diagnostic, mises à jour et nouvelles surfaces
    // ------------------------------------------------------------------
    {
      id: 'diagnostic-ota-recharge',
      title: 'Diagnostic, mises à jour et nouvelles surfaces',
      minutes: 20,
      objectives: [
        "Comprendre le protocole UDS et les faiblesses du mécanisme seed/key",
        "Évaluer les risques des dongles OBD et des mises à jour à distance, et le rôle d'Uptane",
        "Identifier les risques liés à la recharge, au V2X, aux capteurs ADAS et au TPMS",
      ],
      blocks: [
        {
          type: 'p',
          text: "La prise OBD-II, obligatoire sur les voitures essence vendues dans l'Union européenne depuis 2001, se trouve à portée de main sous le tableau de bord. Elle donne un accès direct au réseau interne, prévu pour le contrôle antipollution et la maintenance. C'est aussi la porte d'entrée privilégiée des voleurs qui programment de nouvelles clés.",
        },
        {
          type: 'terms',
          items: [
            { term: 'OBD-II', def: "Norme de diagnostic embarqué et connecteur à 16 broches (SAE J1962) exposant au moins un bus CAN." },
            { term: 'UDS (Unified Diagnostic Services)', def: "Protocole de diagnostic défini par l'ISO 14229 : lecture de codes défaut, écriture de paramètres, reprogrammation." },
            { term: 'ISO-TP', def: "Couche de transport (ISO 15765-2) qui découpe les messages UDS longs en plusieurs trames CAN." },
            { term: 'Seed/key', def: "Défi-réponse du service SecurityAccess : l'ECU envoie un nombre (seed), le testeur doit renvoyer la clé (key) calculée par un algorithme secret." },
            { term: 'OTA (Over-The-Air)', def: "Mise à jour du logiciel du véhicule à distance, par le réseau cellulaire ou le Wi-Fi." },
            { term: 'Uptane', def: "Cadre de sécurité ouvert pour les mises à jour automobiles, dérivé de The Update Framework (TUF), qui résiste à la compromission partielle des serveurs." },
          ],
        },
        { type: 'h', text: 'UDS : les services qui comptent pour la sécurité' },
        {
          type: 'table',
          head: ['Service', 'Nom', 'Rôle', 'Risque'],
          rows: [
            ['`0x10`', 'DiagnosticSessionControl', 'Passer en session étendue ou de programmation', 'Ouvre les services sensibles'],
            ['`0x27`', 'SecurityAccess', 'Déverrouiller par seed/key', "Seul verrou de nombreux ECU ; souvent faible"],
            ['`0x22` / `0x2E`', 'Read / WriteDataByIdentifier', 'Lire ou écrire des paramètres (VIN, codage, kilométrage)', 'Fraude au compteur, désactivation de fonctions'],
            ['`0x31`', 'RoutineControl', 'Lancer une routine (effacement, test actionneur)', 'Actionner un organe à la demande'],
            ['`0x34` / `0x36` / `0x37`', 'RequestDownload, TransferData, RequestTransferExit', 'Reprogrammer la mémoire flash', 'Implanter un micrologiciel modifié'],
            ['`0x29`', 'Authentication', 'Authentification par certificats (ISO 14229-1:2020)', 'Remplace avantageusement le seed/key'],
          ],
        },
        {
          type: 'code',
          lang: 'text',
          caption: 'Échange UDS observé avec candump (requêtes 0x7E0, réponses 0x7E8). Une réponse positive vaut SID + 0x40.',
          code: `can0  7E0  [8]  02 10 03 00 00 00 00 00   # 0x10 03 : session étendue
can0  7E8  [8]  06 50 03 00 32 01 F4 00   # 0x50 : accepté
can0  7E0  [8]  02 27 01 00 00 00 00 00   # 0x27 01 : demande de seed
can0  7E8  [8]  06 67 01 3A 9C 12 F0 00   # seed = 3A 9C 12 F0
can0  7E0  [8]  06 27 02 5D 41 07 88 00   # 0x27 02 : envoi de la clé calculée
can0  7E8  [8]  03 7F 27 35 00 00 00 00   # 0x7F : refus, NRC 0x35 invalidKey
# NRC 0x36 : trop de tentatives ; NRC 0x37 : délai de blocage non écoulé`,
        },
        {
          type: 'vuln',
          vuln: {
            id: 'automobile-uds-seedkey',
            name: 'SecurityAccess UDS à seed/key faible',
            severity: 'Élevée',
            summary: "Le déverrouillage des services de diagnostic repose sur un algorithme secret partagé, souvent simple, avec des seeds courts ou prévisibles.",
            why: "Le même algorithme est embarqué dans des milliers d'outils de diagnostic d'atelier, donc tôt ou tard extrait. Seeds de 2 à 4 octets, parfois constants ou issus d'un générateur pseudo-aléatoire mal initialisé, et compteurs d'échecs absents ou réinitialisés au redémarrage.",
            exploit: "Extraction de l'algorithme depuis un outil de diagnostic ou le micrologiciel, ou collecte de couples seed/key observés sur le bus, ou force brute quand aucun délai n'est imposé. L'attaquant accède ensuite à l'écriture de paramètres ou à la reprogrammation.",
            impact: "Programmation de clés pour le vol, fraude au compteur kilométrique, désactivation de l'antidémarrage ou de fonctions de sécurité, implantation de micrologiciel.",
            fixes: [
              "Remplacer le seed/key par le service `0x29` Authentication avec certificats et défi-réponse asymétrique, adossé à un serveur du constructeur.",
              "À défaut : seed d'au moins 16 octets issu d'un générateur aléatoire matériel, clé dérivée par AES-CMAC avec une clé propre à chaque ECU stockée dans le HSM.",
              "Compteur d'échecs persistant en mémoire non volatile et délai croissant (NRC `0x36` puis `0x37`).",
              "N'autoriser les sessions de programmation qu'à l'arrêt, moteur coupé, et journaliser chaque accès.",
              "Filtrer à la passerelle le diagnostic venant de la prise OBD tant qu'aucune authentification n'a eu lieu.",
            ],
            detect: "Succession de réponses `7F 27 35`, demandes de seed répétées, sessions de programmation hors atelier remontées par la télématique.",
            refs: ['CWE-307', 'CWE-321', 'ISO 14229-1'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: "Boîtier OBD d'assurance (dongle), Université de Californie à San Diego, 2015",
          text: "Foster et al. analysent un boîtier OBD distribué par un assureur pour mesurer la conduite. Le boîtier accepte des commandes par SMS et sa sécurité est insuffisante : les chercheurs envoient à distance des messages CAN à une Corvette équipée, jusqu'à agir sur les freins à basse vitesse. Un équipement tiers branché en permanence sur la prise OBD devient ainsi une TCU non maîtrisée par le constructeur.",
        },
        { type: 'h', text: 'Mises à jour à distance : Uptane' },
        {
          type: 'list',
          items: [
            "**Deux dépôts** : le dépôt d'images (Image Repository), signé par des clés hors ligne, liste toutes les images légitimes ; le dépôt directeur (Director) indique à chaque véhicule ce qu'il doit installer.",
            "**Rôles et métadonnées** (root, targets, snapshot, timestamp) hérités de TUF : chaque rôle signe une partie des métadonnées, avec des seuils de signatures.",
            "**Résistance à la compromission** : voler la clé en ligne du directeur ne suffit pas à faire installer une image absente du dépôt d'images.",
            "**Fraîcheur et anti-retour arrière** : un attaquant ne peut ni rejouer d'anciennes métadonnées ni forcer l'installation d'une version vulnérable.",
            "**Vérification complète ou partielle** : l'ECU principal vérifie tout, les ECU secondaires peu puissants vérifient au minimum la signature du directeur.",
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'automobile-ota-rollback',
            name: "Chaîne OTA à clé unique et sans protection contre le retour arrière",
            severity: 'Critique',
            summary: "Les mises à jour sont signées par une seule clé en ligne et le véhicule accepte une version antérieure correctement signée.",
            why: "Concevoir une OTA comme un simple téléchargement signé semble suffisant. Mais la clé de signature unique devient un point de défaillance total, et sans numéro de version de sécurité, toute ancienne version vulnérable reste installable.",
            exploit: "Compromission du serveur de signature pour diffuser une image malveillante à toute la flotte, ou rejeu d'une ancienne image signée pour réintroduire une faille corrigée.",
            impact: "Compromission simultanée d'une flotte entière, ou annulation silencieuse des correctifs.",
            fixes: [
              "Adopter Uptane : séparation dépôt d'images et directeur, clés hors ligne pour les rôles critiques, seuils de signatures.",
              "Numéro de version de sécurité stocké dans une mémoire non réinscriptible à la baisse ; refus de toute version inférieure.",
              "Rotation et révocation des clés prévues dès la conception (rôle root).",
              "Conformité UN R156 : système de gestion des mises à jour (SUMS) et identifiants de version logicielle (RXSWIN) traçables.",
            ],
            detect: "Le back-end compare les manifestes signés remontés par chaque véhicule avec les versions attendues ; une version antérieure ou inconnue déclenche une alerte VSOC.",
            refs: ['CWE-1328', 'CWE-347', 'Uptane (IEEE-ISTO 6100)', 'UN R156', 'ISO 24089'],
          },
        },
        { type: 'h', text: 'Recharge, V2X, capteurs et TPMS' },
        {
          type: 'table',
          head: ['Surface', 'Faiblesse ou attaque', 'Contre-mesure'],
          rows: [
            ['Recharge ISO 15118 (Plug & Charge)', "Le véhicule s'authentifie auprès de la borne par certificat pour facturer automatiquement : vol ou abus de certificats, implémentations TLS faibles", 'PKI dédiée, TLS obligatoire (rendu systématique dans ISO 15118-20), clés dans un élément sécurisé'],
            ['Borne et OCPP', 'Liaison borne vers back-end en clair ou avec authentification simple : manipulation de la facturation, arrêt à distance de bornes', 'Profils de sécurité OCPP avec TLS et certificats clients, mises à jour signées des bornes'],
            ['Liaison de charge CCS', 'Brouillage du signal de communication sur le câble (attaque Brokenwire, 2022) qui interrompt la charge à distance', 'Durcissement de la couche physique, détection et reprise de session'],
            ['V2X', 'Messages de sécurité routière falsifiés (faux freinage d\'urgence)', 'Signatures IEEE 1609.2 / ETSI ITS, certificats pseudonymes renouvelés, contrôles de plausibilité'],
            ['Caméras, LiDAR, radar', 'Éblouissement, faux échos, autocollants sur la chaussée induisant un changement de voie (Keen Lab, 2019)', 'Fusion de capteurs, contrôles de cohérence, entraînement robuste'],
            ['GNSS', 'Spoofing : fausses positions qui trompent la navigation', 'Navigation à l\'estime (centrale inertielle, odométrie), multi-constellation, Galileo OSNMA'],
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'automobile-tpms-spoofing',
            name: 'Capteurs de pression des pneus (TPMS) non authentifiés',
            severity: 'Faible',
            summary: "Les capteurs TPMS émettent en clair un identifiant fixe et la pression, sans authentification.",
            why: "Les capteurs, alimentés par une pile pour toute la durée de vie de la roue, ont été conçus au plus juste en énergie et en coût. L'enjeu était réglementaire (TPMS obligatoire sur les voitures neuves dans l'UE depuis 2014) et non sécuritaire.",
            exploit: "Rouf et al. (2010) montrent qu'on capte les trames à plusieurs dizaines de mètres avec une radio logicielle et qu'on injecte de fausses alertes de pression. L'identifiant unique et fixe permet aussi de **suivre** un véhicule le long d'un parcours équipé de récepteurs.",
            impact: "Traçage des déplacements (atteinte à la vie privée), fausses alertes qui détournent l'attention ou poussent à s'arrêter.",
            fixes: [
              "Authentifier les trames (MAC court avec compteur) dans les nouvelles générations de capteurs.",
              "Faire varier l'identifiant radio, ou le chiffrer avec une clé appairée au véhicule.",
              "Contrôles de plausibilité côté véhicule : variation de pression incohérente avec la vitesse et la température, identifiant non appairé.",
            ],
            detect: "Réception d'identifiants inconnus ou de valeurs physiquement impossibles par le calculateur TPMS.",
            refs: ['CWE-306', 'CWE-359'],
          },
        },
        {
          type: 'check',
          question: {
            q: "Un attaquant a volé la clé de signature en ligne du dépôt directeur d'un système Uptane. Que peut-il faire ?",
            options: [
              "Signer et diffuser sa propre image malveillante à toute la flotte",
              "Imposer des images, mais seulement parmi celles du dépôt d'images",
              "Rien, car la clé du directeur ne sert qu'à chiffrer les images",
              "Désactiver le secure boot des ECU via une métadonnée forgée",
            ],
            answer: 1,
            explain: "La séparation des deux dépôts limite l'impact : le directeur choisit, mais le dépôt d'images, signé par des clés hors ligne, garantit l'authenticité. Il pourrait toutefois tenter un mélange de versions, d'où la protection contre le retour arrière.",
          },
        },
      ],
      keyPoints: [
        "La prise OBD-II donne un accès direct au réseau ; UDS permet d'écrire des paramètres et de reprogrammer après SecurityAccess.",
        "Le seed/key est un secret partagé, souvent extrait ou cassé ; le service 0x29 à base de certificats le remplace.",
        "Uptane sépare dépôt d'images et directeur pour survivre à la compromission d'une clé en ligne et empêche le retour arrière.",
        "Recharge (ISO 15118, OCPP), V2X, capteurs ADAS, GNSS et TPMS élargissent la surface d'attaque au-delà du véhicule.",
      ],
      quiz: [
        {
          q: "Une réponse `03 7F 27 36` arrive après plusieurs essais de clé. Que signifie-t-elle ?",
          options: [
            "Accès accordé : la session sécurisée est déverrouillée",
            "Clé invalide : l'ECU attend une nouvelle tentative de clé",
            "Trop de tentatives : l'ECU refuse et doit appliquer un délai",
            "Délai non écoulé : la demande de seed est arrivée trop tôt",
          ],
          answer: 2,
          explain: "`0x7F` signale une réponse négative au service `0x27` ; le NRC `0x36` vaut exceededNumberOfAttempts. `0x35` signifierait invalidKey, `0x37` requiredTimeDelayNotExpired, et une réponse positive commencerait par `0x67`.",
        },
        {
          q: "Pourquoi un algorithme seed/key unique pour toute une gamme est-il risqué ?",
          options: [
            "Une seule extraction de l'algorithme ouvre toute la gamme",
            "L'algorithme devient trop lent pour les outils d'atelier",
            "Il empêche toute mise à jour à distance des calculateurs",
            "Il rend le seed prévisible d'un véhicule à l'autre",
          ],
          answer: 0,
          explain: "Le secret est partagé par des milliers d'outils et d'ECU ; sa fuite est une question de temps. Le seed reste aléatoire : c'est la fonction qui calcule la clé qui est commune.",
        },
        {
          q: "Quel risque majeur présente un dongle OBD d'assurance connecté en permanence ?",
          options: [
            "Il désactive l'ABS pendant la lecture des codes défaut",
            "Il empêche la mise à jour OTA des calculateurs du véhicule",
            "Il réécrit le kilométrage enregistré dans le combiné d'instruments",
            "Il ouvre un accès cellulaire au bus, hors contrôle du constructeur",
          ],
          answer: 3,
          explain: "Comme l'a montré l'étude de 2015, le dongle relie un modem au bus CAN : sa sécurité devient celle du véhicule. Il ne désactive rien par lui-même.",
        },
        {
          q: "Pourquoi l'identifiant fixe des capteurs TPMS pose-t-il un problème de vie privée ?",
          options: [
            "Il contient le VIN, qui identifie le propriétaire du véhicule",
            "Il trahit le passage d'un même véhicule devant chaque récepteur",
            "Il est transmis au constructeur par le réseau cellulaire",
            "Il révèle la position GPS du véhicule à chaque émission",
          ],
          answer: 1,
          explain: "Un identifiant radio constant et en clair est un traceur. Il ne contient ni VIN ni position GPS, mais il suffit à corréler les passages.",
        },
      ],
    },

    // ------------------------------------------------------------------
    // f. Défense en profondeur et réglementation
    // ------------------------------------------------------------------
    {
      id: 'defense-reglementation',
      title: 'Défense en profondeur et réglementation',
      minutes: 20,
      objectives: [
        "Organiser les défenses d'un véhicule en couches, du matériel au VSOC",
        "Connaître les exigences de UN R155, UN R156, ISO/SAE 21434 et ISO 24089",
        "Conduire une analyse TARA pas à pas",
      ],
      blocks: [
        {
          type: 'p',
          text: "Aucune mesure isolée ne protège un véhicule. La défense en profondeur empile des couches indépendantes, de sorte qu'un attaquant qui en franchit une se heurte à la suivante, et qu'il soit détecté avant d'atteindre une fonction de sûreté.",
        },
        {
          type: 'table',
          head: ['Couche', 'Mécanismes', 'Ce qu\'elle arrête'],
          rows: [
            ['Matériel', 'HSM, SHE, mémoire OTP, désactivation des ports de débogage', 'Extraction de clés, lecture du micrologiciel'],
            ['Démarrage', 'Secure boot, chaîne de confiance, anti-retour arrière', 'Micrologiciel modifié persistant'],
            ['Logiciel', "Isolation par hyperviseur, durcissement de l'OS, moindre privilège", "Propagation d'une compromission de l'infodivertissement"],
            ['Réseau', 'Passerelle en liste blanche, SecOC, MACsec, pare-feu de la TCU', 'Injection et pivot entre domaines'],
            ['Détection', 'IDS/IDPS embarqué, journaux de sécurité', 'Attaques non bloquées, signaux faibles'],
            ['Flotte', 'VSOC, OTA sécurisée, gestion des vulnérabilités', 'Propagation à grande échelle, correctifs tardifs'],
          ],
        },
        {
          type: 'terms',
          items: [
            { term: 'HSM (Hardware Security Module)', def: "Cœur de sécurité intégré au microcontrôleur, avec son propre processeur et sa mémoire, qui stocke les clés et exécute la cryptographie sans les exposer au logiciel applicatif." },
            { term: 'SHE (Secure Hardware Extension)', def: "Spécification d'un module de sécurité minimal (AES-128, CMAC, emplacements de clés protégés, démarrage sécurisé) issue de l'industrie automobile allemande." },
            { term: 'Secure boot', def: "Chaque étage de démarrage vérifie la signature du suivant avant de l'exécuter, à partir d'une clé ancrée dans le matériel." },
            { term: 'IDPS', def: "Système de détection et de prévention d'intrusion embarqué ; il peut bloquer certaines trames en plus d'alerter." },
            { term: 'VSOC (Vehicle Security Operations Center)', def: "Centre de supervision de la sécurité d'une flotte : il collecte les événements des véhicules et du back-end, détecte et coordonne la réponse." },
            { term: 'CSMS / SUMS', def: "Cyber Security Management System et Software Update Management System : systèmes de management exigés respectivement par UN R155 et UN R156." },
            { term: 'TARA', def: "Threat Analysis and Risk Assessment : méthode d'analyse des menaces et des risques définie par l'ISO/SAE 21434." },
          ],
        },
        { type: 'h', text: 'Ancrage matériel et détection' },
        {
          type: 'p',
          text: "Les clés SecOC, de diagnostic et d'OTA ne valent que si elles ne peuvent pas être lues. Le HSM ou le module SHE les conserve dans une mémoire inaccessible au processeur principal et fournit les opérations (CMAC, vérification de signature) comme un service. Le secure boot s'appuie sur la même racine pour garantir qu'un correctif installé ne peut pas être remplacé par une version piégée.",
        },
        {
          type: 'p',
          text: "Un IDS embarqué exploite la régularité du trafic automobile : la plupart des messages sont périodiques et leurs valeurs suivent des lois physiques. Il combine des règles de spécification (identifiant attendu, longueur, cadence), des contrôles de plausibilité (vitesse cohérente avec le régime) et la surveillance des sessions de diagnostic. Ses alertes remontent au VSOC, qui corrèle à l'échelle de la flotte.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'automobile-shared-keys',
            name: 'Clés cryptographiques identiques sur toute une flotte',
            severity: 'Critique',
            summary: "La même clé symétrique (SecOC, déverrouillage de diagnostic, chiffrement du micrologiciel) est programmée dans tous les véhicules d'un modèle.",
            why: "Une clé unique simplifie la production, la logistique des pièces de rechange et les outils d'atelier. Le coût d'une infrastructure de diversification et d'injection de clés en usine est souvent sous-estimé face au risque.",
            exploit: "L'attaquant achète un calculateur d'occasion, extrait la clé par une interface de débogage restée ouverte, une attaque par canal auxiliaire ou une injection de fautes, puis l'utilise sur n'importe quel véhicule du modèle.",
            impact: "Un investissement d'attaque unique devient réutilisable sur des centaines de milliers de véhicules : le pire cas pour la mise à l'échelle.",
            fixes: [
              "Diversifier les clés par véhicule ou par ECU, dérivées d'une clé maîtresse restée dans le HSM d'usine (dérivation par identifiant unique).",
              "Injection des clés en usine dans un environnement sécurisé, avec traçabilité ; jamais de clé en dur dans le code source.",
              "Stocker les clés dans le HSM/SHE avec des attributs interdisant leur export.",
              "Verrouiller JTAG et les modes de débogage en production, et tester la résistance aux canaux auxiliaires pour les ECU critiques.",
              "Prévoir le renouvellement des clés par OTA.",
            ],
            detect: "Revue de conception du cycle de vie des clés ; en exploitation, détection par le VSOC d'usages d'une même identité cryptographique depuis plusieurs véhicules.",
            refs: ['CWE-321', 'CWE-1191', 'ISO/SAE 21434'],
          },
        },
        { type: 'h', text: 'Réglementation et normes' },
        {
          type: 'table',
          head: ['Texte', 'Objet', 'Portée'],
          rows: [
            ['UN R155', "Système de management de la cybersécurité (CSMS) du constructeur et mesures sur le type de véhicule ; l'annexe 5 liste les menaces et atténuations attendues", "Condition de l'homologation ; obligatoire dans l'UE pour toutes les voitures neuves immatriculées depuis juillet 2024"],
            ['UN R156', 'Système de gestion des mises à jour logicielles (SUMS), identification des versions (RXSWIN)', 'Même calendrier que R155 dans l\'UE'],
            ['ISO/SAE 21434 (2021)', "Ingénierie de la cybersécurité sur tout le cycle de vie : gouvernance, TARA, développement, production, exploitation, fin de vie", 'Norme de référence pour démontrer la conformité à R155'],
            ['ISO 24089 (2023)', "Ingénierie des mises à jour logicielles", 'Norme d\'appui à R156'],
          ],
        },
        {
          type: 'callout',
          variant: 'info',
          title: 'Ce que change UN R155',
          text: "Adoptés en juin 2020 par le forum WP.29 de la Commission économique des Nations unies pour l'Europe, R155 et R156 sont devenus obligatoires dans l'UE pour les nouveaux types de véhicules en juillet 2022, puis pour tous les véhicules neufs en juillet 2024. Certains modèles anciens, impossibles à mettre en conformité à un coût raisonnable, ont été retirés de la vente en Europe. Le constructeur doit prouver qu'il gère les risques, surveille sa flotte et répond aux incidents **pendant toute la vie du véhicule**, y compris chez ses fournisseurs.",
        },
        {
          type: 'steps',
          title: 'Conduire une TARA (ISO/SAE 21434, clause 15)',
          items: [
            { title: "1. Définir l'élément (item)", text: "Délimiter le périmètre, ses fonctions, interfaces et hypothèses d'environnement. Exemple : service de déverrouillage à distance (application, back-end, TCU, BCM)." },
            { title: '2. Identifier les actifs', text: "Recenser ce qui a de la valeur et la propriété à protéger : intégrité de la commande d'ouverture, confidentialité de la position, disponibilité du service." },
            { title: '3. Scénarios de dommage et impact', text: "Évaluer l'impact selon quatre catégories : sûreté, finances, exploitation, vie privée (Safety, Financial, Operational, Privacy), de négligeable à sévère. Exemple : ouverture par un tiers, impact financier majeur." },
            { title: '4. Scénarios de menace', text: "Décrire comment chaque propriété peut être violée. Exemple : usurpation de la commande d'ouverture via l'API en substituant le VIN." },
            { title: "5. Chemins d'attaque", text: "Détailler les étapes concrètes : interception du trafic de l'application, modification du VIN, rejeu de la requête." },
            { title: '6. Faisabilité', text: "Coter la faisabilité (élevée à très faible) selon le potentiel d'attaque : temps nécessaire, expertise, connaissance de l'élément, fenêtre d'opportunité, équipement. Ici : élevée (outils web standard, aucun accès physique)." },
            { title: '7. Valeur de risque', text: "Combiner impact et faisabilité dans une matrice pour obtenir un risque de 1 à 5. Impact majeur et faisabilité élevée : risque 4 ou 5 selon la matrice retenue." },
            { title: '8. Traitement du risque', text: "Choisir : éviter, réduire, partager ou accepter. Ici : réduire, par un objectif de cybersécurité (« seul le propriétaire authentifié peut commander l'ouverture ») décliné en exigences : contrôle d'autorisation par objet, journalisation, limitation de débit." },
          ],
        },
        {
          type: 'callout',
          variant: 'tip',
          title: 'Le VSOC en pratique',
          text: "Un VSOC reçoit les alertes des IDS embarqués, les journaux du back-end et des applications, ainsi que la veille sur les vulnérabilités. Il corrèle par modèle, version logicielle (RXSWIN) et région : une alerte isolée est un bruit, la même alerte sur 300 véhicules du même lot logiciel est un incident. La réponse passe par la mise à jour OTA, le blocage côté back-end ou la révocation de clés, et alimente en retour la TARA.",
        },
        {
          type: 'check',
          question: {
            q: "Lors d'une TARA, un scénario est jugé d'impact sévère sur la sûreté mais de faisabilité très faible (accès physique prolongé, équipement rare, expertise de niveau expert). Quelle conclusion est correcte ?",
            options: [
              "Le scénario peut être écarté sans trace puisque sa faisabilité est très faible",
              "Le risque calculé guide le traitement ; une acceptation doit être justifiée",
              "Tout scénario d'impact sévère doit être réduit, quelle que soit sa faisabilité",
              "La faisabilité n'intervient pas : seul l'impact détermine le traitement",
            ],
            answer: 1,
            explain: "Le risque combine impact et faisabilité ; la décision (réduire, accepter…) est tracée et justifiée, et un risque résiduel accepté est documenté. Ignorer un scénario sans décision, ou réduire systématiquement sans tenir compte de la faisabilité, est contraire à la norme.",
          },
        },
      ],
      keyPoints: [
        "La défense en profondeur va du matériel (HSM, secure boot) au réseau (passerelle, SecOC), à la détection (IDS) et à la flotte (VSOC, OTA).",
        "Clés diversifiées par véhicule et stockées dans un HSM : une clé de flotte unique transforme une attaque en attaque de masse.",
        "UN R155 (CSMS) et UN R156 (SUMS) sont obligatoires dans l'UE pour tous les véhicules neufs depuis juillet 2024.",
        "La TARA de l'ISO/SAE 21434 enchaîne élément, actifs, impacts, menaces, chemins d'attaque, faisabilité, risque et traitement.",
      ],
      quiz: [
        {
          q: "Quel est l'intérêt principal d'un HSM pour les clés SecOC ?",
          options: [
            "Chiffrer les trames CAN pour en garantir la confidentialité",
            "Accélérer le calcul du CRC des trames sur le bus",
            "Remplacer la passerelle dans le filtrage des messages",
            "Garder les clés hors de portée du logiciel applicatif",
          ],
          answer: 3,
          explain: "Le HSM effectue les calculs cryptographiques en interne et n'exporte pas les clés, même si le logiciel applicatif est compromis. Il ne filtre pas les messages, ne calcule pas le CRC, et SecOC n'apporte pas de confidentialité.",
        },
        {
          q: "Dans l'Union européenne, depuis quand UN R155 s'applique-t-il à tous les véhicules neufs immatriculés ?",
          options: ['Janvier 2021', 'Juillet 2022', 'Juillet 2024', 'Janvier 2027'],
          answer: 2,
          explain: "Juillet 2022 concernait les nouveaux types homologués ; l'extension à tous les véhicules neufs date de juillet 2024.",
        },
        {
          q: "Quelle norme décrit la méthode TARA utilisée pour démontrer la conformité à UN R155 ?",
          options: [
            "ISO 26262",
            "ISO/SAE 21434",
            "ISO/IEC 27001",
            "ISO/IEC 15408",
          ],
          answer: 1,
          explain: "L'ISO/SAE 21434 couvre l'ingénierie de la cybersécurité des véhicules routiers, dont la TARA. L'ISO 26262 traite la sûreté de fonctionnement, l'ISO/IEC 27001 le management de la sécurité de l'information, l'ISO/IEC 15408 l'évaluation de produits (Critères communs).",
        },
        {
          q: "Le VSOC observe la même alerte IDS « trames 0x2F0 hors cadence » sur 300 véhicules d'une même version logicielle. Quelle est la meilleure première action ?",
          options: [
            "Ouvrir un incident et corréler les sources pour qualifier l'alerte",
            "Classer l'alerte en faux positif, puisqu'elle touche toute une version",
            "Rappeler en atelier tous les véhicules de cette version logicielle",
            "Pousser une mise à jour OTA désactivant la fonction concernée",
          ],
          answer: 0,
          explain: "Une alerte répétée sur un lot homogène mérite une qualification rapide (back-end, versions, régions, journaux) avant de choisir la réponse. Un rappel physique ou une OTA décidés sans analyse sont disproportionnés ou risqués.",
        },
      ],
    },
  ],

  exam: [
    {
      q: "Un IDS embarqué signale que le message périodique 0x1A0 (vitesse) arrive deux fois plus souvent que prévu, avec des valeurs alternant entre 50 et 0 km/h. Quelle hypothèse est la plus probable ?",
      options: [
        "Un défaut de CRC qui provoque la réémission de chaque trame",
        "Une attaque bus-off réussie contre le calculateur légitime",
        "Une injection : un second émetteur envoie lui aussi des trames 0x1A0",
        "Un capteur de vitesse défaillant qui oscille entre deux valeurs",
      ],
      answer: 2,
      explain: "Le doublement de cadence et les valeurs contradictoires trahissent deux émetteurs pour le même identifiant. Après un bus-off réussi, la cadence resterait normale puisque seul l'attaquant émettrait ; une réémission après erreur répéterait la même valeur, et un capteur défaillant ne changerait pas la cadence.",
    },
    {
      q: "Pourquoi l'attaque bus-off est-elle plus difficile à détecter pour un IDS fondé uniquement sur la périodicité ?",
      options: [
        "Parce que l'attaquant remplace la victime, à la même cadence",
        "Parce qu'elle chiffre les trames injectées avec la clé SecOC",
        "Parce qu'elle n'utilise que des identifiants absents de la base DBC",
        "Parce qu'elle ne se produit que lorsque le moteur est coupé",
      ],
      answer: 0,
      explain: "L'attaquant remplace la victime sans créer de doublon. Il faut surveiller aussi les trames d'erreur et les transitions d'état des contrôleurs.",
    },
    {
      q: "Un fournisseur propose de « sécuriser » le CAN en chiffrant les données avec AES, sans MAC ni compteur. Quelle critique est la plus pertinente ?",
      options: [
        "AES est trop lent pour respecter les délais temps réel du bus CAN",
        "Le chiffrement casse l'arbitrage, qui dépend des données utiles",
        "Un bloc AES de 16 octets ne tient pas dans une trame CAN FD",
        "Sans MAC ni fraîcheur, une trame chiffrée enregistrée reste rejouable",
      ],
      answer: 3,
      explain: "Sans MAC ni fraîcheur, la trame « déverrouiller » enregistrée reste rejouable telle quelle. SecOC privilégie justement l'authenticité et l'anti-rejeu. Une trame CAN FD porte jusqu'à 64 octets, l'arbitrage ne porte que sur l'identifiant, et les HSM accélèrent AES en matériel.",
    },
    {
      q: "Une flotte équipée de clés mains libres à accéléromètre subit encore des vols par relais, toujours dans les minutes qui suivent le retour du propriétaire à son domicile. Pourquoi ?",
      options: [
        "Le relais amplifie le signal assez pour réveiller l'accéléromètre",
        "La clé reste active pendant le délai qui précède sa mise en veille",
        "Le relais rejoue une réponse enregistrée lors d'une ouverture précédente",
        "La veille ne coupe que l'UHF, la clé continue de répondre en LF",
      ],
      answer: 1,
      explain: "La veille ne s'active qu'après un certain temps sans mouvement : un relais lancé juste après le retour passe dans cette fenêtre. Une fois en veille, la clé ne répond plus du tout, et une réponse rejouée échouerait puisque le défi change à chaque fois. Seule une mesure de distance (UWB) ferme complètement la porte.",
    },
    {
      q: "Laquelle de ces affirmations sur Megamos Crypto est exacte ?",
      options: [
        "Il utilise une clé de 40 bits, comme le DST40 de Texas Instruments",
        "Il a été cassé par Checkoway et al. lors de l'étude de 2011",
        "Son analyse a été bloquée en justice en 2013, puis publiée en 2015",
        "Il a été remplacé par l'UWB dans la norme ISO/SAE 21434",
      ],
      answer: 2,
      explain: "Volkswagen a obtenu une injonction au Royaume-Uni en 2013 ; l'article de Verdult, Garcia et Ege est paru en 2015. La clé de Megamos Crypto fait 96 bits, et aucune norme n'impose l'UWB.",
    },
    {
      q: "Dans la chaîne Jeep Cherokee 2015, quel ordre est correct ?",
      options: [
        "D-Bus exposé, code sur l'unité centrale, V850 reprogrammé, trames CAN",
        "Bluetooth, unité centrale, passerelle reprogrammée, trames de freinage",
        "Prise OBD, seed/key contourné, ABS reprogrammé, trames de freinage",
        "Application mobile, VIN énuméré, API de déverrouillage, trames CAN",
      ],
      answer: 0,
      explain: "L'attaque partait du réseau cellulaire et pivotait par le contrôleur V850 reprogrammé sans signature. Aucun accès physique n'était nécessaire.",
    },
    {
      q: "Un test d'intrusion révèle que l'API `GET /vehicles/{vin}/location` renvoie la position de n'importe quel véhicule à tout utilisateur connecté. Quel classement et quel correctif ?",
      options: [
        "Injection SQL ; utiliser des requêtes préparées pour le VIN",
        "XSS ; échapper la position renvoyée dans la réponse JSON",
        "Déni de service ; limiter le débit des requêtes par compte",
        "BOLA ; vérifier côté serveur le lien entre compte et VIN",
      ],
      answer: 3,
      explain: "L'objet est choisi par l'appelant sans contrôle d'autorisation : c'est une BOLA. La limitation de débit freine l'énumération mais ne corrige pas la faille.",
    },
    {
      q: "Lors d'un audit, un ECU répond à la demande de seed `27 01` toujours par la même valeur. Quel est le risque immédiat ?",
      options: [
        "Aucun, puisque le seed n'a pas besoin d'être secret",
        "Une clé observée une fois pourra être rejouée indéfiniment",
        "L'algorithme de calcul de la clé peut être lu dans le seed",
        "L'ECU passera en bus-off à la prochaine demande de seed",
      ],
      answer: 1,
      explain: "Le seed sert de défi ; s'il est constant, la réponse l'est aussi et devient un mot de passe rejouable. Le seed n'a pas besoin d'être secret, mais il doit être imprévisible.",
    },
    {
      q: "Quelle propriété d'Uptane empêche un attaquant ayant compromis le serveur directeur de faire installer une image qu'il a fabriquée ?",
      options: [
        "Le chiffrement des images de bout en bout jusqu'à l'ECU",
        "Le compteur de fraîcheur SecOC des trames de mise à jour",
        "Le dépôt d'images séparé, signé par des clés hors ligne",
        "La vérification TLS du certificat du serveur directeur",
      ],
      answer: 2,
      explain: "Le véhicule exige que l'image soit aussi référencée et signée par le dépôt d'images. Le chiffrement apporte la confidentialité, pas l'authenticité, et TLS ne protège pas contre un serveur légitime compromis.",
    },
    {
      q: "Un constructeur veut vendre un nouveau modèle dans l'UE en 2026. Quelles exigences s'appliquent ? (plusieurs réponses)",
      options: [
        "Un CSMS couvrant l'organisation, conforme à UN R155",
        "Un SUMS couvrant les mises à jour, conforme à UN R156",
        "Le passage obligatoire de tous les bus au CAN XL authentifié",
        "Une gestion des risques par une TARA selon l'ISO/SAE 21434",
      ],
      answer: [0, 1, 3],
      explain: "R155 et R156 conditionnent l'homologation, et l'ISO/SAE 21434 sert de référence pour démontrer la gestion des risques. Aucune réglementation n'impose un bus particulier.",
    },
    {
      q: "Une TARA évalue la menace « injection CAN via le faisceau du phare pour annoncer clé valide » : impact financier sévère, faisabilité élevée (kits vendus clés en main). Quel objectif de cybersécurité est le plus adapté ?",
      options: [
        "Authentifier les messages d'accès et de démarrage, avec anti-rejeu",
        "Interdire la vente de phares de rechange hors réseau constructeur",
        "Gainer le faisceau du phare d'un blindage électromagnétique",
        "Chiffrer les trames du bus carrosserie sans les authentifier",
      ],
      answer: 0,
      explain: "La cause est l'absence d'authentification d'un message de sécurité sur un bus physiquement accessible ; l'objectif se décline en SecOC et en segmentation. Chiffrer sans authentifier laisse le rejeu possible, et les autres options ne traitent pas la cause.",
    },
    {
      q: "Pourquoi diversifier les clés SecOC par véhicule plutôt que d'utiliser une clé unique par modèle ?",
      options: [
        "Pour que le MAC puisse être tronqué à moins de 24 bits",
        "Pour se conformer à l'ISO 11898, qui impose une clé par ECU",
        "Pour que chaque véhicule ait son propre compteur de fraîcheur",
        "Pour qu'une clé extraite ne compromette pas toute la flotte",
      ],
      answer: 3,
      explain: "La diversification limite l'impact d'une extraction à un seul véhicule. Elle ne change ni la taille du MAC ni la gestion de la fraîcheur, et la norme CAN (ISO 11898) n'impose rien sur les clés.",
    },
  ],
};

export default mod;
