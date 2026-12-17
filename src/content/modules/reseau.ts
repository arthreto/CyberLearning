import type { Module } from '../types';

const mod: Module = {
  id: 'reseau',
  title: 'Réseaux et protocoles',
  tagline: "Comprendre comment circulent les paquets pour comprendre comment on les détourne.",
  description:
    "La plupart des attaques transitent par le réseau, et beaucoup exploitent des protocoles conçus sans aucune notion de sécurité. Ce module part des modèles OSI et TCP/IP, passe par l'adressage et la segmentation, décortique les attaques sur ARP et DNS, explique le scan de ports tel que le voit un attaquant, puis détaille les équipements et protocoles qui protègent le trafic : pare-feu, VLAN, VPN et TLS.",
  category: 'Infrastructure',
  level: 'Débutant',
  icon: 'network',
  accent: '#38bdf8',
  order: 2,
  prerequisites: ['fondamentaux'],
  lessons: [
    // ─────────────────────────────────────────────────────────────
    {
      id: 'osi-tcpip',
      title: 'Modèles OSI et TCP/IP, encapsulation',
      minutes: 12,
      objectives: [
        'Situer un protocole et une attaque dans les couches OSI et TCP/IP',
        "Décrire l'encapsulation d'une requête web, de l'application jusqu'au câble",
        'Comprendre pourquoi les protocoles en clair exposent les identifiants',
      ],
      blocks: [
        {
          type: 'p',
          text: "Le **modèle OSI** découpe la communication réseau en sept couches, chacune rendant un service à la couche du dessus. C'est un modèle de référence pour raisonner ; la pile réellement utilisée sur Internet est **TCP/IP**, qui regroupe ces fonctions en quatre couches.",
        },
        {
          type: 'table',
          head: ['Couche OSI', 'Couche TCP/IP', 'Unité (PDU)', 'Exemples', 'Attaques typiques'],
          rows: [
            ['7 Application', 'Application', 'Données', 'HTTP, DNS, SMTP, SSH', 'Injection SQL, DNS spoofing, phishing'],
            ['6 Présentation', 'Application', 'Données', 'Encodage, compression, TLS (en partie)', 'Attaques sur le chiffrement, désérialisation'],
            ['5 Session', 'Application', 'Données', 'Gestion de session, RPC', 'Vol ou fixation de session'],
            ['4 Transport', 'Transport', 'Segment (TCP) ou datagramme (UDP)', 'TCP, UDP, QUIC', 'SYN flood, scan de ports'],
            ['3 Réseau', 'Internet', 'Paquet', 'IPv4, IPv6, ICMP', 'Usurpation d\'adresse IP, fragmentation'],
            ['2 Liaison', 'Accès réseau', 'Trame', 'Ethernet, Wi-Fi, ARP, 802.1Q', 'ARP spoofing, VLAN hopping, saturation de table MAC'],
            ['1 Physique', 'Accès réseau', 'Bits', 'Câble, fibre, ondes radio', 'Écoute physique, brouillage'],
          ],
        },
        {
          type: 'steps',
          title: "Encapsulation d'une requête HTTPS",
          items: [
            { title: 'Application', text: "Le navigateur produit la requête HTTP, chiffrée par TLS : à partir d'ici, les couches inférieures ne voient que des données opaques." },
            { title: 'Transport', text: "TCP ajoute un en-tête avec le port source (éphémère, par exemple 51514) et le port destination 443, un numéro de séquence et des drapeaux (flags)." },
            { title: 'Réseau', text: "IP ajoute l'adresse source et l'adresse destination ainsi qu'un TTL qui diminue à chaque routeur." },
            { title: 'Liaison', text: "Ethernet ajoute l'adresse MAC source, l'adresse MAC du prochain saut (la passerelle, pas le serveur final) et une somme de contrôle (FCS)." },
            { title: 'Physique', text: "La trame est convertie en signaux électriques, lumineux ou radio. À chaque routeur, l'en-tête de liaison est retiré et reconstruit ; l'en-tête IP, lui, est conservé de bout en bout." },
          ],
        },
        {
          type: 'terms',
          items: [
            { term: 'PDU', def: "Protocol Data Unit : nom de l'unité de données à une couche donnée (trame, paquet, segment)." },
            { term: 'Encapsulation', def: "Ajout successif d'en-têtes par chaque couche lors de l'émission ; la réception les retire dans l'ordre inverse." },
            { term: 'Adresse MAC', def: "Identifiant de 48 bits d'une interface réseau, utilisé uniquement sur le réseau local (couche 2)." },
            { term: 'MTU', def: "Maximum Transmission Unit : taille maximale d'un paquet sur un lien, 1500 octets en Ethernet standard." },
            { term: 'Sniffing', def: "Capture passive du trafic réseau pour en lire le contenu." },
          ],
        },
        {
          type: 'code',
          lang: 'bash',
          caption: "Observer l'encapsulation avec tcpdump (sur votre propre machine ou un réseau que vous administrez)",
          code: `# -n : pas de résolution DNS, -e : afficher l'en-tête Ethernet (adresses MAC)
sudo tcpdump -i eth0 -n -e 'tcp port 443' -c 5

# Afficher le contenu en hexadécimal et ASCII d'un trafic HTTP en clair
sudo tcpdump -i eth0 -n -A 'tcp port 80'

# Enregistrer la capture pour l'ouvrir dans Wireshark
sudo tcpdump -i eth0 -w capture.pcap`,
        },
        {
          type: 'vuln',
          vuln: {
            id: 'reseau-protocoles-en-clair',
            name: 'Protocoles en clair (Telnet, FTP, HTTP, LDAP non chiffré)',
            severity: 'Élevée',
            summary: "Des identifiants ou données sensibles circulent sans chiffrement, lisibles par toute personne capable d'observer le trafic.",
            why: "Ces protocoles datent d'une époque où le réseau était considéré comme de confiance : ils transportent mots de passe et contenus tels quels dans la charge utile.",
            exploit: "L'attaquant se place sur le chemin du trafic (Wi-Fi partagé, poste compromis sur le même segment, ARP spoofing, équipement réseau compromis) et capture le trafic ; les identifiants apparaissent en clair dans la capture.",
            impact: "Vol d'identifiants, notamment de comptes d'administration d'équipements réseau, et lecture ou modification des données échangées.",
            fixes: [
              "Remplacer Telnet par SSH, FTP par SFTP, HTTP par HTTPS avec HSTS, LDAP par LDAPS ou StartTLS obligatoire.",
              "Désactiver les services en clair sur les équipements (`no service telnet`, désactivation du serveur HTTP d'administration).",
              "Imposer la signature et le chiffrement des protocoles internes qui le permettent (signature SMB, signature et channel binding LDAP).",
              "Isoler les interfaces d'administration dans un réseau dédié, même lorsqu'elles sont chiffrées.",
            ],
            detect: "Analyser les flux (NetFlow, Zeek) à la recherche des ports 21, 23, 80, 389 et 110 vers des équipements internes ; une sonde IDS peut alerter sur les authentifications en clair.",
            refs: ['CWE-319 : Cleartext Transmission of Sensitive Information', 'MITRE ATT&CK T1040 : Network Sniffing'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Firesheep, 2010 : le détournement de session à la portée de tous',
          text: "En octobre 2010, l'extension Firefox Firesheep permettait, d'un clic, de capturer les cookies de session de Facebook ou Twitter transmis en HTTP sur un Wi-Fi public, puis de se connecter à la place de la victime. La démonstration a accéléré la généralisation de HTTPS sur l'ensemble des pages, et pas seulement sur la page de connexion.",
        },
        {
          type: 'check',
          question: {
            q: "Un paquet traverse trois routeurs entre un client et un serveur. Quel en-tête est réécrit à chaque saut ?",
            options: ["L'en-tête TCP", "L'en-tête de liaison (Ethernet)", "L'adresse IP de destination", 'Le contenu HTTP'],
            answer: 1,
            explain: "Les adresses MAC n'ont de sens que sur un lien local : chaque routeur reconstruit la trame. Les adresses IP restent celles des extrémités (hors NAT).",
          },
        },
      ],
      keyPoints: [
        "OSI (7 couches) sert à raisonner ; TCP/IP (4 couches) est la pile réellement utilisée.",
        "Chaque couche ajoute son en-tête : l'en-tête Ethernet change à chaque saut, l'en-tête IP est conservé de bout en bout.",
        "Situer une attaque dans une couche aide à choisir la contre-mesure au bon niveau.",
        "Les protocoles en clair exposent les identifiants à quiconque observe le trafic : SSH, HTTPS, LDAPS.",
      ],
      quiz: [
        {
          q: 'À quelle couche OSI appartient ARP ?',
          options: ['Couche 3 (réseau)', 'Couche 4 (transport)', 'Couche 2 (liaison)', 'Couche 7 (application)'],
          answer: 2,
          explain: "ARP fait le lien entre adresse IP et adresse MAC sur un réseau local : il opère à la couche liaison. Il ne traverse pas les routeurs.",
        },
        {
          q: "Quel est le PDU de la couche transport avec TCP ?",
          options: ['Le segment', 'La trame', 'Le paquet', 'Le bit'],
          answer: 0,
          explain: "TCP produit des segments, UDP des datagrammes. Le paquet est l'unité de la couche réseau (IP).",
        },
        {
          q: "Un administrateur gère ses commutateurs en Telnet depuis le réseau des utilisateurs. Quel est le risque principal ?",
          options: [
            "Une lenteur des commutateurs",
            "La capture du mot de passe d'administration par un poste compromis sur le même réseau",
            "Une saturation de la bande passante",
            "Aucun, Telnet est chiffré depuis 2010",
          ],
          answer: 1,
          explain: "Telnet transmet tout en clair, y compris le mot de passe. Un attaquant présent sur le chemin le lit directement dans une capture.",
        },
        {
          q: "Pourquoi l'en-tête TCP d'une connexion HTTPS reste-t-il lisible par un équipement réseau ?",
          options: [
            "Parce que TLS ne chiffre que les en-têtes",
            "Parce que TCP est chiffré avec une clé publique connue",
            "Parce que l'équipement possède la clé du serveur",
            "Parce que TLS chiffre la couche application, au-dessus de TCP",
          ],
          answer: 3,
          explain: "TLS s'insère au-dessus de TCP : les ports et adresses restent visibles, seul le contenu applicatif est chiffré. C'est ce qui permet le routage et le filtrage par port.",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      id: 'adressage-segmentation',
      title: 'Adressage IP, CIDR et segmentation',
      minutes: 15,
      objectives: [
        'Calculer réseau, diffusion et plage d\'hôtes à partir d\'une notation CIDR',
        'Connaître les plages privées et spéciales IPv4 et les spécificités IPv6',
        'Concevoir une segmentation en zones qui limite la propagation',
      ],
      blocks: [
        {
          type: 'p',
          text: "Une adresse IPv4 compte 32 bits, écrits en quatre octets décimaux. La notation **CIDR** `/n` indique combien de bits de gauche désignent le réseau ; les bits restants désignent l'hôte. Ainsi `/24` correspond au masque `255.255.255.0` : 24 bits de réseau, 8 bits d'hôte.",
        },
        {
          type: 'table',
          head: ['CIDR', 'Masque', 'Adresses', 'Hôtes utilisables'],
          rows: [
            ['/30', '255.255.255.252', '4', '2'],
            ['/29', '255.255.255.248', '8', '6'],
            ['/28', '255.255.255.240', '16', '14'],
            ['/27', '255.255.255.224', '32', '30'],
            ['/26', '255.255.255.192', '64', '62'],
            ['/24', '255.255.255.0', '256', '254'],
            ['/16', '255.255.0.0', '65 536', '65 534'],
          ],
        },
        {
          type: 'steps',
          title: 'Calcul pour 192.168.10.77/26',
          items: [
            { title: 'Taille du bloc', text: "Un /26 laisse 6 bits d'hôte, soit 2^6 = 64 adresses. Les réseaux commencent donc à .0, .64, .128, .192." },
            { title: 'Adresse de réseau', text: "77 se trouve entre 64 et 127 : le réseau est `192.168.10.64`." },
            { title: 'Adresse de diffusion', text: "Dernière adresse du bloc : `192.168.10.127`." },
            { title: 'Plage d\'hôtes', text: "De `192.168.10.65` à `192.168.10.126`, soit 62 hôtes." },
          ],
        },
        {
          type: 'widget',
          id: 'subnet-lab',
          caption: 'Saisissez une adresse en notation CIDR et vérifiez vos calculs de réseau, de diffusion et de plage.',
        },
        {
          type: 'table',
          head: ['Plage', 'Usage'],
          rows: [
            ['10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16', 'Adresses privées (RFC 1918), non routées sur Internet, traduites par NAT'],
            ['127.0.0.0/8', 'Boucle locale (loopback)'],
            ['169.254.0.0/16', "Lien local : attribuée automatiquement en l'absence de DHCP (souvent signe de panne)"],
            ['100.64.0.0/10', 'Espace partagé des opérateurs pour le NAT à grande échelle (CGNAT)'],
            ['224.0.0.0/4', 'Multidiffusion (multicast)'],
          ],
        },
        {
          type: 'callout',
          variant: 'warn',
          title: "Le NAT n'est pas un pare-feu",
          text: "Le NAT masque les adresses internes et bloque de fait les connexions entrantes non sollicitées, mais il n'a pas été conçu comme une mesure de sécurité : une redirection de port, une connexion sortante initiée par un malware ou UPnP suffisent à le traverser. Le filtrage doit être explicite.",
        },
        {
          type: 'h',
          text: 'IPv6 : souvent actif, rarement maîtrisé',
        },
        {
          type: 'p',
          text: "IPv6 utilise des adresses de 128 bits, un préfixe `/64` par réseau local et l'autoconfiguration (SLAAC) à partir des annonces de routeur (Router Advertisements). Windows et la plupart des systèmes l'activent par défaut et le **préfèrent à IPv4** quand il est disponible, même dans un réseau où personne ne l'a configuré.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'reseau-ipv6-non-maitrise',
            name: 'IPv6 actif mais non maîtrisé',
            severity: 'Élevée',
            summary: "Les systèmes ont IPv6 activé alors que le réseau n'est ni configuré ni filtré pour IPv6, laissant un attaquant local devenir leur routeur ou leur serveur DNS.",
            why: "Les clients acceptent les annonces de routeur et les réponses DHCPv6 de n'importe quelle machine du segment ; les règles de filtrage et la supervision n'existent souvent qu'en IPv4.",
            exploit: "Un attaquant présent sur le réseau local émet de fausses annonces de routeur ou répond aux requêtes DHCPv6 pour se déclarer serveur DNS. Les machines Windows l'adoptent, et il redirige leurs résolutions de noms vers lui pour intercepter des authentifications.",
            impact: "Interception (adversary-in-the-middle) du trafic et relais d'authentifications NTLM vers d'autres services internes.",
            fixes: [
              "Activer **RA Guard** et **DHCPv6 Guard** sur les commutateurs d'accès pour n'accepter ces messages que depuis les ports des routeurs légitimes.",
              "Si IPv6 n'est pas utilisé, configurer les systèmes pour préférer IPv4 et bloquer DHCPv6 et les annonces de routeur au niveau du pare-feu hôte (Microsoft déconseille la désactivation complète d'IPv6).",
              "Appliquer les mêmes règles de filtrage en IPv6 qu'en IPv4 sur chaque pare-feu.",
              "Imposer la signature SMB et LDAP pour rendre inutile le relais d'authentification.",
            ],
            detect: "Surveiller les annonces de routeur provenant de ports non autorisés (alerte des commutateurs, outil ndpmon) et l'apparition de serveurs DNS IPv6 inattendus dans la configuration des postes.",
            refs: ['MITRE ATT&CK T1557 : Adversary-in-the-Middle', 'RFC 6105 : IPv6 Router Advertisement Guard'],
          },
        },
        {
          type: 'h',
          text: 'Segmenter pour contenir',
        },
        {
          type: 'list',
          items: [
            "Un sous-réseau par zone de confiance : utilisateurs, serveurs, administration, sauvegardes, invités, systèmes industriels, DMZ.",
            "Le routage entre zones passe par un pare-feu qui n'autorise que les flux documentés.",
            "La zone d'administration n'est accessible que depuis des postes d'administration dédiés ou un bastion.",
            "Le plan d'adressage reflète la segmentation : une zone se reconnaît à son préfixe, ce qui simplifie les règles et les alertes.",
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'reseau-admin-expose',
            name: "Interfaces d'administration accessibles depuis le réseau utilisateurs",
            severity: 'Élevée',
            summary: "Les interfaces de gestion des équipements (commutateurs, hyperviseurs, cartes de gestion à distance des serveurs) répondent depuis n'importe quel poste.",
            why: "Les services d'administration écoutent sur toutes les interfaces, et aucun filtrage ne sépare le plan de gestion du réseau de production.",
            exploit: "Depuis un poste compromis, l'attaquant découvre ces interfaces par un simple scan, puis tente des identifiants par défaut, réutilisés ou une faille connue de l'interface web.",
            impact: "Prise de contrôle de l'infrastructure (hyperviseurs, réseau) : chiffrement de toutes les machines virtuelles d'un coup, interception du trafic.",
            fixes: [
              "Placer toutes les interfaces de gestion dans un réseau d'administration dédié, non routé depuis les zones utilisateurs.",
              "Lier les services d'administration à l'interface de gestion uniquement, et filtrer par liste de contrôle d'accès les adresses autorisées.",
              "Passer par un bastion avec MFA et enregistrement des sessions.",
              "Changer tous les identifiants par défaut et mettre à jour les micrologiciels des cartes de gestion (iDRAC, iLO, IPMI).",
            ],
            detect: "Alerter sur toute connexion vers le réseau d'administration provenant d'une autre source que le bastion.",
            refs: ['CWE-1327 : Binding to an Unrestricted IP Address', 'MITRE ATT&CK T1021 : Remote Services'],
          },
        },
        {
          type: 'check',
          question: {
            q: "Combien d'hôtes utilisables contient le réseau 10.20.30.0/27 ?",
            options: ['32', '30', '62', '14'],
            answer: 1,
            explain: "Un /27 laisse 5 bits d'hôte, soit 32 adresses, moins l'adresse de réseau et l'adresse de diffusion : 30 hôtes.",
          },
        },
      ],
      keyPoints: [
        "CIDR /n : n bits de réseau ; hôtes utilisables = 2^(32-n) − 2.",
        "Les plages RFC 1918 ne sont pas routées sur Internet ; le NAT n'est pas un pare-feu.",
        "IPv6 est actif par défaut : il doit être filtré et protégé (RA Guard, DHCPv6 Guard) même s'il n'est pas utilisé.",
        "La segmentation en zones, filtrée entre elles, limite la propagation et protège le plan d'administration.",
      ],
      quiz: [
        {
          q: "Quelle est l'adresse de diffusion du réseau 172.16.5.130/25 ?",
          options: ['172.16.5.127', '172.16.5.128', '172.16.5.254', '172.16.5.255'],
          answer: 3,
          explain: "Un /25 découpe le dernier octet en deux blocs de 128 : .0–.127 et .128–.255. L'adresse .130 est dans le second, dont la diffusion est .255.",
        },
        {
          q: "Un poste obtient l'adresse 169.254.12.7. Qu'en déduisez-vous ?",
          options: [
            "Il n'a pas reçu de réponse DHCP et s'est attribué une adresse de lien local",
            "Il est connecté à Internet par CGNAT",
            "Il est compromis",
            "Il utilise IPv6",
          ],
          answer: 0,
          explain: "La plage 169.254.0.0/16 est auto-attribuée faute de DHCP. C'est un symptôme de panne ou de port mal configuré, pas un signe d'attaque en soi.",
        },
        {
          q: "Pourquoi un réseau 100 % IPv4 « sur le papier » peut-il être exposé à une attaque IPv6 ?",
          options: [
            "Parce que les routeurs convertissent automatiquement IPv4 en IPv6",
            "Parce que les postes ont IPv6 activé et acceptent les annonces de routeur ou DHCPv6 d'un attaquant local",
            "Parce que le NAT ne fonctionne pas en IPv6",
            "Ce n'est pas possible",
          ],
          answer: 1,
          explain: "IPv6 étant actif et préféré par défaut, un attaquant local peut se déclarer routeur ou serveur DNS IPv6. L'absence de configuration ne signifie pas l'absence d'exposition.",
        },
        {
          q: "Quel découpage est le plus pertinent pour contenir un ransomware ?",
          options: [
            "Un /16 unique pour tout le siège",
            "Un sous-réseau par étage du bâtiment, sans filtrage entre eux",
            "Des zones par niveau de confiance (utilisateurs, serveurs, administration, sauvegardes) filtrées entre elles",
            "Un sous-réseau par système d'exploitation",
          ],
          answer: 2,
          explain: "Ce qui contient une propagation, c'est le filtrage entre zones de confiance. Découper sans filtrer ne change rien au risque.",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      id: 'arp-dns',
      title: 'ARP et DNS : des protocoles de confiance, cibles d\'attaque',
      minutes: 18,
      objectives: [
        "Expliquer pourquoi ARP et DNS sont vulnérables par conception",
        "Comprendre le mécanisme de l'ARP spoofing, de l'empoisonnement de cache DNS et du tunneling DNS",
        'Mettre en place les contre-mesures et les détections correspondantes',
      ],
      blocks: [
        {
          type: 'p',
          text: "Pour envoyer une trame à une adresse IP du réseau local, une machine doit connaître l'adresse MAC correspondante. Elle la demande par **ARP** en diffusion : « qui a 192.168.1.1 ? ». La réponse n'est jamais authentifiée, et la plupart des systèmes acceptent même des réponses qu'ils n'ont pas demandées (gratuitous ARP).",
        },
        {
          type: 'steps',
          title: "Mécanisme de l'ARP spoofing",
          items: [
            { title: 'Position', text: "L'attaquant est connecté au même segment de couche 2 que ses victimes (même VLAN)." },
            { title: 'Empoisonnement', text: "Il envoie en continu des réponses ARP affirmant que l'adresse IP de la passerelle correspond à sa propre adresse MAC, et l'inverse à la passerelle pour la victime." },
            { title: 'Interception', text: "Les deux parties mettent à jour leur cache ARP : leur trafic passe désormais par l'attaquant, qui le relaie pour rester invisible." },
            { title: 'Exploitation', text: "Il lit le trafic en clair, modifie des réponses ou tente de rétrograder des connexions chiffrées mal protégées." },
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'reseau-arp-spoofing',
            name: 'ARP spoofing (empoisonnement de cache ARP)',
            severity: 'Élevée',
            summary: "Un attaquant du réseau local associe son adresse MAC à l'adresse IP d'une autre machine, en général la passerelle, pour intercepter le trafic.",
            why: "ARP ne prévoit aucune authentification et les systèmes acceptent les réponses non sollicitées ; le dernier message reçu fait foi.",
            exploit: "En falsifiant les associations IP-MAC chez la victime et la passerelle, l'attaquant s'insère au milieu de leurs échanges et relaie le trafic après l'avoir lu ou modifié.",
            impact: "Interception et modification du trafic non chiffré, vol d'identifiants, déni de service si le trafic n'est pas relayé.",
            fixes: [
              "Activer **DHCP snooping** puis **Dynamic ARP Inspection** (DAI) sur les commutateurs : les réponses ARP sont comparées aux baux DHCP légitimes.",
              "Authentifier les équipements à l'accès réseau (802.1X) et limiter le nombre d'adresses MAC par port (port security).",
              "Chiffrer et authentifier les flux de bout en bout (TLS, SSH, signature SMB) : l'interception ne livre alors que du trafic illisible.",
              "Réduire la taille des segments de couche 2 pour limiter le nombre de victimes potentielles.",
            ],
            detect: "Alerte sur une même adresse MAC revendiquant plusieurs adresses IP, ou sur un changement de l'adresse MAC de la passerelle (arpwatch, Zeek, journaux DAI des commutateurs).",
            example: {
              lang: 'bash',
              bad: `# Cache ARP d'un poste empoisonné : la passerelle (.1) et une autre machine (.23)
# partagent la même adresse MAC, celle de l'attaquant
$ ip neigh show
192.168.1.1  dev eth0 lladdr 3c:52:82:aa:bb:cc REACHABLE
192.168.1.23 dev eth0 lladdr 3c:52:82:aa:bb:cc REACHABLE`,
              good: `! Commutateur Cisco : DHCP snooping puis inspection ARP sur le VLAN 10
ip dhcp snooping
ip dhcp snooping vlan 10
ip arp inspection vlan 10
interface GigabitEthernet1/0/48
 description Lien vers le routeur
 ip dhcp snooping trust
 ip arp inspection trust`,
            },
            refs: ['MITRE ATT&CK T1557.002 : ARP Cache Poisoning', 'CWE-290 : Authentication Bypass by Spoofing'],
          },
        },
        {
          type: 'h',
          text: 'DNS : la résolution de noms',
        },
        {
          type: 'p',
          text: "Le poste interroge un **résolveur récursif** (celui de l'entreprise ou du fournisseur d'accès). Celui-ci interroge successivement un serveur racine, le serveur du domaine de premier niveau (`.fr`), puis le serveur **faisant autorité** pour le domaine, et met la réponse en cache pendant la durée indiquée par le TTL. Historiquement, ces échanges passent en UDP sur le port 53, sans authentification de la réponse.",
        },
        {
          type: 'terms',
          items: [
            { term: 'Résolveur récursif', def: "Serveur DNS qui effectue toute la résolution pour le compte des clients et conserve les réponses en cache." },
            { term: 'Serveur faisant autorité', def: "Serveur qui détient officiellement les enregistrements d'un domaine." },
            { term: 'TTL (DNS)', def: "Durée, en secondes, pendant laquelle une réponse peut être conservée en cache." },
            { term: 'DNSSEC', def: "Extension qui signe les enregistrements DNS, permettant au résolveur de vérifier leur authenticité et leur intégrité." },
            { term: 'DoH / DoT', def: "DNS over HTTPS / DNS over TLS : chiffrement de la requête entre le client et le résolveur, sans authentifier la réponse de bout en bout." },
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'reseau-dns-cache-poisoning',
            name: 'Empoisonnement de cache DNS',
            severity: 'Critique',
            summary: "Un attaquant fait accepter à un résolveur une fausse réponse DNS, qui est ensuite servie à tous ses clients pendant la durée du TTL.",
            why: "En DNS classique, le résolveur accepte la première réponse dont l'identifiant de transaction (16 bits), le port et la question correspondent ; rien ne prouve qu'elle vient du serveur faisant autorité.",
            exploit: "L'attaquant provoque une requête du résolveur puis l'inonde de fausses réponses en essayant de deviner l'identifiant et le port avant l'arrivée de la vraie réponse. La technique de Kaminsky (2008) permettait de recommencer sans attendre l'expiration du cache, en interrogeant des sous-domaines inexistants.",
            impact: "Redirection de tous les utilisateurs d'un résolveur vers un serveur contrôlé par l'attaquant : phishing indétectable à l'œil, interception de messagerie, distribution de logiciels malveillants.",
            fixes: [
              "Utiliser un résolveur à jour qui randomise le port source (RFC 5452) en plus de l'identifiant de transaction.",
              "Activer la **validation DNSSEC** sur les résolveurs et signer ses propres zones.",
              "Restreindre la récursion aux seuls clients internes : un résolveur ouvert sur Internet est une cible et un amplificateur de DDoS.",
              "Protéger les comptes chez le bureau d'enregistrement (MFA, verrouillage du domaine), car détourner la délégation est encore plus efficace que l'empoisonnement.",
            ],
            detect: "Surveiller les réponses DNS au contenu inattendu pour vos domaines critiques, les pics de réponses ne correspondant à aucune requête, et les échecs de validation DNSSEC.",
            refs: ['CVE-2008-1447 : faille de Kaminsky', 'CWE-345 : Insufficient Verification of Data Authenticity', 'RFC 4033 à 4035 : DNSSEC'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'La faille Kaminsky, 2008',
          text: "Le chercheur Dan Kaminsky a montré qu'un résolveur pouvait être empoisonné en quelques secondes. Fait rare, les éditeurs de serveurs DNS ont publié un correctif coordonné le même jour, en juillet 2008 : la randomisation du port source, qui porte l'espace à deviner de 16 bits à environ 32 bits. La faille a relancé le déploiement de DNSSEC, seule protection cryptographique réelle.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'reseau-dns-tunneling',
            name: 'Tunneling DNS (exfiltration et canal de commande)',
            severity: 'Élevée',
            summary: "Un logiciel malveillant encode des données dans des requêtes DNS vers un domaine contrôlé par l'attaquant, pour exfiltrer ou recevoir des ordres malgré le filtrage.",
            why: "Le DNS est presque toujours autorisé en sortie, et les requêtes internes finissent par atteindre le serveur faisant autorité de l'attaquant via la récursion normale.",
            exploit: "Les données sont découpées et encodées dans des sous-domaines (`<données>.exfil.example`) ; les réponses, souvent en enregistrements TXT, transportent les commandes. Le débit est faible mais suffisant pour des identifiants ou un canal de contrôle.",
            impact: "Fuite de données et maintien d'un canal de commande et de contrôle qui contourne proxy et pare-feu.",
            fixes: [
              "Imposer les résolveurs internes : bloquer le port 53 sortant (UDP et TCP) pour toute autre source.",
              "Encadrer DoH : bloquer les résolveurs DoH publics connus ou les configurer par stratégie pour que les navigateurs utilisent le résolveur d'entreprise.",
              "Filtrer au niveau du résolveur avec une RPZ (Response Policy Zone) alimentée en domaines malveillants et récents.",
              "Journaliser toutes les requêtes DNS et les conserver pour l'investigation.",
            ],
            detect: "Rechercher les sous-domaines longs et à forte entropie, un nombre anormal de sous-domaines uniques pour un même domaine, une proportion élevée de requêtes TXT ou NULL, et des volumes DNS inhabituels par machine.",
            refs: ['MITRE ATT&CK T1071.004 : Application Layer Protocol: DNS', 'MITRE ATT&CK T1048 : Exfiltration Over Alternative Protocol'],
          },
        },
        {
          type: 'check',
          question: {
            q: "DoH est activé sur tous les postes vers un résolveur public. Quel est l'effet pour l'équipe de sécurité de l'entreprise ?",
            options: [
              "Le tunneling DNS devient impossible",
              "Les requêtes DNS échappent aux journaux et au filtrage du résolveur d'entreprise",
              "DNSSEC est automatiquement activé",
              "L'ARP spoofing devient impossible",
            ],
            answer: 1,
            explain: "Le trafic DNS est chiffré vers un tiers : le résolveur interne ne le voit plus, et sa journalisation et sa RPZ deviennent inopérantes. DoH protège la vie privée du client, pas l'entreprise.",
          },
        },
      ],
      keyPoints: [
        "ARP n'authentifie rien : DHCP snooping + Dynamic ARP Inspection, et du chiffrement de bout en bout.",
        "Un cache DNS empoisonné redirige tous les clients d'un résolveur ; ports source aléatoires et DNSSEC sont les parades.",
        "Le DNS sortant est un canal d'exfiltration : imposer les résolveurs internes et analyser les requêtes.",
        "DoH et DoT chiffrent la requête vers le résolveur mais n'authentifient pas les données comme DNSSEC.",
      ],
      quiz: [
        {
          q: "Quelle fonction de commutateur s'appuie sur les baux DHCP pour rejeter les réponses ARP falsifiées ?",
          options: ['Port mirroring', 'Spanning Tree', 'Dynamic ARP Inspection', 'Link aggregation'],
          answer: 2,
          explain: "DAI compare chaque réponse ARP à la table construite par DHCP snooping. Les autres fonctions n'ont aucun rôle de sécurité ARP.",
        },
        {
          q: "Qu'apporte DNSSEC que la randomisation du port source n'apporte pas ?",
          options: [
            "Le chiffrement des requêtes DNS",
            "Une preuve cryptographique de l'authenticité des enregistrements",
            "Une résolution plus rapide",
            "La protection contre le tunneling DNS",
          ],
          answer: 1,
          explain: "La randomisation rend la falsification plus difficile à deviner ; DNSSEC la rend détectable par signature. DNSSEC ne chiffre rien : c'est le rôle de DoH et DoT.",
        },
        {
          q: "Un analyste voit un poste émettre 40 000 requêtes vers des sous-domaines uniques et longs de `cdn-sync-update.net` en une heure. Hypothèse la plus probable ?",
          options: [
            "Un tunneling DNS d'exfiltration ou de commande",
            "Une mise à jour légitime d'un CDN",
            "Un empoisonnement de cache",
            "Un ARP spoofing",
          ],
          answer: 0,
          explain: "Un grand nombre de sous-domaines uniques à forte entropie sous un même domaine est la signature typique du tunneling. Un CDN légitime ne génère pas des milliers de noms uniques depuis un seul poste.",
        },
        {
          q: "Pourquoi l'ARP spoofing ne fonctionne-t-il pas depuis Internet contre un réseau d'entreprise ?",
          options: [
            "Parce que les pare-feu bloquent ARP",
            "Parce qu'ARP est chiffré sur Internet",
            "Parce que les adresses MAC sont secrètes",
            "Parce qu'ARP est limité au segment local et ne traverse pas les routeurs",
          ],
          answer: 3,
          explain: "ARP opère en couche 2, dans un seul domaine de diffusion. L'attaquant doit d'abord disposer d'un pied sur le réseau local (poste compromis, prise réseau, Wi-Fi).",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      id: 'tcp-udp-scan',
      title: 'TCP, UDP, ports et scan',
      minutes: 16,
      objectives: [
        'Décrire la poignée de main TCP et la différence avec UDP',
        "Interpréter les états de port renvoyés par nmap (open, closed, filtered)",
        'Réduire et surveiller la surface exposée',
      ],
      blocks: [
        {
          type: 'p',
          text: "**TCP** établit une connexion fiable par une poignée de main en trois temps (three-way handshake) : le client envoie `SYN`, le serveur répond `SYN-ACK`, le client confirme par `ACK`. **UDP** envoie des datagrammes sans connexion ni accusé de réception : plus léger, mais impossible de savoir si un port UDP silencieux est ouvert ou filtré.",
        },
        {
          type: 'table',
          head: ['Port', 'Service', 'Remarque de sécurité'],
          rows: [
            ['22/tcp', 'SSH', 'Authentification par clé, jamais exposé sans filtrage'],
            ['53/udp et tcp', 'DNS', 'Résolveur ouvert = amplificateur de DDoS'],
            ['80, 443/tcp', 'HTTP, HTTPS', 'Seule exposition normale pour un site web'],
            ['88/tcp', 'Kerberos', 'Présence = contrôleur de domaine Active Directory'],
            ['139, 445/tcp', 'SMB', 'Ne doit jamais être exposé sur Internet'],
            ['161/udp', 'SNMP', 'Communauté « public » par défaut = fuite de configuration'],
            ['3389/tcp', 'RDP', 'Cible majeure de force brute et de failles'],
            ['502/tcp', 'Modbus', "Protocole industriel sans authentification"],
          ],
        },
        {
          type: 'h',
          text: 'Comment un scanner déduit l\'état d\'un port',
        },
        {
          type: 'table',
          head: ['Réponse au SYN', 'État nmap', 'Signification'],
          rows: [
            ['SYN-ACK', 'open', 'Un service écoute et accepte les connexions'],
            ['RST', 'closed', "L'hôte est joignable mais aucun service n'écoute"],
            ['Aucune réponse', 'filtered', 'Un pare-feu supprime le paquet silencieusement'],
            ['ICMP « destination unreachable » (type 3, code 1, 2, 3, 9, 10 ou 13)', 'filtered', 'Un équipement rejette explicitement le paquet'],
            ['(UDP) aucune réponse', 'open|filtered', "Impossible de distinguer un service muet d'un filtrage"],
          ],
        },
        {
          type: 'widget',
          id: 'port-scan-lab',
          caption: "Envoyez des sondes SYN sur un hôte simulé et observez comment les réponses se traduisent en états open, closed ou filtered.",
        },
        {
          type: 'code',
          lang: 'bash',
          caption: 'Commandes nmap courantes (uniquement sur un périmètre que vous êtes autorisé à tester)',
          code: `# Scan SYN (semi-ouvert) des 1024 premiers ports, sans ping préalable
sudo nmap -sS -Pn -p 1-1024 10.0.0.0/24

# Scan UDP des 50 ports UDP les plus courants (lent par nature)
sudo nmap -sU --top-ports 50 10.0.0.5

# Détection des versions et scripts par défaut sur des ports précis
nmap -sV -sC -p 22,80,443 10.0.0.5

# Enregistrer les résultats dans les trois formats (normal, XML, grepable)
sudo nmap -sS -p- -oA scan-serveurs 10.0.0.5`,
        },
        {
          type: 'callout',
          variant: 'warn',
          title: 'Autorisation obligatoire',
          text: "Scanner un réseau qui ne vous appartient pas peut être assimilé à une tentative d'accès frauduleux (articles 323-1 et suivants du Code pénal) et déclenche souvent une réaction de l'équipe de sécurité visée. Ne scannez que vos propres systèmes ou un périmètre défini par une autorisation écrite.",
        },
        {
          type: 'terms',
          items: [
            { term: 'Three-way handshake', def: "Échange SYN, SYN-ACK, ACK qui établit une connexion TCP." },
            { term: 'Scan SYN (semi-ouvert)', def: "Le scanner envoie SYN et, sur SYN-ACK, répond RST au lieu d'ACK : la connexion n'est jamais complètement établie." },
            { term: 'Port éphémère', def: "Port source temporaire attribué par le système client pour une connexion sortante (49152 à 65535 sous Windows)." },
            { term: 'Banner grabbing', def: "Lecture de la bannière qu'un service affiche à la connexion pour en déduire le logiciel et sa version." },
            { term: 'SYN cookies', def: "Technique qui encode l'état d'une connexion en attente dans le numéro de séquence, pour ne pas réserver de mémoire avant le ACK final." },
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'reseau-services-exposes',
            name: "Services d'administration exposés sur Internet (RDP, SMB, SSH)",
            severity: 'Critique',
            summary: "Des services de bureau à distance, de partage de fichiers ou d'administration répondent directement depuis Internet.",
            why: "Une redirection de port ajoutée « temporairement », une règle de pare-feu trop large ou une instance cloud créée avec une politique ouverte par défaut.",
            exploit: "Des robots balaient en permanence tout l'espace IPv4 ; un service exposé est découvert en quelques heures, puis visé par la force brute ou par des failles connues comme BlueKeep (CVE-2019-0708) sur RDP ou EternalBlue sur SMB.",
            impact: "Accès initial direct, privilégié par les groupes de ransomware et les courtiers d'accès initial.",
            fixes: [
              "Ne jamais exposer RDP ni SMB sur Internet : passer par un VPN ou une passerelle d'accès avec MFA.",
              "Appliquer une politique de pare-feu « tout refuser » en entrée, avec des exceptions documentées et limitées dans le temps.",
              "Pour SSH, si l'exposition est nécessaire : authentification par clé uniquement (`PasswordAuthentication no`), pas de connexion root, filtrage des adresses sources.",
              "Surveiller sa surface externe en continu (scan périodique de ses propres plages, moteurs de type Shodan).",
            ],
            detect: "Rafales d'échecs d'authentification (Windows 4625, journaux sshd), connexions réussies depuis des pays ou hébergeurs inhabituels, apparition d'un port inattendu lors du scan externe périodique.",
            refs: ['MITRE ATT&CK T1133 : External Remote Services', 'MITRE ATT&CK T1110 : Brute Force', 'CVE-2019-0708 : BlueKeep'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'reseau-syn-flood',
            name: 'SYN flood (épuisement des connexions TCP)',
            severity: 'Moyenne',
            summary: "Un flot de paquets SYN, souvent avec des adresses sources usurpées, remplit la file des connexions en attente du serveur.",
            why: "À chaque SYN, le serveur réserve des ressources et attend un ACK qui ne viendra jamais ; la file d'attente a une taille finie.",
            exploit: "L'attaquant envoie des SYN plus vite que le serveur ne libère les connexions à moitié ouvertes, généralement depuis un botnet, jusqu'à ce que les clients légitimes ne puissent plus se connecter.",
            impact: "Déni de service : le service est indisponible alors que la bande passante n'est pas forcément saturée.",
            fixes: [
              "Activer les SYN cookies sur les serveurs exposés (`net.ipv4.tcp_syncookies = 1` sous Linux).",
              "Limiter le débit de SYN par source sur le pare-feu ou l'équilibreur de charge.",
              "Recourir à un service anti-DDoS ou à un CDN qui absorbe les attaques volumétriques en amont.",
            ],
            detect: "Nombre élevé de connexions à l'état SYN_RECV (`ss -tan state syn-recv`), alertes de l'équilibreur de charge, hausse des SYN sans ACK correspondant.",
            example: {
              lang: 'bash',
              bad: `# SYN cookies désactivés : la file se remplit et le service tombe
$ sysctl net.ipv4.tcp_syncookies
net.ipv4.tcp_syncookies = 0`,
              good: `# /etc/sysctl.d/90-tcp-hardening.conf
net.ipv4.tcp_syncookies = 1
net.ipv4.tcp_max_syn_backlog = 4096
net.ipv4.tcp_synack_retries = 2
# Appliquer sans redémarrer
# sudo sysctl --system`,
            },
            refs: ['CWE-400 : Uncontrolled Resource Consumption', 'MITRE ATT&CK T1499.001 : OS Exhaustion Flood'],
          },
        },
      ],
      keyPoints: [
        "TCP : SYN, SYN-ACK, ACK. UDP : sans connexion, d'où l'état ambigu open|filtered.",
        "SYN-ACK = open, RST = closed, silence ou ICMP unreachable = filtered.",
        "RDP et SMB ne doivent jamais être exposés sur Internet ; passer par un accès avec MFA.",
        "Les SYN cookies protègent la file de connexions contre le SYN flood.",
        "Scanner exige une autorisation écrite sur le périmètre visé.",
      ],
      quiz: [
        {
          q: "Un scan SYN sur le port 8080 reçoit un paquet RST. Quel état nmap affiche-t-il ?",
          options: ['open', 'filtered', 'open|filtered', 'closed'],
          answer: 3,
          explain: "Un RST signifie que l'hôte répond mais qu'aucun service n'écoute : closed. Un pare-feu qui supprime le paquet aurait donné filtered.",
        },
        {
          q: "Pourquoi un scan UDP affiche-t-il souvent open|filtered ?",
          options: [
            "Parce qu'UDP ne répond pas toujours, même quand un service écoute, et qu'un pare-feu silencieux produit le même résultat",
            "Parce que nmap ne sait pas envoyer de paquets UDP",
            "Parce que tous les ports UDP sont ouverts par défaut",
            "Parce qu'UDP utilise une poignée de main en trois temps",
          ],
          answer: 0,
          explain: "Sans réponse, impossible de distinguer un service muet d'un filtrage. Seul un ICMP port unreachable permet de conclure à closed.",
        },
        {
          q: "Un audit externe révèle le port 3389 ouvert sur une adresse publique de l'entreprise. Quelle action prioritaire ?",
          options: [
            "Changer le port RDP pour 33890",
            "Fermer l'exposition et rendre l'accès possible uniquement via un VPN ou une passerelle avec MFA",
            "Activer un mot de passe plus long sur le compte administrateur",
            "Ajouter une bannière d'avertissement légal",
          ],
          answer: 1,
          explain: "Changer de port ne fait que retarder la découverte de quelques minutes. Il faut supprimer l'exposition directe et imposer la MFA.",
        },
        {
          q: "Quel mécanisme permet à un serveur de résister à un SYN flood sans réserver de mémoire pour chaque SYN ?",
          options: ['Le NAT', 'Le scan SYN', 'Les SYN cookies', 'Le protocole UDP'],
          answer: 2,
          explain: "Les SYN cookies encodent l'état dans le numéro de séquence du SYN-ACK : le serveur ne crée la connexion qu'à réception d'un ACK valide.",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      id: 'parefeu-vlan-vpn-tls',
      title: 'Pare-feu, VLAN, VPN et chiffrement en transit',
      minutes: 18,
      objectives: [
        "Écrire une politique de pare-feu « tout refuser par défaut »",
        "Comprendre et empêcher le VLAN hopping",
        'Choisir une technologie de VPN et protéger les équipements VPN exposés',
        'Situer le rôle de TLS dans la protection du trafic',
      ],
      blocks: [
        {
          type: 'p',
          text: "Un **pare-feu (firewall)** filtre le trafic selon des règles. Un pare-feu **sans état** (stateless) juge chaque paquet isolément ; un pare-feu **à état** (stateful) suit les connexions et laisse passer automatiquement les réponses ; un pare-feu de nouvelle génération (NGFW) identifie aussi l'application et l'utilisateur. Les règles sont évaluées dans l'ordre : la première qui correspond s'applique.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'reseau-regle-permissive',
            name: 'Règle de pare-feu trop permissive (any-any)',
            severity: 'Élevée',
            summary: "Une règle autorise tout trafic (toute source, toute destination, tout port), ou la politique par défaut est « accepter ».",
            why: "Règles ajoutées en urgence pour résoudre un incident de production et jamais retirées ; absence de revue périodique ; politique par défaut laissée à « accept ».",
            exploit: "L'attaquant n'a rien à contourner : depuis un point d'entrée quelconque, il atteint tous les services que la règle couvre.",
            impact: "Le pare-feu n'apporte plus aucune protection sur le périmètre concerné, tout en donnant une fausse impression de sécurité.",
            fixes: [
              "Politique par défaut « refuser » en entrée et en sortie, puis autoriser explicitement chaque flux nécessaire.",
              "Exiger pour chaque règle un propriétaire, une justification et une date de revue.",
              "Revoir les règles au moins une fois par an et supprimer celles qui n'ont reçu aucun trafic (compteurs de correspondance).",
              "Journaliser les refus et les règles larges pour détecter les usages imprévus.",
            ],
            detect: "Analyse automatique de la configuration (règles any, règles masquées par d'autres, règles sans trafic) ; comparaison des flux observés avec la matrice de flux autorisés.",
            example: {
              lang: 'nft',
              bad: `table inet filter {
  chain input {
    type filter hook input priority 0; policy accept;
  }
}`,
              good: `table inet filter {
  chain input {
    type filter hook input priority 0; policy drop;
    ct state established,related accept
    ct state invalid drop
    iif "lo" accept
    # SSH uniquement depuis le réseau d'administration
    ip saddr 10.10.99.0/24 tcp dport 22 accept
    tcp dport { 80, 443 } accept
    log prefix "nft-drop " counter drop
  }
}`,
            },
            refs: ['CWE-284 : Improper Access Control', 'CIS Controls v8 : contrôle 4.4 (pare-feu sur les serveurs)'],
          },
        },
        {
          type: 'h',
          text: 'VLAN : séparer sur un même équipement',
        },
        {
          type: 'p',
          text: "Un **VLAN** (norme IEEE 802.1Q) crée plusieurs réseaux de couche 2 isolés sur les mêmes commutateurs. Les ports d'accès appartiennent à un seul VLAN ; les liens **trunk** entre commutateurs transportent plusieurs VLAN en ajoutant une étiquette (tag) à chaque trame. Le VLAN natif d'un trunk circule sans étiquette.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'reseau-vlan-hopping',
            name: 'VLAN hopping (saut de VLAN)',
            severity: 'Moyenne',
            summary: "Un attaquant connecté à un port d'accès fait passer du trafic dans un VLAN auquel il ne devrait pas avoir accès.",
            why: "Deux erreurs de configuration : un port utilisateur qui accepte de négocier un trunk (DTP), ou un VLAN natif identique au VLAN de l'utilisateur sur les trunks.",
            exploit: "**Switch spoofing** : la machine de l'attaquant se présente comme un commutateur et négocie un trunk, ce qui lui donne accès à tous les VLAN. **Double étiquetage** : il envoie une trame avec deux étiquettes ; le premier commutateur retire celle du VLAN natif et transmet la trame, qui arrive dans le VLAN cible (attaque à sens unique).",
            impact: "Contournement de la segmentation : accès au VLAN d'administration ou des serveurs depuis un port utilisateur.",
            fixes: [
              "Forcer les ports utilisateurs en mode accès et désactiver la négociation DTP (`switchport mode access`, `switchport nonegotiate`).",
              "Utiliser comme VLAN natif un VLAN dédié et inutilisé, ou étiqueter aussi le VLAN natif (`vlan dot1q tag native`).",
              "Limiter explicitement les VLAN autorisés sur chaque trunk.",
              "Désactiver les ports inutilisés et les placer dans un VLAN « parking » isolé.",
            ],
            detect: "Alerte sur un changement d'état de port d'accès vers trunk, sur des trames DTP reçues sur des ports utilisateurs et sur des trames doublement étiquetées.",
            example: {
              lang: 'cisco',
              bad: `interface GigabitEthernet1/0/10
 description Poste utilisateur
 switchport mode dynamic desirable`,
              good: `interface GigabitEthernet1/0/10
 description Poste utilisateur
 switchport mode access
 switchport access vlan 20
 switchport nonegotiate
 spanning-tree bpduguard enable
!
interface GigabitEthernet1/0/48
 description Trunk vers le cœur de réseau
 switchport mode trunk
 switchport trunk native vlan 999
 switchport trunk allowed vlan 10,20,30
 switchport nonegotiate`,
            },
            refs: ['IEEE 802.1Q', 'MITRE ATT&CK T1599 : Network Boundary Bridging'],
          },
        },
        {
          type: 'h',
          text: 'VPN : protéger le trafic sur un réseau non maîtrisé',
        },
        {
          type: 'table',
          head: ['Technologie', 'Principe', 'Points d\'attention'],
          rows: [
            ['IPsec (IKEv2)', 'Chiffrement au niveau IP, standard des liaisons site à site', 'Configuration complexe ; bannir les suites obsolètes et IKEv1 en mode agressif'],
            ['WireGuard', 'Protocole récent, code réduit, cryptographie moderne fixe', 'Pas de négociation d\'algorithmes ; gestion des clés à organiser'],
            ['VPN TLS (SSL VPN)', 'Tunnel dans HTTPS, traverse facilement les réseaux filtrés', "Les passerelles sont parmi les équipements les plus attaqués d'Internet"],
          ],
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Ivanti Connect Secure, janvier 2024',
          text: "Deux failles enchaînées, **CVE-2023-46805** (contournement d'authentification) et **CVE-2024-21887** (injection de commande), ont permis la prise de contrôle à distance de passerelles VPN Ivanti, exploitées avant la publication des correctifs. La CISA a publié la directive d'urgence ED 24-01 imposant aux agences fédérales des mesures immédiates. Fortinet, Pulse Secure ou Citrix ont connu des épisodes comparables : l'équipement censé protéger l'accès est devenu la porte d'entrée.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'reseau-passerelle-vpn-vulnerable',
            name: 'Passerelle VPN exposée non corrigée',
            severity: 'Critique',
            summary: "L'équipement d'accès distant, exposé à Internet par nature, présente une faille connue et exploitée.",
            why: "Ces équipements sont considérés comme des « boîtes noires » rarement mises à jour, alors qu'ils sont accessibles à tous et donnent accès au réseau interne.",
            exploit: "Dès la publication d'une faille, les attaquants balaient Internet pour identifier les passerelles vulnérables, exécutent du code sur l'équipement, volent les sessions et identifiants VPN, puis rebondissent vers l'intérieur.",
            impact: "Accès direct au réseau interne, vol d'identifiants de nombreux utilisateurs, persistance difficile à détecter sur un équipement sans EDR.",
            fixes: [
              "Suivre les avis de sécurité de l'éditeur et du CERT-FR, et corriger sous quelques jours toute faille inscrite au catalogue KEV.",
              "Ne jamais exposer l'interface d'administration de la passerelle sur Internet.",
              "Imposer la MFA et des certificats machine pour l'accès VPN.",
              "Envoyer les journaux de la passerelle vers le SIEM et utiliser les outils de vérification d'intégrité fournis par l'éditeur après chaque alerte.",
              "Envisager le remplacement par un accès Zero Trust qui n'expose pas un équipement unique au réseau interne.",
            ],
            detect: "Vérifications d'intégrité de l'éditeur, connexions VPN simultanées d'un même compte depuis plusieurs pays, trafic sortant inhabituel depuis la passerelle elle-même.",
            refs: ['CVE-2023-46805', 'CVE-2024-21887', 'CVE-2018-13379 : FortiOS SSL VPN', 'MITRE ATT&CK T1190 : Exploit Public-Facing Application'],
          },
        },
        {
          type: 'h',
          text: 'TLS : le chiffrement de transit par défaut',
        },
        {
          type: 'p',
          text: "TLS chiffre et authentifie les échanges applicatifs (HTTPS, SMTPS, LDAPS). Exigez au minimum TLS 1.2, privilégiez TLS 1.3, activez HSTS sur les sites web et utilisez le TLS mutuel (mTLS), où le client présente aussi un certificat, entre services internes. Le fonctionnement détaillé de TLS est traité dans le module Cryptographie appliquée ; les réseaux sans fil (WPA2, WPA3 et leurs attaques) font l'objet d'un module dédié.",
        },
        {
          type: 'terms',
          items: [
            { term: 'Pare-feu à état (stateful)', def: "Pare-feu qui suit l'état des connexions et autorise automatiquement le trafic de retour d'une connexion autorisée." },
            { term: 'DMZ', def: "Zone démilitarisée : réseau intermédiaire qui héberge les services exposés à Internet, isolé du réseau interne." },
            { term: 'Trunk', def: "Lien entre commutateurs transportant plusieurs VLAN grâce à l'étiquetage 802.1Q." },
            { term: 'HSTS', def: "HTTP Strict Transport Security : en-tête qui impose au navigateur de n'utiliser que HTTPS pour un domaine." },
            { term: 'mTLS', def: "TLS mutuel : les deux extrémités s'authentifient par certificat." },
          ],
        },
        {
          type: 'check',
          question: {
            q: "Sur un pare-feu, la règle 1 autorise « any vers 10.0.5.0/24 port 443 » et la règle 2 refuse « 192.0.2.50 vers any ». L'adresse 192.0.2.50 tente une connexion vers 10.0.5.10:443. Que se passe-t-il ?",
            options: [
              "Refusée, car les refus sont prioritaires",
              "Acceptée, car la règle 1 correspond en premier",
              "Refusée, car la règle la plus précise l'emporte",
              "Le pare-feu demande une confirmation",
            ],
            answer: 1,
            explain: "Les règles sont évaluées dans l'ordre et la première correspondance s'applique. Pour bloquer cette source, la règle de refus doit être placée avant.",
          },
        },
      ],
      keyPoints: [
        "Politique « tout refuser » par défaut, règles ordonnées, chaque règle justifiée et revue.",
        "VLAN hopping : ports d'accès sans DTP, VLAN natif dédié et inutilisé, VLAN autorisés limités sur les trunks.",
        "Les passerelles VPN exposées sont des cibles prioritaires : correction rapide, MFA, administration non exposée.",
        "TLS 1.2 minimum, TLS 1.3 de préférence, HSTS pour le web et mTLS entre services.",
      ],
      quiz: [
        {
          q: "Quelle configuration empêche le switch spoofing sur un port utilisateur ?",
          options: [
            "`switchport mode dynamic auto`",
            "Un VLAN natif égal au VLAN utilisateur",
            "`switchport mode access` et `switchport nonegotiate`",
            "L'activation du Spanning Tree",
          ],
          answer: 2,
          explain: "Un port forcé en mode accès sans DTP ne peut pas devenir trunk. Le mode dynamic auto, lui, accepte de négocier un trunk si l'autre extrémité le demande.",
        },
        {
          q: "Quelle différence principale entre un pare-feu sans état et un pare-feu à état ?",
          options: [
            "Le pare-feu à état suit les connexions et autorise automatiquement le trafic de retour",
            "Le pare-feu sans état chiffre le trafic",
            "Le pare-feu à état ne fonctionne qu'en IPv6",
            "Il n'y a aucune différence pratique",
          ],
          answer: 0,
          explain: "Un pare-feu sans état exige des règles explicites pour les réponses, souvent trop larges (ports éphémères). Le suivi d'état rend les règles plus strictes et plus simples.",
        },
        {
          q: "Une faille critique de votre passerelle VPN est ajoutée au catalogue KEV un vendredi. Le correctif est disponible. Que faites-vous ?",
          options: [
            "Attendre la fenêtre de maintenance mensuelle",
            "Désactiver la MFA pour simplifier le redémarrage",
            "Ne rien faire si aucune alerte n'est remontée",
            "Corriger en urgence, puis vérifier l'intégrité de l'équipement et rechercher des traces de compromission antérieure",
          ],
          answer: 3,
          explain: "Une faille KEV sur un équipement exposé est exploitée activement : corriger ne suffit pas si l'équipement a déjà été compromis avant le correctif, d'où la vérification d'intégrité.",
        },
        {
          q: "Quel est le rôle de l'en-tête HSTS ?",
          options: [
            "Chiffrer les cookies",
            "Imposer au navigateur l'usage exclusif de HTTPS pour le domaine",
            "Remplacer le certificat TLS",
            "Bloquer les attaques par injection SQL",
          ],
          answer: 1,
          explain: "HSTS empêche le navigateur de se connecter en HTTP, ce qui bloque les attaques de rétrogradation vers le clair. Il ne remplace pas le certificat.",
        },
      ],
    },
  ],
  exam: [
    {
      q: "Lors d'un test d'intrusion interne autorisé, vous constatez que les postes des utilisateurs voient tous la même adresse MAC pour la passerelle et pour le serveur de fichiers. Que se passe-t-il ?",
      options: [
        "Un fonctionnement normal du routage",
        "Un empoisonnement ARP en cours : une machine s'est placée au milieu des échanges",
        "Une panne DHCP",
        "Un VLAN hopping par double étiquetage",
      ],
      answer: 1,
      explain: "Deux adresses IP distinctes associées à la même MAC sur le même segment sont la signature de l'ARP spoofing. Le double étiquetage n'affecte pas les caches ARP.",
    },
    {
      q: "Le résolveur DNS de l'entreprise répond aux requêtes récursives de n'importe quelle adresse sur Internet. Quels risques ? (plusieurs réponses)",
      options: [
        "Il peut servir d'amplificateur dans des attaques DDoS par réflexion",
        "Il est plus exposé aux tentatives d'empoisonnement de cache",
        "Il chiffre automatiquement ses réponses",
        "Il bloque le tunneling DNS",
      ],
      answer: [0, 1],
      explain: "Un résolveur ouvert répond à des requêtes usurpées (amplification) et laisse n'importe qui déclencher les requêtes nécessaires à l'empoisonnement. Il ne chiffre rien et ne filtre rien.",
    },
    {
      q: "Vous devez attribuer un sous-réseau à 50 caméras IP isolées, sans gaspiller d'adresses. Quel préfixe choisissez-vous ?",
      options: ['/27', '/24', '/26', '/28'],
      answer: 2,
      explain: "Un /26 offre 62 hôtes utilisables, suffisant pour 50 caméras plus la passerelle. Un /27 ne fournit que 30 hôtes.",
    },
    {
      q: "Un scan externe de votre plage publique montre le port 445 en état filtered et le port 3389 en état open. Quelle conclusion ?",
      options: [
        "Les deux services sont exposés",
        "Aucun service n'est exposé",
        "Le pare-feu protège SMB mais RDP est joignable depuis Internet et doit être retiré",
        "Les deux ports sont fermés",
      ],
      answer: 2,
      explain: "filtered signifie que le pare-feu supprime les paquets ; open signifie qu'un service accepte les connexions. RDP exposé est une porte d'entrée majeure.",
    },
    {
      q: "Un poste d'un VLAN utilisateur obtient l'accès à tous les VLAN après qu'un attaquant y a branché un appareil. Quelle configuration manquait probablement ?",
      options: [
        "Le chiffrement TLS",
        "La désactivation de la négociation DTP sur le port d'accès",
        "Les SYN cookies",
        "La validation DNSSEC",
      ],
      answer: 1,
      explain: "Accéder à tous les VLAN depuis un port d'accès est le résultat d'un trunk négocié (switch spoofing). Forcer le mode accès et désactiver DTP l'empêche.",
    },
    {
      q: "Le SOC détecte un poste qui envoie des requêtes TXT vers des milliers de sous-domaines aléatoires d'un domaine enregistré il y a 3 jours. Quelle réponse est la plus adaptée en premier ?",
      options: [
        "Isoler le poste, bloquer le domaine sur le résolveur (RPZ) et analyser le processus à l'origine des requêtes",
        "Augmenter la taille du cache DNS",
        "Activer DoH sur le poste",
        "Ignorer : les requêtes TXT sont normales",
      ],
      answer: 0,
      explain: "C'est le profil d'un tunneling DNS : il faut contenir, couper le canal et identifier le logiciel en cause. Activer DoH ferait au contraire disparaître le trafic des journaux.",
    },
    {
      q: "Pourquoi activer DNSSEC ne protège-t-il pas contre l'espionnage des requêtes DNS d'un utilisateur sur un Wi-Fi public ?",
      options: [
        "Parce que DNSSEC est désactivé sur le Wi-Fi",
        "Parce que DNSSEC signe les données mais ne les chiffre pas",
        "Parce que DNSSEC ne fonctionne qu'en IPv6",
        "Parce que DNSSEC utilise le port 80",
      ],
      answer: 1,
      explain: "DNSSEC garantit l'authenticité et l'intégrité, pas la confidentialité. Le chiffrement de la requête relève de DoH ou DoT.",
    },
    {
      q: "Après une attaque, vous découvrez que des sessions VPN légitimes ont été volées directement sur la passerelle VPN, qui était à jour depuis la veille. Quelle explication est la plus probable ?",
      options: [
        "La compromission a eu lieu avant l'application du correctif, et l'attaquant avait déjà installé une persistance",
        "Le correctif a introduit la faille",
        "Les utilisateurs ont communiqué leurs sessions",
        "C'est impossible si l'équipement est à jour",
      ],
      answer: 0,
      explain: "Corriger ferme la porte mais n'expulse pas un attaquant déjà présent. Après une faille exploitée activement, il faut vérifier l'intégrité et rechercher des traces de compromission antérieure.",
    },
    {
      q: "Un développeur propose de laisser l'API interne en HTTP « puisqu'elle est sur le réseau interne ». Quel argument lui opposez-vous ?",
      options: [
        "HTTP est plus lent que HTTPS",
        "HTTP est interdit par la loi",
        "Les navigateurs refusent HTTP",
        "Un attaquant déjà présent sur le réseau interne (poste compromis, ARP spoofing) lira et modifiera le trafic ; il faut TLS, voire mTLS",
      ],
      answer: 3,
      explain: "Le réseau interne n'est pas de confiance : c'est le principe même du Zero Trust. TLS protège en transit, et mTLS authentifie en plus le client.",
    },
    {
      q: "Une politique nftables a `policy drop` en entrée, mais les réponses aux requêtes DNS du serveur sont bloquées. Quelle règle manque ?",
      options: [
        "`udp dport 53 accept`",
        "`ct state established,related accept`",
        "`policy accept`",
        "`iif \"lo\" drop`",
      ],
      answer: 1,
      explain: "Le suivi d'état autorise automatiquement le trafic de retour des connexions initiées par le serveur. Passer la politique en accept supprimerait toute protection.",
    },
    {
      q: "Une agence découvre que tous ses postes Windows utilisent un serveur DNS IPv6 inconnu alors que le réseau n'est configuré qu'en IPv4. Quelle mesure de prévention aurait été la plus efficace ?",
      options: [
        "Changer les mots de passe des utilisateurs",
        "Passer tous les sous-réseaux en /24",
        "Activer RA Guard et DHCPv6 Guard sur les commutateurs d'accès",
        "Activer les SYN cookies",
      ],
      answer: 2,
      explain: "Un attaquant local a répondu aux sollicitations DHCPv6 ou émis de fausses annonces de routeur. Les fonctions de garde des commutateurs n'acceptent ces messages que depuis les ports légitimes.",
    },
    {
      q: "Un capteur réseau voit des identifiants FTP en clair, mais aucune trace dans les journaux du serveur FTP d'un accès malveillant. Quelle hypothèse vérifier en priorité ?",
      options: [
        "Les identifiants ont pu être capturés par une écoute du trafic et réutilisés sur d'autres services",
        "Le serveur FTP est en panne",
        "Le capteur réseau est compromis",
        "Les identifiants FTP ne servent qu'au FTP",
      ],
      answer: 0,
      explain: "Un identifiant en clair est exposé à toute écoute, et les mots de passe sont souvent réutilisés ailleurs. Il faut changer ces identifiants, rechercher leur usage sur d'autres services et remplacer FTP par SFTP.",
    },
  ],
};

export default mod;
