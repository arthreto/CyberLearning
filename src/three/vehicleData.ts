/** Surfaces d'attaque du véhicule 3D. Coordonnées en mètres, x vers l'avant, y vers le haut, z vers la droite. */

export interface Hotspot {
  id: string;
  title: string;
  short: string;
  pos: [number, number, number];
  /** Interfaces exposées. */
  exposure: string[];
  /** Distance d'attaque typique. */
  range: 'Physique' | 'Proximité radio' | 'À distance';
  why: string;
  attacks: string[];
  cases: string[];
  defenses: string[];
}

export const hotspots: Hotspot[] = [
  {
    id: 'keyless',
    title: 'Clé mains libres (PKES)',
    short: 'Ouverture et démarrage sans action sur la clé',
    pos: [0.15, 0.95, 0.92],
    exposure: ['LF 125 kHz', 'UHF 433/868 MHz', 'Transpondeur immobiliseur'],
    range: 'Proximité radio',
    why: 'Le véhicule déduit que la clé est proche parce qu\'il reçoit sa réponse radio. Il ne mesure pas la distance : un équipement qui relaie le signal suffit à le tromper. Les anciens transpondeurs utilisent en plus des algorithmes propriétaires à clé courte.',
    attacks: [
      'Attaque par relais : un boîtier près de la porte, un autre près de la clé dans la maison.',
      'Brouillage et capture des codes tournants (RollJam) sur les télécommandes à bouton.',
      'Cassage de la cryptographie faible de certains transpondeurs (DST40, Hitag2, Megamos Crypto).',
    ],
    cases: [
      '2018 : clonage en quelques secondes des clés de Tesla Model S utilisant le DST40 à 40 bits (COSIC, KU Leuven).',
      'Vols par relais documentés par les assureurs et la police dans de nombreux pays européens.',
    ],
    defenses: [
      'Mesure de distance par ultra-large bande (UWB) avec distance bounding : le temps de vol ne peut pas être raccourci par un relais.',
      'Clé équipée d\'un accéléromètre qui coupe la radio lorsqu\'elle est immobile.',
      'Code PIN au démarrage, désactivation du mains libres, pochette anti-ondes.',
    ],
  },
  {
    id: 'obd',
    title: 'Port de diagnostic OBD-II',
    short: 'Accès filaire direct aux bus internes',
    pos: [0.85, 0.55, -0.55],
    exposure: ['Connecteur J1962', 'CAN diagnostic', 'UDS (ISO 14229)'],
    range: 'Physique',
    why: 'Le port est imposé par la réglementation antipollution et doit rester accessible sous le tableau de bord. Sur de nombreux véhicules, il donne accès au bus CAN sans filtrage, et les services de diagnostic sensibles reposent sur un mécanisme seed/key souvent faible.',
    attacks: [
      'Programmation d\'une clé vierge via les services de diagnostic : technique courante de vol.',
      'Injection de trames CAN arbitraires depuis le connecteur.',
      'Compromission à distance d\'un dongle tiers (assurance, suivi de flotte) branché en permanence.',
    ],
    cases: [
      '2015 : prise de contrôle à distance, par SMS, d\'un dongle d\'assurance branché sur l\'OBD-II, jusqu\'à agir sur les freins à basse vitesse (Université de Californie à San Diego).',
    ],
    defenses: [
      'Passerelle sécurisée (secure gateway) qui n\'autorise le diagnostic qu\'après authentification forte.',
      'SecurityAccess fondé sur des certificats et une PKI constructeur plutôt qu\'un secret partagé.',
      'Journalisation des sessions de diagnostic et détection côté VSOC.',
    ],
  },
  {
    id: 'tcu',
    title: 'Unité télématique (TCU)',
    short: 'Modem cellulaire connecté en permanence',
    pos: [-1.05, 1.5, 0],
    exposure: ['4G / 5G', 'eCall', 'Services connectés et API constructeur'],
    range: 'À distance',
    why: 'La TCU est joignable depuis le réseau mobile et sert de pont entre le cloud du constructeur et les bus internes. Une faille ou un service exposé par erreur ouvre une attaque à l\'échelle de toute une flotte, sans accès physique.',
    attacks: [
      'Exploitation d\'un service réseau exposé sur l\'interface cellulaire.',
      'Abus des API du constructeur (authentification ou contrôle d\'accès défaillants).',
      'Rebond depuis la TCU vers les bus internes pour envoyer des commandes.',
    ],
    cases: [
      '2015 : Jeep Cherokee contrôlée à distance via l\'Uconnect et le réseau Sprint (Miller et Valasek), rappel de 1,4 million de véhicules.',
      '2022-2023 : failles d\'API chez plusieurs constructeurs permettant de localiser, déverrouiller ou démarrer des véhicules (Sam Curry et al.).',
    ],
    defenses: [
      'Aucun service en écoute inutile ; pare-feu et APN privé côté opérateur.',
      'Isolation entre la TCU et les domaines critiques par la passerelle.',
      'Authentification mutuelle avec le back-end, contrôle d\'accès par véhicule et par propriétaire sur les API.',
    ],
  },
  {
    id: 'ivi',
    title: 'Infodivertissement (IVI)',
    short: 'Le plus gros logiciel du véhicule',
    pos: [0.55, 1.0, 0],
    exposure: ['Bluetooth', 'Wi-Fi', 'USB', 'Navigateur', 'Applications'],
    range: 'Proximité radio',
    why: 'Système d\'exploitation complet (Linux, Android Automotive, QNX), nombreux analyseurs de médias et de protocoles radio : la surface d\'attaque est celle d\'un ordinateur, avec des mises à jour moins fréquentes.',
    attacks: [
      'Fichier multimédia piégé sur clé USB ou via Bluetooth.',
      'Exploitation du navigateur intégré à travers un point d\'accès Wi-Fi contrôlé par l\'attaquant.',
      'Élévation de privilèges sur l\'IVI puis envoi de trames vers les autres domaines.',
    ],
    cases: [
      '2016 : Keen Lab compromet une Tesla Model S via le navigateur et le Wi-Fi, puis atteint le bus CAN.',
      '2015 : l\'ADAC montre que BMW ConnectedDrive transmettait des commandes sans chiffrement ; correctif déployé sur 2,2 millions de véhicules.',
    ],
    defenses: [
      'Isolation par hyperviseur entre l\'IVI et les fonctions critiques du cockpit.',
      'Sandbox des applications, durcissement de l\'OS, secure boot.',
      'Messages vers les autres domaines filtrés par liste blanche à la passerelle.',
    ],
  },
  {
    id: 'gateway',
    title: 'Passerelle centrale',
    short: 'Routeur et pare-feu entre domaines',
    pos: [0.1, 0.5, 0],
    exposure: ['CAN / CAN FD', 'Automotive Ethernet', 'Diagnostic'],
    range: 'Physique',
    why: 'Sur les architectures anciennes, la passerelle route les messages sans les filtrer, ou n\'existe pas. Un attaquant qui atteint un domaine peu critique (IVI, carrosserie) peut alors parler aux domaines critiques (freinage, direction).',
    attacks: [
      'Rebond d\'un domaine à un autre via des règles de routage trop permissives.',
      'Reprogrammation de la passerelle elle-même pour supprimer le filtrage.',
    ],
    cases: ['Dans le cas Jeep 2015, les chercheurs ont reprogrammé le contrôleur qui faisait le lien avec le bus CAN.'],
    defenses: [
      'Filtrage par liste blanche : identifiant, direction, fréquence et longueur attendus.',
      'Secure boot et mises à jour signées de la passerelle.',
      'IDS embarqué qui remonte les anomalies au VSOC.',
    ],
  },
  {
    id: 'can',
    title: 'Bus CAN',
    short: 'Diffusion à tous, sans authentification',
    pos: [1.55, 0.62, 0.78],
    exposure: ['Câblage accessible : phares, rétroviseurs, pare-chocs'],
    range: 'Physique',
    why: 'Conçu en 1986 pour un réseau fermé : chaque trame est reçue par tous les calculateurs, et rien n\'indique qui l\'a émise. Un nœud malveillant peut usurper n\'importe quel identifiant ou saturer le bus avec l\'identifiant le plus prioritaire.',
    attacks: [
      'Injection de trames usurpées (déverrouillage, autorisation de démarrage).',
      'Déni de service par identifiant prioritaire ou attaque bus-off.',
      'Rejeu de trames capturées.',
    ],
    cases: [
      '2023 : vols de Toyota RAV4 par injection CAN via le connecteur d\'un phare avant (analyse de Ken Tindell).',
    ],
    defenses: [
      'AUTOSAR SecOC : MAC tronqué et compteur de fraîcheur dans les trames sensibles.',
      'Segmentation en plusieurs bus derrière une passerelle filtrante.',
      'IDS fondé sur la périodicité des trames ; CAN XL avec CANsec pour les nouvelles architectures.',
    ],
  },
  {
    id: 'tpms',
    title: 'Capteurs de pression (TPMS)',
    short: 'Radio non authentifiée dans chaque roue',
    pos: [1.35, 0.36, 0.95],
    exposure: ['Radio 315 / 433 MHz', 'Identifiant unique du capteur'],
    range: 'Proximité radio',
    why: 'Chaque capteur émet périodiquement son identifiant et sa mesure, en clair et sans authentification. Le récepteur ne peut pas distinguer un vrai capteur d\'un émetteur imité.',
    attacks: [
      'Usurpation : fausses alertes de pression transmises au tableau de bord.',
      'Traçage d\'un véhicule grâce à l\'identifiant fixe de ses capteurs.',
    ],
    cases: ['2010 : démonstration académique de l\'usurpation et du traçage via le TPMS (Rutgers et Université de Caroline du Sud).'],
    defenses: [
      'Contrôles de plausibilité côté calculateur (variation de pression, cohérence entre roues).',
      'Authentification des trames sur les nouvelles générations de capteurs.',
    ],
  },
  {
    id: 'adas',
    title: 'Capteurs ADAS',
    short: 'Caméra, radar et LiDAR de l\'aide à la conduite',
    pos: [2.12, 0.62, 0],
    exposure: ['Caméra', 'Radar 77 GHz', 'LiDAR', 'Ultrasons'],
    range: 'Proximité radio',
    why: 'Les capteurs perçoivent le monde physique, que l\'attaquant peut modifier : marquages, lumière, ondes. Les modèles de vision sont sensibles aux exemples adverses.',
    attacks: [
      'Autocollants ou marquages trompant la reconnaissance de panneaux ou de voies.',
      'Aveuglement d\'une caméra par une source lumineuse, brouillage radar.',
      'Injection de faux points dans un LiDAR par impulsions laser synchronisées.',
    ],
    cases: [
      '2019 : Keen Lab dévie l\'Autopilot d\'une Tesla vers la voie opposée avec de petits autocollants au sol.',
    ],
    defenses: [
      'Fusion de capteurs et contrôles de cohérence entre caméra, radar et cartographie.',
      'Entraînement robuste des modèles et dégradation sûre en cas de doute.',
    ],
  },
  {
    id: 'charge',
    title: 'Prise de recharge',
    short: 'Communication véhicule-borne (V2G)',
    pos: [-1.95, 0.85, 0.9],
    exposure: ['CCS / CPL', 'ISO 15118', 'Plug & Charge'],
    range: 'Physique',
    why: 'Pendant la charge, le véhicule dialogue avec une borne qu\'il ne contrôle pas. Le Plug & Charge authentifie et facture automatiquement grâce à des certificats stockés dans le véhicule : leur protection devient critique.',
    attacks: [
      'Interruption de la charge par interférences électromagnétiques sur la ligne de communication.',
      'Compromission de la borne puis attaque du véhicule pendant la session.',
      'Vol de certificats Plug & Charge pour facturer la recharge à la victime.',
    ],
    cases: ['2022 : Brokenwire, arrêt à distance de la recharge CCS par interférences radio (Université d\'Oxford).'],
    defenses: [
      'TLS obligatoire dans ISO 15118-20 et PKI V2G.',
      'Stockage des clés dans un HSM.',
      'Sécurité des bornes et du protocole OCPP côté opérateur.',
    ],
  },
  {
    id: 'v2x',
    title: 'GNSS et V2X',
    short: 'Positionnement et communication avec l\'environnement',
    pos: [-0.35, 1.47, 0.35],
    exposure: ['GPS / Galileo', 'V2X (ITS-G5, C-V2X)'],
    range: 'À distance',
    why: 'Les signaux GNSS civils ne sont pas authentifiés et arrivent très faibles : un émetteur local peut les couvrir. Les messages V2X annoncent des dangers qui doivent être crus ou ignorés en quelques millisecondes.',
    attacks: ['Leurrage GNSS (spoofing) pour fausser navigation et horodatage.', 'Diffusion de faux messages V2X : freinage d\'urgence, obstacle fictif.'],
    cases: ['Leurrage GNSS massif observé en mer Noire et au Moyen-Orient, affectant navires et avions.'],
    defenses: [
      'Messages V2X signés (certificats IEEE 1609.2 / ETSI) avec PKI dédiée.',
      'Multi-constellation, authentification Galileo OSNMA, cohérence avec l\'odométrie.',
    ],
  },
  {
    id: 'ecu',
    title: 'Calculateurs critiques',
    short: 'Moteur, freinage, direction',
    pos: [1.6, 0.85, -0.25],
    exposure: ['Bus du groupe motopropulseur et du châssis', 'Reprogrammation (flash)'],
    range: 'Physique',
    why: 'Ces ECU agissent physiquement sur le véhicule. Sans démarrage sécurisé, un micrologiciel modifié s\'exécute comme l\'original ; sans authentification des messages, ils obéissent à des trames usurpées.',
    attacks: ['Reprogrammation avec un micrologiciel modifié.', 'Commandes usurpées pendant les modes de diagnostic.'],
    cases: ['Le reprogrammage moteur non autorisé (puce de puissance, suppression du filtre à particules) exploite ces faiblesses.'],
    defenses: ['HSM ou SHE pour stocker les clés et vérifier les signatures.', 'Secure boot, mises à jour OTA signées (Uptane).', 'SecOC sur les messages de commande.'],
  },
];

/** Calculateurs internes affichés en vue rayons X, reliés à la passerelle. */
export const ecus: { id: string; label: string; pos: [number, number, number]; color: string }[] = [
  { id: 'gw', label: 'Passerelle', pos: [0.1, 0.5, 0], color: '#22d3ee' },
  { id: 'ecm', label: 'Moteur', pos: [1.6, 0.85, -0.25], color: '#f43f5e' },
  { id: 'abs', label: 'Freinage', pos: [1.25, 0.6, 0.55], color: '#f43f5e' },
  { id: 'bcm', label: 'Carrosserie', pos: [0.2, 0.6, 0.65], color: '#fbbf24' },
  { id: 'ivi', label: 'IVI', pos: [0.55, 1.0, 0], color: '#a78bfa' },
  { id: 'tcu', label: 'TCU', pos: [-1.05, 1.32, 0], color: '#a78bfa' },
  { id: 'adas', label: 'ADAS', pos: [0.95, 1.22, 0], color: '#34d399' },
  { id: 'bms', label: 'Batterie', pos: [-0.8, 0.42, 0], color: '#fbbf24' },
  { id: 'obd', label: 'OBD-II', pos: [0.85, 0.55, -0.55], color: '#94a3b8' },
];
