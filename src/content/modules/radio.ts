import type { Module } from '../types';

const mod: Module = {
  id: 'radio',
  title: 'Sans-fil et radio',
  tagline: "Wi-Fi, Bluetooth, RFID, sub-GHz, GPS : quand le support est l'air, tout le monde peut écouter et émettre.",
  description:
    "Un signal radio ne s'arrête pas aux murs. Ce module examine les protocoles sans fil les plus répandus, de WEP à WPA3, du Bluetooth classique au BLE, des badges RFID aux télécommandes sub-GHz et aux signaux GNSS. Pour chacun : ce qui a été cassé, pourquoi, comment l'exploitation fonctionne et quelle configuration ou quel protocole la corrige.",
  category: 'Systèmes embarqués',
  level: 'Intermédiaire',
  icon: 'radio',
  accent: '#fbbf24',
  order: 10,
  prerequisites: ['Notions de cryptographie symétrique et de hachage', 'Modèle TCP/IP'],
  lessons: [
    // ------------------------------------------------------------------
    {
      id: 'wifi',
      title: 'Wi-Fi : de WEP à WPA3',
      minutes: 20,
      objectives: [
        "Expliquer pourquoi WEP est cassé et comment WPA2-PSK se casse hors ligne",
        "Comprendre KRACK, WPA3-SAE et Dragonblood",
        "Sécuriser un réseau personnel et d'entreprise contre l'evil twin",
      ],
      blocks: [
        {
          type: 'p',
          text: "Un réseau Wi-Fi s'étend au-delà des murs : n'importe qui sur le parking reçoit les trames et peut en émettre. Chaque génération de sécurité Wi-Fi est née de l'échec de la précédente, et les réseaux réels mélangent encore plusieurs générations.",
        },
        {
          type: 'terms',
          items: [
            { term: 'PSK (Pre-Shared Key)', def: "Mode « personnel » : tous les utilisateurs partagent une même phrase secrète." },
            { term: 'Handshake à 4 messages (4-way handshake)', def: "Échange WPA2 qui prouve que client et point d'accès connaissent la même clé et dérive les clés de session." },
            { term: 'PMK / PMKID', def: "Pairwise Master Key, dérivée de la phrase secrète et du SSID ; le PMKID est un identifiant calculé à partir de la PMK, que certains points d'accès envoient dans le premier message." },
            { term: 'SAE (Simultaneous Authentication of Equals)', def: "Échange de clés de WPA3-Personal, fondé sur le protocole Dragonfly, qui empêche l'attaque par dictionnaire hors ligne." },
            { term: 'PMF (Protected Management Frames, 802.11w)', def: "Protection cryptographique des trames de gestion, dont les trames de désauthentification." },
            { term: 'Evil twin', def: "Faux point d'accès qui imite le nom (SSID) d'un réseau légitime pour attirer les clients." },
          ],
        },
        {
          type: 'table',
          head: ['Génération', 'Chiffrement', 'Statut', 'Faiblesse principale'],
          rows: [
            ['WEP (1997)', 'RC4 avec vecteur d\'initialisation de 24 bits', 'Cassé', 'Réutilisation des IV et biais de RC4 : clé retrouvée en quelques minutes (attaques FMS 2001, PTW 2007)'],
            ['WPA (2003)', 'TKIP, solution de transition', 'Obsolète', 'Conçu pour du matériel WEP ; attaques partielles publiées'],
            ['WPA2 (2004, 802.11i)', 'AES-CCMP', 'Acceptable avec une phrase longue et PMF', 'Attaque par dictionnaire hors ligne sur le handshake ou le PMKID ; KRACK (corrigé côté clients)'],
            ['WPA3 (2018)', 'AES-CCMP/GCMP, SAE, PMF obligatoire', 'Recommandé', 'Dragonblood sur les premières implémentations et en mode de transition'],
          ],
        },
        {
          type: 'p',
          text: "En WPA2-PSK, la PMK vaut PBKDF2-HMAC-SHA1(phrase secrète, SSID, 4096 itérations). Une capture du handshake ou du PMKID suffit pour tester des millions de phrases **hors ligne**, sans plus interagir avec le réseau. La seule défense dans ce mode est une phrase longue et aléatoire.",
        },
        {
          type: 'code',
          lang: 'bash',
          caption: "Audit de la robustesse de votre propre réseau WPA2 (outils hcxtools et hashcat)",
          code: `# Capture des handshakes / PMKID sur l'interface en mode moniteur
hcxdumptool -i wlan1 -w capture.pcapng

# Conversion au format hashcat 22000 (PMKID + EAPOL)
hcxpcapngtool -o reseau.hc22000 capture.pcapng

# Test d'un dictionnaire : si la phrase y figure, elle est trop faible
hashcat -m 22000 reseau.hc22000 dictionnaire.txt`,
        },
        {
          type: 'vuln',
          vuln: {
            id: 'radio-wpa2-psk-offline',
            name: 'Phrase secrète WPA2-PSK faible, cassable hors ligne',
            severity: 'Élevée',
            summary: "Le handshake WPA2 ou le PMKID capté par radio permet de tester des phrases secrètes sans limite et sans être détecté.",
            why: "Le PSK dérive toute la sécurité d'un secret choisi par un humain. Le handshake contient de quoi vérifier une hypothèse de phrase : le protocole ne peut pas empêcher l'attaque par dictionnaire hors ligne. Depuis 2018, l'attaque par PMKID ne nécessite même plus qu'un client se connecte.",
            exploit: "L'attaquant capte un handshake (en provoquant au besoin une reconnexion par trame de désauthentification si PMF est absent) ou demande le PMKID au point d'accès, puis lance un dictionnaire sur GPU.",
            impact: "Accès au réseau local, déchiffrement du trafic capturé des clients, rebond vers les équipements internes.",
            fixes: [
              "Passer en WPA3-Personal (SAE) ; si des clients anciens l'imposent, limiter le mode de transition à un SSID séparé.",
              "Phrase secrète aléatoire d'au moins 20 caractères, changée au départ d'un utilisateur.",
              "Activer PMF (802.11w) pour bloquer les désauthentifications forgées.",
              "En entreprise, abandonner le PSK pour du WPA2/WPA3-Enterprise en EAP-TLS.",
            ],
            detect: "Rafales de trames de désauthentification, demandes d'association répétées sans suite (collecte de PMKID), repérées par un système de détection d'intrusion sans fil (WIDS).",
            refs: ['CWE-521', 'MITRE ATT&CK T1110.002'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'KRACK, octobre 2017',
          text: "Mathy Vanhoef montre que le handshake WPA2 permet de **réinstaller une clé déjà utilisée** : en rejouant le message 3, l'attaquant force le client à remettre à zéro son compteur de nonces, ce qui provoque une réutilisation du flux de clé et permet de déchiffrer ou d'injecter des paquets. Sur Android 6.0 et certaines versions de wpa_supplicant, une clé entièrement nulle était même installée. La phrase secrète n'est pas révélée ; le correctif est une mise à jour des clients et points d'accès (CVE-2017-13077 à CVE-2017-13088).",
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Dragonblood, avril 2019',
          text: "Vanhoef et Ronen publient des attaques contre les premières implémentations de WPA3 : canaux auxiliaires temporels et de cache dans l'algorithme de conversion du mot de passe en point de courbe (« hunting and pecking »), qui laissent fuir assez d'information pour une attaque par dictionnaire, et dégradation vers WPA2 en mode de transition. Corrections : implémentations à temps constant et méthode **hash-to-element (H2E)**, obligatoire sur la bande 6 GHz (CVE-2019-9494).",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'radio-enterprise-evil-twin',
            name: "Evil twin sur WPA2-Enterprise sans validation du certificat serveur",
            severity: 'Élevée',
            summary: "Les clients PEAP-MSCHAPv2 qui ne vérifient pas le certificat du serveur RADIUS envoient leur défi-réponse à un faux point d'accès.",
            why: "La validation du certificat est souvent désactivée pour simplifier le déploiement ou parce que l'utilisateur accepte n'importe quel avertissement. MSCHAPv2 se ramène à une recherche sur une clé DES de 56 bits et à des attaques par dictionnaire.",
            exploit: "L'attaquant diffuse le même SSID avec un signal plus fort et un serveur RADIUS de sa fabrication ; le client s'y authentifie, l'attaquant récupère le défi-réponse MSCHAPv2 et retrouve le mot de passe du domaine.",
            impact: "Vol d'identifiants de domaine, utilisables ensuite sur la messagerie, le VPN ou l'Active Directory.",
            fixes: [
              "Déployer EAP-TLS (certificats clients) et abandonner MSCHAPv2.",
              "Imposer par politique de configuration (GPO, MDM) la validation du certificat serveur, l'autorité de confiance et le nom exact du serveur RADIUS.",
              "Activer PMF et un WIDS qui repère les SSID usurpés.",
            ],
            detect: "Point d'accès diffusant le SSID d'entreprise depuis une adresse MAC (BSSID) inconnue ; échecs d'authentification RADIUS inhabituels.",
            refs: ['CWE-295', 'MITRE ATT&CK T1557', 'MITRE ATT&CK T1040'],
          },
        },
        {
          type: 'check',
          question: {
            q: "Après KRACK, un administrateur veut changer toutes les phrases secrètes Wi-Fi. Est-ce la bonne réaction ?",
            options: [
              "Oui : KRACK permet de retrouver la phrase secrète à partir du handshake capté",
              "Non : il faut corriger clients et points d'accès, la phrase n'est pas exposée",
              "Non : il suffit de passer du chiffrement TKIP à CCMP sur le point d'accès",
              "Oui, car KRACK expose la PMK, qui dérive directement de la phrase",
            ],
            answer: 1,
            explain: "KRACK attaque la gestion des nonces dans le handshake : il ne révèle ni la phrase ni la PMK, et touche aussi CCMP. Seule la mise à jour des clients et des points d'accès corrige la faille.",
          },
        },
      ],
      keyPoints: [
        "WEP est cassé en minutes ; WPA2-PSK se casse hors ligne si la phrase secrète est faible (handshake ou PMKID).",
        "KRACK (2017) réinstalle une clé et réutilise des nonces ; corrigé par mise à jour, la phrase secrète n'est pas en cause.",
        "WPA3-SAE empêche le dictionnaire hors ligne ; Dragonblood (2019) a conduit à H2E et au temps constant.",
        "En entreprise : EAP-TLS, validation stricte du certificat serveur, PMF contre l'evil twin et la désauthentification.",
      ],
      quiz: [
        {
          q: "Pourquoi l'attaque par PMKID (2018) a-t-elle facilité l'audit des réseaux WPA2-PSK ?",
          options: [
            "Elle révèle directement la phrase secrète, sans dictionnaire",
            "Elle se passe de client : le premier message du point d'accès suffit",
            "Elle fonctionne de la même manière contre les réseaux WPA3-SAE",
            "Elle exploite une faiblesse d'AES-CCMP pour accélérer le calcul",
          ],
          answer: 1,
          explain: "Le PMKID, envoyé par certains points d'accès, permet le même dictionnaire hors ligne sans attendre de handshake client. Il ne révèle rien sans dictionnaire, ne touche pas AES, et SAE n'expose rien d'équivalent.",
        },
        {
          q: "Quel mécanisme empêche un attaquant de forcer la déconnexion des clients par de fausses trames de désauthentification ?",
          options: [
            "Le protocole WPS",
            "Le masquage du SSID",
            "Le filtrage MAC",
            "Le PMF (802.11w)",
          ],
          answer: 3,
          explain: "PMF authentifie les trames de gestion, dont la désauthentification. Le filtrage MAC et le masquage du SSID se contournent en écoutant simplement le trafic, et WPS sert seulement à l'enrôlement des clients.",
        },
        {
          q: "Qu'apporte SAE par rapport au PSK de WPA2 ?",
          options: [
            "Il rend inutile toute capture pour une attaque hors ligne",
            "Il supprime le besoin d'un mot de passe partagé entre clients",
            "Il chiffre le SSID diffusé dans les trames balises",
            "Il remplace AES-CCMP par un chiffrement plus robuste",
          ],
          answer: 0,
          explain: "Chaque essai de mot de passe exige une interaction en ligne avec le point d'accès, ce qui limite et rend visible la force brute. SAE remplace l'échange de clés, pas l'algorithme de chiffrement du trafic, et ne masque pas le SSID.",
        },
        {
          q: "Un poste se connecte au SSID d'entreprise via un faux point d'accès sans afficher d'alerte. Quelle configuration manquait ?",
          options: [
            "La désactivation du WPS sur les points d'accès",
            "La validation imposée du certificat RADIUS et de son nom",
            "Le masquage du SSID d'entreprise dans les trames balises",
            "Le passage du chiffrement TKIP au chiffrement CCMP",
          ],
          answer: 1,
          explain: "Sans validation du certificat, le client parle à n'importe quel serveur RADIUS. Le masquage du SSID ne protège pas des clients qui le diffusent eux-mêmes dans leurs requêtes, et le choix du chiffrement n'authentifie pas le serveur.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: 'bluetooth-ble',
      title: 'Bluetooth et Bluetooth Low Energy',
      minutes: 16,
      objectives: [
        "Distinguer Bluetooth classique et BLE et leurs modes d'appairage",
        "Analyser BlueBorne et KNOB",
        "Comprendre les risques de traçage et d'absence de chiffrement en BLE",
      ],
      blocks: [
        {
          type: 'p',
          text: "Le Bluetooth classique (BR/EDR) sert aux flux continus : audio, kit mains libres. Le Bluetooth Low Energy (BLE) vise les objets sur pile : montres, capteurs, serrures, traceurs. Les deux partagent un nom et la bande des 2,4 GHz, mais leurs mécanismes de sécurité diffèrent.",
        },
        {
          type: 'table',
          head: ["Mode d'appairage", 'Protection contre l\'interception active', 'Usage'],
          rows: [
            ['Just Works', 'Aucune (pas de vérification par l\'utilisateur)', 'Objets sans écran ni clavier'],
            ['Numeric Comparison', 'Oui : l\'utilisateur compare un code à 6 chiffres', 'Téléphone et ordinateur, montre'],
            ['Passkey Entry', 'Oui, si le code est aléatoire et non réutilisé', 'Clavier, objet avec afficheur'],
            ['Out of Band (OOB)', "Oui, si le canal annexe (NFC) est sûr", 'Appairage par contact NFC'],
          ],
        },
        {
          type: 'terms',
          items: [
            { term: 'LE Legacy Pairing', def: "Appairage BLE d'origine (versions 4.0 et 4.1) : la clé temporaire dérive d'un code à 6 chiffres ou vaut zéro en Just Works ; une écoute de l'appairage permet de retrouver les clés." },
            { term: 'LE Secure Connections', def: "Appairage BLE introduit en version 4.2, fondé sur un échange de clés Diffie-Hellman sur courbe elliptique (P-256) ; l'écoute passive ne suffit plus." },
            { term: 'GATT', def: "Structure de services et de caractéristiques par laquelle un objet BLE expose ses données et ses commandes." },
            { term: 'Adresse privée résolvable (RPA)', def: "Adresse BLE qui change régulièrement et que seuls les appareils appairés, détenteurs de la clé IRK, savent relier à l'appareil." },
          ],
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'BlueBorne, septembre 2017',
          text: "La société Armis publie huit vulnérabilités dans les piles Bluetooth d'Android, de Linux (BlueZ), de Windows et d'iOS. Certaines permettent l'exécution de code à distance **sans appairage et sans que l'appareil soit visible**, simplement parce que le Bluetooth est activé (par exemple CVE-2017-1000251 dans le noyau Linux, CVE-2017-0781 sur Android). Le correctif passe par les mises à jour des systèmes, souvent tardives ou absentes sur les objets embarqués.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'radio-bt-knob',
            name: "KNOB : négociation de l'entropie de la clé Bluetooth",
            severity: 'Élevée',
            summary: "En Bluetooth classique, la longueur de la clé de chiffrement est négociée sans protection et peut être réduite à 1 octet par un attaquant en position d'interception.",
            why: "La spécification autorisait des clés de 1 à 16 octets pour s'adapter aux restrictions d'exportation et aux puces limitées. La négociation de cette longueur n'était ni chiffrée ni authentifiée.",
            exploit: "Antonioli, Tippenhauer et Rasmussen (2019) interceptent la négociation entre deux appareils appairés et imposent 1 octet d'entropie, puis retrouvent la clé par force brute en temps réel et déchiffrent ou injectent du trafic.",
            impact: "Déchiffrement d'un échange entre deux appareils légitimes (clavier, audio, transfert de fichiers), injection de données.",
            fixes: [
              "Appliquer les mises à jour des contrôleurs et systèmes qui imposent une longueur minimale de clé (7 octets selon l'errata du Bluetooth SIG, 16 octets de préférence).",
              "Refuser côté hôte les connexions dont la clé est plus courte que 16 octets quand le système le permet.",
              "Préférer les produits qui utilisent Secure Connections et publient leurs correctifs.",
            ],
            detect: "Difficile en exploitation ; vérifier en audit la longueur de clé effective rapportée par la pile (journaux HCI).",
            refs: ['CVE-2019-9506', 'CWE-327'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'radio-ble-unauthenticated-gatt',
            name: 'Objet BLE sans chiffrement ni authentification applicative',
            severity: 'Élevée',
            summary: "Un objet BLE (serrure, capteur médical, jouet) expose des caractéristiques GATT de commande accessibles à tout appareil à portée.",
            why: "L'appairage est pénible pour l'utilisateur et coûteux pour un objet sans écran : beaucoup de fabricants s'en passent et font confiance à l'application mobile pour « contrôler » l'accès, ou dérivent la clé d'une donnée publique comme l'adresse BLE.",
            exploit: "L'attaquant liste les services GATT avec un outil générique, observe les écritures de l'application officielle, puis rejoue ou forge la commande d'ouverture.",
            impact: "Ouverture de serrures, manipulation de dispositifs, fuite de données personnelles.",
            fixes: [
              "Imposer LE Secure Connections avec un appairage authentifié (Numeric Comparison, Passkey ou OOB) et le chiffrement des caractéristiques sensibles.",
              "Authentifier les commandes au niveau applicatif : défi-réponse avec une clé propre à l'objet, compteur anti-rejeu.",
              "Ne jamais dériver un secret d'une donnée diffusée (adresse BLE, numéro de série).",
            ],
            detect: "Audit : énumérer les services GATT sans appairage et tenter une écriture sur chaque caractéristique de commande.",
            refs: ['CWE-306', 'CWE-294', 'CWE-319'],
          },
        },
        {
          type: 'p',
          text: "Le BLE pose aussi un problème de **traçage** : un objet qui annonce toujours la même adresse ou les mêmes données permet de suivre son porteur. Les adresses privées résolvables, renouvelées par défaut toutes les 15 minutes, limitent ce risque. Pour les traceurs d'objets détournés vers la filature, Apple et Google ont adopté une détection commune des traceurs inconnus qui se déplacent avec vous.",
        },
        {
          type: 'callout',
          variant: 'info',
          title: 'Lien avec l\'automobile',
          text: "Les téléphones utilisés comme clé de voiture en BLE subissent la même attaque par relais que les clés mains libres : NCC Group l'a démontré en 2022 sur des Tesla Model 3 et Model Y avec un relais au niveau de la couche liaison. Le chiffrement n'y change rien ; seule une mesure de distance (UWB) répond au problème.",
        },
      ],
      keyPoints: [
        "BLE Legacy Pairing et Just Works ne protègent pas contre l'interception ; LE Secure Connections (ECDH P-256) est le minimum.",
        "BlueBorne (2017) : exécution de code à distance sans appairage, corrigée seulement par mise à jour du système.",
        "KNOB (2019) : la longueur de clé négociée sans protection pouvait tomber à 1 octet ; minimum imposé désormais.",
        "Adresses privées résolvables contre le traçage ; mesure de distance contre le relais BLE.",
      ],
      quiz: [
        {
          q: "Un objet BLE s'appaire en Just Works. Contre quoi n'est-il pas protégé ?",
          options: [
            "L'écoute passive de l'échange de clés en LE Secure Connections",
            "L'interception active (homme du milieu) lors de l'appairage",
            "Le déchiffrement du trafic par un tiers arrivé après l'appairage",
            "Le rejeu, par un tiers, de paquets chiffrés capturés plus tôt",
          ],
          answer: 1,
          explain: "Just Works n'implique aucune vérification par l'utilisateur, donc aucune authentification de l'échange de clés : un homme du milieu actif peut s'intercaler. En LE Secure Connections, l'échange ECDH résiste à l'écoute passive, et une fois le lien établi, AES-CCM et son compteur protègent le trafic contre un tiers qui n'a pas la clé.",
        },
        {
          q: "Qu'avait de particulier BlueBorne par rapport à la plupart des failles Bluetooth antérieures ?",
          options: [
            "Il fallait être appairé avec la victime au préalable",
            "Il ne touchait que la pile Bluetooth de Windows",
            "Il ne visait que le Bluetooth Low Energy, pas le classique",
            "Aucun appairage ni mode visible n'était nécessaire",
          ],
          answer: 3,
          explain: "Il suffisait que le Bluetooth soit activé. Les huit failles touchaient la pile Bluetooth classique d'Android, Linux, Windows et iOS.",
        },
        {
          q: "Une serrure BLE déduit sa clé de son adresse MAC Bluetooth. Pourquoi est-ce grave ?",
          options: [
            "L'adresse est diffusée en clair : chacun peut recalculer la clé",
            "L'adresse change régulièrement, la clé devient donc invalide",
            "L'adresse de 48 bits donne une clé trop courte pour AES",
            "La dérivation empêche toute mise à jour de la clé à distance",
          ],
          answer: 0,
          explain: "Un secret dérivé d'une donnée publique n'est pas un secret, quelle que soit la longueur de la clé obtenue. La correction est une clé aléatoire propre à l'objet, échangée lors d'un appairage authentifié.",
        },
        {
          q: "Comment KNOB contournait-il le chiffrement du Bluetooth classique ?",
          options: [
            "En exploitant une réutilisation de nonce dans AES-CCM",
            "En volant la clé d'appairage stockée sur le téléphone",
            "En réduisant la clé négociée à 1 octet, puis en la forçant",
            "En forçant un appairage Just Works sans comparaison numérique",
          ],
          answer: 2,
          explain: "La négociation non protégée de l'entropie permettait d'imposer une clé d'un octet, retrouvée ensuite par force brute. La clé d'appairage n'était ni volée ni contournée, et le modèle d'association n'était pas en cause.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: 'rfid-nfc',
      title: 'RFID et NFC : badges, cartes et relais',
      minutes: 16,
      objectives: [
        "Distinguer les technologies LF et HF et leurs niveaux de sécurité",
        "Comprendre pourquoi MIFARE Classic est cassé et comment migrer",
        "Expliquer l'attaque par relais NFC et ses contre-mesures",
      ],
      blocks: [
        {
          type: 'table',
          head: ['Famille', 'Fréquence', 'Portée usuelle', 'Exemples', 'Sécurité'],
          rows: [
            ['LF', '125 kHz', 'Quelques centimètres', 'EM4100, HID Prox, transpondeurs d\'immobiliseur', 'Souvent aucune : simple identifiant en clair'],
            ['HF (ISO 14443)', '13,56 MHz', "Jusqu'à une dizaine de centimètres", 'MIFARE Classic, DESFire, cartes bancaires, passeports', 'De nulle (UID seul) à forte (AES, DESFire EV3)'],
            ['HF (ISO 15693)', '13,56 MHz', "Jusqu'à environ un mètre", 'Bibliothèques, contrôle d\'accès longue portée', 'Variable'],
            ['UHF (RAIN RFID)', '860 à 960 MHz', 'Plusieurs mètres', 'Logistique, péages', 'Faible en général'],
          ],
        },
        {
          type: 'terms',
          items: [
            { term: 'UID', def: "Identifiant unique de la puce, lisible sans aucune authentification. Ce n'est pas un secret." },
            { term: 'Crypto-1', def: "Algorithme de chiffrement propriétaire à clé de 48 bits des cartes MIFARE Classic, cassé en 2008." },
            { term: 'Carte « magique »', def: "Carte compatible MIFARE dont l'UID, normalement figé en usine, est réinscriptible ; elle permet de cloner un identifiant." },
            { term: 'Diversification de clés', def: "Dérivation d'une clé propre à chaque carte à partir d'une clé maîtresse et de l'UID : extraire la clé d'une carte ne compromet pas les autres." },
          ],
        },
        {
          type: 'code',
          lang: 'text',
          caption: 'Identification de badges avec un Proxmark3, sur vos propres badges',
          code: `[usb] pm3 --> lf search     # badge 125 kHz : type et identifiant (EM4100, HID…)
[usb] pm3 --> hf search     # badge 13,56 MHz : type de puce, UID, prise en charge MIFARE
[usb] pm3 --> hf mf info    # MIFARE Classic : générateur pseudo-aléatoire, carte « magique »`,
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'MIFARE Classic, 2007-2008',
          text: "Fin 2007, Karsten Nohl et Henryk Plötz présentent la rétro-ingénierie matérielle de Crypto-1 au Chaos Communication Congress. En 2008, l'université Radboud de Nimègue publie des attaques pratiques qui retrouvent les clés en quelques secondes, malgré une action en justice de NXP rejetée par le tribunal néerlandais. Les causes : clé de 48 bits, générateur pseudo-aléatoire de 16 bits prévisible, failles du protocole d'authentification. Des cartes « durcies » ont suivi, puis cassées à leur tour (attaque hardnested, 2015). En 2024, Quarkslab révèle une clé de porte dérobée matérielle dans des cartes compatibles d'un fabricant chinois.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'radio-rfid-uid-only',
            name: "Contrôle d'accès fondé sur le seul UID ou un badge LF",
            severity: 'Élevée',
            summary: "Le lecteur ouvre la porte dès qu'il lit un identifiant autorisé, sans aucune authentification cryptographique de la carte.",
            why: "Lire un UID est simple, rapide et compatible avec toutes les cartes. Les badges 125 kHz, installés en masse depuis les années 1990, ne savent faire que cela.",
            exploit: "L'attaquant lit le badge à quelques centimètres (dans un ascenseur, une file d'attente) avec un lecteur portable, puis écrit l'identifiant dans une carte réinscriptible (T5577 en LF, carte « magique » en HF).",
            impact: "Accès physique aux locaux avec l'identité d'un salarié, traçabilité faussée.",
            fixes: [
              "Migrer vers des cartes à authentification cryptographique (MIFARE DESFire EV2/EV3 en AES-128) avec clés diversifiées par carte.",
              "Configurer le lecteur pour exiger l'authentification mutuelle et ignorer l'UID comme preuve.",
              "Chiffrer la liaison entre lecteur et contrôleur (lecteurs OSDP Secure Channel plutôt que Wiegand en clair).",
              "Pour les zones sensibles : badge plus code PIN ou biométrie.",
            ],
            detect: "Passages simultanés d'un même badge sur deux sites, usage d'un badge en dehors des horaires du titulaire ; audit des technologies de cartes et des lecteurs installés.",
            refs: ['CWE-287', 'CWE-290'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'radio-mifare-classic',
            name: 'Cartes MIFARE Classic (Crypto-1) encore en service',
            severity: 'Élevée',
            summary: "Les clés de secteurs d'une carte MIFARE Classic se retrouvent en quelques secondes ou minutes, ce qui permet de lire, modifier et cloner son contenu.",
            why: "Algorithme propriétaire à clé de 48 bits, générateur pseudo-aléatoire faible, fuites dans le protocole d'authentification. La sécurité reposait sur le secret de la conception, levé par rétro-ingénierie.",
            exploit: "Avec une seule clé connue (souvent une clé par défaut sur un secteur), l'attaque « nested » retrouve les autres ; sans aucune clé, les attaques « darkside » ou « hardnested » s'appliquent. Le contenu (solde, droits d'accès) est ensuite modifié ou copié sur une carte magique.",
            impact: "Fraude aux titres de transport ou aux porte-monnaie électroniques, clonage de badges d'accès.",
            fixes: [
              "Planifier la migration vers DESFire EV2/EV3 ou une autre carte AES, avec des lecteurs compatibles.",
              "En attendant : clés diversifiées par carte, aucune clé par défaut, valeurs signées par le système central (le solde n'est jamais la seule vérité).",
              "Contrôles côté serveur : liste noire des cartes clonées, détection d'incohérences de solde ou de trajet.",
            ],
            detect: "Système central qui détecte deux usages incompatibles d'un même numéro de carte, ou un solde qui ne correspond pas aux transactions enregistrées.",
            refs: ['CWE-327', 'CWE-326'],
          },
        },
        {
          type: 'p',
          text: "Le **relais NFC** fonctionne comme celui des clés de voiture : un complice approche un lecteur de la carte de la victime, un autre présente un téléphone au terminal de paiement ou au lecteur de porte, et les messages sont transportés par Internet. Les cryptogrammes sont authentiques ; seul le délai trahit l'attaque. En 2024, ESET décrit le logiciel malveillant NGate, qui relayait les données NFC de cartes bancaires de victimes pour retirer de l'argent à des distributeurs.",
        },
        {
          type: 'list',
          items: [
            "**Mesure de distance** : le protocole de résistance au relais des cartes de paiement mesure le temps d'aller-retour d'un échange.",
            "**Plafonds** des paiements sans contact et vérification de l'utilisateur sur le téléphone (déverrouillage) au-delà.",
            "**Étui blindé** pour les badges sensibles, qui empêche la lecture à l'insu du porteur.",
            "**Sensibilisation** : ne jamais installer d'application de paiement hors des boutiques officielles ni approcher sa carte d'un téléphone à la demande d'un tiers.",
          ],
        },
        {
          type: 'check',
          question: {
            q: "Un site remplace ses badges EM4100 par des MIFARE Classic en ne lisant que l'UID. Le risque de clonage a-t-il diminué ?",
            options: [
              "Oui : MIFARE Classic chiffre ses échanges avec Crypto-1",
              "Oui : à 13,56 MHz, la lecture à distance devient impossible",
              "Non : l'UID se lit librement et se copie sur une carte magique",
              "Oui, car l'UID MIFARE de 4 octets est unique et non modifiable",
            ],
            answer: 2,
            explain: "Si le lecteur ne vérifie que l'UID, la cryptographie de la carte n'est jamais utilisée, et une carte magique accepte n'importe quel UID. Le passage à 13,56 MHz ne change rien au clonage.",
          },
        },
      ],
      keyPoints: [
        "Les badges LF et la lecture de l'UID seul n'offrent aucune authentification : ils se clonent en secondes.",
        "MIFARE Classic (Crypto-1, 48 bits) est cassé depuis 2008 ; DESFire EV2/EV3 en AES avec clés diversifiées est la cible de migration.",
        "Le relais NFC transporte des échanges authentiques ; seuls la mesure du délai, les plafonds et la vérification de l'utilisateur le limitent.",
        "La liaison lecteur-contrôleur doit être protégée (OSDP Secure Channel).",
      ],
      quiz: [
        {
          q: "Pourquoi un badge EM4100 se clone-t-il si facilement ?",
          options: [
            "Il émet un identifiant fixe en clair, sans authentification",
            "Sa clé Crypto-1 de 48 bits se casse en quelques secondes",
            "Il répond à 13,56 MHz, donc il est lisible par tout smartphone NFC",
            "Son code tournant n'a qu'une fenêtre de 16 valeurs",
          ],
          answer: 0,
          explain: "L'EM4100 (125 kHz) ne contient aucune cryptographie : lire son identifiant suffit pour le reproduire. La clé de 48 bits concerne MIFARE Classic, et ce badge n'a pas de code tournant.",
        },
        {
          q: "Qu'apporte la diversification des clés sur un parc de cartes ?",
          options: [
            "Une lecture plus rapide grâce à des clés plus courtes",
            "La compatibilité des cartes avec les lecteurs LF 125 kHz",
            "Une protection contre le relais entre carte et lecteur",
            "Une clé extraite d'une carte ne compromet pas les autres",
          ],
          answer: 3,
          explain: "Chaque carte a sa propre clé dérivée : une attaque réussie reste locale. Sans diversification, une seule extraction ouvre tout le parc. Elle n'a aucun effet sur le relais, qui transporte des échanges authentiques.",
        },
        {
          q: "Lors d'un relais NFC sur un paiement, que fait l'attaquant ?",
          options: [
            "Il retrouve la clé de la carte puis la clone sur un téléphone",
            "Il prolonge en temps réel le dialogue carte-terminal à distance",
            "Il copie la piste magnétique lue à travers le portefeuille",
            "Il modifie le montant chiffré avant qu'il atteigne la carte",
          ],
          answer: 1,
          explain: "Le relais transporte les échanges entre la carte de la victime et un terminal distant : il ne casse aucun secret, il prolonge la distance. C'est pourquoi la mesure du temps d'aller-retour est la contre-mesure adaptée.",
        },
        {
          q: "Quel élément reste vulnérable même avec des cartes DESFire EV3, si rien n'est fait ?",
          options: [
            "L'authentification AES-128 entre la carte et le lecteur",
            "La diversification des clés propre à chaque carte",
            "La liaison Wiegand en clair entre lecteur et contrôleur",
            "L'UID aléatoire renvoyé par la carte à chaque lecture",
          ],
          answer: 2,
          explain: "Un boîtier posé sur le câble Wiegand capture et rejoue l'identifiant transmis au contrôleur. OSDP Secure Channel chiffre et authentifie cette liaison.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: 'sdr-sub-ghz',
      title: 'Radio logicielle et sub-GHz',
      minutes: 15,
      objectives: [
        "Comprendre ce qu'est une radio logicielle (SDR) et son usage en audit",
        "Distinguer codes fixes, codes tournants et leurs attaques (rejeu, RollJam, resynchronisation)",
        "Connaître le cadre légal de l'émission et du brouillage en France",
      ],
      blocks: [
        {
          type: 'p',
          text: "Une radio logicielle (SDR, Software-Defined Radio) numérise une large bande de fréquences et confie au logiciel la démodulation. Avec quelques dizaines d'euros pour un récepteur RTL-SDR, ou quelques centaines pour un émetteur-récepteur comme le HackRF One, on observe et l'on rejoue la plupart des signaux des télécommandes, capteurs et objets connectés.",
        },
        {
          type: 'terms',
          items: [
            { term: 'Sub-GHz', def: "Bandes sous 1 GHz (315, 433, 868 MHz) utilisées par les télécommandes, portails, alarmes, capteurs météo et TPMS, pour leur bonne portée et leur faible consommation." },
            { term: 'Modulation OOK / FSK', def: "Façons d'encoder des bits : présence ou absence de porteuse (OOK, On-Off Keying), ou changement de fréquence (FSK)." },
            { term: 'Code fixe', def: "La télécommande émet toujours la même trame : l'enregistrer suffit pour la rejouer." },
            { term: 'Rolling code', def: "Code tournant : chaque appui émet une valeur différente, dérivée d'un compteur chiffré (KeeLoq par exemple)." },
          ],
        },
        {
          type: 'steps',
          title: 'Analyser un signal de télécommande (votre propre équipement)',
          items: [
            { title: 'Trouver la fréquence', text: "Lire l'identifiant FCC ou les marquages, puis observer le spectre (GQRX, SDR++) pendant un appui." },
            { title: 'Enregistrer', text: "Capturer le signal brut (échantillons IQ) autour de la fréquence trouvée." },
            { title: 'Démoduler', text: "Avec Universal Radio Hacker ou Inspectrum, identifier la modulation et extraire les bits ; `rtl_433` décode directement de nombreux capteurs connus." },
            { title: 'Comparer', text: "Enregistrer plusieurs appuis : des trames identiques signent un code fixe, des trames différentes un code tournant." },
          ],
        },
        {
          type: 'code',
          lang: 'bash',
          caption: 'Réception seule : inventaire des émetteurs sub-GHz de votre environnement avec rtl_433',
          code: `# Écoute à 433,92 MHz et décodage des protocoles connus (capteurs, télécommandes)
rtl_433 -f 433.92M

# Écoute à 868 MHz, sortie JSON pour l'analyse
rtl_433 -f 868M -F json

# Enregistrement des signaux non reconnus pour analyse dans Universal Radio Hacker
rtl_433 -f 433.92M -S unknown`,
        },
        {
          type: 'vuln',
          vuln: {
            id: 'radio-fixed-code-replay',
            name: 'Télécommande à code fixe rejouable',
            severity: 'Élevée',
            summary: "Le récepteur (portail, porte de garage, alarme, véhicule) accepte toujours la même trame radio.",
            why: "Les encodeurs à code fixe coûtent quelques centimes et ne demandent aucune synchronisation. Ils équipent encore portails, prises télécommandées et certains véhicules.",
            exploit: "Enregistrement de la trame à distance lors d'un usage légitime, puis rejeu. Pour les codes courts, une recherche exhaustive optimisée (séquences de De Bruijn, démontrée par Samy Kamkar avec OpenSesame en 2015) ouvre sans même avoir capté de trame.",
            impact: "Ouverture d'un portail ou d'un garage, désarmement d'une alarme, déverrouillage de véhicule (cas des Honda Civic : CVE-2022-27254).",
            fixes: [
              "Remplacer par un système à code tournant ou, mieux, à défi-réponse bidirectionnel avec cryptographie publique (AES).",
              "Pour les codes tournants : fenêtre d'acceptation courte et désynchronisation détectée plutôt que resynchronisation automatique.",
              "Ajouter un second facteur pour les accès sensibles (badge, application authentifiée).",
            ],
            detect: "Ouvertures sans appui légitime correspondant ; détection de brouillage ou de séquences rapides sur la fréquence.",
            refs: ['CWE-294', 'CVE-2022-27254'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Codes tournants, eux aussi attaqués',
          text: "KeeLoq, chiffrement par bloc de 32 bits à clé de 64 bits, a été attaqué en 2008 par cryptanalyse et surtout par analyse de consommation : l'extraction de la clé maîtresse d'un fabricant permettait de dériver la clé de n'importe quelle télécommande à partir de son numéro de série. En 2015, RollJam combine brouillage et capture pour garder un code valide. En 2022, les travaux « Rolling-PWN » et « RollBack » montrent que des mécanismes de resynchronisation trop permissifs, sur plusieurs véhicules, rendaient de nouveau valides d'anciens codes rejoués dans le bon ordre.",
        },
        {
          type: 'callout',
          variant: 'danger',
          title: 'Cadre légal : émettre et brouiller',
          text: "En France, l'usage d'un brouilleur est **interdit** : l'article L33-3-1 du Code des postes et des communications électroniques prohibe la fabrication, l'importation, la publicité, la détention, la vente et l'utilisation de dispositifs destinés à rendre inopérants les appareils de communications électroniques, hors exceptions accordées aux services de l'État. Émettre hors des bandes et puissances autorisées relève aussi de sanctions, contrôlées par l'ANFR. Rejouer le signal d'un équipement qui ne vous appartient pas est en outre une intrusion (articles 323-1 et suivants du Code pénal). Les essais d'émission se font sur votre matériel, à faible puissance, idéalement en cage de Faraday ou par liaison filaire avec atténuateurs.",
        },
        {
          type: 'check',
          question: {
            q: "Vous enregistrez trois appuis successifs d'une télécommande : les trames sont strictement identiques. Que concluez-vous ?",
            options: [
              "C'est un code tournant, déjà protégé contre le rejeu",
              "L'enregistrement est corrompu : il faut réduire le gain du SDR",
              "C'est un code fixe : un simple rejeu ouvrira le récepteur",
              "Le signal est chiffré en AES, donc le rejeu échouera",
            ],
            answer: 2,
            explain: "Un code tournant changerait à chaque appui, et un chiffrement avec compteur aussi. Des trames identiques signent un code fixe, donc rejouable.",
          },
        },
      ],
      keyPoints: [
        "Une SDR permet d'observer, démoduler et rejouer la plupart des signaux sub-GHz à faible coût.",
        "Codes fixes : rejeu direct ; codes tournants : RollJam, faiblesses de KeeLoq, resynchronisations trop permissives.",
        "La correction durable est un défi-réponse bidirectionnel fondé sur une cryptographie publique.",
        "Le brouillage est interdit en France (article L33-3-1 du CPCE) ; tout essai d'émission se fait sur son matériel, à faible puissance, en environnement maîtrisé.",
      ],
      quiz: [
        {
          q: "Quelle différence sépare un RTL-SDR d'un HackRF One pour un auditeur ?",
          options: [
            "Le RTL-SDR ne fait que recevoir, le HackRF One peut aussi émettre",
            "Le RTL-SDR couvre jusqu'à 6 GHz, le HackRF One s'arrête à 1,7 GHz",
            "Les deux émettent, mais le HackRF One en full duplex",
            "Seul le RTL-SDR fonctionne avec GNU Radio, le HackRF One non",
          ],
          answer: 0,
          explain: "Le RTL-SDR est un récepteur bon marché limité à environ 1,7 GHz ; le HackRF One émet et reçoit de 1 MHz à 6 GHz, en semi-duplex, ce qui implique de respecter la réglementation d'émission. Les deux fonctionnent avec GNU Radio.",
        },
        {
          q: "Pourquoi l'extraction de la clé maîtresse KeeLoq d'un fabricant était-elle si grave ?",
          options: [
            "Elle permettait de déchiffrer les codes déjà émis, mais pas d'en forger",
            "Elle désactivait à distance toutes les télécommandes du fabricant",
            "Elle donnait la clé de toute télécommande à partir de son numéro de série",
            "Elle révélait la fréquence de saut utilisée par chaque télécommande",
          ],
          answer: 2,
          explain: "Les clés des télécommandes étaient dérivées de la clé maîtresse et du numéro de série, émis en clair : connaître la première suffisait pour calculer la clé d'une télécommande, puis forger ses codes. KeeLoq n'utilise pas de saut de fréquence.",
        },
        {
          q: "Un récepteur à code tournant accepte, après une séquence de codes anciens rejoués dans l'ordre, de se resynchroniser sur eux. Quel est le défaut ?",
          options: [
            "Un code fixe déguisé en code tournant par le fabricant",
            "Une resynchronisation qui revalide d'anciens codes",
            "Une fréquence porteuse trop basse, facile à capter",
            "Une clé KeeLoq trop courte, retrouvée par force brute",
          ],
          answer: 1,
          explain: "C'est le principe des attaques Rolling-PWN et RollBack (2022). La resynchronisation doit refuser tout code antérieur au compteur courant.",
        },
        {
          q: "Un collègue propose d'acheter un brouilleur 433 MHz pour tester la résistance de l'alarme du bureau. Que répondez-vous ?",
          options: [
            "C'est autorisé dans nos locaux, pour un test d'une heure",
            "C'est autorisé à faible puissance, sous 10 mW sur 433 MHz",
            "C'est autorisé avec une déclaration préalable auprès de l'ANFR",
            "C'est interdit ; testez en cage de Faraday ou en filaire",
          ],
          answer: 3,
          explain: "La détention et l'usage de brouilleurs sont interdits par le CPCE, même dans ses propres locaux, à faible puissance ou après déclaration, car le brouillage déborde sur les autres utilisateurs du spectre. On teste en environnement maîtrisé (cage de Faraday, liaison filaire) ou avec un prestataire habilité.",
        },
      ],
    },

    // ------------------------------------------------------------------
    {
      id: 'gnss',
      title: 'GNSS : brouillage et leurrage',
      minutes: 14,
      objectives: [
        "Expliquer pourquoi les signaux GNSS civils sont faciles à brouiller et à leurrer",
        "Analyser des cas réels maritimes et aériens",
        "Mettre en place détection et résilience de la navigation et de l'horodatage",
      ],
      blocks: [
        {
          type: 'p',
          text: "Les satellites GPS, Galileo, GLONASS ou BeiDou émettent depuis environ 20 000 km : au sol, leur signal est plus faible que le bruit thermique. Le récepteur ne le retrouve que par corrélation avec un code connu. Un émetteur local de faible puissance suffit donc à le masquer (brouillage) ou à le remplacer par un signal fabriqué (leurrage).",
        },
        {
          type: 'terms',
          items: [
            { term: 'GNSS', def: "Global Navigation Satellite System : terme générique pour GPS, Galileo, GLONASS, BeiDou." },
            { term: 'Jamming (brouillage)', def: "Émission de bruit sur les fréquences GNSS qui empêche le récepteur de calculer une position." },
            { term: 'Spoofing (leurrage)', def: "Émission de faux signaux GNSS cohérents qui amènent le récepteur à calculer une position ou une heure choisie par l'attaquant." },
            { term: 'OSNMA', def: "Open Service Navigation Message Authentication : authentification cryptographique des messages de navigation du service ouvert de Galileo." },
            { term: 'C/N0', def: "Rapport porteuse sur bruit d'un signal reçu ; des valeurs anormalement fortes et uniformes trahissent un leurre." },
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'radio-gnss-spoofing',
            name: 'Signaux GNSS civils non authentifiés',
            severity: 'Élevée',
            summary: "Un récepteur GNSS civil accepte tout signal qui ressemble à celui d'un satellite, sans pouvoir vérifier son origine.",
            why: "Les signaux civils ont été conçus comme un service public ouvert, dont la structure est publiée ; seuls les signaux militaires étaient chiffrés. L'authentification n'existait pas dans le service civil avant OSNMA.",
            exploit: "Un leurreur se synchronise sur les vrais signaux, émet une version légèrement plus forte, puis fait glisser progressivement la position ou l'heure calculée (« capture ») sans rupture visible.",
            impact: "Navires et aéronefs déroutés, drones capturés ou perturbés, horodatage faussé des réseaux électriques, télécoms et systèmes financiers qui synchronisent leurs horloges sur le GNSS.",
            fixes: [
              "Activer l'authentification Galileo OSNMA sur les récepteurs compatibles.",
              "Récepteurs multi-constellations et multi-fréquences, avec contrôles de cohérence entre eux.",
              "Hybridation avec une centrale inertielle, l'odométrie ou d'autres sources (radar, vision) et rejet des sauts impossibles.",
              "Antennes à diagramme contrôlé (CRPA) qui atténuent les signaux venant de l'horizon.",
              "Pour l'horodatage critique : horloge locale stable (oscillateur à quartz thermostaté ou atomique) capable de tenir pendant une perturbation, et sources de temps alternatives.",
            ],
            detect: "C/N0 anormalement élevé et identique pour tous les satellites, saut d'heure ou de position, incohérence avec la centrale inertielle, hausse du gain automatique (AGC) révélant un brouillage.",
            refs: ['CWE-345', 'Galileo OSNMA'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Cas maritimes',
          text: "En 2013, une équipe de l'université du Texas à Austin dirigée par Todd Humphreys dévie un yacht en Méditerranée avec un leurreur, sans alerte à bord. En juin 2017, une vingtaine de navires en mer Noire signalent que leur GPS les place à l'intérieur des terres, près de l'aéroport de Guelendjik. En 2019, des positions de navires près de Shanghai apparaissent en cercles sur les systèmes d'identification automatique, signe d'un leurrage localisé.",
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Aviation, depuis 2023',
          text: "Les organismes de l'aviation signalent depuis 2023 une forte hausse du leurrage et du brouillage GNSS au Moyen-Orient, autour de la mer Noire et en mer Baltique : des avions de ligne affichent de fausses positions ou perdent leur navigation par satellite. En 2024, Finnair suspend pendant plusieurs semaines ses vols vers Tartu (Estonie), dont l'aéroport dépendait du GNSS pour l'approche. L'AESA (EASA) et l'OACI ont publié des recommandations : conserver les moyens de navigation au sol, former les équipages à reconnaître les symptômes.",
        },
        {
          type: 'table',
          head: ['Symptôme', 'Brouillage', 'Leurrage'],
          rows: [
            ['Position', 'Perdue', 'Fausse mais plausible'],
            ['Nombre de satellites', 'Chute brutale', 'Normal, parfois des satellites impossibles à cet endroit'],
            ['Niveau de signal', 'Bruit en hausse (AGC)', 'C/N0 élevé et uniforme'],
            ['Heure', 'Plus de mise à jour', 'Décalée'],
            ['Détection', 'Facile', 'Difficile sans source indépendante'],
          ],
        },
        {
          type: 'callout',
          variant: 'warn',
          title: 'Rappel légal',
          text: "Les brouilleurs GNSS, y compris les petits modèles vendus pour échapper au suivi d'un véhicule de société, sont interdits en France (article L33-3-1 du CPCE). Ils perturbent aussi les récepteurs voisins, y compris ceux de l'aviation.",
        },
        {
          type: 'check',
          question: {
            q: "Un réseau électrique synchronise ses équipements de protection sur le GPS. Quelle mesure apporte la meilleure résilience face au leurrage ?",
            options: [
              "Une antenne à gain plus élevé pour mieux capter les satellites",
              "Un récepteur plus sensible, capable de suivre davantage de satellites",
              "Une horloge locale stable, recoupée par une autre source de temps",
              "Le passage du GPS au GLONASS, moins exposé au leurrage",
            ],
            answer: 2,
            explain: "Un oscillateur stable détecte un saut d'heure et prend le relais pendant la perturbation ; une seconde source permet le contrôle de cohérence. Plus de gain ou de sensibilité ne distingue pas un vrai signal d'un faux, et les signaux civils GLONASS ne sont pas authentifiés non plus.",
          },
        },
      ],
      keyPoints: [
        "Le signal GNSS civil est très faible et non authentifié : brouillage et leurrage sont à la portée d'un émetteur local.",
        "Cas réels : yacht dévié en 2013, mer Noire 2017, perturbations massives de l'aviation depuis 2023.",
        "Défenses : Galileo OSNMA, multi-constellation, hybridation inertielle, antennes CRPA, horloges de maintien.",
        "Le brouillage est interdit en France et met en danger d'autres usagers.",
      ],
      quiz: [
        {
          q: "Pourquoi un émetteur de faible puissance suffit-il à brouiller le GPS localement ?",
          options: [
            "Parce que le GPS partage la bande 2,4 GHz du Wi-Fi",
            "Parce que le signal satellite arrive sous le bruit thermique",
            "Parce que les satellites émettent sur 433 MHz, bande saturée",
            "Parce que le récepteur se coupe dès qu'il détecte un brouilleur",
          ],
          answer: 1,
          explain: "Le signal arrive très atténué après environ 20 000 km, sous le niveau du bruit thermique : un bruit local le masque facilement. Le GPS civil émet en bande L, autour de 1 575 MHz.",
        },
        {
          q: "Quel indicateur oriente plutôt vers un leurrage que vers un brouillage ?",
          options: [
            "Perte totale de la position et de l'heure du récepteur",
            "Hausse du bruit mesuré par l'AGC du récepteur sur la bande L1",
            "Plus aucun satellite visible pendant plusieurs minutes",
            "Position plausible mais fausse, avec un C/N0 fort et uniforme",
          ],
          answer: 3,
          explain: "Le leurreur fournit des signaux forts et cohérents ; le brouillage, lui, fait perdre la position.",
        },
        {
          q: "Que protège Galileo OSNMA ?",
          options: [
            "L'authenticité des messages de navigation Galileo",
            "La confidentialité de la position de l'utilisateur",
            "La résistance du récepteur au brouillage local",
            "Le chiffrement des signaux de positionnement civils",
          ],
          answer: 0,
          explain: "OSNMA signe les messages de navigation diffusés par les satellites Galileo ; il ne rend pas le signal plus résistant au brouillage et ne chiffre ni ne cache rien.",
        },
        {
          q: "Un navire voit sa position GPS se décaler lentement de sa route alors que le radar montre la côte à l'endroit attendu. Que faire ?",
          options: [
            "Faire confiance au GPS, plus précis que le radar près des côtes",
            "Redémarrer le récepteur GPS puis reprendre la route affichée",
            "Envisager un leurrage, naviguer au radar et à l'estime, signaler",
            "Recalibrer le radar pour qu'il concorde avec la position GPS",
          ],
          answer: 2,
          explain: "Une dérive progressive incohérente avec une source indépendante est le signe typique d'un leurrage : on navigue sur les moyens indépendants (radar, estime, amers) et on signale l'incident. Redémarrer ne corrige rien si le leurreur émet toujours.",
        },
      ],
    },
  ],

  exam: [
    {
      q: "Un réseau WPA2-PSK utilise la phrase « Entreprise2024! ». Un attaquant capte un PMKID depuis le parking. Quel est le risque ?",
      options: [
        "Nul : le PMKID est chiffré en AES et ne révèle rien d'exploitable",
        "Élevé : la phrase, prévisible, tombera hors ligne par dictionnaire",
        "Limité : l'attaquant doit encore attendre et capter un handshake client",
        "Élevé, car KRACK permet ensuite de lire la phrase en clair",
      ],
      answer: 1,
      explain: "Le PMKID permet de tester des phrases hors ligne ; une phrase construite sur un nom et une année figure dans les règles de dictionnaire. KRACK ne révèle pas la phrase.",
    },
    {
      q: "Pourquoi le mode de transition WPA2/WPA3 affaiblit-il la sécurité d'un réseau WPA3 ?",
      options: [
        "Il désactive le chiffrement pour les clients WPA2 encore présents",
        "Il impose TKIP à tous les clients du réseau, y compris en WPA3",
        "Un client rabattu en WPA2 livre un handshake attaquable hors ligne",
        "Il désactive PMF pour l'ensemble des clients, même WPA3",
      ],
      answer: 2,
      explain: "C'est l'attaque par dégradation de Dragonblood : le handshake WPA2 capté permet un dictionnaire hors ligne. Le mode de transition n'impose ni TKIP ni l'absence de chiffrement, et les clients WPA3 y gardent PMF. Un SSID WPA3 seul, ou des clients configurés en WPA3 uniquement, l'évite.",
    },
    {
      q: "Un hôpital utilise PEAP-MSCHAPv2 et les postes ne vérifient pas le certificat RADIUS. Quelles mesures corrigent le problème ? (plusieurs réponses)",
      options: [
        "Imposer par GPO la validation du certificat et du nom RADIUS",
        "Migrer de PEAP-MSCHAPv2 vers EAP-TLS par certificats",
        "Masquer le SSID pour le soustraire aux faux points d'accès Wi-Fi",
        "Déployer un WIDS qui détecte les faux points d'accès",
      ],
      answer: [0, 1, 3],
      explain: "Valider le serveur, supprimer MSCHAPv2 et détecter les evil twins traitent la cause et ses symptômes. Le masquage du SSID n'empêche pas l'usurpation.",
    },
    {
      q: "Une serrure BLE de bureau accepte la commande d'ouverture d'un téléphone non appairé qui rejoue une écriture GATT enregistrée. Quels défauts cumule-t-elle ?",
      options: [
        "Commande non authentifiée et absence d'anti-rejeu",
        "Clé AES trop courte et appairage resté en mode Legacy",
        "Adresse Bluetooth fixe et absence de LE Privacy",
        "Vulnérabilité KNOB et négociation d'une clé d'un octet",
      ],
      answer: 0,
      explain: "Il faut un appairage authentifié et une commande protégée par défi-réponse ou compteur. Un téléphone non appairé n'utilise de toute façon aucune clé : ni la longueur de clé, ni KNOB (propre au Bluetooth classique), ni la confidentialité de l'adresse ne sont en cause.",
    },
    {
      q: "Une entreprise déploie des badges DESFire EV3 mais ses lecteurs se contentent de lire l'UID. Qu'en pensez-vous ?",
      options: [
        "Sécurité équivalente à DESFire EV3, puisque la carte est la même",
        "Sécurité correcte, car l'UID est chiffré par la carte en AES",
        "Sécurité renforcée, car l'UID DESFire ne peut pas être émulé",
        "Sécurité d'un badge à UID, faute d'authentification AES par le lecteur",
      ],
      answer: 3,
      explain: "La sécurité de la carte n'est effective que si le lecteur l'utilise. L'UID circule en clair et se copie sur une carte magique ou s'émule.",
    },
    {
      q: "Pourquoi l'attaque hardnested (2015) a-t-elle compté pour les exploitants de MIFARE Classic ?",
      options: [
        "Même les Classic « durcies » tombaient : seule la migration protège",
        "Elle a cassé l'AES-128 utilisé par les cartes MIFARE DESFire",
        "Elle a montré qu'une mise à jour du lecteur suffisait à se protéger",
        "Elle ne concernait que les badges basse fréquence à 125 kHz",
      ],
      answer: 0,
      explain: "Le durcissement du générateur pseudo-aléatoire ne suffisait pas ; Crypto-1 reste faible par conception et aucune mise à jour de lecteur n'y remédie. DESFire et son AES ne sont pas concernés.",
    },
    {
      q: "Un auditeur constate qu'un portail s'ouvre en rejouant un signal capté la veille. Quel correctif recommandez-vous en priorité ?",
      options: [
        "Changer la fréquence d'émission de 433 MHz pour la bande 868 MHz",
        "Augmenter la puissance d'émission de la télécommande et du récepteur",
        "Passer à un défi-réponse ou à un code tournant bien implémenté",
        "Chiffrer le code fixe avec AES-128 avant chaque émission",
      ],
      answer: 2,
      explain: "La cause est l'absence de fraîcheur du code. Un code fixe chiffré reste identique à chaque appui, donc rejouable, et changer de fréquence ne fait que retarder l'attaquant.",
    },
    {
      q: "Lequel de ces essais un auditeur peut-il mener légalement en France, avec l'accord du client ?",
      options: [
        "Brouiller la bande 433 MHz devant le site pour tester l'alarme",
        "Brouiller le GPS d'un véhicule de sa flotte, sur son parking",
        "Rejouer les signaux des portails voisins pour mesurer la portée",
        "Capter ses télécommandes et rejouer en cage sur ses équipements",
      ],
      answer: 3,
      explain: "La réception et l'essai sur les équipements du client, dans le périmètre autorisé, sont possibles ; tout brouillage est interdit par le CPCE, et les équipements de tiers sont hors périmètre.",
    },
    {
      q: "Un opérateur télécoms observe un décalage de 2 microsecondes sur l'heure de ses stations de base synchronisées par GPS, sans perte de satellites. Hypothèse prioritaire ?",
      options: [
        "Un brouillage GNSS qui dégrade la précision de l'heure",
        "Un leurrage GNSS, à confronter à une horloge de référence",
        "Une dérive normale de l'oscillateur local des stations",
        "Une attaque KNOB sur la liaison de synchronisation",
      ],
      answer: 1,
      explain: "Une heure décalée sans perte de satellites évoque un leurrage ; le brouillage ferait perdre le signal plutôt que de décaler l'heure, et un oscillateur asservi au GPS ne dérive pas tant que la référence est suivie. KNOB concerne le Bluetooth.",
    },
    {
      q: "Quelle mesure protège à la fois contre le relais d'une carte NFC et contre le relais d'une clé de voiture ?",
      options: [
        "Le chiffrement AES-128 de l'ensemble des échanges radio",
        "Une authentification mutuelle par défi-réponse",
        "Une mesure du temps d'aller-retour (distance bounding)",
        "La diversification des clés propre à chaque carte",
      ],
      answer: 2,
      explain: "Dans les deux cas, les messages relayés sont authentiques : chiffrement, défi-réponse et clés diversifiées sont transportés tels quels. Seul le délai ajouté par le relais trahit l'attaque.",
    },
    {
      q: "Après BlueBorne, un parc d'objets embarqués sous Linux ancien ne reçoit plus de mises à jour. Quelle mesure compensatoire est la plus pertinente ?",
      options: [
        "Couper le Bluetooth quand il est inutile et isoler les objets",
        "Passer les objets en mode non visible et renommer leur Bluetooth",
        "Imposer l'appairage par comparaison numérique sur chaque objet",
        "Activer les adresses aléatoires (LE Privacy) sur tous les objets",
      ],
      answer: 0,
      explain: "Sans correctif disponible, réduire la surface d'attaque est la seule option ; BlueBorne ne nécessitait ni appairage ni visibilité, et ne dépendait pas de l'adresse.",
    },
  ],
};

export default mod;
