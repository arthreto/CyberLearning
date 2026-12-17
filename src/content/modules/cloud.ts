import type { Module } from '../types';

const mod: Module = {
  id: 'cloud',
  title: 'Sécurité du cloud et des conteneurs',
  tagline: "IAM, erreurs de configuration, conteneurs et Kubernetes : là où se jouent aujourd'hui la plupart des fuites de données.",
  description:
    "Dans le cloud, l'infrastructure se pilote par API et l'identité remplace le périmètre réseau. Les incidents viennent rarement d'une faille du fournisseur : ils viennent de permissions trop larges, de clés qui fuient, de services exposés par erreur. Ce module couvre le modèle de responsabilité partagée, l'IAM, les erreurs de configuration emblématiques, l'isolation des conteneurs, la sécurité de Kubernetes, puis la détection et la gestion de la posture.",
  category: 'Infrastructure',
  level: 'Avancé',
  icon: 'cloud',
  accent: '#818cf8',
  order: 7,
  prerequisites: ['Module Sécurité des systèmes Linux et Windows', 'Notions de réseau et de HTTP'],
  lessons: [
    // ─────────────────────────────────────────────────────────────
    {
      id: 'responsabilite-iam',
      title: 'Responsabilité partagée et IAM',
      minutes: 17,
      objectives: [
        'Situer la limite de responsabilité entre fournisseur et client selon IaaS, PaaS et SaaS',
        "Lire une politique IAM et appliquer le moindre privilège",
        "Comprendre pourquoi les clés d'accès longue durée sont dangereuses et comment s'en passer",
      ],
      blocks: [
        {
          type: 'p',
          text: "Le fournisseur sécurise **le cloud** (centres de données, matériel, hyperviseur, services managés) ; le client sécurise **ce qu'il met dans le cloud** : identités, configuration, données, applications. La limite se déplace selon le modèle de service, mais la gestion des identités et des données reste toujours à la charge du client.",
        },
        {
          type: 'table',
          head: ['Élément', 'IaaS (VM)', 'PaaS (base managée, fonctions)', 'SaaS (messagerie, CRM)'],
          rows: [
            ['Sécurité physique, hyperviseur', 'Fournisseur', 'Fournisseur', 'Fournisseur'],
            ["Système d'exploitation, correctifs", 'Client', 'Fournisseur', 'Fournisseur'],
            ['Réseau virtuel, pare-feu (firewall)', 'Client', 'Partagé', 'Fournisseur'],
            ['Application', 'Client', 'Client', 'Fournisseur'],
            ['Identités, accès, MFA', 'Client', 'Client', 'Client'],
            ['Données et leur classification', 'Client', 'Client', 'Client'],
          ],
        },
        {
          type: 'terms',
          items: [
            { term: 'IAM (Identity and Access Management)', def: "Service qui définit qui (principal) peut faire quelle action sur quelle ressource. Dans le cloud, c'est le vrai périmètre de sécurité." },
            { term: 'Principal', def: "Entité qui effectue une requête : utilisateur, rôle, compte de service, identité de charge de travail." },
            { term: 'Politique (policy)', def: "Document, souvent en JSON, qui autorise ou refuse des actions (`s3:GetObject`) sur des ressources, éventuellement sous conditions." },
            { term: 'Rôle', def: "Identité sans secret permanent, endossée temporairement par un utilisateur ou un service, qui reçoit des identifiants à durée limitée." },
            { term: "Clé d'accès", def: "Couple identifiant / secret permettant d'appeler l'API. Sur AWS, une clé longue durée commence par `AKIA`, une clé temporaire par `ASIA`." },
          ],
        },
        {
          type: 'p',
          text: "Sur AWS, l'évaluation d'une requête suit une règle simple : **un refus explicite l'emporte toujours**, puis il faut une autorisation explicite, sinon le refus est implicite. Au-dessus des politiques d'identité s'appliquent les SCP (Service Control Policies) de l'organisation et les permission boundaries, qui fixent un plafond que même un administrateur du compte ne peut pas dépasser.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'cloud-iam-permissif',
            name: 'Politique IAM trop permissive',
            severity: 'Critique',
            summary: "Une identité reçoit des droits génériques (`*`) ou des permissions qui lui permettent de s'attribuer davantage de droits.",
            why: "Écrire une politique précise demande du temps ; `\"Action\": \"*\"` fait fonctionner l'application immédiatement. Certaines permissions semblent anodines mais permettent une élévation : `iam:PassRole` combiné à `ec2:RunInstances` ou `lambda:CreateFunction`, `iam:CreatePolicyVersion`, `iam:AttachUserPolicy`.",
            exploit: "L'attaquant qui compromet l'identité (application vulnérable, clé volée) énumère ses droits, puis utilise une combinaison d'élévation : créer une fonction qui s'exécute avec un rôle administrateur, ou publier une nouvelle version de sa propre politique.",
            impact: "Contrôle du compte cloud : données, sauvegardes, création de ressources pour le minage, destruction.",
            fixes: [
              "Partir de zéro droit et ajouter les actions et ressources nécessaires ; utiliser IAM Access Analyzer pour générer une politique à partir de l'activité réelle.",
              "Restreindre `iam:PassRole` à des rôles précis avec une condition `iam:PassedToService`.",
              "Plafonner les droits par des SCP au niveau de l'organisation et des permission boundaries pour les rôles créés par les équipes.",
              "Revoir régulièrement les permissions inutilisées (dernier accès par service).",
            ],
            detect: "CloudTrail : `CreatePolicyVersion`, `AttachUserPolicy`, `AttachRolePolicy`, `PutUserPolicy`, `PassRole` vers un rôle privilégié. Les outils de CIEM et Access Analyzer signalent les permissions excessives et les accès externes.",
            example: {
              lang: 'json',
              bad: `{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": "*", "Resource": "*" }
  ]
}`,
              good: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject"],
      "Resource": "arn:aws:s3:::factures-prod/uploads/*"
    }
  ]
}`,
            },
            refs: ['CWE-269 (Improper Privilege Management)', 'MITRE ATT&CK T1098.003 (Additional Cloud Roles)'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'cloud-cle-acces-fuite',
            name: "Clé d'accès longue durée exposée",
            severity: 'Critique',
            summary: "Une clé d'accès permanente se retrouve dans un dépôt Git, une image de conteneur, un fichier de configuration ou un poste compromis.",
            why: "Une clé longue durée reste valide jusqu'à sa révocation, fonctionne depuis n'importe quelle adresse et n'est soumise à aucune MFA. Des robots parcourent en continu les dépôts publics et testent les clés en quelques minutes.",
            exploit: "L'attaquant récupère la clé, appelle `sts get-caller-identity` pour connaître l'identité, énumère les droits, puis exploite les ressources : copie de données, création d'instances de minage, persistance par création de nouveaux utilisateurs et clés.",
            impact: "Fuite de données, facture de plusieurs dizaines de milliers d'euros, compromission du compte.",
            fixes: [
              "Supprimer les clés longue durée : rôles pour les services (profils d'instance, rôles de tâche), fédération SSO (IAM Identity Center) pour les humains.",
              "Pour la CI/CD, utiliser la fédération OIDC (GitHub Actions, GitLab) qui délivre des identifiants temporaires.",
              "Activer l'analyse de secrets avec blocage à l'envoi (push protection) sur les dépôts et dans la CI.",
              "Si une clé est indispensable : périmètre minimal, condition sur l'adresse IP source, rotation régulière.",
            ],
            detect: "GuardDuty et les journaux CloudTrail : appels depuis une adresse ou un pays inhabituels, `GetCallerIdentity` puis énumération massive (`List*`, `Describe*`). AWS applique automatiquement une politique de quarantaine aux clés qu'il découvre exposées publiquement : cette alerte doit déclencher la procédure d'incident.",
            refs: ['CWE-798 (Use of Hard-coded Credentials)', 'MITRE ATT&CK T1552.001 (Credentials In Files)', 'MITRE ATT&CK T1078.004 (Cloud Accounts)'],
          },
        },
        {
          type: 'code',
          lang: 'bash',
          caption: 'Contrôles IAM avec la CLI AWS',
          code: `aws sts get-caller-identity                    # qui suis-je ?
aws iam generate-credential-report && \\
aws iam get-credential-report --query Content --output text | base64 -d > cred.csv
# cred.csv : âge des clés, dernière utilisation, MFA active ou non

aws iam list-access-keys --user-name deploy-bot
aws iam get-account-authorization-details > iam-snapshot.json   # tout l'IAM du compte
aws accessanalyzer list-findings --analyzer-arn <arn>          # accès externes et permissions inutilisées`,
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Uber (2016)',
          text: "Des attaquants trouvent des identifiants AWS dans un dépôt GitHub privé utilisé par des ingénieurs d'Uber. Ils accèdent à un bucket S3 contenant les données de 57 millions d'utilisateurs et chauffeurs. Uber paie 100 000 dollars aux attaquants en présentant le paiement comme une prime de bug bounty, et ne révèle la fuite qu'en 2017. Son ancien directeur de la sécurité est condamné en 2022 pour dissimulation.",
        },
        {
          type: 'check',
          question: {
            q: "Une politique autorise `s3:*` sur un bucket, et une SCP de l'organisation refuse `s3:DeleteBucket`. L'utilisateur peut-il supprimer le bucket ?",
            options: [
              "Oui, car la politique d'identité est la plus spécifique",
              "Oui, si l'utilisateur est administrateur du compte membre",
              "Non : le refus explicite de la SCP l'emporte sur `s3:*`",
              "Oui, car une SCP ne s'applique qu'aux nouveaux buckets",
            ],
            answer: 2,
            explain: "Un refus explicite, où qu'il se trouve, gagne sur toute autorisation, et la SCP plafonne les droits de tout le compte, y compris les ressources existantes. Les SCP s'appliquent même aux administrateurs du compte membre ; seul le compte de gestion de l'organisation y échappe.",
          },
        },
      ],
      keyPoints: [
        "Quel que soit le modèle (IaaS, PaaS, SaaS), les identités, les accès et les données restent sous la responsabilité du client.",
        "Évaluation IAM : refus explicite > autorisation explicite > refus implicite ; SCP et permission boundaries plafonnent les droits.",
        "`iam:PassRole`, `CreatePolicyVersion` et les jokers ouvrent des chemins d'élévation dans le cloud.",
        "Les clés longue durée doivent disparaître au profit des rôles, de la fédération SSO et de l'OIDC pour la CI/CD.",
      ],
      quiz: [
        {
          q: "Une entreprise utilise une base de données PostgreSQL managée. Qui est responsable de l'application des correctifs du moteur et de la configuration des comptes de la base ?",
          options: [
            'Le fournisseur pour le moteur, le client pour les comptes',
            'Le client pour les deux, comme sur une machine virtuelle',
            'Le fournisseur pour les deux, puisque le service est managé',
            'Le fournisseur pour les comptes, le client pour le moteur',
          ],
          answer: 0,
          explain: "En PaaS, le fournisseur gère le système et le moteur ; le client garde la main sur qui accède à la base, avec quels droits et depuis quel réseau. Un bucket ou une base exposés publiquement restent une erreur du client.",
        },
        {
          q: "Pourquoi `iam:PassRole` est-il une permission sensible ?",
          options: [
            'Elle permet de lire les identifiants stockés dans un rôle',
            "Elle permet d'attacher un rôle plus privilégié à sa ressource",
            "Elle permet de modifier la politique de confiance d'un rôle",
            "Elle permet d'endosser un rôle sans passer par la MFA",
          ],
          answer: 1,
          explain: "Créer une instance ou une fonction avec un rôle administrateur, puis y exécuter du code, revient à obtenir ces droits. Modifier la politique de confiance relève de `iam:UpdateAssumeRolePolicy`, endosser un rôle de `sts:AssumeRole`, et les rôles n'ont pas d'identifiants permanents à lire.",
        },
        {
          q: "Quelle est la meilleure façon de donner à un pipeline GitHub Actions l'accès à un compte AWS ?",
          options: [
            "Une clé d'accès IAM stockée dans les secrets du dépôt",
            "Les identifiants de l'administrateur, renouvelés chaque mois",
            "Une clé d'accès chiffrée dans un fichier `.env` versionné",
            'Une fédération OIDC vers un rôle limité au dépôt et à la branche',
          ],
          answer: 3,
          explain: "L'OIDC supprime tout secret permanent : le rôle n'est endossable que par le dépôt et la branche prévus, pour une durée courte. Une clé dans les secrets du dépôt reste une clé longue durée exposable.",
        },
        {
          q: "Une clé commençant par `ASIA` est trouvée dans un journal d'application. Qu'est-ce que cela indique ?",
          options: [
            "Une clé longue durée d'un utilisateur IAM",
            'Une clé de chiffrement gérée par KMS',
            'Des identifiants temporaires issus de STS',
            "Une clé d'accès créée pour le compte root",
          ],
          answer: 2,
          explain: "Le préfixe `ASIA` désigne des identifiants temporaires (rôle endossé), accompagnés d'un jeton de session. Ils restent exploitables jusqu'à expiration ; on peut révoquer les sessions actives du rôle.",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      id: 'erreurs-configuration',
      title: 'Erreurs de configuration : stockage public, SSRF et métadonnées',
      minutes: 17,
      objectives: [
        "Prévenir l'exposition publique des espaces de stockage",
        "Comprendre la chaîne SSRF vers le service de métadonnées utilisée contre Capital One",
        'Imposer IMDSv2 et restreindre les accès réseau d\'administration',
      ],
      blocks: [
        {
          type: 'p',
          text: "La grande majorité des incidents cloud proviennent d'une **misconfiguration** (erreur de configuration) côté client : un espace de stockage ouvert à tous, un port d'administration exposé, un rôle trop large attaché à une machine exposée. Ces erreurs sont faciles à commettre, faciles à trouver pour un attaquant, et faciles à détecter si l'on s'en donne les moyens.",
        },
        {
          type: 'terms',
          items: [
            { term: 'Bucket', def: "Conteneur de stockage objet (Amazon S3, Google Cloud Storage ; équivalent Azure : conteneur de compte de stockage)." },
            { term: 'IMDS (Instance Metadata Service)', def: "Service accessible depuis une machine virtuelle à l'adresse `169.254.169.254`, qui fournit sa configuration et les identifiants temporaires du rôle qui lui est attaché." },
            { term: 'SSRF (Server-Side Request Forgery)', def: "Falsification de requête côté serveur : l'attaquant fait émettre par le serveur une requête vers une adresse de son choix, y compris interne." },
            { term: 'Security group', def: "Pare-feu à états attaché à une interface réseau d'instance, qui définit les flux entrants et sortants autorisés." },
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'cloud-bucket-public',
            name: 'Espace de stockage accessible publiquement',
            severity: 'Critique',
            summary: "Un bucket ou un conteneur de stockage autorise la lecture, voire l'écriture, à toute personne sur Internet.",
            why: "Une ACL « public-read », une politique de bucket avec `\"Principal\": \"*\"` ou un accès anonyme activé pour partager un fichier « temporairement ». Sans blocage au niveau du compte, chaque équipe peut ouvrir un bucket sans contrôle central.",
            exploit: "Les noms de buckets se devinent (nom de l'entreprise, suffixes `-backup`, `-prod`) ou apparaissent dans le code des sites. Des outils énumèrent ces noms et listent le contenu des buckets ouverts.",
            impact: "Fuite de données massive ; en écriture, dépôt de logiciels malveillants servis aux clients ou remplacement de scripts chargés par un site.",
            fixes: [
              "Activer S3 Block Public Access au niveau du compte et de l'organisation (SCP interdisant de le désactiver). Il est actif par défaut sur les nouveaux buckets depuis avril 2023.",
              "Désactiver les ACL (Object Ownership « Bucket owner enforced ») et gérer l'accès uniquement par politiques.",
              "Partager ponctuellement un fichier par URL présignée à durée courte, ou via un CDN avec contrôle d'origine (CloudFront OAC).",
              "Sur Azure, désactiver l'accès anonyme au niveau du compte de stockage ; sur GCP, activer la prévention de l'accès public.",
            ],
            detect: "IAM Access Analyzer pour S3, règle AWS Config `s3-bucket-public-read-prohibited`, Amazon Macie pour la présence de données sensibles. CloudTrail : `PutBucketPolicy`, `PutBucketAcl`, `DeletePublicAccessBlock`.",
            refs: ['CWE-732 (Incorrect Permission Assignment for Critical Resource)', 'MITRE ATT&CK T1530 (Data from Cloud Storage)'],
          },
        },
        {
          type: 'steps',
          title: 'La chaîne Capital One (2019)',
          items: [
            { title: 'Pare-feu applicatif mal configuré', text: "Un WAF fondé sur ModSecurity, hébergé sur une instance EC2, peut être amené à émettre des requêtes vers une adresse arbitraire : c'est une SSRF." },
            { title: 'Accès à IMDSv1', text: "L'attaquante fait interroger `169.254.169.254` par le WAF et obtient les identifiants temporaires du rôle attaché à l'instance. IMDSv1 répond à une simple requête GET." },
            { title: 'Rôle trop permissif', text: "Le rôle du WAF peut lister et lire de nombreux buckets S3, alors qu'il n'en a aucun besoin." },
            { title: 'Exfiltration', text: "Les données d'environ 100 millions de personnes aux États-Unis et 6 millions au Canada sont copiées. Capital One reçoit une amende de 80 millions de dollars du régulateur bancaire américain en 2020 ; l'attaquante, ancienne employée d'AWS, est condamnée en 2022." },
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'cloud-imdsv1-ssrf',
            name: 'IMDSv1 accessible depuis une application vulnérable à la SSRF',
            severity: 'Critique',
            summary: "Une instance accepte IMDSv1 : toute SSRF dans une application qu'elle héberge permet de voler les identifiants de son rôle.",
            why: "IMDSv1 répond à une requête GET sans en-tête particulier : une SSRF, même limitée, suffit à lire `/latest/meta-data/iam/security-credentials/<rôle>`. IMDSv2 impose d'abord une requête PUT pour obtenir un jeton de session, puis l'envoi de ce jeton dans un en-tête ; il limite par défaut la réponse à un seul saut réseau et refuse les requêtes portant `X-Forwarded-For`.",
            exploit: "L'attaquant trouve un paramètre qui fait télécharger une URL par le serveur (aperçu d'image, webhook, import), le fait pointer vers le service de métadonnées et récupère les identifiants temporaires, qu'il utilise ensuite depuis sa propre machine.",
            impact: "Identifiants du rôle de l'instance, donc tous ses droits dans le compte cloud.",
            fixes: [
              "Imposer IMDSv2 (`HttpTokens=required`) sur toutes les instances et comme valeur par défaut du compte ; refuser par SCP le lancement d'instances sans IMDSv2 (condition `ec2:MetadataHttpTokens`).",
              "Garder la limite de sauts à 1, sauf conteneurs qui en ont besoin (2 au maximum).",
              "Donner au rôle de l'instance le strict minimum.",
              "Corriger la SSRF : liste d'autorisation de destinations, résolution DNS contrôlée, blocage des plages internes et de `169.254.0.0/16`.",
            ],
            detect: "Métrique CloudWatch `MetadataNoToken` (appels IMDSv1 encore effectués). GuardDuty signale l'utilisation des identifiants d'une instance depuis l'extérieur d'AWS (`InstanceCredentialExfiltration`).",
            example: {
              lang: 'bash',
              bad: `# IMDSv1 : une simple requête GET suffit
curl http://169.254.169.254/latest/meta-data/iam/security-credentials/`,
              good: `# IMDSv2 : jeton de session obligatoire
TOKEN=$(curl -s -X PUT http://169.254.169.254/latest/api/token \\
  -H "X-aws-ec2-metadata-token-ttl-seconds: 300")
curl -s -H "X-aws-ec2-metadata-token: $TOKEN" \\
  http://169.254.169.254/latest/meta-data/instance-id

# Imposer IMDSv2 sur une instance existante
aws ec2 modify-instance-metadata-options --instance-id i-0abc123 \\
  --http-tokens required --http-put-response-hop-limit 1`,
            },
            refs: ['CWE-918 (Server-Side Request Forgery)', 'MITRE ATT&CK T1552.005 (Cloud Instance Metadata API)'],
          },
        },
        {
          type: 'table',
          head: ['Erreur fréquente', 'Exemple', 'Correction'],
          rows: [
            ["Port d'administration ouvert à Internet", 'SSH 22 ou RDP 3389 depuis `0.0.0.0/0`', 'Session Manager, Azure Bastion, IAP ; aucune règle entrante publique'],
            ['Instantané public', 'Snapshot EBS ou image partagée publiquement', 'Blocage de l\'accès public aux snapshots au niveau du compte'],
            ['Base de données exposée', 'RDS avec « Publicly accessible »', 'Sous-réseau privé, accès via réseau privé ou proxy'],
            ['Journalisation absente', 'Pas de trail CloudTrail multi-régions', 'Trail d\'organisation centralisé (leçon 5)'],
            ['Compte root utilisé', 'Clés d\'accès sur le compte root', 'Aucune clé root, MFA matérielle, usage exceptionnel'],
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'cloud-security-group-ouvert',
            name: "Accès d'administration ouvert à tout Internet",
            severity: 'Élevée',
            summary: "Un security group autorise SSH, RDP ou un port de base de données depuis `0.0.0.0/0`.",
            why: "La règle est ajoutée pour dépanner depuis un réseau nomade, puis oubliée. Les plages d'adresses des fournisseurs cloud sont balayées en permanence : un port SSH exposé reçoit des tentatives en quelques minutes.",
            exploit: "Attaque par force brute ou réutilisation d'identifiants sur le service exposé, exploitation d'une vulnérabilité du service (par exemple RDP), puis accès au réseau virtuel et au rôle de l'instance.",
            impact: "Compromission de l'instance, porte d'entrée vers le reste du compte.",
            fixes: [
              "Supprimer les règles entrantes publiques sur les ports d'administration ; administrer via AWS Systems Manager Session Manager, Azure Bastion ou GCP IAP.",
              "Si un accès direct est indispensable : restreindre aux adresses de l'entreprise ou à un VPN, authentification par clé uniquement.",
              "Interdire ces règles par politique (AWS Config avec remédiation automatique, Azure Policy).",
            ],
            detect: "Règle AWS Config `restricted-ssh` et `restricted-common-ports`, CSPM. CloudTrail : `AuthorizeSecurityGroupIngress` avec `0.0.0.0/0`. VPC Flow Logs : volume de connexions entrantes rejetées puis acceptées sur 22 ou 3389.",
            refs: ['CWE-284 (Improper Access Control)', 'MITRE ATT&CK T1133 (External Remote Services)'],
          },
        },
        {
          type: 'callout',
          variant: 'warn',
          title: 'Cadre légal et règles des fournisseurs',
          text: "Énumérer les buckets d'une autre organisation ou utiliser une clé trouvée en ligne constitue un accès frauduleux (article 323-1 du Code pénal), même si la ressource est « ouverte ». Pour auditer vos propres comptes, il faut l'autorisation écrite de leur propriétaire et le respect de la politique de test du fournisseur : AWS, Azure et Google Cloud autorisent les tests d'intrusion sur vos ressources sans demande préalable, mais interdisent notamment les tests de déni de service et toute action visant leur propre infrastructure.",
        },
        {
          type: 'check',
          question: {
            q: "Une application hébergée sur EC2 propose un aperçu de liens : elle télécharge l'URL fournie par l'utilisateur. L'instance a IMDSv2 en mode `required`. La SSRF reste-t-elle grave ?",
            options: [
              "Non, IMDSv2 rend inoffensive toute SSRF sur l'instance",
              'Oui : elle atteint toujours les services internes du réseau',
              'Non, car EC2 bloque par défaut les requêtes vers le VPC',
              'Oui, car IMDSv2 expose davantage de métadonnées que v1',
            ],
            answer: 1,
            explain: "IMDSv2 coupe le scénario Capital One, car une SSRF simple ne peut pas émettre de PUT avec en-têtes. Mais la SSRF reste une porte vers les API internes, bases et consoles non exposées : elle doit être corrigée.",
          },
        },
      ],
      keyPoints: [
        "Block Public Access au niveau du compte et de l'organisation, ACL désactivées, URL présignées pour le partage.",
        "Capital One 2019 : SSRF + IMDSv1 + rôle trop large = 106 millions de personnes touchées.",
        "IMDSv2 (`HttpTokens=required`, limite de sauts à 1) neutralise le vol d'identifiants par SSRF simple.",
        "Aucun port d'administration ne doit être ouvert à `0.0.0.0/0` : Session Manager, Bastion ou IAP les remplacent.",
      ],
      quiz: [
        {
          q: "Quelle propriété d'IMDSv2 empêche une SSRF classique de lire les identifiants du rôle ?",
          options: [
            "Le chiffrement TLS imposé sur l'adresse 169.254.169.254",
            'Une authentification par signature SigV4 de chaque requête',
            'Un jeton obtenu par PUT puis exigé dans un en-tête',
            'Le déplacement du service vers une adresse IPv6 interne',
          ],
          answer: 2,
          explain: "La plupart des SSRF ne contrôlent ni la méthode HTTP ni les en-têtes. IMDSv2 ne change pas d'adresse, ne signe pas les requêtes et ne repose pas sur TLS.",
        },
        {
          q: "Un développeur doit partager un fichier de 2 Go avec un partenaire pendant 24 heures. Quelle solution recommandez-vous ?",
          options: [
            "Une URL présignée valable 24 heures sur l'objet précis",
            'Rendre le bucket public pendant 24 heures',
            'Envoyer les clés d\'accès du développeur au partenaire',
            'Créer un utilisateur IAM pour le partenaire avec `s3:*`',
          ],
          answer: 0,
          explain: "L'URL présignée donne accès à un seul objet pour une durée limitée, sans modifier la configuration du bucket. Ouvrir le bucket « temporairement » est l'origine de nombreuses fuites.",
        },
        {
          q: "Quel événement CloudTrail doit déclencher une alerte immédiate dans un compte de production ?",
          options: [
            '`GetObject` sur un bucket applicatif',
            "`DescribeInstances` par un outil d'inventaire",
            '`DeletePublicAccessBlock` sur un bucket',
            '`AssumeRole` par un service attendu',
          ],
          answer: 2,
          explain: "Retirer le blocage d'accès public prépare l'ouverture d'un bucket : c'est rarement légitime en production. Les autres événements sont des opérations courantes.",
        },
        {
          q: "Dans l'affaire Capital One, quelle mesure seule aurait limité le plus fortement l'impact, même avec la SSRF présente ?",
          options: [
            'Un mot de passe plus long et la MFA sur la console AWS',
            "Un rôle d'instance sans lecture des buckets de données",
            'Le chiffrement SSE-S3 de tous les buckets de données',
            "Un antivirus et un EDR installés sur l'instance du WAF",
          ],
          answer: 1,
          explain: "Avec un rôle limité au strict nécessaire du WAF, les identifiants volés n'auraient donné accès à rien d'utile. Le chiffrement côté serveur des buckets était transparent pour un rôle autorisé : il n'aurait rien empêché.",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      id: 'conteneurs',
      title: 'Sécurité des conteneurs',
      minutes: 16,
      objectives: [
        "Comprendre l'isolation par namespaces, cgroups, capabilities et seccomp",
        'Identifier les configurations qui permettent de s\'évader vers l\'hôte',
        'Construire et exécuter des images durcies',
      ],
      blocks: [
        {
          type: 'p',
          text: "Un conteneur n'est pas une machine virtuelle : c'est un **processus de l'hôte**, isolé par des fonctions du noyau Linux. Tous les conteneurs d'une machine partagent le même noyau. Une faille du noyau ou une isolation affaiblie par la configuration suffit donc à passer du conteneur à l'hôte, puis aux autres conteneurs.",
        },
        {
          type: 'terms',
          items: [
            { term: 'Namespaces', def: "Espaces de noms du noyau qui donnent au processus sa propre vue des PID, du réseau, des points de montage, du nom d'hôte, des utilisateurs (pid, net, mnt, uts, ipc, user, cgroup)." },
            { term: 'cgroups', def: "Groupes de contrôle qui limitent les ressources (CPU, mémoire, nombre de processus) d'un ensemble de processus." },
            { term: 'seccomp', def: "Filtre des appels système autorisés ; le profil par défaut de Docker bloque une quarantaine d'appels dangereux." },
            { term: 'Image', def: "Modèle en couches en lecture seule à partir duquel un conteneur est lancé, stocké dans un registre (registry)." },
            { term: 'Évasion de conteneur', def: "Container escape : obtention d'un accès à l'hôte depuis l'intérieur d'un conteneur." },
          ],
        },
        {
          type: 'table',
          head: ['Critère', 'Conteneur', 'Machine virtuelle'],
          rows: [
            ['Noyau', "Partagé avec l'hôte", 'Propre à chaque VM'],
            ['Frontière d\'isolation', 'Namespaces, cgroups, capabilities, seccomp, LSM', 'Hyperviseur matériel'],
            ['Démarrage', 'Quelques millisecondes', 'Quelques secondes à minutes'],
            ['Isolation renforcée possible', 'gVisor, Kata Containers, Firecracker', 'Native'],
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'cloud-conteneur-privilegie',
            name: 'Conteneur privilégié',
            severity: 'Critique',
            summary: "Un conteneur lancé avec `--privileged` (ou `privileged: true`) dispose de presque tous les pouvoirs de root sur l'hôte.",
            why: "Le mode privilégié accorde toutes les capabilities, donne accès à tous les périphériques de l'hôte et désactive seccomp et le profil AppArmor ou SELinux. Il est souvent activé pour faire fonctionner un outil qui manque d'une seule capability.",
            exploit: "Depuis le conteneur, l'attaquant monte le disque de l'hôte (`/dev/sda1`), écrit dans son système de fichiers (tâche cron, clé SSH) ou charge un module noyau : il contrôle l'hôte.",
            impact: "Compromission de l'hôte et de tous les conteneurs qu'il exécute.",
            fixes: [
              "Ne jamais utiliser le mode privilégié ; ajouter uniquement la capability nécessaire (`--cap-add`), après `--cap-drop ALL`.",
              "Exécuter en utilisateur non root (`USER` dans l'image), avec `--security-opt no-new-privileges` et un système de fichiers en lecture seule.",
              "Utiliser Docker ou Podman en mode rootless, ou les user namespaces, pour que root dans le conteneur ne soit pas root sur l'hôte.",
              "Dans Kubernetes, imposer le profil Pod Security `restricted` ou `baseline`.",
            ],
            detect: "`docker inspect --format '{{.HostConfig.Privileged}}'` sur chaque conteneur ; règle Falco « Launch Privileged Container » ; audit Kubernetes des pods avec `privileged: true`.",
            refs: ['CWE-250 (Execution with Unnecessary Privileges)', 'MITRE ATT&CK T1611 (Escape to Host)'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'cloud-docker-socket',
            name: 'Socket Docker monté dans un conteneur',
            severity: 'Critique',
            summary: "Le fichier `/var/run/docker.sock` de l'hôte est monté dans un conteneur, qui peut alors piloter le démon Docker.",
            why: "Le démon Docker tourne en root et obéit à quiconque peut écrire sur son socket. Les outils de CI, de supervision ou d'administration demandent souvent ce montage pour lancer des conteneurs.",
            exploit: "Un attaquant qui compromet le conteneur (dépendance vulnérable, interface exposée) demande au démon de lancer un nouveau conteneur privilégié montant `/` de l'hôte.",
            impact: "Root sur l'hôte.",
            fixes: [
              "Ne pas monter le socket ; pour construire des images en CI, utiliser des outils sans démon (BuildKit rootless, Kaniko, Buildah).",
              "Si l'accès à l'API est indispensable, passer par un proxy filtrant n'autorisant que les appels nécessaires en lecture.",
              "Considérer tout membre du groupe `docker` comme administrateur de l'hôte.",
            ],
            detect: "Inventaire des montages (`docker inspect`, admission Kubernetes interdisant les volumes `hostPath` vers le socket). Falco signale les connexions au socket Docker depuis un conteneur.",
            refs: ['CWE-269 (Improper Privilege Management)', 'MITRE ATT&CK T1610 (Deploy Container)', 'MITRE ATT&CK T1611 (Escape to Host)'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'cloud-image-non-maitrisee',
            name: 'Image de conteneur non maîtrisée',
            severity: 'Élevée',
            summary: "Les images utilisées contiennent des vulnérabilités connues, des secrets, ou proviennent de sources non vérifiées.",
            why: "Une image de base complète embarque des centaines de paquets inutiles. L'étiquette `latest` change sans prévenir. Des secrets copiés lors de la construction restent lisibles dans les couches, même supprimés ensuite. Des images malveillantes imitent des images populaires sur les registres publics.",
            exploit: "L'attaquant exploite une bibliothèque vulnérable de l'image, extrait un secret de ses couches, ou publie une image piégée dont le nom ressemble à une image officielle.",
            impact: "Compromission de l'application, fuite de secrets, minage de cryptomonnaie dans l'infrastructure.",
            fixes: [
              "Utiliser des images de base minimales (distroless, Alpine, images « hardened ») et des constructions multi-étapes.",
              "Analyser les images dans la CI et dans le registre (Trivy, Grype) et bloquer selon la criticité.",
              "Épingler les images par empreinte (`image@sha256:...`) et les signer (Sigstore cosign), vérifier la signature à l'admission.",
              "Injecter les secrets à l'exécution (gestionnaire de secrets, montage BuildKit `--mount=type=secret`), jamais par `COPY` ou `ENV`.",
            ],
            detect: "Analyse continue du registre ; politique d'admission (Kyverno, OPA Gatekeeper) refusant les images non signées ou issues de registres non approuvés ; détection de secrets dans les couches (Trivy `--scanners secret`).",
            example: {
              lang: 'dockerfile',
              bad: `FROM python:latest
COPY . /app
ENV AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXEMPLEKEY
RUN pip install -r /app/requirements.txt
CMD ["python", "/app/main.py"]          # s'exécute en root`,
              good: `FROM python:3.13-slim@sha256:<empreinte> AS build
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir --target /deps -r requirements.txt

FROM gcr.io/distroless/python3-debian12:nonroot
COPY --from=build /deps /deps
COPY src/ /app/
ENV PYTHONPATH=/deps
USER nonroot
CMD ["/app/main.py"]                    # secrets injectés à l'exécution`,
            },
            refs: ['CWE-1104 (Use of Unmaintained Third Party Components)', 'CWE-538 (Insertion of Sensitive Information into Externally-Accessible File or Directory)', 'MITRE ATT&CK T1525 (Implant Internal Image)'],
          },
        },
        {
          type: 'code',
          lang: 'bash',
          caption: 'Lancer un conteneur durci et vérifier son isolation',
          code: `docker run -d --name api \\
  --user 10001:10001 \\
  --cap-drop ALL \\
  --security-opt no-new-privileges \\
  --read-only --tmpfs /tmp \\
  --pids-limit 200 --memory 512m \\
  registre.interne/api@sha256:<empreinte>

# Depuis l'intérieur : capabilities effectives (masque hexadécimal)
grep Cap /proc/1/status
# Analyse d'une image avant déploiement
trivy image --severity HIGH,CRITICAL registre.interne/api:1.4.2`,
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'runc : CVE-2019-5736 et Leaky Vessels (2024)',
          text: "En février 2019, CVE-2019-5736 permet à un conteneur malveillant d'écraser le binaire `runc` de l'hôte et d'obtenir root sur celui-ci lors de la prochaine exécution d'une commande dans le conteneur. En janvier 2024, CVE-2024-21626 (série Leaky Vessels) exploite un descripteur de fichier de l'hôte laissé ouvert par runc pour accéder au système de fichiers de l'hôte via `WORKDIR`. Le moteur d'exécution fait partie de la surface d'attaque : il se met à jour comme le noyau.",
        },
        {
          type: 'check',
          question: {
            q: "Une équipe monte `/var/run/docker.sock` dans son conteneur de supervision « en lecture seule » (`:ro`). Le risque est-il écarté ?",
            options: [
              'Oui, le montage en lecture seule empêche toute commande',
              "Oui, si le conteneur n'est pas lancé en mode privilégié",
              "Non, car `:ro` n'empêche pas de supprimer le socket",
              "Non : `:ro` n'empêche pas d'envoyer des requêtes à l'API",
            ],
            answer: 3,
            explain: "`:ro` interdit de modifier ou supprimer le fichier socket lui-même, mais communiquer par un socket n'est pas une écriture dans le fichier au sens du montage : l'API reste entièrement pilotable. Un proxy filtrant ou la suppression du montage sont les seules vraies corrections.",
          },
        },
      ],
      keyPoints: [
        "Un conteneur est un processus de l'hôte qui partage son noyau : l'isolation dépend de la configuration.",
        "`--privileged`, le socket Docker monté et les volumes `hostPath` sensibles équivalent à root sur l'hôte.",
        "Exécution durcie : utilisateur non root, `--cap-drop ALL`, `no-new-privileges`, système de fichiers en lecture seule, seccomp actif.",
        "Images minimales, analysées, épinglées par empreinte, signées, sans secrets dans les couches.",
      ],
      quiz: [
        {
          q: "Pourquoi une faille du noyau Linux est-elle plus grave pour des conteneurs que pour des machines virtuelles ?",
          options: [
            "Parce que tous les conteneurs d'un hôte partagent son noyau",
            "Parce que les conteneurs n'ont pas de pare-feu par défaut",
            'Parce que les conteneurs ne peuvent pas être mis à jour à chaud',
            "Parce que les VM n'exécutent pas de noyau Linux complet",
          ],
          answer: 0,
          explain: "Exploiter le noyau depuis un conteneur, c'est exploiter le noyau de l'hôte, commun à tous les conteneurs. Une VM a son propre noyau, séparé par l'hyperviseur.",
        },
        {
          q: "Un secret a été copié dans une image par `COPY .env /app/` puis supprimé par `RUN rm /app/.env` dans l'instruction suivante. Est-il protégé ?",
          options: [
            "Oui, le fichier n'existe plus dans l'image finale",
            "Non : il reste lisible dans la couche de l'instruction COPY",
            "Oui, si l'image n'est poussée que dans un registre privé",
            'Oui, car Docker chiffre chaque couche avec sa propre clé',
          ],
          answer: 1,
          explain: "Chaque instruction crée une couche ; la suppression masque le fichier dans la couche suivante sans l'effacer de la précédente. Une image privée peut fuir ou être lue par toute personne ayant accès au registre.",
        },
        {
          q: "Quelle option empêche un processus du conteneur d'acquérir de nouveaux privilèges via un binaire SUID ?",
          options: [
            '`--read-only --tmpfs /tmp:rw`',
            '`--security-opt apparmor=docker-default`',
            '`--user 1000:1000`',
            '`--security-opt no-new-privileges`',
          ],
          answer: 3,
          explain: "`no-new-privileges` positionne l'indicateur noyau qui fait ignorer les bits SUID et les capabilities de fichier lors d'un `execve`. `--read-only` empêche l'écriture, pas l'exécution d'un binaire SUID existant ; `--user` fixe seulement l'utilisateur de départ, qu'un binaire SUID root permet justement de quitter, et le profil AppArmor par défaut ne neutralise pas le SUID.",
        },
        {
          q: "Quelle pratique garantit que l'image déployée est exactement celle qui a été analysée et validée ?",
          options: [
            "Utiliser l'étiquette `latest` du registre interne",
            "Reconstruire l'image sur chaque serveur au déploiement",
            "Épingler l'image par empreinte `sha256` et la signer",
            'Utiliser une étiquette de version comme `1.4.2`',
          ],
          answer: 2,
          explain: "L'empreinte identifie un contenu immuable ; la signature, vérifiée à l'admission, prouve sa provenance. Une étiquette, `latest` comme `1.4.2`, peut pointer vers une autre image à tout moment.",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      id: 'kubernetes',
      title: 'Sécurité de Kubernetes',
      minutes: 19,
      objectives: [
        "Situer les composants critiques d'un cluster et l'API server comme point de contrôle central",
        'Appliquer le moindre privilège avec RBAC et les comptes de service',
        'Cloisonner avec les NetworkPolicies et les Pod Security Standards',
      ],
      blocks: [
        {
          type: 'p',
          text: "Kubernetes orchestre des conteneurs sur un ensemble de machines. Toute action passe par l'**API server** : déployer, lire un secret, ouvrir un shell dans un pod. Sécuriser un cluster, c'est donc contrôler qui parle à l'API, ce qu'il a le droit d'y faire, et ce que les pods peuvent faire une fois lancés.",
        },
        {
          type: 'terms',
          items: [
            { term: 'Pod', def: "Plus petite unité déployable : un ou plusieurs conteneurs partageant réseau et stockage." },
            { term: 'etcd', def: "Base clé-valeur qui stocke tout l'état du cluster, secrets compris. Y accéder équivaut à contrôler le cluster." },
            { term: 'kubelet', def: "Agent présent sur chaque nœud, qui lance les pods. Son API (port 10250) permet d'exécuter des commandes dans les conteneurs." },
            { term: 'ServiceAccount', def: "Identité attribuée à un pod pour appeler l'API ; son jeton est monté par défaut dans le pod." },
            { term: 'RBAC', def: "Role-Based Access Control : des Roles (par namespace) ou ClusterRoles (globaux) définissent des verbes sur des ressources, attribués par des RoleBindings ou ClusterRoleBindings." },
            { term: 'NetworkPolicy', def: "Règle de filtrage des flux entre pods, appliquée par le plugin réseau (CNI)." },
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'cloud-k8s-api-exposee',
            name: 'API server, kubelet ou tableau de bord exposés',
            severity: 'Critique',
            summary: "Un composant de contrôle du cluster est accessible depuis Internet, parfois sans authentification.",
            why: "Clusters créés avec un point de terminaison public par défaut, authentification anonyme du kubelet laissée active, tableau de bord installé avec un compte de service administrateur et exposé pour le confort des équipes.",
            exploit: "Des moteurs comme Shodan indexent ces interfaces. L'attaquant liste les pods, lit les secrets ou exécute des commandes dans les conteneurs, puis déploie ses propres charges.",
            impact: "Contrôle du cluster, vol de secrets (dont des identifiants cloud), minage de cryptomonnaie.",
            fixes: [
              "Point de terminaison de l'API privé, ou restreint à des plages d'adresses autorisées ; accès via VPN ou bastion.",
              "Kubelet : `--anonymous-auth=false` et `--authorization-mode=Webhook`.",
              "Ne pas déployer le tableau de bord, ou sans droits d'administrateur et sans exposition publique.",
              "Désactiver l'authentification anonyme de l'API server si les sondes de santé le permettent, et ne jamais lier de rôle à `system:anonymous`.",
            ],
            detect: "Analyse externe de la surface exposée (ports 6443, 10250, 2379). Journaux d'audit Kubernetes : requêtes de `system:anonymous` ou depuis des adresses inconnues. CSPM sur la configuration du cluster managé.",
            refs: ['CWE-306 (Missing Authentication for Critical Function)', 'MITRE ATT&CK T1133 (External Remote Services)', 'MITRE ATT&CK T1609 (Container Administration Command)'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Tesla (2018)',
          text: "En février 2018, des chercheurs de RedLock découvrent qu'une console d'administration Kubernetes de Tesla est accessible sans mot de passe. Des attaquants l'utilisent pour exécuter des mineurs de cryptomonnaie en limitant leur consommation pour rester discrets, et un pod contient des identifiants d'accès à un environnement AWS. Un tableau de bord exposé a suffi.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'cloud-k8s-rbac-excessif',
            name: 'RBAC excessif et jetons de compte de service montés partout',
            severity: 'Élevée',
            summary: "Des comptes de service disposent de droits larges, et leur jeton est disponible dans chaque pod.",
            why: "Le jeton du ServiceAccount est monté automatiquement dans le pod. Des charts Helm installent des ClusterRoles avec `*`, ou lient `cluster-admin` au compte `default`. Certains verbes sont des élévations directes : `create pods` (lancer un pod privilégié), `get secrets`, `escalate`, `bind`, `impersonate`, `create pods/exec`.",
            exploit: "L'attaquant qui compromet une application lit le jeton dans `/var/run/secrets/kubernetes.io/serviceaccount/token`, interroge l'API, et utilise les droits obtenus pour lire les secrets ou créer un pod privilégié sur un nœud.",
            impact: "Du pod compromis au contrôle du cluster.",
            fixes: [
              "Un ServiceAccount dédié par application, sans droits si elle n'appelle pas l'API ; `automountServiceAccountToken: false` par défaut.",
              "Roles limités à un namespace, sans joker ; éviter les ClusterRoleBindings hors composants système.",
              "Revoir les droits avec `kubectl auth can-i --list --as=system:serviceaccount:<ns>:<sa>` et des outils comme rbac-tool ou KubiScan.",
            ],
            detect: "Journaux d'audit : appels de l'API par un ServiceAccount d'application vers `secrets`, `pods/exec` ou la création de pods ; requêtes refusées en rafale (énumération).",
            example: {
              lang: 'yaml',
              bad: `apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: app-admin
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: cluster-admin
subjects:
  - kind: ServiceAccount
    name: default
    namespace: shop`,
              good: `apiVersion: v1
kind: ServiceAccount
metadata:
  name: shop-api
  namespace: shop
automountServiceAccountToken: false
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: lire-config
  namespace: shop
rules:
  - apiGroups: [""]
    resources: ["configmaps"]
    resourceNames: ["shop-settings"]
    verbs: ["get"]`,
            },
            refs: ['CWE-269 (Improper Privilege Management)', 'MITRE ATT&CK T1528 (Steal Application Access Token)'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'cloud-k8s-secrets-clair',
            name: 'Secrets Kubernetes non chiffrés',
            severity: 'Élevée',
            summary: "Les objets Secret sont stockés en base64 dans etcd, sans chiffrement, et lisibles par de nombreux comptes.",
            why: "Le base64 est un encodage, pas un chiffrement. Sans configuration de chiffrement au repos, quiconque accède à etcd ou à ses sauvegardes lit tous les secrets. Le droit `list secrets` sur un namespace donne aussi tous les secrets d'un coup.",
            exploit: "Accès à une sauvegarde d'etcd, à un nœud de contrôle, ou à un compte doté de `get/list secrets` : l'attaquant décode les secrets et obtient mots de passe de bases, clés d'API et identifiants cloud.",
            impact: "Fuite des secrets de toutes les applications, rebond vers les bases de données et le compte cloud.",
            fixes: [
              "Activer le chiffrement au repos des Secrets (`EncryptionConfiguration` avec un fournisseur KMS) ; c'est une option à cocher sur la plupart des offres managées.",
              "Stocker les secrets dans un gestionnaire externe (Vault, AWS Secrets Manager, Azure Key Vault) synchronisé par External Secrets Operator ou le pilote CSI.",
              "Restreindre `get`, `list` et `watch` sur `secrets` aux seuls comptes qui en ont besoin ; chiffrer et protéger les sauvegardes d'etcd.",
            ],
            detect: "Journaux d'audit au niveau `Metadata` pour les ressources `secrets` : lecture en masse ou par un compte inhabituel.",
            refs: ['CWE-312 (Cleartext Storage of Sensitive Information)', 'MITRE ATT&CK T1552.007 (Container API)'],
          },
        },
        {
          type: 'p',
          text: "Par défaut, **tous les pods peuvent communiquer avec tous les pods** du cluster, quel que soit leur namespace. Une NetworkPolicy « tout refuser » par namespace, suivie d'autorisations explicites, limite le mouvement latéral. Elle n'a d'effet que si le plugin réseau la prend en charge (Calico, Cilium ; certains plugins de base l'ignorent).",
        },
        {
          type: 'table',
          head: ['Profil Pod Security Standards', 'Ce qu\'il autorise', 'Usage'],
          rows: [
            ['privileged', 'Tout, y compris privilégié et accès à l\'hôte', 'Composants système uniquement (CNI, agents de nœud)'],
            ['baseline', 'Interdit privilégié, `hostNetwork`, `hostPID`, `hostPath` et capabilities dangereuses', 'Minimum pour toute application'],
            ['restricted', 'Impose en plus utilisateur non root, `allowPrivilegeEscalation: false`, `drop ALL`, seccomp', 'Cible pour les applications'],
          ],
        },
        {
          type: 'code',
          lang: 'yaml',
          caption: 'Namespace en profil restricted, refus réseau par défaut et pod conforme',
          code: `apiVersion: v1
kind: Namespace
metadata:
  name: shop
  labels:
    pod-security.kubernetes.io/enforce: restricted
---
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: tout-refuser
  namespace: shop
spec:
  podSelector: {}
  policyTypes: ["Ingress", "Egress"]
---
apiVersion: v1
kind: Pod
metadata:
  name: shop-api
  namespace: shop
spec:
  serviceAccountName: shop-api
  securityContext:
    runAsNonRoot: true
    seccompProfile: { type: RuntimeDefault }
  containers:
    - name: api
      image: registre.interne/shop-api@sha256:<empreinte>
      securityContext:
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities: { drop: ["ALL"] }`,
        },
        {
          type: 'callout',
          variant: 'info',
          title: 'PodSecurityPolicy a disparu',
          text: "PodSecurityPolicy a été supprimée dans Kubernetes 1.25 (2022). Elle est remplacée par le contrôleur d'admission intégré Pod Security Admission, piloté par les étiquettes de namespace ci-dessus, et complétée si besoin par Kyverno ou OPA Gatekeeper pour des règles plus fines.",
        },
        {
          type: 'check',
          question: {
            q: "Un attaquant compromet un pod du namespace `shop`. Aucune NetworkPolicy n'existe dans le cluster. Que peut-il atteindre par le réseau ?",
            options: [
              'Uniquement les pods du namespace shop et leurs services',
              'Tous les pods du cluster, quel que soit leur namespace',
              'Rien, Kubernetes isole les pods entre eux par défaut',
              'Uniquement Internet, via la passerelle NAT du nœud',
            ],
            answer: 1,
            explain: "Sans NetworkPolicy, le réseau des pods est plat : les namespaces sont un découpage administratif, pas une barrière réseau. L'attaquant atteint tous les pods et les services internes accessibles depuis les nœuds. Il faut un refus par défaut puis des autorisations explicites.",
          },
        },
      ],
      keyPoints: [
        "L'API server est le point de contrôle central : ni lui, ni le kubelet, ni etcd, ni le tableau de bord ne doivent être exposés.",
        "`create pods`, `get secrets`, `escalate`, `bind` et `impersonate` sont des élévations ; `automountServiceAccountToken: false` par défaut.",
        "Les Secrets sont en base64 : chiffrement au repos par KMS ou gestionnaire de secrets externe.",
        "Réseau plat par défaut : NetworkPolicy de refus par namespace ; Pod Security Standards `restricted` pour les applications.",
      ],
      quiz: [
        {
          q: "Un ServiceAccount d'application dispose du droit `create` sur `pods` dans son namespace, sans autre droit. Pourquoi est-ce dangereux ?",
          options: [
            'Il peut supprimer et remplacer les autres pods du namespace',
            'Il peut créer un pod qui monte un ServiceAccount plus privilégié',
            'Il peut lire les journaux de tous les pods du namespace',
            "Aucun risque : un pod créé n'hérite que des droits de son créateur",
          ],
          answer: 1,
          explain: "Créer un pod permet de choisir son ServiceAccount, ses volumes et, sans Pod Security, un mode privilégié qui donne accès au nœud : c'est une élévation connue. Un pod n'hérite pas des droits de son créateur mais de son ServiceAccount, et supprimer des pods ou lire leurs journaux exige d'autres verbes.",
        },
        {
          q: "Que contient réellement la valeur `cGFzc3dvcmQxMjM=` dans un objet Secret ?",
          options: [
            "Un mot de passe chiffré en AES par la clé d'etcd",
            "Un hash du mot de passe, salé par l'API server",
            'Une référence vers un secret stocké dans un coffre externe',
            'Le mot de passe encodé en base64, sans aucune clé',
          ],
          answer: 3,
          explain: "Le base64 se décode sans clé (`password123`). Le chiffrement au repos protège etcd, mais l'API renvoie toujours la valeur décodable à qui a le droit `get`.",
        },
        {
          q: "Quel profil Pod Security Standards viser pour une application web classique ?",
          options: [
            '`restricted`, appliqué en mode enforce',
            '`privileged`, appliqué en mode enforce',
            '`baseline`, `restricted` étant réservé au système',
            '`baseline` en mode audit uniquement',
          ],
          answer: 0,
          explain: "Une application web n'a besoin d'aucun privilège : `restricted`, appliqué en mode enforce, est la cible. `privileged` est réservé aux composants système qui doivent agir sur le nœud, et le mode audit ne bloque rien.",
        },
        {
          q: "Une NetworkPolicy « tout refuser » est appliquée, mais les flux entre pods passent toujours. Quelle est la cause la plus probable ?",
          options: [
            "La politique ne s'applique qu'aux pods créés après elle",
            'Les NetworkPolicies ne concernent que le trafic sortant',
            "Le plugin CNI n'applique pas les NetworkPolicies",
            'Les pods tournent en root et ignorent la politique',
          ],
          answer: 2,
          explain: "Kubernetes enregistre la politique, mais c'est le CNI qui l'applique : sans prise en charge, elle reste sans effet. Une NetworkPolicy s'applique aussi aux pods existants et couvre l'entrant et le sortant selon `policyTypes`.",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      id: 'detection-posture',
      title: 'Détection et gestion de la posture',
      minutes: 17,
      objectives: [
        'Mettre en place une journalisation cloud complète et inviolable',
        'Distinguer CSPM, CWPP, CIEM et CNAPP',
        "Détecter les erreurs dès l'infrastructure as code et situer la qualification SecNumCloud",
      ],
      blocks: [
        {
          type: 'p',
          text: "Dans le cloud, chaque action est un appel d'API : créer une machine, ouvrir un bucket, changer une permission. Les journaux d'API sont donc la source de détection principale. La deuxième approche, préventive, vérifie en continu la configuration par rapport à un référentiel : c'est la gestion de la **posture**.",
        },
        {
          type: 'table',
          head: ['Fournisseur', 'Journal des actions', 'Remarque'],
          rows: [
            ['AWS', 'CloudTrail', "90 jours d'historique des événements de gestion par défaut ; un trail est nécessaire pour la conservation ; les événements de données (lecture S3) sont désactivés par défaut"],
            ['Azure', "Journal d'activité, journaux de connexion Entra ID", 'Les journaux de diagnostic des ressources sont à activer un par un'],
            ['Google Cloud', 'Cloud Audit Logs', 'Admin Activity toujours actif ; Data Access désactivé par défaut (sauf BigQuery)'],
            ['Kubernetes', "Journaux d'audit de l'API server", 'Une politique d\'audit doit être définie ; à activer sur les offres managées'],
            ['Réseau', 'VPC Flow Logs, NSG Flow Logs', 'Métadonnées de flux, utiles pour l\'exfiltration et le balayage'],
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'cloud-journalisation-incomplete',
            name: 'Journalisation cloud incomplète ou modifiable',
            severity: 'Élevée',
            summary: "Les journaux d'API ne couvrent pas toutes les régions et tous les comptes, ou sont stockés là où l'attaquant peut les supprimer.",
            why: "Un trail configuré dans une seule région, ou seulement dans le compte de production, laisse des angles morts que les attaquants exploitent (création de ressources dans une région inutilisée). Des journaux stockés dans le même compte sont supprimés par quiconque y obtient les droits d'administration.",
            exploit: "Une fois administrateur du compte, l'attaquant appelle `StopLogging`, `DeleteTrail` ou modifie les sélecteurs d'événements, puis agit sans trace ; ou il opère directement dans une région non journalisée.",
            impact: "Investigation impossible, détection aveugle, non-conformité réglementaire.",
            fixes: [
              "Créer un trail d'organisation multi-régions couvrant tous les comptes, y compris les événements de données pour les buckets sensibles.",
              "Stocker les journaux dans un compte d'archivage dédié, avec S3 Object Lock et chiffrement KMS ; activer la validation d'intégrité des fichiers journaux.",
              "Interdire par SCP `StopLogging`, `DeleteTrail` et `UpdateTrail` aux comptes membres.",
              "Désactiver par SCP les régions non utilisées.",
            ],
            detect: "Alerte immédiate sur `StopLogging`, `DeleteTrail`, `UpdateTrail`, `PutEventSelectors`, `DeleteFlowLogs`. GuardDuty signale la désactivation de la journalisation (`Stealth:IAMUser/CloudTrailLoggingDisabled`).",
            refs: ['CWE-778 (Insufficient Logging)', 'MITRE ATT&CK T1562.008 (Disable or Modify Cloud Logs)'],
          },
        },
        {
          type: 'code',
          lang: 'bash',
          caption: 'Rechercher des actions sensibles dans CloudTrail',
          code: `# Désactivation de la journalisation ces 7 derniers jours
aws cloudtrail lookup-events \\
  --lookup-attributes AttributeKey=EventName,AttributeValue=StopLogging \\
  --start-time "$(date -u -d '-7 days' +%Y-%m-%dT%H:%M:%SZ)"

# Création de clés d'accès (persistance fréquente)
aws cloudtrail lookup-events \\
  --lookup-attributes AttributeKey=EventName,AttributeValue=CreateAccessKey

# Exemples d'événements à surveiller en continu :
#   ConsoleLogin sans MFA, connexion root, AttachUserPolicy avec AdministratorAccess,
#   CreateUser, PutBucketPolicy, AuthorizeSecurityGroupIngress 0.0.0.0/0`,
        },
        {
          type: 'terms',
          items: [
            { term: 'CSPM (Cloud Security Posture Management)', def: "Vérification continue de la configuration des comptes cloud par rapport à des référentiels (CIS, bonnes pratiques du fournisseur) : buckets publics, chiffrement absent, MFA manquante." },
            { term: 'CWPP (Cloud Workload Protection Platform)', def: "Protection des charges de travail : vulnérabilités et comportement des VM, conteneurs et fonctions." },
            { term: 'CIEM (Cloud Infrastructure Entitlement Management)', def: "Analyse des identités et permissions cloud : droits excessifs, inutilisés, chemins d'élévation." },
            { term: 'CNAPP (Cloud-Native Application Protection Platform)', def: "Plateforme qui réunit CSPM, CWPP, CIEM et l'analyse de l'infrastructure as code, pour corréler une vulnérabilité, une exposition et une permission sur un même actif." },
            { term: 'IaC (Infrastructure as Code)', def: "Description de l'infrastructure dans des fichiers versionnés (Terraform, CloudFormation, Bicep, manifestes Kubernetes)." },
          ],
        },
        {
          type: 'p',
          text: "Corriger une erreur dans la console ne sert à rien si le code Terraform la recrée au prochain déploiement. L'analyse de l'IaC dans la CI (Checkov, KICS, Trivy, qui intègre désormais tfsec) bloque la configuration fautive avant son déploiement ; la CSPM détecte ensuite la **dérive** entre le code et la réalité.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'cloud-iac-non-analysee',
            name: "Infrastructure as code déployée sans contrôle de sécurité",
            severity: 'Moyenne',
            summary: "Les modules Terraform ou manifestes partagés contiennent des configurations dangereuses, reproduites à chaque déploiement.",
            why: "Un module copié d'un exemple ouvre un bucket, désactive le chiffrement ou crée un security group ouvert. Sans analyse dans la chaîne de déploiement, l'erreur se propage à tous les environnements qui l'utilisent.",
            exploit: "L'attaquant n'exploite pas le code lui-même mais ses effets : ressources exposées sur tous les environnements, de façon identique et prévisible.",
            impact: "Erreurs de configuration industrialisées, corrections manuelles écrasées au déploiement suivant.",
            fixes: [
              "Analyser l'IaC à chaque requête de fusion (Checkov, KICS, Trivy) et bloquer selon la criticité.",
              "Publier des modules internes validés et sécurisés par défaut, plutôt que des copies d'exemples.",
              "Appliquer des politiques en code (OPA/Conftest, Sentinel) sur le plan Terraform avant `apply`.",
              "Détecter la dérive avec la CSPM et `terraform plan` planifié.",
            ],
            detect: "Rapports d'analyse dans la CI ; écarts signalés par la CSPM entre état déclaré et état réel.",
            example: {
              lang: 'hcl',
              bad: `resource "aws_s3_bucket" "exports" {
  bucket = "acme-exports-prod"
}

resource "aws_s3_bucket_acl" "exports" {
  bucket = aws_s3_bucket.exports.id
  acl    = "public-read"
}`,
              good: `resource "aws_s3_bucket" "exports" {
  bucket = "acme-exports-prod"
}

resource "aws_s3_bucket_public_access_block" "exports" {
  bucket                  = aws_s3_bucket.exports.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_server_side_encryption_configuration" "exports" {
  bucket = aws_s3_bucket.exports.id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm     = "aws:kms"
      kms_master_key_id = aws_kms_key.exports.arn
    }
  }
}`,
            },
            refs: ['CWE-1188 (Initialization of a Resource with an Insecure Default)', 'CIS AWS Foundations Benchmark'],
          },
        },
        {
          type: 'steps',
          title: "Réagir à une clé d'accès compromise",
          items: [
            { title: 'Désactiver', text: "Passer la clé à l'état inactif (sans la supprimer, pour garder la traçabilité) et révoquer les sessions actives des rôles qu'elle a pu endosser." },
            { title: 'Mesurer', text: "Rechercher dans CloudTrail toutes les actions effectuées avec cette clé : régions, ressources créées, données lues, nouvelles identités et clés." },
            { title: 'Éradiquer', text: "Supprimer utilisateurs, clés, rôles, fonctions et instances créés par l'attaquant ; vérifier les politiques de ressources modifiées." },
            { title: 'Corriger la cause', text: "Retirer le secret de l'endroit où il a fui (historique Git compris), remplacer la clé par un rôle ou une fédération." },
          ],
        },
        {
          type: 'callout',
          variant: 'info',
          title: 'SecNumCloud',
          text: "SecNumCloud est la qualification de l'ANSSI pour les fournisseurs de services cloud. Depuis la version 3.2 (2022), elle impose aussi des critères de protection contre les lois extraterritoriales, comme le Cloud Act américain. La doctrine « cloud au centre » de l'État exige qu'une offre qualifiée héberge les données sensibles des administrations. Une qualification ne transfère pas la responsabilité du client : IAM, configuration et données restent à sa charge.",
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Campagne contre les clients Snowflake (2024)',
          text: "En 2024, un groupe suivi sous le nom UNC5537 utilise des identifiants volés par des logiciels malveillants de type infostealer, parfois des années plus tôt, pour se connecter aux comptes Snowflake d'environ 165 organisations, dont Ticketmaster et AT&T. Aucune faille de la plateforme n'est en cause : les comptes visés n'avaient pas de MFA ni de restriction d'adresses réseau. C'est l'illustration la plus nette du modèle de responsabilité partagée appliqué au SaaS.",
        },
        {
          type: 'check',
          question: {
            q: "Une alerte GuardDuty signale `CloudTrailLoggingDisabled` dans un compte de production à 2 h du matin. Quelle est la priorité ?",
            options: [
              'Réactiver la journalisation et attendre le lendemain',
              'Supprimer le trail et en recréer un nouveau aussitôt',
              'Désactiver GuardDuty pour éviter les faux positifs',
              "Identifier l'auteur de l'appel et le contenir",
            ],
            answer: 3,
            explain: "Couper la journalisation est un geste typique d'attaquant qui prépare la suite : c'est un incident. Après avoir contenu l'identité, on reconstitue ses actions depuis le trail d'organisation, protégé dans le compte d'archivage, qui conserve ce qui a précédé l'arrêt. Réactiver sans enquêter laisse l'attaquant en place.",
          },
        },
      ],
      keyPoints: [
        "Les journaux d'API (CloudTrail, journal d'activité, Cloud Audit Logs, audit Kubernetes) sont la source principale de détection.",
        "Trail d'organisation multi-régions, stockage dans un compte d'archivage immuable, SCP interdisant sa désactivation.",
        "CNAPP = CSPM + CWPP + CIEM + analyse de l'IaC, corrélés sur les mêmes actifs.",
        "L'IaC s'analyse dans la CI avant déploiement ; la CSPM détecte la dérive ensuite.",
        "SecNumCloud qualifie le fournisseur, pas la configuration du client.",
      ],
      quiz: [
        {
          q: "Pourquoi stocker les journaux CloudTrail dans un compte d'archivage distinct ?",
          options: [
            'Pour réduire les coûts de stockage grâce aux tarifs groupés',
            "Pour qu'un administrateur de production ne puisse pas les effacer",
            'Parce que CloudTrail ne peut pas écrire dans le même compte',
            "Pour accélérer les recherches avec Athena sur l'ensemble des comptes",
          ],
          answer: 1,
          explain: "Le compte d'archivage, avec Object Lock et accès restreint, isole les preuves de l'environnement compromis. CloudTrail peut techniquement écrire dans le même compte, c'est justement le problème.",
        },
        {
          q: "Une équipe corrige dans la console un bucket public signalé par la CSPM. Le lendemain, l'alerte revient. Quelle est la cause la plus probable ?",
          options: [
            "Un faux positif de la CSPM, qui conserve l'ancien état en cache",
            'Une attaque en cours qui rouvre le bucket chaque nuit',
            'Un délai de propagation de la correction chez le fournisseur',
            'Le code Terraform inchangé, réappliqué au déploiement suivant',
          ],
          answer: 3,
          explain: "La correction doit se faire dans l'IaC, sinon chaque déploiement réintroduit l'erreur ; c'est une dérive inverse. Une attaque est possible, mais vérifier d'abord le dernier déploiement est la démarche la plus rapide.",
        },
        {
          q: "Quelle fonction d'une CNAPP la distingue d'une simple CSPM ?",
          options: [
            "La corrélation des vulnérabilités, de l'exposition et des droits",
            'La vérification de la configuration des buckets publics',
            "La détection des dérives entre l'IaC et la configuration réelle",
            'Le remplacement du SIEM pour les journaux du fournisseur',
          ],
          answer: 0,
          explain: "Une VM vulnérable, exposée à Internet et dotée d'un rôle administrateur est bien plus prioritaire que chacun de ces défauts isolés : c'est cette corrélation sur un même actif qu'apporte la CNAPP. La vérification des buckets publics et la détection de dérive relèvent déjà de la CSPM, et une CNAPP ne remplace pas un SIEM.",
        },
        {
          q: "Une administration envisage d'héberger des données sensibles dans le cloud. Quel critère la doctrine « cloud au centre » impose-t-elle ?",
          options: [
            'Un hébergement chez n\'importe quel fournisseur certifié ISO 27001',
            'Un hébergement exclusivement sur site',
            "Une offre qualifiée SecNumCloud par l'ANSSI",
            'Un chiffrement des données par le fournisseur',
          ],
          answer: 2,
          explain: "Pour les données sensibles, l'État exige une offre qualifiée SecNumCloud, qui inclut la protection contre les lois extraterritoriales. ISO 27001 ne couvre pas ce critère.",
        },
      ],
    },
  ],
  exam: [
    {
      q: "Un développeur a publié par erreur une clé `AKIA...` dans un dépôt public il y a 20 minutes. Quelle est la première action ?",
      options: [
        "Supprimer le commit de l'historique Git et forcer le push",
        'Désactiver la clé, puis rechercher son usage dans CloudTrail',
        'Rendre le dépôt privé pour stopper aussitôt la diffusion de la clé',
        'Changer le mot de passe de console du développeur',
      ],
      answer: 1,
      explain: "Des robots testent les clés exposées en quelques minutes : la clé doit être considérée comme compromise et désactivée avant tout. Nettoyer l'historique est nécessaire ensuite, mais ne révoque rien.",
    },
    {
      q: "Une application sur EC2 est vulnérable à la SSRF. L'instance utilise IMDSv1 et un rôle avec `s3:*` sur `*`. Quelle combinaison de correctifs est la plus efficace ?",
      options: [
        "Ajouter un WAF devant l'application et garder le reste",
        'Chiffrer les buckets avec KMS géré par AWS et activer la MFA',
        'Imposer IMDSv2, réduire le rôle et corriger la SSRF',
        "Déplacer l'instance dans un sous-réseau privé derrière un ALB",
      ],
      answer: 2,
      explain: "Chaque mesure casse un maillon de la chaîne Capital One : la SSRF, l'accès aux métadonnées et l'impact du rôle. Le chiffrement géré par AWS est transparent pour un rôle autorisé, et un sous-réseau privé n'empêche pas l'instance de joindre son propre service de métadonnées.",
    },
    {
      q: "Dans un cluster Kubernetes, un pod compromis contient un jeton de ServiceAccount autorisé à `get` et `list` sur `secrets` dans tout le cluster. Quelle est la conséquence et la correction prioritaire ?",
      options: [
        'Lecture de tous les secrets ; retirer ce droit et les renouveler',
        'Aucune, les secrets sont chiffrés au repos dans etcd',
        'Lecture des seuls secrets de son namespace ; retirer le droit list',
        "Lecture de tous les secrets ; redémarrer l'API server",
      ],
      answer: 0,
      explain: "Le droit au niveau du cluster donne tous les secrets, que l'API renvoie en clair (base64) à un compte autorisé, même avec chiffrement au repos. Il faut retirer ce droit, ne plus monter le jeton dans le pod et renouveler les secrets exposés, à considérer comme compromis ; redémarrer l'API server ne révoque rien.",
    },
    {
      q: "Un conteneur de CI monte `/var/run/docker.sock` pour construire des images. Quelle alternative supprime le risque ?",
      options: [
        'Monter le socket en lecture seule avec `:ro`',
        'Exécuter le conteneur de CI en utilisateur non root',
        'Appliquer le profil AppArmor par défaut au conteneur',
        'Construire avec un outil sans démon comme Kaniko',
      ],
      answer: 3,
      explain: "Un outil sans démon (Kaniko, Buildah, BuildKit rootless) supprime le socket, donc l'accès au démon root de l'hôte. Le montage en lecture seule n'empêche pas d'envoyer des requêtes à l'API Docker, et un processus non root qui peut ouvrir le socket pilote le démon tout autant.",
    },
    {
      q: "Quels réglages font partie du profil Pod Security Standards `restricted` ? (plusieurs réponses)",
      options: [
        '`runAsNonRoot: true`, UID ≠ 0',
        '`allowPrivilegeEscalation: false`',
        '`readOnlyRootFilesystem: true`',
        '`capabilities: drop: ["ALL"]`',
      ],
      answer: [0, 1, 3],
      explain: "Le profil restricted impose un utilisateur non root, l'interdiction d'élévation, la suppression des capabilities et un profil seccomp. `readOnlyRootFilesystem` est une bonne pratique, mais aucun profil Pod Security ne l'exige.",
    },
    {
      q: "Une organisation utilise uniquement les régions eu-west-3 et eu-central-1. GuardDuty détecte des instances GPU créées dans ap-southeast-1. Quelle mesure préventive aurait empêché cela ?",
      options: [
        'Une SCP refusant toute action hors des régions autorisées',
        'Le chiffrement par défaut des volumes EBS dans chaque région',
        'Un trail CloudTrail multirégion avec alerte GuardDuty',
        "Des security groups refusant tout trafic hors de l'UE",
      ],
      answer: 0,
      explain: "Une SCP de restriction des régions bloque la création de ressources ailleurs, même pour un administrateur du compte. Un trail et GuardDuty détectent sans empêcher, et un security group filtre le trafic, pas la création d'instances.",
    },
    {
      q: "Un audit révèle que des Secrets Kubernetes sont visibles en clair dans une sauvegarde d'etcd stockée sur un partage réseau. Que manquait-il ?",
      options: [
        'Une NetworkPolicy isolant les pods du plan de contrôle',
        'Le profil Pod Security restricted sur tous les namespaces',
        "Le chiffrement au repos des Secrets et des sauvegardes d'etcd",
        "Un RBAC plus strict sur la lecture des Secrets par l'API",
      ],
      answer: 2,
      explain: "Sans chiffrement au repos (EncryptionConfiguration avec KMS), etcd et ses sauvegardes contiennent les secrets simplement encodés en base64, et ces sauvegardes doivent elles-mêmes être protégées. RBAC protège l'accès par l'API, pas les fichiers de sauvegarde.",
    },
    {
      q: "Le compte Snowflake d'une entreprise a été vidé par des attaquants utilisant un identifiant volé par un infostealer sur le poste d'un prestataire. Selon le modèle de responsabilité partagée, quelle mesure relevait du client ?",
      options: [
        'Corriger la faille de la plateforme Snowflake exploitée',
        'Imposer la MFA et des restrictions réseau sur les comptes',
        'Sécuriser physiquement les centres de données du fournisseur',
        'Rien : en SaaS, la sécurité relève entièrement du fournisseur',
      ],
      answer: 1,
      explain: "En SaaS, la gestion des identités et des accès reste à la charge du client : MFA, restrictions d'adresses réseau et révocation des identifiants inutilisés. La campagne de 2024 n'a exploité aucune faille du fournisseur.",
    },
    {
      q: "Une image en production a été construite à partir de `node:latest` il y a un an. L'analyse Trivy remonte 40 vulnérabilités critiques. Quelle stratégie corrige durablement ?",
      options: [
        "Désactiver l'analyse Trivy pour les images de production",
        'Ajouter `apt-get upgrade` au démarrage du conteneur',
        'Reconstruire régulièrement sur une base minimale épinglée',
        'Passer le conteneur en privilégié pour appliquer les correctifs',
      ],
      answer: 2,
      explain: "Les conteneurs sont immuables : on corrige en reconstruisant régulièrement sur une image de base minimale épinglée par empreinte, avec une analyse bloquante dans la CI et une mise à jour automatisée de l'empreinte. Mettre à jour au démarrage rend l'image imprévisible et exige des droits root.",
    },
    {
      q: "Un analyste trouve un événement `AttachUserPolicy` attachant `AdministratorAccess` à un utilisateur `backup-svc`, appelé depuis une adresse IP inconnue avec une clé `AKIA` de ce même utilisateur. Que signifie cette séquence ?",
      options: [
        "Une opération de maintenance planifiée par l'équipe d'exploitation",
        'Une rotation automatique de la clé `AKIA` par IAM',
        "Un doublon d'événement dû à un trail multirégion",
        'Une élévation de privilèges par auto-attribution de droits',
      ],
      answer: 3,
      explain: "Une identité qui modifie ses propres permissions depuis une adresse inconnue est une élévation typique ; le droit `iam:AttachUserPolicy` sur elle-même n'aurait jamais dû exister. Une rotation de clé produit `CreateAccessKey`, pas `AttachUserPolicy`, et un doublon d'événement n'expliquerait ni l'adresse inconnue ni l'attachement de la politique.",
    },
    {
      q: "Quelle affirmation sur SecNumCloud est exacte ?",
      options: [
        "Une offre qualifiée garantit qu'aucun bucket du client n'est exposé",
        "La qualification remplace l'analyse de risques du client",
        "C'est une qualification ANSSI du fournisseur et de son offre",
        "C'est une norme européenne obligatoire pour toutes les entreprises",
      ],
      answer: 2,
      explain: "SecNumCloud est une qualification de l'ANSSI qui évalue le fournisseur et son offre, avec, depuis la version 3.2, une protection contre les lois extraterritoriales ; la configuration et les identités restent sous la responsabilité du client. Elle n'est imposée que dans des cas précis, comme les données sensibles de l'État.",
    },
  ],
};

export default mod;
