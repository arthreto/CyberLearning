import type { Module } from '../types';

const mod: Module = {
  id: 'active-directory',
  title: 'Active Directory',
  tagline: "Comprendre, attaquer conceptuellement et surtout défendre le cœur de l'identité des entreprises.",
  description:
    "Active Directory authentifie les utilisateurs et administre les machines de la quasi-totalité des entreprises. Le compromettre, c'est compromettre tout le système d'information : c'est l'objectif de presque toutes les attaques par ransomware. Ce module explique Kerberos et NTLM, les attaques sur les identifiants, les relais, ADCS, les délégations, la domination du domaine, puis le modèle de défense recommandé par Microsoft et l'ANSSI.",
  category: 'Infrastructure',
  level: 'Avancé',
  icon: 'windows',
  accent: '#60a5fa',
  order: 6,
  prerequisites: ['Module Sécurité des systèmes Linux et Windows', 'Notions de chiffrement et de fonctions de hachage'],
  lessons: [
    // ─────────────────────────────────────────────────────────────
    {
      id: 'architecture-ad',
      title: 'Architecture Active Directory, Kerberos et NTLM',
      minutes: 18,
      objectives: [
        "Décrire les composants d'Active Directory et la frontière de sécurité qu'est la forêt",
        'Dérouler un échange Kerberos AS, TGS et AP',
        'Expliquer pourquoi NTLM est plus faible que Kerberos',
      ],
      blocks: [
        {
          type: 'p',
          text: "**Active Directory** (AD) est l'annuaire de Microsoft : il stocke les comptes, les groupes, les machines et les politiques, et sert de source d'authentification pour l'ensemble du réseau Windows. Un compte qui contrôle AD contrôle chaque machine jointe au domaine. C'est pourquoi la sécurité d'AD se confond avec celle de tout le SI.",
        },
        {
          type: 'terms',
          items: [
            { term: 'Domaine', def: "Unité d'administration regroupant comptes et machines, partageant une base d'annuaire et des politiques. Nommé comme un domaine DNS (`corp.local`)." },
            { term: 'Forêt', def: "Ensemble de domaines partageant un schéma et une configuration. C'est la véritable frontière de sécurité d'AD." },
            { term: 'DC (Domain Controller)', def: "Contrôleur de domaine : serveur qui héberge la base AD (`NTDS.dit`), authentifie les comptes et réplique les modifications avec les autres DC." },
            { term: 'GPO (Group Policy Object)', def: "Objet de stratégie de groupe : ensemble de paramètres appliqué automatiquement aux machines et utilisateurs d'une unité d'organisation." },
            { term: 'LDAP', def: "Protocole d'interrogation et de modification de l'annuaire (port 389, 636 en LDAPS)." },
            { term: 'KDC (Key Distribution Center)', def: "Service Kerberos hébergé sur chaque DC, qui délivre les tickets." },
            { term: 'krbtgt', def: "Compte dont la clé chiffre et signe tous les TGT du domaine. Qui la possède peut fabriquer des tickets pour n'importe qui." },
            { term: 'SPN (Service Principal Name)', def: "Identifiant d'un service (`MSSQLSvc/sql01.corp.local:1433`) associé au compte qui l'exécute ; il permet au KDC de chiffrer le ticket de service avec la bonne clé." },
          ],
        },
        {
          type: 'table',
          head: ['Port', 'Service', 'Rôle'],
          rows: [
            ['53', 'DNS', 'Localisation des DC (enregistrements SRV)'],
            ['88', 'Kerberos', 'Authentification et délivrance de tickets'],
            ['135 + dynamiques', 'RPC', 'Administration, réplication (DRSUAPI)'],
            ['389 / 636', 'LDAP / LDAPS', "Interrogation de l'annuaire"],
            ['445', 'SMB', 'Partages SYSVOL et NETLOGON (scripts, GPO)'],
            ['3268 / 3269', 'Catalogue global', 'Recherche dans toute la forêt'],
          ],
        },
        {
          type: 'steps',
          title: "L'authentification Kerberos pas à pas",
          items: [
            { title: 'AS-REQ', text: "Le client envoie au KDC une demande de TGT. Avec la pré-authentification, il y joint un horodatage chiffré avec la clé dérivée de son mot de passe : le KDC vérifie ainsi qu'il connaît le mot de passe." },
            { title: 'AS-REP', text: "Le KDC renvoie un **TGT** (Ticket Granting Ticket) chiffré avec la clé de krbtgt, plus une clé de session chiffrée avec la clé de l'utilisateur. Le TGT contient le **PAC**, qui liste les groupes de l'utilisateur." },
            { title: 'TGS-REQ', text: "Pour accéder à un service, le client présente son TGT et demande un ticket pour un SPN donné." },
            { title: 'TGS-REP', text: "Le KDC renvoie un **ticket de service** (ST) chiffré avec la clé du compte qui exécute ce service. Il ne vérifie pas si l'utilisateur a le droit d'utiliser le service : ce contrôle revient au service." },
            { title: 'AP-REQ', text: "Le client présente le ticket de service au serveur, qui le déchiffre avec sa propre clé, lit le PAC et applique ses ACL." },
          ],
        },
        {
          type: 'p',
          text: "**NTLM** est l'ancien protocole, toujours actif par défaut. Le serveur envoie un défi, le client répond par un calcul fondé sur le **hash NT** de son mot de passe, et le DC valide la réponse. Le hash NT suffit donc pour s'authentifier, sans connaître le mot de passe, et rien n'authentifie le serveur auprès du client : la réponse peut être relayée vers un autre serveur.",
        },
        {
          type: 'table',
          head: ['Critère', 'Kerberos', 'NTLM'],
          rows: [
            ['Authentification du serveur', 'Oui (seul le vrai service déchiffre le ticket)', 'Non'],
            ['Secret réutilisable par un attaquant', 'Tickets, clés (Pass-the-Ticket, Overpass-the-Hash)', 'Hash NT (Pass-the-Hash)'],
            ['Relais', 'Difficile', 'Possible sans signature ni liaison de canal'],
            ['Dépendances', 'Nom DNS, horloge synchronisée (5 min par défaut)', 'Fonctionne aussi par adresse IP'],
            ['Statut', 'Protocole par défaut', 'Abandon annoncé par Microsoft, à restreindre'],
          ],
        },
        {
          type: 'callout',
          variant: 'warn',
          title: 'La frontière, c\'est la forêt',
          text: "Un administrateur d'un domaine enfant peut prendre le contrôle des autres domaines de la même forêt. Isoler un environnement sensible dans un domaine séparé de la même forêt ne protège donc rien : il faut une forêt distincte.",
        },
        {
          type: 'code',
          lang: 'powershell',
          caption: "Explorer l'environnement depuis un poste joint au domaine",
          code: String.raw`nltest /dclist:corp.local          # liste des contrôleurs de domaine
Get-ADForest | Select-Object Name, Domains, ForestMode
Get-ADDomain | Select-Object DNSRoot, DomainMode, PDCEmulator
klist                               # tickets Kerberos de la session courante
setspn -L svc-sql                   # SPN associés à un compte de service`,
        },
        {
          type: 'vuln',
          vuln: {
            id: 'active-directory-ntlmv1',
            name: 'NTLMv1 ou LM encore acceptés',
            severity: 'Critique',
            summary: "Le domaine accepte les authentifications NTLMv1, dont la réponse permet de retrouver le hash NT du compte.",
            why: "NTLMv1 calcule sa réponse avec DES sur des morceaux du hash NT. Avec un défi connu, ce calcul se casse en temps raisonnable ou à l'aide de tables précalculées. Le paramètre `LmCompatibilityLevel` inférieur à 5 sur les DC laisse ce protocole accepté pour la compatibilité d'anciens équipements.",
            exploit: "L'attaquant provoque l'authentification d'un compte (idéalement une machine ou un DC) vers un serveur qu'il contrôle, impose un défi fixe et un repli sur NTLMv1, puis retrouve le hash NT. Le hash d'un compte machine de DC permet ensuite une réplication malveillante de l'annuaire.",
            impact: "Récupération de hashes NT, potentiellement compromission complète du domaine.",
            fixes: [
              "Positionner « Sécurité réseau : niveau d'authentification LAN Manager » sur « Envoyer uniquement des réponses NTLMv2. Refuser LM et NTLM » (`LmCompatibilityLevel = 5`) sur tous les DC, puis sur le parc.",
              "Avant de durcir, auditer : activer « Restreindre NTLM : auditer l'authentification NTLM dans ce domaine » pour identifier les équipements dépendants.",
              "Remplacer ou isoler les équipements qui exigent NTLMv1.",
            ],
            detect: "Événement 4624 sur les DC et serveurs : le champ « Package Name (NTLM only) » indique `NTLM V1`. Événements 4776 sur les DC pour inventorier les authentifications NTLM.",
            refs: ['CWE-327 (Use of a Broken or Risky Cryptographic Algorithm)', 'MITRE ATT&CK T1557 (Adversary-in-the-Middle)'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Maersk et NotPetya (2017)',
          text: "En juin 2017, NotPetya détruit en quelques heures la quasi-totalité des contrôleurs de domaine de Maersk. La reconstruction n'est possible que grâce à un DC du Ghana, resté hors ligne à cause d'une coupure de courant : sa copie est acheminée physiquement vers le Royaume-Uni. Une sauvegarde hors ligne et testée d'Active Directory fait désormais partie des recommandations de base.",
        },
        {
          type: 'check',
          question: {
            q: "Lors de l'étape TGS-REP, avec quelle clé le KDC chiffre-t-il le ticket de service ?",
            options: [
              'La clé du compte krbtgt, comme pour le TGT',
              "La clé dérivée du mot de passe de l'utilisateur",
              'La clé du compte de service associé au SPN',
              "La clé de session issue de l'échange AS",
            ],
            answer: 2,
            explain: "Seul le service doit pouvoir déchiffrer son ticket : il est chiffré avec la clé de son compte. C'est précisément ce qui rend possible le Kerberoasting. La clé de krbtgt chiffre les TGT, et la clé de session issue de l'échange AS ne protège que la partie de la réponse destinée au client.",
          },
        },
      ],
      keyPoints: [
        "Compromettre AD revient à compromettre toutes les machines jointes ; la forêt, pas le domaine, est la frontière de sécurité.",
        "Kerberos : TGT chiffré par krbtgt, ticket de service chiffré par la clé du compte de service, PAC pour les groupes.",
        "NTLM n'authentifie pas le serveur et accepte le hash NT comme secret : relais et Pass-the-Hash en découlent.",
        "NTLMv1 doit être refusé (`LmCompatibilityLevel = 5`) après une phase d'audit.",
      ],
      quiz: [
        {
          q: "Pourquoi le compte krbtgt est-il le plus sensible du domaine ?",
          options: [
            'Parce que sa clé chiffre et signe tous les TGT du domaine',
            "Parce qu'il est membre du groupe Domain Admins par défaut",
            "Parce qu'il sert aux sessions interactives sur les DC",
            "Parce qu'il stocke en clair les mots de passe des comptes",
          ],
          answer: 0,
          explain: "Le KDC fait confiance à tout TGT correctement chiffré par krbtgt : qui possède sa clé peut fabriquer un ticket pour n'importe quel compte, c'est la base du Golden Ticket. Le compte krbtgt est désactivé et n'ouvre aucune session.",
        },
        {
          q: "Un domaine enfant `dev.corp.local` est compromis. Le domaine racine `corp.local` est-il protégé ?",
          options: [
            'Oui, chaque domaine est une frontière de sécurité',
            "Oui, si les comptes d'administration sont différents",
            'Non : la frontière de sécurité est la forêt, pas le domaine',
            'Seulement si une approbation externe relie les deux domaines',
          ],
          answer: 2,
          explain: "Les domaines d'une même forêt se font une confiance transitive et partagent la configuration : un administrateur d'un domaine enfant peut obtenir les droits de la racine. Seule une forêt séparée isole réellement.",
        },
        {
          q: "Que contient le PAC dans un ticket Kerberos ?",
          options: [
            "Le hash du mot de passe de l'utilisateur, chiffré",
            "Les SID de l'utilisateur et de ses groupes",
            "La liste des services auxquels l'utilisateur a droit",
            "L'adresse IP et le nom de la machine cliente",
          ],
          answer: 1,
          explain: "Le PAC transporte l'identité et les groupes, que le service utilise pour appliquer ses ACL. Kerberos ne contient pas de liste de services autorisés : c'est au service de décider.",
        },
        {
          q: "Quelle propriété de NTLM rend possible l'attaque par relais ?",
          options: [
            'Le chiffrement RC4 de la réponse au défi du serveur',
            "L'utilisation d'un horodatage dans la réponse au défi",
            'Sa dépendance à la résolution DNS du nom du serveur',
            'Aucune authentification du serveur ni liaison à la session',
          ],
          answer: 3,
          explain: "Le client répond au défi sans pouvoir vérifier qui le lui envoie, et sans signature, rien ne lie la réponse à la connexion d'origine : elle peut être transmise à un autre serveur. L'algorithme de chiffrement et l'horodatage ne changent rien à ce défaut de conception.",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      id: 'attaques-identifiants',
      title: 'Attaques sur les identifiants',
      minutes: 20,
      objectives: [
        'Comprendre le password spraying, le Kerberoasting et l\'AS-REP roasting',
        'Expliquer le vol de secrets dans LSASS, le Pass-the-Hash et le Pass-the-Ticket',
        'Associer chaque attaque à ses événements de détection et à ses correctifs',
      ],
      blocks: [
        {
          type: 'p',
          text: "Dans un domaine, l'attaquant ne cherche pas d'abord des failles logicielles mais des **identifiants** : mots de passe, hashes NT, tickets Kerberos. Chaque identifiant obtenu ouvre de nouvelles machines, sur lesquelles il en récupère d'autres, jusqu'à un compte d'administration du domaine.",
        },
        {
          type: 'terms',
          items: [
            { term: 'Hash NT', def: "Empreinte MD4 du mot de passe, stockée dans AD et dans la mémoire de LSASS. Elle sert directement de secret pour NTLM et de clé RC4 pour Kerberos." },
            { term: 'Cassage hors ligne', def: "Test de millions de mots de passe candidats contre une empreinte ou un ticket récupéré, sur la machine de l'attaquant (hashcat, John the Ripper) : aucun verrouillage de compte ne s'applique." },
            { term: 'LSASS', def: "Local Security Authority Subsystem Service : processus Windows qui vérifie les authentifications et garde en mémoire les secrets des sessions ouvertes." },
            { term: 'Password spraying', def: "Pulvérisation de mots de passe : essai d'un petit nombre de mots de passe courants sur un grand nombre de comptes, pour rester sous le seuil de verrouillage." },
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'active-directory-password-spraying',
            name: 'Password spraying',
            severity: 'Élevée',
            summary: "Un attaquant teste quelques mots de passe prévisibles sur tous les comptes du domaine.",
            why: "La politique de verrouillage protège un compte contre la force brute, pas l'ensemble des comptes contre un essai unique. Sur des milliers d'utilisateurs, quelques-uns utilisent `Saison2026!`, le nom de l'entreprise suivi de l'année ou un mot de passe initial jamais changé.",
            exploit: "Avec la liste des comptes (obtenue par LDAP ou par OSINT), l'attaquant essaie un mot de passe par compte, attend la fin de la fenêtre de verrouillage, puis recommence, via Kerberos, SMB, LDAP ou un portail exposé (VPN, messagerie).",
            impact: "Premiers comptes valides, parfois privilégiés ; point d'entrée vers le reste des attaques.",
            fixes: [
              "Interdire les mots de passe prévisibles avec une liste d'exclusion (Microsoft Entra Password Protection pour AD, ou filtre de mots de passe équivalent).",
              "Imposer une longueur minimale de 12 à 14 caractères et des stratégies de mot de passe affinées plus strictes pour les comptes privilégiés.",
              "Exiger la MFA sur tous les accès exposés à Internet.",
              "Forcer le changement des mots de passe initiaux à la première connexion et vérifier régulièrement les mots de passe faibles ou réutilisés.",
            ],
            detect: "Sur les DC : nombreux événements 4771 (échec de pré-authentification Kerberos, code 0x18) ou 4625 / 4776 en échec, sur de nombreux comptes différents, depuis une même source et dans une fenêtre courte. Un 4624 réussi juste après ces échecs signale un compte compromis.",
            refs: ['MITRE ATT&CK T1110.003 (Password Spraying)', 'CWE-521 (Weak Password Requirements)'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'active-directory-kerberoasting',
            name: 'Kerberoasting',
            severity: 'Élevée',
            summary: "N'importe quel utilisateur du domaine obtient des tickets de service chiffrés avec la clé de comptes de service, puis casse leur mot de passe hors ligne.",
            why: "Le KDC délivre un ticket de service pour tout SPN à tout utilisateur authentifié, sans contrôle d'autorisation. Ce ticket est chiffré avec la clé du compte de service. Si ce compte est un utilisateur avec un mot de passe humain, et que le chiffrement RC4 est accepté, le cassage hors ligne est rapide.",
            exploit: "L'attaquant liste les comptes utilisateurs portant un SPN (requête LDAP), demande un ticket pour chacun, de préférence en RC4, puis teste des mots de passe candidats contre les tickets sur sa propre machine.",
            impact: "Mot de passe de comptes de service souvent très privilégiés (administrateurs de serveurs, parfois du domaine).",
            fixes: [
              "Remplacer les comptes de service par des **gMSA**, dont le mot de passe de 240 caractères est géré et renouvelé automatiquement.",
              "À défaut, mots de passe aléatoires d'au moins 25 caractères, renouvelés.",
              "Désactiver RC4 : `msDS-SupportedEncryptionTypes` en AES uniquement sur les comptes de service, puis au niveau du domaine.",
              "Retirer les SPN inutiles et ne jamais donner de droits d'administration du domaine à un compte de service.",
            ],
            detect: "Événement 4769 sur les DC avec `Ticket Encryption Type = 0x17` (RC4) dans un environnement AES, ou un même compte demandant des tickets pour de nombreux SPN en peu de temps. Un compte leurre portant un SPN et jamais utilisé légitimement donne une alerte quasi sans faux positif.",
            example: {
              lang: 'powershell',
              bad: String.raw`# Compte de service classique : mot de passe humain, RC4 accepté
Get-ADUser svc-sql -Properties ServicePrincipalName, PasswordLastSet, msDS-SupportedEncryptionTypes
# ServicePrincipalName : MSSQLSvc/sql01.corp.local:1433
# PasswordLastSet      : 14/03/2017
# msDS-SupportedEncryptionTypes : (vide => RC4 accepté)`,
              good: String.raw`# gMSA : mot de passe géré par AD, AES uniquement
$params = @{
  Name                                       = 'gmsa-sql'
  DNSHostName                                = 'gmsa-sql.corp.local'
  PrincipalsAllowedToRetrieveManagedPassword = 'Serveurs-SQL'
  KerberosEncryptionType                     = 'AES256'
}
New-ADServiceAccount @params`,
            },
            refs: ['MITRE ATT&CK T1558.003 (Kerberoasting)', 'CWE-916 (Use of Password Hash With Insufficient Computational Effort)'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'active-directory-asrep-roasting',
            name: 'AS-REP roasting',
            severity: 'Élevée',
            summary: "Des comptes sans pré-authentification Kerberos livrent une réponse cassable hors ligne à quiconque la demande.",
            why: "L'option « Ne pas exiger de pré-authentification Kerberos » (`DONT_REQ_PREAUTH`) supprime la preuve de connaissance du mot de passe dans l'AS-REQ. Le KDC renvoie alors une AS-REP dont une partie est chiffrée avec la clé de l'utilisateur, à n'importe qui, même sans compte.",
            exploit: "L'attaquant identifie ces comptes (requête LDAP, ou essai de noms d'utilisateurs), demande une AS-REP pour chacun et casse la partie chiffrée hors ligne.",
            impact: "Mot de passe des comptes concernés, sans authentification préalable.",
            fixes: [
              "Réactiver la pré-authentification sur tous les comptes : aucune application moderne n'en a besoin.",
              "Si une exception est inévitable, imposer un mot de passe long et aléatoire au compte concerné.",
            ],
            detect: "Événement 4768 avec `Pre-Authentication Type = 0`. Inventaire : `Get-ADUser -Filter 'DoesNotRequirePreAuth -eq $true'`.",
            refs: ['MITRE ATT&CK T1558.004 (AS-REP Roasting)'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'active-directory-lsass-dump',
            name: 'Extraction des secrets de LSASS',
            severity: 'Critique',
            summary: "Un attaquant administrateur local lit la mémoire de LSASS pour récupérer les hashes NT et tickets des comptes connectés.",
            why: "Pour assurer l'authentification unique, LSASS conserve en mémoire les secrets des sessions ouvertes, y compris ceux d'un administrateur de domaine venu dépanner le poste. Un administrateur local possède `SeDebugPrivilege` et peut lire cette mémoire.",
            exploit: "L'attaquant obtient les droits d'administrateur local, puis crée une copie mémoire de LSASS (outil dédié, gestionnaire des tâches, `comsvcs.dll`) qu'il analyse hors ligne pour en extraire hashes et tickets.",
            impact: "Récupération des identifiants de tous les comptes ayant une session sur la machine ; souvent le pivot vers l'administration du domaine.",
            fixes: [
              "Activer Credential Guard et la protection LSA (`RunAsPPL`).",
              "Activer la règle ASR « Bloquer le vol d'informations d'identification à partir de LSASS ».",
              "Ne jamais ouvrir de session d'un compte privilégié sur une machine de niveau inférieur (modèle de tiering).",
              "Placer les comptes privilégiés dans le groupe Protected Users (pas de mise en cache NTLM ni de délégation).",
            ],
            detect: "Sysmon événement 10 (ProcessAccess) ciblant `lsass.exe` avec des droits d'accès en lecture mémoire, depuis un processus inhabituel. Création d'un fichier `.dmp` (Sysmon 11). Alertes EDR dédiées.",
            refs: ['MITRE ATT&CK T1003.001 (LSASS Memory)'],
          },
        },
        {
          type: 'h',
          text: 'Réutiliser sans casser : Pass-the-Hash et Pass-the-Ticket',
        },
        {
          type: 'p',
          text: "Le **Pass-the-Hash** (T1550.002) présente directement un hash NT à un serveur via NTLM : pas besoin de casser le mot de passe. Le **Pass-the-Ticket** (T1550.003) injecte dans une session un ticket Kerberos volé, valide jusqu'à son expiration (10 heures par défaut pour un TGT). L'**Overpass-the-Hash** utilise un hash NT ou une clé AES pour demander un TGT légitime au KDC.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'active-directory-pass-the-hash',
            name: 'Pass-the-Hash avec mot de passe administrateur local partagé',
            severity: 'Critique',
            summary: "Le même mot de passe d'administrateur local sur tout le parc permet, à partir d'un seul hash, d'administrer toutes les machines.",
            why: "Les images de déploiement des postes fixent souvent le même mot de passe Administrateur local partout. Son hash NT, identique sur chaque machine, est accepté par NTLM sur le réseau.",
            exploit: "L'attaquant extrait le hash Administrateur d'un poste (base SAM), puis s'authentifie en NTLM sur les autres machines avec ce hash, sans connaître le mot de passe. Il récupère sur chacune les secrets des sessions présentes.",
            impact: "Mouvement latéral sur tout le parc en quelques minutes ; c'est le schéma de propagation des ransomwares.",
            fixes: [
              "Déployer Windows LAPS : mot de passe d'administrateur local unique, aléatoire et renouvelé par machine, stocké dans AD ou Entra ID.",
              "Interdire l'ouverture de session réseau aux comptes locaux : stratégie « Refuser l'accès à cet ordinateur à partir du réseau » pour le SID `S-1-5-114` (compte local et membre du groupe Administrateurs).",
              "Restreindre NTLM progressivement après audit.",
            ],
            detect: "Événement 4624 de type 3 (réseau) en NTLM pour un compte local, depuis une autre machine. Sur la source, 4624 de type 9 (NewCredentials) avec le processus d'ouverture de session `seclogo` signale un Pass-the-Hash local.",
            refs: ['MITRE ATT&CK T1550.002 (Pass the Hash)', 'CWE-1393 (Use of Default Password)'],
          },
        },
        {
          type: 'table',
          head: ['Attaque', 'Prérequis', 'Événement clé', 'Contre-mesure principale'],
          rows: [
            ['Password spraying', 'Liste des comptes', '4771 (0x18), 4625 en masse', 'Liste d\'exclusion, MFA'],
            ['Kerberoasting', 'Un compte du domaine', '4769 en RC4 (0x17)', 'gMSA, AES uniquement'],
            ['AS-REP roasting', 'Aucun compte nécessaire', '4768 sans pré-authentification', 'Réactiver la pré-authentification'],
            ['Extraction de LSASS', 'Administrateur local', 'Sysmon 10 sur lsass.exe', 'Credential Guard, tiering'],
            ['Pass-the-Hash', 'Hash NT', '4624 type 3 NTLM, type 9', 'LAPS, refus réseau des comptes locaux'],
            ['Pass-the-Ticket', 'Ticket volé', 'Ticket utilisé depuis une autre machine', 'Protected Users, tiering'],
          ],
        },
        {
          type: 'code',
          lang: 'powershell',
          caption: 'Audit défensif des comptes exposés',
          code: String.raw`# Comptes utilisateurs avec SPN (cibles de Kerberoasting)
Get-ADUser -Filter 'ServicePrincipalName -like "*"' -Properties ServicePrincipalName, PasswordLastSet, AdminCount |
  Select-Object SamAccountName, PasswordLastSet, AdminCount

# Comptes sans pré-authentification (cibles d'AS-REP roasting)
Get-ADUser -Filter 'DoesNotRequirePreAuth -eq $true' | Select-Object SamAccountName

# Tickets de service demandés en RC4 ces dernières 24 h (sur un DC)
Get-WinEvent -FilterHashtable @{ LogName = 'Security'; Id = 4769; StartTime = (Get-Date).AddDays(-1) } |
  Where-Object { $_.Properties[5].Value -eq 0x17 }`,
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Le manuel de Conti (2021)',
          text: "En août 2021, un affilié mécontent du groupe de ransomware Conti publie les manuels internes du groupe. On y trouve, pas à pas, le Kerberoasting, l'extraction de LSASS et la recherche des administrateurs du domaine. Ces techniques ne sont pas réservées aux attaquants avancés : elles sont industrialisées par les opérateurs de ransomware.",
        },
        {
          type: 'callout',
          variant: 'warn',
          title: 'Cadre légal',
          text: "Tester ces techniques sur un domaine sans autorisation écrite de son propriétaire constitue un accès frauduleux (article 323-1 du Code pénal). Pour s'entraîner, utilisez un laboratoire isolé (GOAD, machines virtuelles personnelles).",
        },
      ],
      keyPoints: [
        "Le password spraying contourne le verrouillage en essayant peu de mots de passe sur beaucoup de comptes ; la parade est une liste d'exclusion et la MFA.",
        "Kerberoasting (4769 en RC4) et AS-REP roasting (4768 sans pré-authentification) visent un cassage hors ligne : gMSA, AES et pré-authentification obligatoire.",
        "LSASS conserve les secrets des sessions : Credential Guard, RunAsPPL et tiering empêchent leur vol.",
        "Le hash NT suffit pour NTLM : LAPS et le refus des comptes locaux sur le réseau stoppent le Pass-the-Hash.",
      ],
      quiz: [
        {
          q: "Un SOC observe en dix minutes 2 400 événements 4771 avec le code 0x18, sur 2 400 comptes différents, depuis une seule adresse IP interne. De quelle attaque s'agit-il ?",
          options: [
            'AS-REP roasting',
            'Kerberoasting',
            'Password spraying',
            'Pass-the-Ticket',
          ],
          answer: 2,
          explain: "Un échec de pré-authentification (0x18, mot de passe erroné) par compte sur un grand nombre de comptes est la signature du password spraying. Le Kerberoasting produit des 4769 réussis et l'AS-REP roasting des 4768 réussis sur des comptes sans pré-authentification, pas des échecs.",
        },
        {
          q: "Pourquoi le Kerberoasting ne déclenche-t-il aucun verrouillage de compte ?",
          options: [
            "Parce qu'il utilise des comptes de service désactivés",
            'Parce que le cassage du ticket se fait hors ligne',
            'Parce que les comptes de service sont exclus du verrouillage',
            'Parce que Kerberos ne journalise pas les demandes de ticket',
          ],
          answer: 1,
          explain: "La demande de ticket est une opération légitime et réussie (4769) ; les essais de mots de passe se font ensuite hors ligne, sur la machine de l'attaquant. Les comptes de service ne sont pas exclus par défaut du verrouillage.",
        },
        {
          q: "Quelle mesure neutralise le plus efficacement le Kerberoasting sur un compte de service SQL ?",
          options: [
            'Le remplacer par un compte de service gMSA',
            'Changer son mot de passe une fois par an',
            'Activer la signature LDAP sur le serveur SQL',
            'Désactiver Kerberos au profit de NTLM sur SQL',
          ],
          answer: 0,
          explain: "Le mot de passe d'un gMSA est aléatoire, long et renouvelé automatiquement : son cassage est hors de portée. La signature LDAP ne concerne pas les tickets de service, et désactiver Kerberos ferait retomber le service sur NTLM, ce qui aggrave la situation.",
        },
        {
          q: "Sur un poste, Sysmon remonte un événement 10 : `rundll32.exe` accède à `lsass.exe` en lecture mémoire, puis un fichier `.dmp` est créé dans `C:\\Windows\\Temp`. Quelle est la priorité ?",
          options: [
            "Supprimer le fichier .dmp, puis clore l'alerte comme traitée",
            'Redémarrer le poste pour vider la mémoire de LSASS',
            'Désactiver Sysmon, source de faux positifs sur LSASS',
            'Isoler le poste et changer les secrets des comptes connectés',
          ],
          answer: 3,
          explain: "Une copie de la mémoire de LSASS signifie que les secrets des sessions sont probablement exfiltrés : il faut contenir le poste et considérer comme compromis tous les comptes ayant une session dessus. Supprimer le fichier ou redémarrer n'annule pas la fuite.",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      id: 'relais-adcs-delegations',
      title: 'Relais NTLM, coercition, ADCS et délégations',
      minutes: 20,
      objectives: [
        "Comprendre l'enchaînement empoisonnement ou coercition, puis relais NTLM",
        'Identifier les modèles de certificats ADCS vulnérables (ESC1, ESC8)',
        'Distinguer les trois types de délégation Kerberos et leurs risques',
      ],
      blocks: [
        {
          type: 'p',
          text: "Le **NTLM relay** (relais NTLM) consiste à recevoir l'authentification d'une victime et à la retransmettre en temps réel à un autre serveur, qui croit parler à la victime. L'attaquant n'a jamais besoin du mot de passe. Il lui faut deux choses : une authentification entrante, obtenue par empoisonnement ou par coercition, et une cible qui n'exige ni signature ni liaison de canal.",
        },
        {
          type: 'terms',
          items: [
            { term: 'LLMNR / NBT-NS', def: "Protocoles de résolution de noms par diffusion sur le réseau local, utilisés quand le DNS échoue. N'importe quelle machine peut y répondre." },
            { term: 'Coercition', def: "Appel d'une fonction RPC légitime (MS-RPRN, MS-EFSRPC…) qui force une machine distante, même un DC, à s'authentifier auprès d'une adresse choisie par l'attaquant." },
            { term: 'Signature SMB / LDAP', def: "Signature cryptographique de chaque message avec une clé issue de l'authentification : un relais ne peut pas la produire." },
            { term: 'EPA (Extended Protection for Authentication)', def: "Liaison de l'authentification au canal TLS (channel binding) : une authentification relayée sur une autre session TLS est rejetée." },
            { term: 'ADCS', def: "Active Directory Certificate Services : PKI de Microsoft intégrée à AD, qui délivre des certificats utilisables pour s'authentifier (PKINIT)." },
            { term: 'Délégation Kerberos', def: "Mécanisme permettant à un service d'agir au nom d'un utilisateur auprès d'un autre service." },
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'active-directory-llmnr-poisoning',
            name: 'Empoisonnement LLMNR et NBT-NS',
            severity: 'Élevée',
            summary: "Un attaquant présent sur le réseau local répond aux requêtes de noms diffusées et récupère des authentifications.",
            why: "Quand un poste ne résout pas un nom par DNS (faute de frappe, partage disparu), il le demande à tout le réseau via LLMNR ou NBT-NS. Aucune authentification de la réponse n'existe : le premier qui répond est cru.",
            exploit: "L'attaquant répond « c'est moi » à chaque requête, le poste lui envoie une authentification NTLM, qu'il casse hors ligne (NTLMv2) ou relaie immédiatement.",
            impact: "Hashes NTLMv2 d'utilisateurs, relais vers des serveurs, premier accès à des comptes du domaine.",
            fixes: [
              "Désactiver LLMNR par GPO : « Désactiver la résolution de noms multidiffusion ».",
              "Désactiver NetBIOS sur TCP/IP (option DHCP ou paramètres de carte) et mDNS si inutile.",
              "Corriger les références à des noms inexistants (scripts, raccourcis, lecteurs réseau).",
            ],
            detect: "Capteur réseau détectant des réponses LLMNR/NBT-NS émises par un poste non serveur. Requête leurre régulière vers un nom inexistant : toute réponse signale un empoisonneur.",
            refs: ['MITRE ATT&CK T1557.001 (LLMNR/NBT-NS Poisoning and SMB Relay)'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'active-directory-ntlm-relay',
            name: 'Relais NTLM vers SMB ou LDAP sans signature',
            severity: 'Critique',
            summary: "Des serveurs acceptent des authentifications NTLM sans exiger de signature ni de liaison de canal, ce qui permet de les relayer.",
            why: "La signature SMB n'était exigée par défaut que sur les DC jusqu'à Windows 11 24H2 et Windows Server 2025. La signature LDAP et la liaison de canal LDAPS restent souvent en mode « négocié ». Une authentification relayée est alors acceptée comme légitime.",
            exploit: "L'attaquant obtient une authentification (empoisonnement, coercition) et la relaie : vers SMB pour exécuter du code si la victime est administrateur de la cible, vers LDAP pour modifier des objets AD (ajout de droits, configuration d'une délégation).",
            impact: "Exécution de code sur des serveurs, modification de l'annuaire, jusqu'à la compromission du domaine.",
            fixes: [
              "Exiger la signature SMB sur tous les serveurs et postes (« Serveur réseau Microsoft : communications signées numériquement (toujours) »).",
              "Exiger la signature LDAP (`LDAPServerIntegrity = 2`) et la liaison de canal LDAPS (`LdapEnforceChannelBinding = 2`) sur les DC, après audit des événements 2889.",
              "Activer EPA sur les services web authentifiés (IIS, ADCS, Exchange).",
              "Réduire l'usage de NTLM, puis le bloquer là où c'est possible.",
            ],
            detect: "Événement 4624 en NTLM dont le champ « Workstation Name » ne correspond pas à l'adresse IP source. Événement 2889 sur les DC (liaisons LDAP non signées). Authentification d'un compte machine de DC vers une machine non DC.",
            refs: ['MITRE ATT&CK T1557.001', 'CWE-294 (Authentication Bypass by Capture-replay)'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'PetitPotam (juillet 2021)',
          text: "Le chercheur Gilles Lionel publie PetitPotam : un appel à la fonction `EfsRpcOpenFileRaw` du protocole MS-EFSRPC force un contrôleur de domaine à s'authentifier vers l'adresse de l'attaquant, sans aucun compte. Relayée vers l'inscription web d'ADCS, cette authentification donne un certificat au nom du DC, puis la réplication de tous les secrets du domaine. Microsoft corrige partiellement (CVE-2021-36942) et recommande surtout d'activer EPA sur ADCS et de désactiver NTLM là où c'est possible.",
        },
        {
          type: 'h',
          text: 'ADCS : quand un certificat vaut un mot de passe',
        },
        {
          type: 'p',
          text: "Un certificat portant l'usage « Authentification du client » permet d'obtenir un TGT Kerberos (PKINIT) pour l'identité inscrite dans le certificat. Il reste valide jusqu'à son expiration, même après un changement de mot de passe. En juin 2021, le livre blanc « Certified Pre-Owned » de SpecterOps classe les erreurs de configuration ADCS de ESC1 à ESC8 ; la liste s'est allongée depuis.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'active-directory-adcs-esc1',
            name: 'Modèle de certificat ADCS vulnérable (ESC1)',
            severity: 'Critique',
            summary: "Un modèle de certificat permet au demandeur de choisir l'identité inscrite dans le certificat, et il est ouvert à tous les utilisateurs.",
            why: "Le modèle combine : l'option `CT_FLAG_ENROLLEE_SUPPLIES_SUBJECT` (le demandeur fournit le nom alternatif), un usage d'authentification du client, un droit d'inscription pour Domain Users ou Authenticated Users, et aucune approbation d'un gestionnaire. La CA signe donc ce que le demandeur affirme.",
            exploit: "Un simple utilisateur demande un certificat sur ce modèle en indiquant comme nom alternatif un administrateur du domaine, puis s'authentifie avec ce certificat.",
            impact: "Compromission du domaine à partir de n'importe quel compte, avec une persistance qui survit aux changements de mot de passe.",
            fixes: [
              "Retirer l'option « Fournir dans la demande » des modèles d'authentification, ou exiger l'approbation d'un gestionnaire de certificats.",
              "Restreindre les droits d'inscription aux groupes qui en ont besoin.",
              "Appliquer le mappage fort des certificats (KB5014754, `StrongCertificateBindingEnforcement = 2`).",
              "Auditer la PKI avec Locksmith ou PSPKIAudit et traiter les serveurs ADCS comme des actifs de niveau 0.",
            ],
            detect: "Sur la CA, événement 4887 (demande approuvée et certificat émis) dont le nom alternatif diffère du demandeur ; activer l'audit des services de certificats. Événement 4768 sur les DC avec des informations de certificat pour un compte privilégié.",
            refs: ['MITRE ATT&CK T1649 (Steal or Forge Authentication Certificates)', 'SpecterOps, Certified Pre-Owned (2021)'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'active-directory-adcs-esc8',
            name: "Relais NTLM vers l'inscription web ADCS (ESC8)",
            severity: 'Critique',
            summary: "Le service web d'inscription de certificats accepte NTLM en HTTP ou sans EPA, ce qui permet d'y relayer l'authentification d'un DC.",
            why: "Les rôles « Inscription de l'autorité de certification via le web » et « Service web d'inscription » acceptent NTLM. Sans HTTPS ni EPA, une authentification relayée suffit pour demander un certificat au nom de la victime.",
            exploit: "L'attaquant force un DC à s'authentifier (coercition), relaie cette authentification vers la page d'inscription web, obtient un certificat du compte machine du DC et l'utilise pour répliquer les secrets du domaine.",
            impact: "Compromission complète du domaine depuis un simple accès réseau.",
            fixes: [
              "Désinstaller l'inscription web si elle n'est pas utilisée.",
              "Sinon : HTTPS uniquement, EPA en mode « Requis », et désactivation de NTLM sur IIS au profit de Kerberos.",
              "Bloquer les vecteurs de coercition connus (filtres RPC sur MS-EFSRPC, spouleur arrêté sur les DC).",
            ],
            detect: "Demande de certificat pour un compte machine de DC émise depuis une adresse qui n'est pas celle du DC (4886/4887 et journaux IIS). Authentification NTLM d'un DC vers une machine non DC.",
            refs: ['MITRE ATT&CK T1649', 'CVE-2021-36942', 'SpecterOps, Certified Pre-Owned (2021)'],
          },
        },
        {
          type: 'table',
          head: ['Délégation', 'Principe', 'Risque', 'Recommandation'],
          rows: [
            ['Non contrainte', 'Le service reçoit et conserve le TGT de chaque utilisateur qui s\'y connecte', 'Compromettre ce serveur et y forcer une connexion de DC donne le TGT du DC', 'À supprimer, sauf sur les DC'],
            ['Contrainte', 'Le service peut obtenir des tickets vers une liste fixe de services (`msDS-AllowedToDelegateTo`)', "Avec la transition de protocole, le service peut emprunter l'identité de n'importe qui vers ces cibles", 'Limiter les cibles, surveiller'],
            ['Basée sur les ressources (RBCD)', 'La ressource cible déclare qui peut déléguer vers elle (`msDS-AllowedToActOnBehalfOfOtherIdentity`)', 'Un droit d\'écriture sur cet attribut, obtenu par relais LDAP par exemple, permet de prendre la main sur la machine', 'Surveiller les modifications de l\'attribut'],
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'active-directory-delegation-non-contrainte',
            name: 'Délégation Kerberos non contrainte',
            severity: 'Élevée',
            summary: "Un serveur configuré en délégation non contrainte reçoit et met en cache le TGT de chaque compte qui s'y authentifie.",
            why: "Le KDC joint au ticket de service une copie transférable du TGT de l'utilisateur. Tout administrateur du serveur peut extraire ces TGT de la mémoire. Combinée à une coercition, la configuration permet d'obtenir le TGT d'un contrôleur de domaine.",
            exploit: "L'attaquant compromet le serveur, force un DC à s'y authentifier (spouleur, MS-EFSRPC), récupère le TGT du compte machine du DC et l'utilise pour répliquer l'annuaire.",
            impact: "Compromission du domaine à partir d'un serveur membre.",
            fixes: [
              "Remplacer la délégation non contrainte par une délégation contrainte ou RBCD.",
              "Cocher « Le compte est sensible et ne peut pas être délégué » sur tous les comptes privilégiés, et les placer dans Protected Users.",
              "Arrêter le spouleur sur les DC et filtrer les RPC de coercition.",
            ],
            detect: "Inventaire : `Get-ADComputer -Filter 'TrustedForDelegation -eq $true'` (seuls les DC doivent apparaître). Authentification d'un compte machine de DC vers un serveur membre (4624).",
            refs: ['MITRE ATT&CK T1558 (Steal or Forge Kerberos Tickets)', 'MITRE ATT&CK T1187 (Forced Authentication)'],
          },
        },
        {
          type: 'check',
          question: {
            q: "Un auditeur trouve un modèle de certificat « Utilisateur-VPN » avec l'option « Fournir dans la demande », l'usage Authentification du client et l'inscription ouverte à Domain Users. Quel est le risque ?",
            options: [
              'Un utilisateur peut obtenir plusieurs certificats VPN pour lui',
              "Tout utilisateur peut obtenir un certificat au nom d'un administrateur",
              "Les certificats émis restent valides après le départ de l'employé",
              "Un utilisateur peut signer du code au nom de l'entreprise",
            ],
            answer: 1,
            explain: "C'est la configuration ESC1 : le demandeur choisit l'identité inscrite, la CA la signe, et le certificat permet de s'authentifier comme un administrateur du domaine. Obtenir plusieurs certificats pour soi-même n'est pas une élévation de privilèges, et l'usage Authentification du client ne permet pas de signer du code.",
          },
        },
      ],
      keyPoints: [
        "Un relais NTLM exige une authentification entrante (empoisonnement, coercition) et une cible sans signature ni EPA.",
        "Signature SMB, signature LDAP, liaison de canal et EPA rendent le relais inopérant.",
        "Un certificat d'authentification vaut un mot de passe qui survit à sa réinitialisation : ADCS est un actif de niveau 0.",
        "La délégation non contrainte hors DC est à supprimer ; les comptes privilégiés doivent être marqués non délégables.",
      ],
      quiz: [
        {
          q: "Qu'est-ce que PetitPotam apporte à un attaquant ?",
          options: [
            'Le hash du compte krbtgt, extrait à distance du DC',
            'Une exécution de code à distance en SYSTEM sur le DC',
            "Une authentification NTLM forcée du DC, qu'il peut relayer",
            'La liste des comptes et groupes du domaine sans authentification',
          ],
          answer: 2,
          explain: "PetitPotam est une technique de coercition : elle force le DC à s'authentifier. L'impact dépend de la cible du relais, par exemple ADCS. Elle ne donne aucun code exécuté sur le DC par elle-même.",
        },
        {
          q: "Quelle mesure empêche un relais NTLM vers un serveur SMB ?",
          options: [
            'Exiger la signature SMB sur le serveur',
            'Déplacer SMB du port 445 vers un port non standard',
            'Imposer NTLMv2 au lieu de NTLMv1 sur le serveur',
            'Imposer des mots de passe de 20 caractères',
          ],
          answer: 0,
          explain: "Sans la clé de session dérivée du secret de la victime, l'attaquant ne peut pas signer les messages : le serveur rejette la session relayée. NTLMv2 se relaie aussi bien que NTLMv1, et la longueur du mot de passe n'a aucun effet sur un relais, qui ne casse rien.",
        },
        {
          q: "Un mot de passe d'administrateur du domaine a été réinitialisé après incident, mais l'attaquant s'authentifie encore comme lui. Quelle hypothèse vérifier ?",
          options: [
            'Le mot de passe a été réinitialisé sur un DC en lecture seule',
            'La réplication AD est en panne entre les contrôleurs',
            "Un compte invité activé hérite des droits de l'administrateur",
            "Un certificat d'authentification a été émis à son nom via ADCS",
          ],
          answer: 3,
          explain: "Un certificat reste valide indépendamment du mot de passe jusqu'à son expiration ou sa révocation : il faut rechercher les certificats émis (4887) et les révoquer. Une panne de réplication est possible mais bien moins probable.",
        },
        {
          q: "Quel inventaire révèle les machines configurées en délégation non contrainte ?",
          options: [
            "`Get-ADComputer -Filter 'TrustedForDelegation -eq $true'`",
            '`Get-ADUser -Filter * -Properties PasswordLastSet`',
            '`Get-ADComputer -Filter * -Properties ServicePrincipalName`',
            "`Get-ADUser -Filter 'DoesNotRequirePreAuth -eq $true'`",
          ],
          answer: 0,
          explain: "L'attribut `TrustedForDelegation` correspond à la délégation non contrainte ; seuls les DC devraient apparaître. `DoesNotRequirePreAuth` repère les comptes exposés à l'AS-REP roasting, et la liste des SPN sert à préparer un Kerberoasting.",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      id: 'domination-domaine',
      title: 'Domination du domaine et persistance',
      minutes: 17,
      objectives: [
        'Comprendre DCSync, Golden Ticket et Silver Ticket',
        'Détecter la persistance par AdminSDHolder',
        'Conduire la réinitialisation du compte krbtgt',
      ],
      blocks: [
        {
          type: 'p',
          text: "Une fois administrateur du domaine, l'attaquant cherche à extraire tous les secrets et à se rendre indélogeable. Ces techniques visent la base de confiance d'AD : la réplication, la clé de krbtgt, les ACL des objets protégés. Une remédiation incomplète laisse l'attaquant revenir à volonté.",
        },
        {
          type: 'terms',
          items: [
            { term: 'DRSUAPI', def: "Interface RPC de réplication entre contrôleurs de domaine. Elle permet de demander les secrets de n'importe quel compte." },
            { term: 'Golden Ticket', def: "TGT fabriqué de toutes pièces avec la clé de krbtgt, pour n'importe quelle identité et n'importe quels groupes." },
            { term: 'Silver Ticket', def: "Ticket de service fabriqué avec la clé d'un compte de service ou de machine ; il ne passe jamais par le DC." },
            { term: 'AdminSDHolder', def: "Objet dont l'ACL est recopiée toutes les 60 minutes par le processus SDProp sur les comptes et groupes protégés (Domain Admins, Enterprise Admins…)." },
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'active-directory-dcsync',
            name: 'DCSync',
            severity: 'Critique',
            summary: "Un compte possédant les droits de réplication demande à un DC les secrets de tous les comptes, comme le ferait un autre DC.",
            why: "Les droits étendus `DS-Replication-Get-Changes` et `DS-Replication-Get-Changes-All` sur la racine du domaine autorisent la réplication des attributs secrets. Ils appartiennent par défaut aux DC et aux administrateurs, mais sont parfois accordés à des comptes de synchronisation ou laissés par d'anciens outils.",
            exploit: "L'attaquant utilise un compte doté de ces droits pour appeler `DRSGetNCChanges` sur un DC et récupère le hash NT de krbtgt et de chaque compte, sans toucher au disque du DC.",
            impact: "Tous les secrets du domaine, préalable au Golden Ticket.",
            fixes: [
              "Auditer l'ACL de la racine du domaine : seuls les DC, Domain Admins, Enterprise Admins et les comptes de synchronisation documentés (Entra Connect) doivent avoir ces droits.",
              "Traiter les comptes de synchronisation comme des comptes de niveau 0.",
            ],
            detect: "Événement 4662 sur les DC avec les GUID `1131f6aa-9c07-11d1-f79f-00c04fc2dcd2` (Get-Changes) ou `1131f6ad-9c07-11d1-f79f-00c04fc2dcd2` (Get-Changes-All) pour un compte qui n'est pas un DC. Côté réseau : trafic DRSUAPI depuis une adresse qui n'est pas un DC.",
            refs: ['MITRE ATT&CK T1003.006 (DCSync)'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'active-directory-golden-ticket',
            name: 'Golden Ticket',
            severity: 'Critique',
            summary: "Avec la clé de krbtgt, l'attaquant fabrique des TGT valides pour n'importe quel compte.",
            why: "Le KDC considère comme authentique tout TGT chiffré avec la clé de krbtgt. Cette clé ne change jamais automatiquement : dans beaucoup de domaines, elle date de la création du domaine.",
            exploit: "Après un DCSync, l'attaquant forge un TGT au nom d'un administrateur, avec les groupes de son choix, et l'injecte dans sa session. Tant que la clé de krbtgt n'est pas changée deux fois, l'accès persiste.",
            impact: "Persistance totale sur le domaine, indépendante des mots de passe des comptes.",
            fixes: [
              "Réinitialiser le mot de passe de krbtgt deux fois, en respectant un délai entre les deux (voir les étapes ci-dessous), après toute compromission de niveau 0.",
              "Planifier une rotation régulière du mot de passe de krbtgt (par exemple tous les 180 jours).",
              "Protéger les DC comme des actifs de niveau 0 : c'est la seule vraie prévention.",
            ],
            detect: "Événement 4769 (ticket de service) sans 4768 (TGT) préalable pour ce compte sur les DC ; ticket de durée de vie anormale ; chiffrement RC4 dans un domaine en AES. Les mises à jour de novembre 2021 (KB5008380) ajoutent au PAC le compte demandeur, ce qui fait échouer les tickets au nom de comptes inexistants.",
            refs: ['MITRE ATT&CK T1558.001 (Golden Ticket)'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'active-directory-silver-ticket',
            name: 'Silver Ticket',
            severity: 'Élevée',
            summary: "Avec la clé d'un compte de service ou de machine, l'attaquant fabrique des tickets d'accès à ce service sans contacter le DC.",
            why: "Le service vérifie le ticket avec sa propre clé et ne valide généralement pas le PAC auprès du DC. La clé d'une machine (pour les services CIFS, HOST) ou d'un compte de service (Kerberoasting) suffit donc.",
            exploit: "L'attaquant forge un ticket pour le service visé avec l'identité et les groupes voulus, et accède directement au serveur.",
            impact: "Accès persistant et discret à un serveur ou un service précis.",
            fixes: [
              "Utiliser des gMSA et laisser actif le renouvellement automatique des mots de passe machine (30 jours par défaut).",
              "Désactiver RC4 pour que le cassage et la falsification soient plus difficiles.",
              "Après compromission d'un serveur, réinitialiser le mot de passe de son compte machine.",
            ],
            detect: "Difficile : aucun 4769 sur le DC. Rechercher un 4624 sur le serveur sans ticket correspondant délivré par un DC, ou avec des groupes incohérents avec l'annuaire.",
            refs: ['MITRE ATT&CK T1558.002 (Silver Ticket)'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'active-directory-adminsdholder',
            name: 'Persistance par AdminSDHolder',
            severity: 'Élevée',
            summary: "Un droit ajouté sur l'objet AdminSDHolder est propagé toutes les heures à tous les comptes et groupes privilégiés.",
            why: "SDProp réécrit l'ACL des objets protégés à partir de celle d'AdminSDHolder. Un administrateur qui retire un droit malveillant de Domain Admins le voit réapparaître dans l'heure, tant qu'AdminSDHolder n'est pas corrigé.",
            exploit: "L'attaquant, administrateur du domaine, ajoute à l'ACL d'AdminSDHolder un contrôle total pour un compte banal qu'il contrôle. Après son éviction apparente, ce compte peut toujours modifier les groupes privilégiés.",
            impact: "Retour garanti dans les groupes d'administration, même après nettoyage partiel.",
            fixes: [
              "Comparer régulièrement l'ACL d'AdminSDHolder à sa valeur par défaut et supprimer toute entrée inconnue.",
              "Lors d'une remédiation, contrôler AdminSDHolder avant de nettoyer les objets protégés.",
              "Nettoyer les comptes ayant gardé `adminCount=1` après leur retrait des groupes privilégiés.",
            ],
            detect: "Événement 5136 (modification d'objet de l'annuaire) sur `CN=AdminSDHolder,CN=System,...`, à condition d'avoir configuré une SACL d'audit sur l'objet.",
            refs: ['MITRE ATT&CK T1098 (Account Manipulation)', 'MITRE ATT&CK T1222.001 (Windows File and Directory Permissions Modification)'],
          },
        },
        {
          type: 'steps',
          title: 'Réinitialiser krbtgt après une compromission',
          items: [
            { title: 'Vérifier la réplication', text: "Tous les DC doivent répliquer sans erreur (`repadmin /replsummary`), sinon certains garderaient l'ancienne clé." },
            { title: 'Première réinitialisation', text: "Changer le mot de passe de krbtgt (script Microsoft `New-KrbtgtKeys.ps1` ou console). L'ancienne clé reste acceptée, car AD conserve la clé précédente." },
            { title: 'Attendre', text: "Laisser passer au moins la durée de vie maximale d'un TGT (10 heures par défaut) plus le délai de réplication, pour que les tickets légitimes soient renouvelés." },
            { title: 'Seconde réinitialisation', text: "Changer de nouveau le mot de passe : l'ancienne clé, connue de l'attaquant, disparaît. Les Golden Tickets deviennent invalides." },
            { title: 'Traiter le reste', text: "Sans éviction préalable de l'attaquant (comptes, ACL, AdminSDHolder, certificats, GPO), il refera un DCSync : la réinitialisation s'inscrit dans un plan de remédiation global." },
          ],
        },
        {
          type: 'code',
          lang: 'powershell',
          caption: 'Contrôles rapides de domination',
          code: String.raw`# Âge de la clé krbtgt
Get-ADUser krbtgt -Properties PasswordLastSet | Select-Object PasswordLastSet

# Comptes ayant des droits sur AdminSDHolder
(Get-Acl "AD:CN=AdminSDHolder,CN=System,DC=corp,DC=local").Access |
  Select-Object IdentityReference, ActiveDirectoryRights | Sort-Object IdentityReference

# Comptes encore marqués adminCount=1
Get-ADUser -Filter 'adminCount -eq 1' | Select-Object SamAccountName`,
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Golden SAML et SolarWinds (2020)',
          text: "Lors de la campagne SolarWinds révélée en décembre 2020, les attaquants volent chez plusieurs victimes la clé de signature des jetons du serveur de fédération ADFS. Ils fabriquent ensuite des jetons SAML valides pour n'importe quel utilisateur des services cloud fédérés, y compris avec MFA : l'équivalent d'un Golden Ticket pour la fédération. Les serveurs ADFS relèvent eux aussi du niveau 0.",
        },
        {
          type: 'check',
          question: {
            q: "Après une compromission, une équipe réinitialise krbtgt une seule fois. L'attaquant conserve-t-il ses Golden Tickets ?",
            options: [
              'Non, une seule réinitialisation invalide tous les tickets',
              'Oui : la clé précédente reste acceptée par le KDC',
              'Non, car les tickets forgés expirent après 10 heures',
              'Oui, car les Golden Tickets ne dépendent pas de krbtgt',
            ],
            answer: 1,
            explain: "Pour ne pas casser les tickets en cours, le KDC accepte la clé N-1 : la clé volée reste valide jusqu'à la seconde réinitialisation. Un attaquant peut forger un nouveau ticket à volonté, l'expiration ne le gêne pas.",
          },
        },
      ],
      keyPoints: [
        "DCSync utilise les droits de réplication : surveiller 4662 avec les GUID de réplication depuis un compte qui n'est pas un DC.",
        "La clé de krbtgt permet des Golden Tickets ; la remédiation exige deux réinitialisations espacées.",
        "Les Silver Tickets ne passent pas par le DC : ils se détectent sur le serveur cible.",
        "AdminSDHolder propage son ACL toutes les heures : c'est une persistance à vérifier en priorité lors d'une remédiation.",
      ],
      quiz: [
        {
          q: "Un événement 4662 montre le GUID `1131f6ad-9c07-11d1-f79f-00c04fc2dcd2` demandé par le compte `svc-backup` depuis un serveur de fichiers. Qu'est-ce que cela signifie ?",
          options: [
            'Une sauvegarde normale des fichiers par ce compte',
            'Une réplication DFS-R entre serveurs de fichiers',
            'Une probable attaque DCSync menée avec ce compte',
            'Une lecture des GPO par le client de stratégie',
          ],
          answer: 2,
          explain: "Ce GUID correspond au droit `DS-Replication-Get-Changes-All`, qui permet de répliquer les secrets. Un serveur de fichiers n'est pas un DC : c'est un DCSync. DFS-R et la lecture des GPO n'utilisent pas ce droit.",
        },
        {
          q: "Pourquoi le Silver Ticket est-il plus discret que le Golden Ticket ?",
          options: [
            "Parce qu'il n'implique aucune requête vers le DC",
            "Parce qu'il est chiffré en AES plutôt qu'en RC4",
            "Parce qu'il expire plus vite qu'un Golden Ticket",
            "Parce qu'il n'est utilisable qu'une seule fois",
          ],
          answer: 0,
          explain: "Le ticket de service forgé est présenté directement au serveur, sans TGS-REQ : les journaux des DC ne voient rien. Un Golden Ticket, lui, est utilisé pour demander des tickets de service au DC.",
        },
        {
          q: "Un administrateur retire un compte suspect de l'ACL du groupe Domain Admins. Une heure plus tard, l'entrée est revenue. Quelle est la cause la plus probable ?",
          options: [
            'Un échec de réplication entre contrôleurs de domaine',
            'Une GPO de groupes restreints réappliquée sur le DC',
            'Un cache de la console Utilisateurs et ordinateurs AD',
            'Une entrée ajoutée à AdminSDHolder, recopiée par SDProp',
          ],
          answer: 3,
          explain: "SDProp recopie l'ACL d'AdminSDHolder sur les groupes protégés toutes les 60 minutes : il faut corriger AdminSDHolder lui-même. Une GPO de groupes restreints agit sur les membres, pas sur l'ACL.",
        },
        {
          q: "Combien de temps attendre au minimum entre les deux réinitialisations de krbtgt dans un domaine avec les paramètres par défaut ?",
          options: [
            "Aucune : les deux peuvent s'enchaîner immédiatement",
            'Au moins 10 heures plus le délai de réplication',
            '30 jours, soit la rotation des mots de passe machine',
            "5 minutes, soit la tolérance d'horloge de Kerberos",
          ],
          answer: 1,
          explain: "Il faut attendre au moins la durée de vie maximale d'un TGT (10 heures) plus le délai de réplication : les TGT légitimes signés avec l'ancienne clé expirent et se renouvellent. Enchaîner immédiatement les deux réinitialisations invalide brutalement tous les tickets et provoque des pannes d'authentification.",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      id: 'defense-ad',
      title: 'Défendre Active Directory',
      minutes: 20,
      objectives: [
        'Appliquer le modèle de tiering et l\'Enterprise Access Model',
        'Déployer les protections clés : LAPS, Protected Users, signature, gMSA',
        'Auditer AD avec BloodHound, PingCastle et ORADAD et surveiller les bons événements',
      ],
      blocks: [
        {
          type: 'p',
          text: "Défendre AD, c'est d'abord supprimer les **chemins d'attaque** : les enchaînements de sessions, de droits et d'appartenances qui mènent d'un utilisateur quelconque à l'administration du domaine. Les correctifs logiciels comptent, mais la plupart des compromissions exploitent des configurations, pas des failles.",
        },
        {
          type: 'h',
          text: 'Le modèle de tiering',
        },
        {
          type: 'table',
          head: ['Niveau', 'Actifs', 'Règle'],
          rows: [
            ['Tier 0', "DC, ADCS, ADFS, Entra Connect, consoles de sauvegarde et d'hyperviseurs des DC, comptes d'administration du domaine", 'Ne s\'administre que depuis des postes dédiés de niveau 0'],
            ['Tier 1', 'Serveurs et applications métier', 'Comptes d\'administration distincts, jamais utilisés sur les postes'],
            ['Tier 2', 'Postes de travail, imprimantes, terminaux', 'Support avec des comptes propres à ce niveau'],
          ],
        },
        {
          type: 'p',
          text: "La règle fondamentale : **un compte d'un niveau ne s'authentifie jamais sur une machine d'un niveau inférieur**. Un administrateur du domaine qui se connecte à un poste y laisse ses secrets dans LSASS. Microsoft a fait évoluer ce modèle vers l'**Enterprise Access Model**, qui distingue plan de contrôle, plan de gestion, plan des données et accès utilisateurs, et l'étend au cloud.",
        },
        {
          type: 'terms',
          items: [
            { term: 'PAW (Privileged Access Workstation)', def: "Poste d'administration dédié et durci, sans messagerie ni navigation Internet, seul autorisé à administrer un niveau donné." },
            { term: 'Windows LAPS', def: "Solution intégrée à Windows depuis avril 2023 qui définit un mot de passe d'administrateur local unique et renouvelé par machine, stocké dans AD ou Entra ID." },
            { term: 'Protected Users', def: "Groupe de sécurité dont les membres n'utilisent ni NTLM, ni DES ou RC4 en Kerberos, ni délégation, et dont les secrets ne sont pas mis en cache ; TGT limité à 4 heures." },
            { term: 'gMSA (group Managed Service Account)', def: "Compte de service dont le mot de passe est généré et renouvelé par AD, récupérable uniquement par les machines autorisées." },
          ],
        },
        {
          type: 'list',
          items: [
            "**Windows LAPS** sur tous les postes et serveurs membres : supprime le Pass-the-Hash par mot de passe local partagé.",
            "**Protected Users** pour tous les comptes d'administration humains, après vérification qu'ils n'ont pas besoin de NTLM.",
            "**Signature SMB et LDAP, liaison de canal LDAPS, EPA** : rendent le relais NTLM inopérant.",
            "**gMSA** pour les comptes de service ; AES uniquement.",
            "**Réduction de NTLM** : audit, puis restrictions par serveur, puis blocage.",
            "**Spouleur d'impression arrêté** sur les DC et serveurs qui n'impriment pas ; **pré-authentification Kerberos** partout.",
            "**Sauvegarde hors ligne** d'AD, testée par une restauration en forêt isolée.",
          ],
        },
        {
          type: 'code',
          lang: 'powershell',
          caption: 'Mise en œuvre de quelques mesures',
          code: String.raw`# Signature SMB exigée (serveur)
Set-SmbServerConfiguration -RequireSecuritySignature $true -Force

# Sur les DC : signature LDAP et liaison de canal exigées
$ntds = 'HKLM:\SYSTEM\CurrentControlSet\Services\NTDS\Parameters'
Set-ItemProperty -Path $ntds -Name LDAPServerIntegrity -Value 2
Set-ItemProperty -Path $ntds -Name LdapEnforceChannelBinding -Value 2

# Administrateurs humains dans Protected Users
Add-ADGroupMember -Identity 'Protected Users' -Members adm-t0-alice, adm-t0-bob

# Windows LAPS : extension du schéma puis droits de mise à jour pour une OU
Update-LapsADSchema
Set-LapsADComputerSelfPermission -Identity 'OU=Postes,DC=corp,DC=local'`,
        },
        {
          type: 'vuln',
          vuln: {
            id: 'active-directory-chemins-admin',
            name: "Chemins d'attaque vers les administrateurs du domaine",
            severity: 'Critique',
            summary: "Des sessions, des appartenances imbriquées et des ACL permettent à un utilisateur ordinaire d'atteindre les droits d'administration du domaine en quelques étapes.",
            why: "Au fil des années s'accumulent : administrateurs du domaine qui se connectent aux postes, groupes imbriqués oubliés, droits `GenericAll` ou `WriteDacl` délégués à des équipes, comptes de service membres de Domain Admins. Aucun pris isolément ne semble grave ; enchaînés, ils forment un chemin.",
            exploit: "L'attaquant collecte les relations de l'annuaire (requêtes LDAP accessibles à tout utilisateur), calcule le plus court chemin vers Domain Admins avec BloodHound, puis le parcourt étape par étape.",
            impact: "Compromission du domaine depuis n'importe quel poste.",
            fixes: [
              "Mettre en œuvre le tiering et des PAW pour les comptes de niveau 0.",
              "Réduire Domain Admins, Enterprise Admins et les groupes équivalents (Account Operators, Backup Operators, Server Operators) au strict minimum, idéalement vides hors administrateurs nominatifs.",
              "Analyser les chemins avec BloodHound côté défense et couper en priorité les liens les plus empruntés.",
              "Répéter l'audit après chaque changement d'organisation.",
            ],
            detect: "Événements 4728, 4732 et 4756 (ajout à un groupe de sécurité) sur les groupes privilégiés ; 4624 d'un compte de niveau 0 sur une machine qui n'est pas de niveau 0 ; 5136 sur les ACL d'objets sensibles.",
            refs: ['MITRE ATT&CK T1078.002 (Domain Accounts)', 'ANSSI, points de contrôle Active Directory'],
          },
        },
        {
          type: 'table',
          head: ['Outil', 'Éditeur', 'Usage défensif'],
          rows: [
            ['BloodHound (CE)', 'SpecterOps', "Graphe des relations AD et chemins d'attaque vers les groupes privilégiés"],
            ['PingCastle', 'Netwrix', 'Rapport de risque noté, rapide à produire, avec recommandations'],
            ['ORADAD', 'ANSSI', "Collecte des données AD analysée selon les points de contrôle de l'ANSSI (niveaux 1 à 5)"],
            ['Locksmith', 'Trimarc (communautaire)', 'Détection et correction des erreurs de configuration ADCS'],
          ],
        },
        {
          type: 'table',
          head: ['Événement', 'Signification', 'Usage en détection'],
          rows: [
            ['4768', 'Demande de TGT', 'Pré-authentification absente, RC4, certificat'],
            ['4769', 'Demande de ticket de service', 'Kerberoasting (RC4, volume), Golden Ticket (sans 4768)'],
            ['4771 / 4776', 'Échec de pré-authentification / validation NTLM', 'Password spraying, inventaire NTLM'],
            ['4624 / 4625', 'Ouverture de session réussie / échouée', 'Type de logon, NTLM, compte de niveau 0 hors niveau 0'],
            ['4662', "Opération sur un objet de l'annuaire", 'DCSync (GUID de réplication)'],
            ['4728 / 4732 / 4756', 'Ajout à un groupe', 'Modification des groupes privilégiés'],
            ['5136', "Modification d'un objet", 'AdminSDHolder, GPO, délégation RBCD'],
            ['4886 / 4887', 'Demande / émission de certificat', 'Abus ADCS (ESC1, ESC8)'],
          ],
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Conti contre le HSE irlandais (2021)',
          text: "Le rapport post-incident publié en décembre 2021 montre que l'accès initial date d'un courriel piégé ouvert le 18 mars 2021 ; le ransomware Conti n'est déclenché que le 14 mai. Pendant huit semaines, les attaquants compromettent des comptes privilégiés et le domaine, et plusieurs alertes de l'antivirus restent sans suite. Le système de santé irlandais met des mois à se rétablir. Une surveillance des événements de ce tableau aurait laissé plusieurs semaines pour réagir.",
        },
        {
          type: 'check',
          question: {
            q: "BloodHound montre qu'un administrateur du domaine a une session ouverte sur 40 postes de travail. Quelle mesure coupe ce chemin durablement ?",
            options: [
              'Lui demander de fermer chaque soir ses sessions ouvertes',
              'Changer son mot de passe tous les mois, avec 20 caractères',
              'Tiering : refus de connexion du niveau 0 sur les postes',
              'Restreindre NetSessionEnum pour masquer ces sessions',
            ],
            answer: 2,
            explain: "Le tiering interdit aux comptes de niveau 0 d'ouvrir une session sur les postes, par des stratégies « Refuser l'ouverture de session », et impose d'administrer depuis un PAW : la règle devient technique et ne dépend plus des habitudes. Changer le mot de passe n'empêche pas sa capture lors de la prochaine connexion, et masquer les sessions à BloodHound ne les supprime pas.",
          },
        },
      ],
      keyPoints: [
        "Le tiering interdit à un compte de s'authentifier sur une machine de niveau inférieur ; l'Enterprise Access Model l'étend au cloud.",
        "LAPS, Protected Users, signature SMB/LDAP, liaison de canal, gMSA et réduction de NTLM forment le socle de durcissement.",
        "BloodHound, PingCastle, ORADAD et Locksmith permettent d'auditer comme un attaquant, avant lui.",
        "Événements à surveiller : 4768, 4769, 4771, 4776, 4624, 4662, 4728/4732/4756, 5136, 4887.",
      ],
      quiz: [
        {
          q: "Pourquoi les comptes d'administration humains doivent-ils être membres de Protected Users ?",
          options: [
            'Pour leur appliquer une politique de mot de passe plus longue',
            'Pour interdire NTLM, RC4, la délégation et le cache de leurs secrets',
            'Pour les exclure de la synchronisation des hashes vers Entra ID',
            "Pour masquer leurs attributs aux utilisateurs de l'annuaire",
          ],
          answer: 1,
          explain: "Protected Users impose des restrictions qui suppriment plusieurs techniques de vol et de réutilisation d'identifiants. Il ne modifie ni la politique de mot de passe, ni la synchronisation, ni la visibilité des comptes ; il faut vérifier au préalable que ces comptes n'ont pas besoin de NTLM.",
        },
        {
          q: "Quel outil de l'ANSSI permet de collecter les données d'un AD pour les analyser selon les points de contrôle de l'agence ?",
          options: [
            'PingCastle',
            'ADRecon',
            'Sysmon',
            'ORADAD',
          ],
          answer: 3,
          explain: "ORADAD est l'outil de collecte de l'ANSSI. PingCastle et ADRecon sont des outils tiers, le premier produisant son propre score de risque ; Sysmon journalise l'activité des postes, il ne collecte pas l'annuaire.",
        },
        {
          q: "Quelle est la conséquence directe de Windows LAPS sur le mouvement latéral ?",
          options: [
            'Un hash Administrateur local ne vaut plus que pour un seul poste',
            'Les comptes du domaine ne peuvent plus du tout se connecter aux postes',
            'NTLM est désactivé pour les comptes locaux des postes',
            'Les tickets Kerberos des administrateurs expirent plus vite',
          ],
          answer: 0,
          explain: "LAPS rend chaque mot de passe local unique et renouvelé : un hash volé ne vaut que pour une machine. Il ne désactive pas NTLM.",
        },
        {
          q: "Dans quel niveau placer le serveur Entra Connect qui synchronise AD avec Entra ID ?",
          options: [
            'Tier 2 (postes de travail)',
            "Tier 1 (serveurs d'applications)",
            'Tier 0 (contrôle du domaine)',
            'Hors tiering (service cloud)',
          ],
          answer: 2,
          explain: "Entra Connect dispose de droits de réplication et de synchronisation des hashes : le compromettre revient à compromettre le domaine. Il est installé sur site, donc bien dans le périmètre du tiering.",
        },
      ],
    },
  ],
  exam: [
    {
      q: "Lors d'un audit interne, vous obtenez un compte utilisateur standard. Quelle attaque ne nécessite aucun privilège supplémentaire et peut révéler le mot de passe d'un compte de service ?",
      options: ['DCSync', 'Kerberoasting', 'Golden Ticket', 'Extraction des secrets de LSASS'],
      answer: 1,
      explain: "Tout utilisateur authentifié peut demander des tickets de service pour des SPN : c'est le Kerberoasting. DCSync exige des droits de réplication et l'extraction des secrets de LSASS des droits d'administrateur local.",
    },
    {
      q: "Un SOC voit un 4769 avec `Ticket Encryption Type = 0x17` pour le SPN `HTTP/intranet` alors que tout le domaine est configuré en AES. Le compte demandeur a demandé 150 SPN différents en 30 secondes. Quelle est la réponse adaptée ?",
      options: [
        'Ignorer : RC4 reste courant pour les anciens services',
        'Désactiver le seul compte de service HTTP/intranet',
        'Contenir le demandeur et changer les mots de passe ciblés',
        'Redémarrer les DC pour invalider les tickets déjà émis',
      ],
      answer: 2,
      explain: "Le volume et le chiffrement RC4 sont typiques du Kerberoasting ; les tickets sont déjà en possession de l'attaquant, qui casse les mots de passe hors ligne. Il faut contenir le compte demandeur, changer en priorité les mots de passe des comptes de service ciblés et les migrer en gMSA. Désactiver un seul compte de service ou redémarrer les DC ne règle ni la source ni les autres cibles.",
    },
    {
      q: "Un pentesteur obtient le contrôle du domaine en relayant l'authentification d'un DC, forcée via MS-EFSRPC, vers `http://pki.corp.local/certsrv`. Quelles corrections bloquent cet enchaînement ? (plusieurs réponses)",
      options: [
        "Activer EPA et HTTPS sur l'inscription web ADCS",
        'Allonger les mots de passe des administrateurs',
        'Bloquer MS-EFSRPC par filtre RPC sur les DC',
        'Désactiver NTLM sur IIS au profit de Kerberos',
      ],
      answer: [0, 2, 3],
      explain: "Il s'agit d'ESC8 : couper la coercition (filtre RPC, arrêt du spouleur sur les DC), protéger la cible du relais (EPA, HTTPS, ou désinstallation du rôle) ou supprimer NTLM sur IIS cassent la chaîne. Les mots de passe n'interviennent pas : rien n'est cassé dans un relais.",
    },
    {
      q: "Après éviction d'un attaquant, l'équipe a changé tous les mots de passe d'administration et réinitialisé krbtgt deux fois. Une semaine plus tard, l'attaquant redevient administrateur du domaine. Quelle piste est la plus probable ?",
      options: [
        'Une faille Windows non corrigée sur les contrôleurs',
        'Un certificat ADCS ou une ACL AdminSDHolder restés en place',
        "Un mot de passe d'administration trop court, recassé",
        'Une erreur de réplication du nouveau mot de passe krbtgt',
      ],
      answer: 1,
      explain: "Certificats et ACL d'AdminSDHolder survivent aux changements de mots de passe et de krbtgt. Une remédiation complète inclut leur inventaire. Une faille logicielle est possible mais moins probable qu'une persistance oubliée.",
    },
    {
      q: "Un 4624 de type 3 en NTLM montre `Workstation Name = PC-COMPTA-12` mais une adresse IP source attribuée à un serveur Linux du réseau de développement. Que suspectez-vous ?",
      options: [
        'Une erreur de résolution DNS inverse sans gravité',
        'Une session RDP ouverte depuis le serveur Linux de développement',
        'Un relais NTLM ou un Pass-the-Hash depuis ce serveur',
        'Une synchronisation de fichiers Samba planifiée',
      ],
      answer: 2,
      explain: "Le nom de poste annoncé dans NTLM ne correspond pas à la machine source : c'est l'indice classique d'un relais ou d'une authentification émise par un outil. Une session RDP produirait un type de logon 10.",
    },
    {
      q: "Quel ensemble de mesures empêche le plus efficacement qu'un poste de travail compromis mène à l'administration du domaine ?",
      options: [
        'Antivirus EDR à jour et pare-feu Windows sur tous les postes',
        'Tiering avec PAW, LAPS, Credential Guard et Protected Users',
        'Changement mensuel des mots de passe de tous les utilisateurs',
        'Chiffrement BitLocker et Secure Boot sur tous les postes',
      ],
      answer: 1,
      explain: "Ces mesures suppriment ensemble les secrets privilégiés sur les postes et leur réutilisation latérale. BitLocker protège un disque éteint, sans effet sur un poste compromis en fonctionnement.",
    },
    {
      q: "Pourquoi isoler la PKI d'entreprise dans un domaine enfant de la même forêt ne la protège-t-il pas ?",
      options: [
        "Parce qu'un domaine enfant ne peut pas héberger de PKI",
        'Parce que les certificats sont publiés dans le DNS de la racine',
        'Parce que la frontière de sécurité est la forêt, pas le domaine',
        'Parce que les domaines enfants dépendent des DC de la racine',
      ],
      answer: 2,
      explain: "Les domaines d'une forêt se font une confiance transitive et partagent configuration et schéma : un administrateur de n'importe quel domaine de la forêt peut prendre le contrôle des autres. Une PKI d'entreprise publie de plus sa configuration au niveau de la forêt.",
    },
    {
      q: "Un événement 4662 montre une demande `DS-Replication-Get-Changes-All` par le compte `MSOL_4f2a1c` depuis le serveur Entra Connect. Quelle est l'analyse correcte ?",
      options: [
        'Un DCSync malveillant : il faut désactiver ce compte',
        'La synchronisation des hashes, fonctionnement normal',
        'Une erreur de configuration DNS du serveur Entra Connect',
        'Une réplication DFS-R lancée par le serveur de synchronisation',
      ],
      answer: 1,
      explain: "Le compte de synchronisation d'Entra Connect possède légitimement ces droits pour la synchronisation des hashes. C'est justement pourquoi ce serveur doit relever du niveau 0 : sa compromission vaut un DCSync.",
    },
    {
      q: "Quelle valeur de `LmCompatibilityLevel` faut-il viser sur les contrôleurs de domaine ?",
      options: ['0', '2', '3', '5'],
      answer: 3,
      explain: "La valeur 5 n'envoie que NTLMv2 et refuse LM et NTLMv1. La valeur 3 n'envoie que du NTLMv2 mais accepte encore LM et NTLMv1 en réception.",
    },
    {
      q: "Une machine Windows Server 2016 membre est configurée en délégation non contrainte pour une ancienne application. Le spouleur d'impression est actif sur les DC. Quel est le scénario redouté ?",
      options: [
        "Un DC forcé de s'authentifier sur le serveur y laisse son TGT",
        'Le serveur usurpe les utilisateurs auprès de cette seule application',
        'Les impressions des DC sont redirigées vers le serveur membre',
        'Les tickets Kerberos du domaine expirent plus tôt que prévu',
      ],
      answer: 0,
      explain: "La délégation non contrainte met en cache les TGT des comptes qui se connectent ; un attaquant qui compromet ce serveur force un DC à s'y authentifier via le spouleur et récupère son TGT. Cette délégation n'est pas limitée à une application. Il faut passer en délégation contrainte et arrêter le spouleur sur les DC.",
    },
    {
      q: "Quelle séquence de détection identifie le plus probablement un Golden Ticket ?",
      options: [
        "Un 4625 suivi d'un 4740 pour un compte d'administration",
        "Un 4720 suivi d'un 4732 dans le groupe Domain Admins",
        'Des 4769 sans 4768 préalable, en RC4 dans un domaine AES',
        "Un 7045 sur un contrôleur de domaine suivi d'un 4697",
      ],
      answer: 2,
      explain: "Un Golden Ticket est forgé hors ligne : aucun AS-REQ (4768) ne le précède, et les outils utilisent souvent RC4. 4720 suivi de 4732 décrit une création de compte ajouté à un groupe, et 7045 puis 4697 l'installation d'un service : d'autres formes de persistance.",
    },
  ],
};

export default mod;
