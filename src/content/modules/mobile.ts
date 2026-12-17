import type { Module } from '../types';

const mod: Module = {
  id: 'mobile',
  title: 'Sécurité mobile',
  tagline: "Android et iOS de l'intérieur : sandbox, stockage, réseau, reverse engineering et malwares.",
  description:
    "Les modèles de sécurité d'Android et d'iOS, le stockage des données sensibles (Keystore, Keychain, journaux, sauvegardes), la sécurité des communications et des interactions entre applications (TLS, certificate pinning, intents exportés, deep links), le reverse engineering et la protection de l'intégrité, puis l'OWASP MASVS et les malwares mobiles : stalkerware, Pegasus, chevaux de Troie bancaires.",
  category: 'Applications',
  level: 'Intermédiaire',
  icon: 'phone',
  accent: '#2dd4bf',
  order: 12,
  lessons: [
    // ------------------------------------------------------------------
    // Leçon 1
    // ------------------------------------------------------------------
    {
      id: 'modeles-securite',
      title: 'Modèles de sécurité Android et iOS',
      minutes: 15,
      objectives: [
        "Décrire le modèle de menace d'une application mobile.",
        "Comparer sandbox, permissions, signature et démarrage vérifié sur Android et iOS.",
        "Expliquer le rôle du TEE, de StrongBox et de la Secure Enclave.",
      ],
      blocks: [
        {
          type: 'p',
          text: "Un smartphone concentre identité, moyens de paiement, messagerie, localisation et facteurs d'authentification. Le modèle de menace d'une application mobile combine cinq adversaires : la personne qui vole ou trouve l'appareil, une autre application malveillante installée sur le même appareil, un attaquant sur le réseau, un système compromis (root, jailbreak, exploit), et quiconque télécharge l'application pour la décompiler.",
        },
        {
          type: 'table',
          head: ['Mécanisme', 'Android', 'iOS'],
          rows: [
            ['Sandbox', "Un UID Linux distinct par application, renforcé par SELinux en mode enforcing", "Conteneur par application et profil de sandbox du noyau ; aucune application tierce n'accède au conteneur d'une autre"],
            ['Permissions', "Déclarées dans le manifeste ; les permissions dangereuses sont demandées à l'exécution (depuis Android 6.0)", "Demandées à l'exécution avec un texte de justification obligatoire ; capacités spéciales via des entitlements accordés par Apple"],
            ['Signature', "APK signé par la clé du développeur (schémas v2/v3 sur tout le fichier) ; les mises à jour doivent porter la même signature", "Tout code exécutable doit être signé par un certificat émis par Apple ; vérification à chaque lancement"],
            ['Distribution', "Google Play et installation hors magasin (sideloading) possible", "App Store ; magasins alternatifs autorisés dans l'Union européenne depuis 2024 (DMA), avec notarisation par Apple"],
            ['Démarrage', 'Verified Boot : chaîne de confiance du bootloader au système', 'Secure Boot : chaîne de confiance de la Boot ROM au noyau'],
            ['Matériel sécurisé', 'TEE (TrustZone) et, sur certains appareils, StrongBox (puce dédiée)', 'Secure Enclave : coprocesseur isolé intégré à la puce'],
          ],
        },
        {
          type: 'terms',
          items: [
            { term: 'Sandbox', def: "Isolement qui confine chaque application dans son propre espace (fichiers, mémoire, processus) ; elle ne peut en sortir que par des API contrôlées par le système." },
            { term: 'Permission', def: "Autorisation, accordée par l'utilisateur ou le système, d'accéder à une ressource protégée (caméra, contacts, localisation)." },
            { term: 'TEE', def: "Trusted Execution Environment : environnement d'exécution isolé du système principal par le processeur (TrustZone sur ARM), où s'exécutent les opérations sur les clés." },
            { term: 'StrongBox', def: "Implémentation de l'Android Keystore dans une puce sécurisée dédiée, avec son propre processeur, sa mémoire et sa résistance aux attaques physiques." },
            { term: 'Secure Enclave', def: "Coprocesseur sécurisé des puces Apple qui génère et conserve les clés (Face ID, Touch ID, Keychain) sans jamais les exposer au système principal." },
            { term: 'Entitlement', def: "Capacité déclarée dans la signature d'une application iOS (accès au Keychain partagé, notifications, NFC…), vérifiée par le système." },
          ],
        },
        {
          type: 'p',
          text: "Les clés générées dans le TEE, StrongBox ou la Secure Enclave ne quittent jamais ce composant : l'application demande une opération (signer, déchiffrer) et reçoit le résultat. La clé peut être liée à l'authentification de l'utilisateur (biométrie ou code), à l'appareil, ou à l'état de verrouillage. Un logiciel malveillant qui compromet le système peut **utiliser** la clé pendant qu'il contrôle l'appareil, mais ne peut pas l'**extraire** pour l'utiliser ailleurs.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'mobile-debuggable-release',
            name: 'Application débogable publiée en production',
            severity: 'Moyenne',
            summary: "La version publiée porte `android:debuggable=\"true\"`, ce qui ouvre l'accès au contenu de la sandbox et au débogueur.",
            why: "L'attribut est forcé dans le manifeste au lieu d'être laissé au type de build, ou une version de débogage est distribuée par erreur. Le système autorise alors `run-as` et l'attachement d'un débogueur JDWP à l'application.",
            exploit: "Avec un accès ADB à l'appareil (appareil prêté, volé déverrouillé, poste compromis relié en USB), l'attaquant exécute des commandes avec l'identité de l'application, lit ses fichiers privés (jetons, bases), et modifie son comportement au débogueur, sans root.",
            impact: "Fuite des données de la sandbox, contournement des contrôles côté client.",
            fixes: [
              "Ne jamais déclarer `android:debuggable` dans le manifeste : laisser Gradle le fixer selon le type de build (`debug` ou `release`).",
              "Bloquer en CI la publication d'un APK ou AAB débogable (vérification automatique du manifeste fusionné).",
              "Publier uniquement des builds signés avec la clé de release ; la clé de debug ne doit pas pouvoir publier.",
            ],
            detect: "`aapt dump badging app.apk` ou l'analyse du manifeste par MobSF ; Android Lint signale l'attribut codé en dur.",
            example: {
              lang: 'xml',
              bad: `<application
    android:debuggable="true"
    android:label="@string/app_name">`,
              good: `<!-- Aucun attribut debuggable : la valeur dépend du type de build (false en release) -->
<application
    android:label="@string/app_name">`,
            },
            refs: ['CWE-489', 'OWASP MASVS-RESILIENCE'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Janus, Android, 2017',
          text: "CVE-2017-13156 : le schéma de signature v1 d'Android (hérité du format JAR) ne couvre pas l'intégralité du fichier. Un attaquant pouvait placer un fichier DEX devant un APK signé : le système vérifiait la signature de la partie APK mais exécutait le DEX ajouté. Une mise à jour piégée passait donc pour légitime. Android 5.0 à 8.0 étaient concernés pour les applications signées uniquement en v1 ; le schéma v2, qui signe l'ensemble du fichier, bloque l'attaque.",
        },
        {
          type: 'callout',
          variant: 'warn',
          title: 'Un matériel sécurisé n\'est pas invulnérable',
          text: "Des failles ont touché des TEE et des chaînes de démarrage (checkm8 en 2019 sur la Boot ROM de nombreux iPhone, impossible à corriger par mise à jour). Ces composants élèvent fortement le coût d'une attaque, mais une architecture robuste suppose qu'un appareil puisse être compromis et vérifie côté serveur ce qui compte.",
        },
        {
          type: 'check',
          question: {
            q: "Un malware a obtenu le root sur un Android. L'application bancaire signe ses transactions avec une clé générée dans StrongBox. Que peut faire le malware ?",
            options: [
              "Extraire la clé privée et signer des transactions depuis un serveur.",
              "Rien, le root ne donne aucun pouvoir sur les applications.",
              "Lire la clé dans les préférences partagées de l'application.",
              "Tenter de faire signer des opérations par l'application pendant qu'il contrôle l'appareil, sans pouvoir extraire la clé ; d'où l'intérêt de lier la clé à une authentification de l'utilisateur.",
            ],
            answer: 3,
            explain: "Le matériel sécurisé empêche l'extraction, pas l'usage abusif local. Exiger une authentification biométrique par opération réduit cet usage abusif.",
          },
        },
      ],
      keyPoints: [
        "Cinq adversaires : vol de l'appareil, application malveillante voisine, réseau, système compromis, décompilation.",
        "Sandbox par application, permissions à l'exécution, signature obligatoire et démarrage vérifié sur les deux plateformes.",
        "Les clés dans le TEE, StrongBox ou la Secure Enclave ne peuvent pas être extraites, mais peuvent être utilisées par un système compromis.",
        "Jamais d'`android:debuggable` en production ; signatures v2/v3 obligatoires.",
      ],
      quiz: [
        {
          q: "Sur Android, qu'est-ce qui empêche principalement une application de lire les fichiers privés d'une autre ?",
          options: [
            "Le chiffrement TLS.",
            "Chaque application s'exécute sous un UID Linux distinct, avec des permissions de fichiers et une politique SELinux qui l'isolent.",
            "Le Play Store vérifie le code.",
            "La signature de l'APK.",
          ],
          answer: 1,
          explain: "La sandbox Android repose sur l'isolation par utilisateur Linux et SELinux. La signature identifie l'auteur et protège les mises à jour, elle n'isole pas les fichiers.",
        },
        {
          q: "Pourquoi une mise à jour Android doit-elle porter la même signature que la version installée ?",
          options: [
            "Pour accélérer l'installation.",
            "Pour que le Play Store calcule la taille de la mise à jour.",
            "Pour empêcher un tiers de remplacer l'application par une version modifiée qui hériterait de ses données et de ses permissions.",
            "Pour activer le chiffrement des données.",
          ],
          answer: 2,
          explain: "La signature établit la continuité de l'identité du développeur : seule une application signée avec la même clé peut accéder aux données de la précédente.",
        },
        {
          q: "Quel adversaire est hors de portée d'une protection fondée uniquement sur la sandbox ?",
          options: [
            "Un attaquant qui a compromis le système (root ou jailbreak via un exploit).",
            "Une application malveillante non privilégiée sur le même appareil.",
            "Un site web visité dans le navigateur.",
            "Une application qui demande la permission caméra.",
          ],
          answer: 0,
          explain: "La sandbox est appliquée par le système ; si le système est compromis, elle ne protège plus. D'où le recours au matériel sécurisé et aux vérifications côté serveur.",
        },
        {
          q: "Depuis 2024, dans l'Union européenne, qu'est-ce qui a changé pour la distribution des applications iOS ?",
          options: [
            "Les applications n'ont plus besoin d'être signées.",
            "Apple ne vérifie plus aucune application.",
            "Le jailbreak est autorisé par Apple.",
            "Des magasins alternatifs sont autorisés (Digital Markets Act), les applications restant soumises à une notarisation par Apple.",
          ],
          answer: 3,
          explain: "Le DMA a ouvert la distribution, mais la signature et la notarisation restent obligatoires. Le modèle de sécurité de base (sandbox, signature) ne change pas.",
        },
      ],
    },

    // ------------------------------------------------------------------
    // Leçon 2
    // ------------------------------------------------------------------
    {
      id: 'stockage-donnees',
      title: 'Stockage local et données sensibles',
      minutes: 16,
      objectives: [
        "Identifier les emplacements où une application laisse fuir des données sensibles.",
        "Stocker un secret avec l'Android Keystore et le Keychain iOS.",
        "Maîtriser ce qui part dans les journaux et les sauvegardes.",
      ],
      blocks: [
        {
          type: 'p',
          text: "La sandbox protège les fichiers d'une application contre les autres applications, pas contre un appareil rooté, une sauvegarde, un outil d'analyse forensique ou un débogueur. Toute donnée sensible écrite en clair dans le conteneur de l'application doit être considérée comme lisible par un attaquant qui obtient l'appareil.",
        },
        {
          type: 'table',
          head: ['Emplacement', 'Risque', 'Bonne pratique'],
          rows: [
            ['SharedPreferences / UserDefaults', 'Fichier XML ou plist en clair dans le conteneur', 'Aucun jeton ni donnée personnelle sensible en clair'],
            ['Base SQLite, fichiers', 'Copiés par les sauvegardes et lisibles sur un appareil rooté', 'Chiffrement avec une clé du Keystore/Keychain ; ne garder que le nécessaire'],
            ['Stockage externe partagé (Android)', 'Accessible à d\'autres applications', 'Jamais de donnée sensible'],
            ['Journaux (Logcat, console)', 'Lus par les outils de diagnostic, rapports de plantage, autres applications sur d\'anciens Android', 'Aucune donnée sensible ; suppression des journaux de débogage en release'],
            ['Capture du sélecteur d\'applications', 'Copie d\'écran de l\'application stockée par le système', '`FLAG_SECURE` sur Android ; masquer la vue lors du passage en arrière-plan sur iOS'],
            ['Presse-papiers, clavier', 'Lu par d\'autres applications ; dictionnaire prédictif', 'Désactiver la copie et la saisie prédictive sur les champs sensibles'],
            ['Sauvegardes', 'Données exportées hors de l\'appareil', 'Exclure explicitement les fichiers sensibles'],
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'mobile-insecure-storage',
            name: 'Stockage en clair de données sensibles',
            severity: 'Élevée',
            summary: "Un jeton de session, un mot de passe ou des données personnelles sont enregistrés en clair dans le stockage de l'application.",
            why: "Les API de stockage simples (`SharedPreferences`, `UserDefaults`, fichiers) n'appliquent aucun chiffrement propre à l'application. Le développeur compte sur la sandbox, qui ne protège pas contre un appareil rooté, une sauvegarde ou une analyse forensique.",
            exploit: "L'attaquant obtient le contenu du conteneur : appareil rooté ou jailbreaké, sauvegarde non chiffrée, malware disposant d'un exploit d'élévation de privilèges. Il récupère le refresh token et ouvre une session à distance, sans mot de passe ni MFA.",
            impact: "Prise de contrôle durable du compte, fuite de données personnelles.",
            fixes: [
              "Ne stocker que le strict nécessaire : jamais le mot de passe, un refresh token à durée limitée et révocable côté serveur.",
              "Chiffrer les secrets avec une clé AES générée dans l'Android Keystore (`AndroidKeyStore`), si possible en StrongBox ; sur iOS, utiliser le Keychain avec la classe `kSecAttrAccessibleWhenUnlockedThisDeviceOnly`.",
              "Lier la clé à l'authentification de l'utilisateur (`setUserAuthenticationRequired`, contrôle d'accès biométrique sur iOS) pour les opérations sensibles.",
              "Effacer les données locales à la déconnexion et invalider les jetons côté serveur.",
            ],
            detect: "Analyser le conteneur d'une installation de test (MobSF, objection, inspection manuelle des fichiers) après un parcours complet : connexion, utilisation, déconnexion.",
            example: {
              lang: 'kotlin',
              bad: `val prefs = context.getSharedPreferences("session", Context.MODE_PRIVATE)
// Écrit en clair dans /data/data/<package>/shared_prefs/session.xml
prefs.edit().putString("refresh_token", refreshToken).apply()`,
              good: `// Clé AES-256 générée dans l'Android Keystore : elle ne quitte jamais le TEE ou StrongBox
val spec = KeyGenParameterSpec.Builder(
        "cle_session",
        KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
    .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
    .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
    .setKeySize(256)
    .build()
val generateur = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore")
generateur.init(spec)
val cle = generateur.generateKey()

val cipher = Cipher.getInstance("AES/GCM/NoPadding")
cipher.init(Cipher.ENCRYPT_MODE, cle)
val chiffre = cipher.doFinal(refreshToken.toByteArray())
// Seuls cipher.iv et chiffre sont écrits sur le disque`,
            },
            refs: ['CWE-312', 'CWE-922', 'OWASP MASVS-STORAGE'],
          },
        },
        { type: 'h', text: 'iOS : Keychain et classes de protection' },
        {
          type: 'code',
          lang: 'swift',
          caption: "iOS : enregistrer un jeton dans le Keychain, accessible seulement appareil déverrouillé et jamais restauré sur un autre appareil.",
          code: `let requete: [String: Any] = [
    kSecClass as String: kSecClassGenericPassword,
    kSecAttrService as String: "fr.exemple.banque",
    kSecAttrAccount as String: "refreshToken",
    kSecValueData as String: Data(refreshToken.utf8),
    kSecAttrAccessible as String: kSecAttrAccessibleWhenUnlockedThisDeviceOnly
]
let statut = SecItemAdd(requete as CFDictionary, nil)
guard statut == errSecSuccess else { throw ErreurKeychain(statut) }`,
        },
        {
          type: 'callout',
          variant: 'tip',
          title: 'Choisir la classe d\'accessibilité',
          text: "`WhenUnlocked` : lisible seulement appareil déverrouillé, à privilégier. `AfterFirstUnlock` : nécessaire pour les tâches en arrière-plan, mais lisible tant que l'appareil n'a pas redémarré. Le suffixe `ThisDeviceOnly` empêche la restauration sur un autre appareil. Pour les fichiers, la classe Data Protection `complete` joue le même rôle que `WhenUnlocked`.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'mobile-sensitive-logs',
            name: 'Données sensibles dans les journaux',
            severity: 'Moyenne',
            summary: "L'application écrit des jetons, identifiants ou données personnelles dans Logcat, la console ou les rapports de plantage.",
            why: "Les journaux de débogage ajoutés pendant le développement restent dans la version publiée. Les journaux sont lus par les outils de diagnostic, envoyés aux services de rapports de plantage (donc à un tiers), et lisibles via ADB.",
            exploit: "Un attaquant avec un accès ADB, un outil de support ou l'accès au tableau de bord du service de rapports de plantage récupère les jetons et données personnelles qui y figurent.",
            impact: "Fuite de jetons de session et de données personnelles, non-conformité au RGPD.",
            fixes: [
              "Ne jamais journaliser de jeton, mot de passe, numéro de carte ou donnée de santé, même en débogage.",
              "Supprimer les appels `Log.d` et `Log.v` en release via une règle R8 `-assumenosideeffects` ; sur iOS, utiliser `Logger` avec la confidentialité `.private` par défaut des valeurs interpolées.",
              "Filtrer les données envoyées aux services de rapports de plantage (listes blanches de champs).",
            ],
            detect: "Parcourir l'application en lisant `adb logcat` ; rechercher dans le code les appels de journalisation contenant des variables sensibles ; revue des données reçues par le service de rapports de plantage.",
            example: {
              lang: 'kotlin',
              bad: `Log.d("Auth", "Connexion réussie, jeton=$accessToken, utilisateur=\${user.email}")`,
              good: `// Aucune donnée sensible ; en release, R8 retire les appels Log.d/Log.v
// (règle -assumenosideeffects class android.util.Log dans proguard-rules.pro)
if (BuildConfig.DEBUG) Log.d("Auth", "Connexion réussie")`,
            },
            refs: ['CWE-532', 'OWASP MASVS-STORAGE'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'mobile-backup-exposure',
            name: 'Données sensibles incluses dans les sauvegardes',
            severity: 'Moyenne',
            summary: "Les fichiers sensibles de l'application sont exportés dans les sauvegardes cloud, locales ou de transfert entre appareils.",
            why: "Sur Android, `android:allowBackup` vaut `true` par défaut : tout le conteneur est sauvegardé sauf exclusion explicite. Sur iOS, les fichiers du conteneur sont inclus dans les sauvegardes iCloud et sur ordinateur sauf s'ils sont marqués comme exclus.",
            exploit: "L'attaquant accède à une sauvegarde : compte cloud compromis, sauvegarde non chiffrée sur un ordinateur, transfert vers un appareil qu'il contrôle. Il en extrait la base locale et les jetons.",
            impact: "Fuite de données et de jetons sans jamais toucher l'appareil d'origine.",
            fixes: [
              "Android 12 et plus : déclarer `android:dataExtractionRules` et exclure les fichiers sensibles des sauvegardes cloud et du transfert ; Android 11 et antérieurs : `android:fullBackupContent`.",
              "iOS : marquer les fichiers sensibles avec `isExcludedFromBackup` et utiliser les classes Keychain `ThisDeviceOnly`.",
              "Prévoir qu'une donnée restaurée sur un autre appareil soit indéchiffrable (la clé du Keystore n'est pas sauvegardée) et redemander une authentification.",
            ],
            detect: "Effectuer une sauvegarde de test et en examiner le contenu ; vérifier le manifeste fusionné.",
            example: {
              lang: 'xml',
              bad: `<!-- Valeur par défaut : tout le conteneur part dans les sauvegardes -->
<application
    android:allowBackup="true">`,
              good: `<application
    android:allowBackup="true"
    android:dataExtractionRules="@xml/data_extraction_rules"
    android:fullBackupContent="@xml/backup_rules">

<!-- res/xml/data_extraction_rules.xml (Android 12 et plus) -->
<data-extraction-rules>
    <cloud-backup>
        <exclude domain="sharedpref" path="session.xml" />
        <exclude domain="database" path="messages.db" />
    </cloud-backup>
    <device-transfer>
        <exclude domain="sharedpref" path="session.xml" />
        <exclude domain="database" path="messages.db" />
    </device-transfer>
</data-extraction-rules>`,
            },
            refs: ['CWE-530', 'OWASP MASVS-STORAGE'],
          },
        },
        {
          type: 'terms',
          items: [
            { term: 'Android Keystore', def: "Service système qui génère et conserve des clés cryptographiques dans le TEE ou StrongBox et effectue les opérations sans exposer la clé à l'application." },
            { term: 'Keychain', def: "Stockage chiffré d'iOS pour les petits secrets (mots de passe, jetons, clés), protégé par des classes d'accessibilité liées à l'état de verrouillage." },
            { term: 'Data Protection (iOS)', def: "Chiffrement par fichier dont la clé dépend du code de l'appareil ; la classe choisie détermine quand le fichier est lisible (après déverrouillage, après le premier déverrouillage…)." },
            { term: 'FLAG_SECURE', def: "Option de fenêtre Android qui interdit captures d'écran, enregistrement et aperçu dans le sélecteur d'applications." },
          ],
        },
      ],
      keyPoints: [
        "La sandbox ne protège ni d'un appareil rooté, ni des sauvegardes : chiffrer ou ne pas stocker.",
        "Secrets : clé dans l'Android Keystore (StrongBox si disponible) ou Keychain `WhenUnlockedThisDeviceOnly`.",
        "Aucune donnée sensible dans les journaux ; R8 supprime les appels de débogage en release.",
        "Exclure explicitement les fichiers sensibles des sauvegardes (`dataExtractionRules`, `isExcludedFromBackup`).",
      ],
      quiz: [
        {
          q: "Une application iOS stocke le refresh token dans `UserDefaults`. Quel est le problème ?",
          options: [
            "UserDefaults est un fichier plist en clair dans le conteneur, inclus dans les sauvegardes et lisible sur un appareil jailbreaké.",
            "UserDefaults est limité à 10 caractères.",
            "UserDefaults est partagé avec toutes les applications.",
            "Aucun, UserDefaults est chiffré par la Secure Enclave.",
          ],
          answer: 0,
          explain: "UserDefaults sert aux préférences, pas aux secrets. Il n'est pas partagé avec les autres applications, mais il n'apporte aucune protection supplémentaire : le Keychain est fait pour cela.",
        },
        {
          q: "Pourquoi une clé de l'Android Keystore n'est-elle pas restaurée avec une sauvegarde sur un nouvel appareil ?",
          options: [
            "C'est un bug connu d'Android.",
            "Parce que la clé est trop longue.",
            "Parce que la clé est liée au matériel sécurisé de l'appareil d'origine et n'en sort jamais ; c'est une protection, qui impose de prévoir une réauthentification.",
            "Parce que Google la supprime après 30 jours.",
          ],
          answer: 2,
          explain: "Une clé non extractible ne peut pas, par définition, être copiée dans une sauvegarde. L'application doit gérer ce cas en redemandant une connexion.",
        },
        {
          q: "Quelle mesure empêche l'aperçu d'une application bancaire Android d'apparaître dans le sélecteur d'applications ?",
          options: [
            "`android:allowBackup=\"false\"`",
            "`FLAG_SECURE` sur la fenêtre.",
            "Le chiffrement de la base SQLite.",
            "Une permission de niveau signature.",
          ],
          answer: 1,
          explain: "`FLAG_SECURE` interdit capture et aperçu. La sauvegarde et le chiffrement de la base n'ont aucun effet sur l'affichage.",
        },
        {
          q: "Un audit trouve `Log.d(\"API\", \"Réponse: $body\")` qui journalise les réponses JSON contenant des IBAN. Quelle correction est la plus complète ?",
          options: [
            "Passer en `Log.i`.",
            "Chiffrer Logcat.",
            "Rendre l'application non débogable.",
            "Retirer la journalisation des corps de réponse, supprimer les appels de débogage en release avec R8, et filtrer les données envoyées au service de rapports de plantage.",
          ],
          answer: 3,
          explain: "Il faut supprimer la donnée à la source et empêcher la réapparition du problème. Changer de niveau de journalisation laisse la donnée dans Logcat.",
        },
      ],
    },

    // ------------------------------------------------------------------
    // Leçon 3
    // ------------------------------------------------------------------
    {
      id: 'communications-ipc',
      title: 'Communications réseau et interactions entre applications',
      minutes: 18,
      objectives: [
        "Configurer TLS correctement sur Android et iOS et reconnaître une validation de certificat désactivée.",
        "Expliquer le certificate pinning, ses risques et ses contournements.",
        "Sécuriser les composants exportés, les intents et les deep links.",
      ],
      blocks: [
        {
          type: 'p',
          text: "Un smartphone change constamment de réseau : Wi-Fi public, partage de connexion, réseau d'entreprise avec proxy. Les plateformes imposent désormais des valeurs par défaut sûres : sur Android, le trafic en clair est refusé par défaut pour les applications ciblant Android 9 et plus, et les autorités de certification ajoutées par l'utilisateur ne sont plus approuvées depuis Android 7 ; sur iOS, App Transport Security impose HTTPS avec TLS 1.2 minimum.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'mobile-tls-validation-disabled',
            name: 'Validation de certificat TLS désactivée',
            severity: 'Critique',
            summary: "L'application accepte n'importe quel certificat ou n'importe quel nom d'hôte, souvent à cause d'un contournement ajouté pendant le développement.",
            why: "Pour tester avec un serveur au certificat auto-signé, le développeur remplace le `TrustManager` par une implémentation vide ou un `HostnameVerifier` qui renvoie toujours vrai. Le code part en production. Le chiffrement est toujours actif, mais l'authentification du serveur a disparu.",
            exploit: "Sur un Wi-Fi public ou un point d'accès malveillant, l'attaquant intercepte la connexion et présente son propre certificat : l'application l'accepte. Il lit et modifie tout le trafic, jetons compris.",
            impact: "Interception complète des échanges : identifiants, jetons, données personnelles, injection de réponses malveillantes.",
            fixes: [
              "Ne jamais surcharger `TrustManager` ni `HostnameVerifier` : utiliser la validation du système.",
              "Pour le développement, déclarer les autorités de test dans `network_security_config.xml` sous `<debug-overrides>`, qui ne s'appliquent qu'aux builds débogables.",
              "Interdire le trafic en clair (`cleartextTrafficPermitted=\"false\"`) et ne pas ajouter d'exceptions ATS sur iOS (`NSAllowsArbitraryLoads`).",
              "Ajouter un test automatisé qui vérifie qu'une connexion vers un serveur au certificat invalide échoue.",
            ],
            detect: "Analyse statique (MobSF, Semgrep) des `X509TrustManager` à méthodes vides ; test dynamique avec un proxy d'interception dont l'autorité n'est pas installée : aucune requête ne doit aboutir.",
            example: {
              lang: 'kotlin',
              bad: `val toutAccepter = object : X509TrustManager {
    override fun checkClientTrusted(chain: Array<X509Certificate>, authType: String) {}
    override fun checkServerTrusted(chain: Array<X509Certificate>, authType: String) {} // aucun contrôle
    override fun getAcceptedIssuers(): Array<X509Certificate> = arrayOf()
}
val ssl = SSLContext.getInstance("TLS").apply { init(null, arrayOf(toutAccepter), SecureRandom()) }
val client = OkHttpClient.Builder()
    .sslSocketFactory(ssl.socketFactory, toutAccepter)
    .hostnameVerifier { _, _ -> true }
    .build()`,
              good: `// Validation du système (autorités de confiance + nom d'hôte), plus épinglage de clé publique
val client = OkHttpClient.Builder()
    .certificatePinner(
        CertificatePinner.Builder()
            .add("api.exemple.fr", "sha256/<empreinte SPKI de la clé actuelle>")
            .add("api.exemple.fr", "sha256/<empreinte SPKI de la clé de secours>")
            .build()
    )
    .build()`,
            },
            refs: ['CWE-295', 'CWE-297', 'OWASP MASVS-NETWORK'],
          },
        },
        { type: 'h', text: 'Certificate pinning' },
        {
          type: 'p',
          text: "Le **certificate pinning** restreint les certificats acceptés pour un domaine à ceux dont la clé publique (SPKI) correspond à une empreinte embarquée dans l'application. Il protège contre une autorité de certification compromise ou une autorité malveillante installée sur l'appareil. Il faut toujours une **clé de secours** et une date d'expiration : un épinglage mal géré bloque tous les utilisateurs lors du renouvellement du certificat.",
        },
        {
          type: 'code',
          lang: 'xml',
          caption: "res/xml/network_security_config.xml : trafic en clair interdit, épinglage avec clé de secours et expiration, autorités utilisateur seulement en débogage.",
          code: `<network-security-config>
    <base-config cleartextTrafficPermitted="false" />
    <domain-config>
        <domain includeSubdomains="true">api.exemple.fr</domain>
        <pin-set expiration="2027-06-30">
            <pin digest="SHA-256">base64(SHA-256(SPKI de la clé actuelle))</pin>
            <pin digest="SHA-256">base64(SHA-256(SPKI de la clé de secours))</pin>
        </pin-set>
    </domain-config>
    <debug-overrides>
        <trust-anchors>
            <certificates src="user" />
        </trust-anchors>
    </debug-overrides>
</network-security-config>`,
        },
        {
          type: 'callout',
          variant: 'warn',
          title: 'Ce que le pinning ne fait pas',
          text: "Sur un appareil qu'il contrôle (root, jailbreak), le propriétaire contourne le pinning : il instrumente la fonction de vérification (Frida, objection), ou recompile l'application avec une configuration réseau modifiée. Le pinning protège l'utilisateur contre un tiers sur le réseau ; il n'empêche pas l'analyse de l'API par un attaquant. La sécurité de l'API doit donc tenir sans lui.",
        },
        { type: 'h', text: 'Intents, composants exportés et deep links' },
        {
          type: 'p',
          text: "Sur Android, les applications communiquent par **intents** adressés à des composants (activités, services, broadcast receivers, content providers). Un composant **exporté** peut être appelé par n'importe quelle application de l'appareil. Depuis Android 12, tout composant doté d'un `intent-filter` doit déclarer explicitement `android:exported`.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'mobile-exported-component',
            name: 'Composant Android exporté sans protection',
            severity: 'Élevée',
            summary: "Une activité, un service, un receiver ou un content provider sensible est accessible à toute application installée.",
            why: "Le composant est exporté (explicitement, ou implicitement par un `intent-filter` sur les anciennes versions) sans permission requise. Le développeur suppose que seule sa propre interface l'appelle.",
            exploit: "Une application malveillante sans permission particulière lance l'activité interne (écran de réinitialisation, de paiement) en contournant les écrans précédents, interroge le content provider pour lire des données, ou envoie un intent forgé à un service qui agit avec les droits de l'application vulnérable.",
            impact: "Contournement de l'authentification locale, fuite de données, actions non autorisées.",
            fixes: [
              "`android:exported=\"false\"` pour tout composant qui n'a pas à être appelé de l'extérieur.",
              "Pour un partage entre applications du même éditeur : permission personnalisée de niveau `signature`.",
              "Valider toutes les données reçues dans un intent exporté comme des entrées non fiables.",
              "Pour partager un fichier, utiliser `FileProvider` avec des permissions d'URI temporaires (`FLAG_GRANT_READ_URI_PERMISSION`), jamais un provider exporté global.",
            ],
            detect: "Lister les composants exportés du manifeste fusionné (MobSF, drozer) et tester chacun avec `adb shell am start` ou `content query` depuis un contexte sans privilège.",
            example: {
              lang: 'xml',
              bad: `<activity
    android:name=".admin.ReinitialiserCompteActivity"
    android:exported="true" />

<provider
    android:name=".FacturesProvider"
    android:authorities="fr.exemple.factures"
    android:exported="true" />`,
              good: `<activity
    android:name=".admin.ReinitialiserCompteActivity"
    android:exported="false" />

<!-- Partage réservé aux applications signées par le même éditeur -->
<permission
    android:name="fr.exemple.permission.LIRE_FACTURES"
    android:protectionLevel="signature" />
<provider
    android:name=".FacturesProvider"
    android:authorities="fr.exemple.factures"
    android:exported="true"
    android:readPermission="fr.exemple.permission.LIRE_FACTURES" />`,
            },
            refs: ['CWE-926', 'OWASP MASVS-PLATFORM'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'mobile-deep-link-abuse',
            name: 'Deep link non validé et schéma d\'URL détournable',
            severity: 'Élevée',
            summary: "Un deep link fait exécuter à l'application une action ou charger une URL à partir de paramètres non validés, ou utilise un schéma personnalisé qu'une autre application peut revendiquer.",
            why: "Un schéma personnalisé (`monapp://`) peut être déclaré par n'importe quelle application : il n'y a aucune preuve de propriété. Et les paramètres d'un deep link viennent de n'importe quelle page web ou application, mais sont souvent traités comme s'ils venaient de l'interface interne.",
            exploit: "L'attaquant envoie un lien qui ouvre une WebView de l'application sur sa page, laquelle accède au pont JavaScript natif exposé ; ou il enregistre le même schéma dans une application malveillante pour intercepter un code de retour OAuth.",
            impact: "Vol de jetons, actions non voulues, phishing dans le cadre de confiance de l'application.",
            fixes: [
              "Utiliser des Android App Links et des Universal Links iOS (liens HTTPS vérifiés par `assetlinks.json` et `apple-app-site-association`) plutôt que des schémas personnalisés.",
              "Valider chaque paramètre : schéma `https`, hôte dans une liste blanche, actions sensibles soumises à confirmation.",
              "Ne pas exposer d'interface native (`addJavascriptInterface`) à du contenu dont l'origine n'est pas maîtrisée.",
              "Pour OAuth, utiliser PKCE, qui rend inutile un code intercepté.",
            ],
            detect: "Inventorier les `intent-filter` avec `android:scheme` et les URL types iOS ; tester chaque deep link avec des paramètres hostiles via `adb shell am start -d`.",
            example: {
              lang: 'kotlin',
              bad: `// monapp://ouvrir?url=... déclenchable par n'importe quelle page ou application
override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    val url = intent.data?.getQueryParameter("url") ?: return
    webView.settings.javaScriptEnabled = true
    webView.addJavascriptInterface(PontNatif(session), "Natif")  // expose la session
    webView.loadUrl(url)
}`,
              good: `private val HOTES_AUTORISES = setOf("aide.exemple.fr", "www.exemple.fr")

override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    val uri = intent.data?.getQueryParameter("url")?.let(Uri::parse) ?: return finish()
    if (uri.scheme != "https" || uri.host !in HOTES_AUTORISES) return finish()
    webView.settings.javaScriptEnabled = true
    // Aucun pont natif exposé
    webView.loadUrl(uri.toString())
}`,
            },
            refs: ['CWE-939', 'CWE-749', 'OWASP MASVS-PLATFORM'],
          },
        },
        {
          type: 'terms',
          items: [
            { term: 'Certificate pinning', def: "Épinglage de certificat : l'application n'accepte pour un domaine que les certificats dont la clé publique correspond à une empreinte embarquée." },
            { term: 'Intent', def: "Message Android qui demande une action à un composant, de la même application ou d'une autre." },
            { term: 'Composant exporté', def: "Composant Android (activité, service, receiver, provider) que d'autres applications peuvent appeler." },
            { term: 'Deep link', def: "Lien qui ouvre directement un écran précis d'une application, avec des paramètres." },
            { term: 'App Links / Universal Links', def: "Deep links HTTPS dont la propriété du domaine est vérifiée par le système grâce à un fichier publié sur ce domaine." },
            { term: 'Network Security Config', def: "Fichier XML Android qui déclare la politique réseau de l'application : trafic en clair, autorités approuvées, épinglage." },
          ],
        },
        {
          type: 'check',
          question: {
            q: "Une application reçoit son code de retour OAuth sur `monapp://callback`. Une application malveillante déclare le même schéma. Quelle combinaison neutralise le risque ?",
            options: [
              "Changer le nom du schéma régulièrement.",
              "Chiffrer le code d'autorisation.",
              "Utiliser un App Link ou Universal Link vérifié pour le retour, et PKCE pour que le code intercepté soit inutilisable sans le `code_verifier`.",
              "Activer le certificate pinning.",
            ],
            answer: 2,
            explain: "Le lien vérifié empêche une autre application de recevoir le retour, et PKCE rend un code volé inutile. Le pinning protège le transport réseau, pas la livraison du lien entre applications.",
          },
        },
      ],
      keyPoints: [
        "Valeurs par défaut sûres : pas de trafic en clair, pas d'autorités utilisateur ; ne jamais surcharger TrustManager ou HostnameVerifier.",
        "Pinning sur la clé publique, avec clé de secours et expiration ; il protège l'utilisateur, pas l'API contre l'analyse.",
        "Composants : `exported=\"false\"` par défaut, permission `signature` pour le partage interne.",
        "Deep links : liens HTTPS vérifiés, paramètres validés, aucun pont natif vers du contenu non maîtrisé.",
      ],
      quiz: [
        {
          q: "Un pentester intercepte le trafic d'une application qui fait du certificate pinning, sur son propre téléphone rooté. Que faut-il en conclure ?",
          options: [
            "Que le pinning est inutile et doit être retiré.",
            "Rien d'anormal : sur un appareil qu'il contrôle, il peut instrumenter l'application ; l'API doit rester sûre même analysée.",
            "Que le serveur a une faille TLS.",
            "Que l'application doit refuser de fonctionner sur tous les téléphones Android.",
          ],
          answer: 1,
          explain: "Le pinning protège contre un tiers sur le réseau, pas contre le propriétaire de l'appareil. Il garde son intérêt pour l'utilisateur légitime.",
        },
        {
          q: "Pourquoi épingler la clé publique (SPKI) plutôt que le certificat complet ?",
          options: [
            "Parce que le certificat est renouvelé régulièrement alors que la clé peut être conservée, ce qui évite de casser l'application à chaque renouvellement.",
            "Parce que la clé publique est secrète.",
            "Parce que le certificat n'est pas transmis pendant la négociation TLS.",
            "Parce que c'est plus rapide à calculer.",
          ],
          answer: 0,
          explain: "Le renouvellement d'un certificat peut réutiliser la même paire de clés. La clé publique n'est pas secrète : elle figure dans le certificat.",
        },
        {
          q: "Une application expose un content provider `exported=\"true\"` sans permission, contenant l'historique des messages. Qui peut le lire ?",
          options: [
            "Personne sans root.",
            "Seulement les applications du même éditeur.",
            "Seulement Google Play Services.",
            "Toute application installée sur l'appareil, sans permission particulière.",
          ],
          answer: 3,
          explain: "Un composant exporté sans permission est ouvert à tous. Le partage entre applications d'un même éditeur exige une permission de niveau signature.",
        },
        {
          q: "Une application iOS a `NSAllowsArbitraryLoads = true` dans son Info.plist. Quel est l'effet ?",
          options: [
            "L'application peut charger des bibliothèques dynamiques.",
            "Les certificats sont épinglés automatiquement.",
            "App Transport Security est désactivé : l'application peut communiquer en HTTP non chiffré ou avec une configuration TLS faible.",
            "L'application peut accéder aux fichiers des autres applications.",
          ],
          answer: 2,
          explain: "Cette clé lève les exigences d'ATS. Les exceptions doivent être limitées à des domaines précis et justifiées.",
        },
      ],
    },

    // ------------------------------------------------------------------
    // Leçon 4
    // ------------------------------------------------------------------
    {
      id: 'reverse-integrite',
      title: "Reverse engineering et intégrité de l'application",
      minutes: 17,
      objectives: [
        "Comprendre ce qu'un attaquant obtient en décompilant une application.",
        "Évaluer l'apport réel de l'obfuscation, de la détection de root/jailbreak et du RASP.",
        "Décrire le principe de l'instrumentation dynamique (Frida) et de l'attestation côté serveur.",
      ],
      blocks: [
        {
          type: 'p',
          text: "Une application publiée est distribuée à tous, y compris aux attaquants. Un APK est une archive ZIP contenant le bytecode (`classes.dex`), les ressources, le manifeste et les bibliothèques natives : des outils libres le reconstruisent en code Java/Kotlin lisible en quelques secondes. Sur iOS, le binaire est chiffré par l'App Store, mais il est déchiffré en mémoire au lancement et peut être extrait depuis un appareil jailbreaké.",
        },
        {
          type: 'code',
          lang: 'bash',
          caption: "Analyse statique d'un APK dont vous avez le droit d'analyser le contenu (votre propre application, programme de bug bounty).",
          code: `# Décoder ressources et manifeste, désassembler en smali
apktool d app.apk -o app_decodee

# Décompiler le bytecode en Java lisible
jadx -d app_java app.apk

# Rechercher les secrets et URL embarqués
grep -rniE "api[_-]?key|secret|password|https?://" app_java/`,
        },
        {
          type: 'vuln',
          vuln: {
            id: 'mobile-embedded-secrets',
            name: "Secrets et logique de confiance embarqués dans l'application",
            severity: 'Élevée',
            summary: "L'application contient des clés d'API privilégiées, des identifiants ou une logique de décision que le serveur ne revérifie pas.",
            why: "Tout ce qui est dans le paquet est public, même obfusqué ou placé dans une bibliothèque native. Une clé « cachée » ne fait que retarder sa découverte de quelques minutes à quelques heures.",
            exploit: "L'attaquant décompile l'application, extrait la clé (prestataire de paiement, stockage cloud, API interne) et l'utilise directement, ou observe en mémoire la clé reconstituée à l'exécution.",
            impact: "Accès aux services tiers avec les droits de l'éditeur, coûts frauduleux, fuite de données de tous les utilisateurs.",
            fixes: [
              "Aucun secret partagé dans l'application : elle s'authentifie comme utilisateur, et c'est le serveur qui détient les clés des services tiers.",
              "Pour les SDK qui exigent une clé côté client, utiliser une clé publique restreinte (domaines, identifiant d'application, quotas, API autorisées).",
              "Toute décision de sécurité (droits, prix, déverrouillage de fonctionnalités) est prise et revérifiée côté serveur.",
            ],
            detect: "Analyser les binaires publiés (MobSF, gitleaks sur le code décompilé) à chaque nouvelle version ; surveiller l'usage des clés côté fournisseur.",
            example: {
              lang: 'kotlin',
              bad: `object Config {
    // Lisible en quelques secondes avec jadx, même après obfuscation
    const val CLE_SECRETE_PAIEMENT = "cle_secrete_de_production"
}`,
              good: `// L'application ne détient aucun secret partagé : elle présente le jeton de l'utilisateur,
// le serveur appelle le prestataire de paiement avec sa propre clé
val session = api.creerSessionPaiement(panierId, jetonUtilisateur)
afficherFormulairePaiement(session.jetonClient)  // jeton à portée limitée, propre à cette transaction`,
            },
            refs: ['CWE-798', 'CWE-321', 'OWASP MASVS-CODE'],
          },
        },
        { type: 'h', text: 'Obfuscation, détection de root et RASP' },
        {
          type: 'table',
          head: ['Mesure', 'Apport', 'Contournement'],
          rows: [
            ['Obfuscation (R8, outils commerciaux)', 'Renomme classes et méthodes, complique la lecture, peut chiffrer les chaînes', 'Analyse dynamique : observer le comportement plutôt que lire le code'],
            ['Détection de root/jailbreak', 'Repère les binaires `su`, Magisk, Cydia, les partitions modifiées', 'Masquage du root (modules de dissimulation), hook de la fonction de détection'],
            ['Détection d\'instrumentation', 'Repère Frida (ports, bibliothèques chargées, threads), débogueurs', 'Version modifiée de l\'outil, injection précoce, patch du binaire'],
            ['Vérification de signature locale', "Détecte une application recompilée (repackaging)", 'Patch de la vérification elle-même'],
            ['Attestation côté serveur (Play Integrity, App Attest)', "Verdict signé par Google ou Apple sur l'appareil et l'application, vérifié par le serveur", "Bien plus coûteux à contourner : le verdict est vérifié hors de l'appareil de l'attaquant"],
          ],
        },
        {
          type: 'p',
          text: "**Frida** est un outil d'instrumentation dynamique : il injecte un moteur JavaScript dans le processus de l'application et permet d'intercepter n'importe quelle fonction, de lire ses arguments et de modifier sa valeur de retour. C'est l'outil de base de l'audit mobile (comprendre un protocole, contourner le pinning pour tester l'API) comme de l'attaque. Toute vérification exécutée uniquement sur l'appareil peut être neutralisée ainsi : c'est le principe qui doit guider l'architecture.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'mobile-client-side-integrity',
            name: "Décision de sécurité fondée sur un contrôle local de l'appareil",
            severity: 'Élevée',
            summary: "L'application vérifie localement que l'appareil n'est pas rooté ou que l'application est intègre, puis transmet un simple booléen au serveur.",
            why: "Le résultat d'une vérification exécutée sur un appareil contrôlé par l'attaquant n'a pas plus de valeur que ce que l'attaquant veut bien renvoyer. Un hook sur la fonction de détection lui fait renvoyer « sain ».",
            exploit: "L'attaquant instrumente l'application (Frida) ou la recompile pour que la fonction de détection renvoie toujours la réponse attendue, puis effectue les opérations réservées aux appareils « sains ».",
            impact: "Contournement des protections anti-fraude, automatisation d'abus (création de comptes, bonus), utilisation de l'application depuis un environnement instrumenté.",
            fixes: [
              "Utiliser l'attestation de la plateforme (Play Integrity API, App Attest / DeviceCheck) avec un défi lié à l'opération (`requestHash` ou nonce) fourni par le serveur.",
              "Faire déchiffrer et vérifier le verdict par le serveur : nom du package, certificat de signature, verdict d'intégrité, défi, fraîcheur.",
              "Utiliser le verdict comme un signal de risque parmi d'autres (authentification renforcée, plafonds), pas comme unique barrière.",
              "Garder les contrôles locaux et l'obfuscation pour augmenter le coût, sans jamais leur confier une décision de sécurité.",
            ],
            detect: "Côté serveur : opérations sensibles sans jeton d'attestation valide, verdicts dégradés, rejeu d'un même jeton, incohérences entre verdict et comportement.",
            example: {
              lang: 'kotlin',
              bad: `// Le client décide seul : un hook fait renvoyer false à isRooted()
val rooted = DetecteurRoot.isRooted()
api.validerVirement(virement, appareilSain = !rooted)`,
              good: `// 1. Le serveur fournit un défi lié à cette opération
val requestHash = api.preparerVirement(virement).requestHash
// 2. Verdict d'intégrité signé par Google pour ce défi
//    (fournisseurJeton : StandardIntegrityTokenProvider préparé au démarrage)
val reponse = fournisseurJeton.request(
    StandardIntegrityTokenRequest.builder().setRequestHash(requestHash).build()
).await()
// 3. Le serveur vérifie le jeton (package, signature, verdicts, requestHash) et décide
api.validerVirement(virement, jetonIntegrite = reponse.token())`,
            },
            refs: ['CWE-602', 'OWASP MASVS-RESILIENCE'],
          },
        },
        {
          type: 'callout',
          variant: 'tip',
          title: 'Repackaging',
          text: "Les applications populaires sont régulièrement recompilées avec un logiciel malveillant ajouté, puis distribuées hors des magasins officiels sous le même nom et la même icône. La signature diffère forcément de celle de l'éditeur : c'est ce que vérifie l'attestation côté serveur, et c'est pourquoi la clé de signature doit être protégée comme un secret critique.",
        },
        {
          type: 'terms',
          items: [
            { term: 'Reverse engineering', def: "Rétro-ingénierie : reconstruire le fonctionnement d'un logiciel à partir de son binaire, par décompilation et observation." },
            { term: 'Obfuscation', def: "Transformation du code qui le rend difficile à lire sans changer son comportement (renommage, chiffrement de chaînes, aplatissement du flot de contrôle)." },
            { term: 'RASP', def: "Runtime Application Self-Protection : contrôles intégrés à l'application qui détectent à l'exécution un environnement hostile (root, débogueur, instrumentation)." },
            { term: 'Frida', def: "Outil d'instrumentation dynamique qui injecte du code dans un processus en cours d'exécution pour observer et modifier ses fonctions." },
            { term: 'Play Integrity API', def: "Service Google qui fournit au serveur un verdict signé sur l'intégrité de l'appareil, de l'application et du compte Play." },
            { term: 'App Attest', def: "Service Apple qui permet au serveur de vérifier que les requêtes proviennent d'une instance authentique de l'application sur un appareil Apple authentique." },
          ],
        },
      ],
      keyPoints: [
        "Tout ce qui est dans l'application est public : aucun secret partagé, aucune décision de sécurité uniquement côté client.",
        "Obfuscation, détection de root et RASP augmentent le coût de l'attaque, ils ne sont pas des barrières.",
        "Frida peut modifier n'importe quelle fonction : une vérification locale peut toujours être neutralisée.",
        "L'attestation (Play Integrity, App Attest) a de la valeur parce qu'elle est vérifiée par le serveur, avec un défi lié à l'opération.",
      ],
      quiz: [
        {
          q: "Une équipe propose de chiffrer la clé d'API du prestataire de paiement dans une bibliothèque native obfusquée. Qu'en pensez-vous ?",
          options: [
            "C'est suffisant : le code natif ne peut pas être analysé.",
            "C'est la recommandation officielle de Google.",
            "Il faut en plus détecter le root, et ce sera sûr.",
            "Cela retarde l'extraction sans l'empêcher (la clé est déchiffrée en mémoire au moment de l'usage) : la clé doit rester côté serveur.",
          ],
          answer: 3,
          explain: "L'application doit à un moment utiliser la clé en clair, que l'instrumentation peut capturer. Le code natif s'analyse aussi (Ghidra, IDA).",
        },
        {
          q: "Pourquoi un verdict Play Integrity doit-il inclure un défi (requestHash ou nonce) fourni par le serveur ?",
          options: [
            "Pour empêcher qu'un verdict valide obtenu une fois soit rejoué pour d'autres opérations.",
            "Pour réduire la taille du jeton.",
            "Pour permettre le fonctionnement hors ligne.",
            "Pour chiffrer le trafic réseau.",
          ],
          answer: 0,
          explain: "Le défi lie le verdict à une opération précise et récente. Sans lui, un attaquant réutiliserait un jeton obtenu sur un appareil sain.",
        },
        {
          q: "Qu'est-ce que Frida permet de faire, conceptuellement ?",
          options: [
            "Décompiler un APK en Java.",
            "Injecter du code dans un processus en cours d'exécution pour intercepter des fonctions, lire leurs arguments et modifier leurs résultats.",
            "Signer un APK avec la clé de l'éditeur.",
            "Déchiffrer le stockage du Keystore.",
          ],
          answer: 1,
          explain: "C'est de l'instrumentation dynamique. La décompilation est le rôle de jadx ou apktool, et Frida ne permet pas d'extraire une clé non exportable du matériel sécurisé.",
        },
        {
          q: "Une application de jeu donne des récompenses quand le client envoie `partieGagnee=true`. Quelle correction ?",
          options: [
            "Obfusquer le code du jeu.",
            "Détecter le root.",
            "Faire valider l'issue de la partie par le serveur (état et règles du jeu côté serveur, ou vérification de la cohérence des actions), le client n'étant qu'une interface.",
            "Chiffrer la requête avec une clé embarquée.",
          ],
          answer: 2,
          explain: "C'est une décision de confiance prise côté client. Obfuscation, détection de root et clé embarquée ne font qu'augmenter le coût de la falsification.",
        },
      ],
    },

    // ------------------------------------------------------------------
    // Leçon 5
    // ------------------------------------------------------------------
    {
      id: 'masvs-malwares',
      title: 'OWASP MASVS/MASTG et malwares mobiles',
      minutes: 18,
      objectives: [
        "Utiliser l'OWASP MASVS comme référentiel d'exigences et le MASTG comme guide de test.",
        "Expliquer le fonctionnement des chevaux de Troie bancaires (overlay, accessibilité), des stalkerwares et des exploits zero-click.",
        "Protéger une application et ses utilisateurs contre ces menaces.",
      ],
      blocks: [
        {
          type: 'p',
          text: "L'**OWASP MASVS** (Mobile Application Security Verification Standard) définit ce qu'une application mobile sécurisée doit garantir ; le **MASTG** (Mobile Application Security Testing Guide) explique comment le vérifier, test par test, sur Android et iOS. Depuis la version 2, les exigences sont regroupées par domaine ; les niveaux de vérification sont portés par des profils de test.",
        },
        {
          type: 'table',
          head: ['Groupe MASVS', 'Objet', 'Exemple de ce module'],
          rows: [
            ['MASVS-STORAGE', 'Stockage sûr des données sensibles', 'Keystore/Keychain, journaux, sauvegardes'],
            ['MASVS-CRYPTO', 'Cryptographie correcte et gestion des clés', 'AES-GCM avec clé non exportable'],
            ['MASVS-AUTH', 'Authentification et autorisation', 'Clé liée à la biométrie, décisions côté serveur'],
            ['MASVS-NETWORK', 'Communications sûres', 'TLS validé, pinning avec secours'],
            ['MASVS-PLATFORM', 'Interactions sûres avec la plateforme', 'Composants exportés, deep links, WebView'],
            ['MASVS-CODE', 'Qualité et hygiène du code', 'Dépendances à jour, entrées validées, pas de secrets'],
            ['MASVS-RESILIENCE', 'Résistance au reverse engineering et à la falsification', 'Obfuscation, attestation, anti-instrumentation'],
            ['MASVS-PRIVACY', 'Respect de la vie privée', 'Minimisation des données et des permissions'],
          ],
        },
        { type: 'h', text: 'Chevaux de Troie bancaires et attaques par superposition' },
        {
          type: 'vuln',
          vuln: {
            id: 'mobile-overlay-attack',
            name: 'Attaque par superposition (overlay) et abus des services d\'accessibilité',
            severity: 'Élevée',
            summary: "Un malware affiche une fausse fenêtre par-dessus l'application bancaire ou pilote l'interface via les services d'accessibilité pour voler identifiants et codes, puis valider des virements.",
            why: "Les permissions `SYSTEM_ALERT_WINDOW` (affichage par-dessus les autres applications) et les services d'accessibilité (lire l'écran, cliquer à la place de l'utilisateur) sont légitimes pour certaines applications. Un malware qui obtient l'accessibilité par ingénierie sociale contrôle de fait l'appareil.",
            exploit: "Installé via un faux colis, une fausse mise à jour ou une application « dropper » passée par un magasin, le malware demande l'accessibilité, puis détecte l'ouverture d'une application bancaire et affiche une copie de son écran de connexion. Il lit aussi les notifications et SMS pour capturer les codes à usage unique, et peut effectuer des virements directement sur l'appareil (fraude depuis l'appareil de la victime).",
            impact: "Vol d'identifiants et de codes, virements frauduleux qui semblent légitimes car initiés depuis l'appareil habituel.",
            fixes: [
              "Masquer les fenêtres superposées sur les écrans sensibles (`setHideOverlayWindows(true)`, Android 12 et plus, avec la permission `HIDE_OVERLAY_WINDOWS`) et ignorer les touches sous une superposition (`filterTouchesWhenObscured`).",
              "Remplacer les OTP par SMS par une validation dans l'application liée à une clé du matériel sécurisé et à la biométrie, affichant le bénéficiaire et le montant.",
              "Côté serveur : détection de fraude comportementale (nouveau bénéficiaire, montant inhabituel, rythme d'interaction automatisé) et délais sur les premiers virements vers un nouveau bénéficiaire.",
              "Détecter les services d'accessibilité actifs non approuvés comme signal de risque, et informer l'utilisateur.",
            ],
            detect: "Signaux côté application : services d'accessibilité actifs inconnus, fenêtre superposée détectée ; côté serveur : sessions où les actions s'enchaînent à une vitesse non humaine, accès depuis l'appareil habituel avec un comportement inhabituel.",
            example: {
              lang: 'kotlin',
              bad: `class ConnexionActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.connexion)  // aucune protection contre les superpositions
    }
}`,
              good: `class ConnexionActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            window.setHideOverlayWindows(true)  // masque les fenêtres des autres applications
        }
        window.setFlags(WindowManager.LayoutParams.FLAG_SECURE, WindowManager.LayoutParams.FLAG_SECURE)
        setContentView(R.layout.connexion)
        // Ignore les touches reçues quand une autre fenêtre recouvre le bouton
        findViewById<View>(R.id.bouton_valider).filterTouchesWhenObscured = true
    }
}`,
            },
            refs: ['CWE-1021', 'MITRE ATT&CK Mobile T1417.002', 'OWASP MASVS-PLATFORM'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'FluBot, 2021',
          text: "FluBot se propage en Europe par SMS (faux avis de livraison de colis) qui incitent à installer une application hors du Play Store. Une fois l'accessibilité accordée, il affiche de faux écrans par-dessus les applications bancaires, vole les codes reçus par SMS et utilise les contacts de la victime pour envoyer de nouveaux SMS. Europol annonce le démantèlement de son infrastructure en juin 2022.",
        },
        { type: 'h', text: 'Stalkerware et logiciels espions' },
        {
          type: 'vuln',
          vuln: {
            id: 'mobile-stalkerware',
            name: 'Stalkerware installé par un proche',
            severity: 'Élevée',
            summary: "Un logiciel de surveillance est installé à l'insu de la victime par une personne ayant eu un accès physique à son téléphone, souvent un conjoint ou ex-conjoint.",
            why: "L'agresseur connaît souvent le code de déverrouillage. Sur Android, il installe une application qui obtient l'accessibilité, l'administration de l'appareil ou l'accès aux notifications et se cache ; sur iOS, il exploite plus souvent les identifiants iCloud pour accéder aux sauvegardes.",
            exploit: "Quelques minutes d'accès suffisent pour installer l'application, accorder ses permissions et masquer son icône. Elle transmet ensuite messages, localisation, appels, photos et frappes au clavier vers un tableau de bord en ligne.",
            impact: "Surveillance totale de la victime, danger physique dans un contexte de violences conjugales.",
            fixes: [
              "Code de déverrouillage personnel et robuste, jamais partagé ; biométrie configurée uniquement avec ses propres empreintes ou visage.",
              "Vérifier les applications ayant l'accessibilité, l'administration de l'appareil ou l'accès aux notifications ; garder Play Protect actif.",
              "Activer la double authentification sur le compte Google ou Apple et vérifier les appareils connectés.",
              "Dans un contexte de violences, se faire accompagner (associations spécialisées) avant de supprimer le logiciel : sa disparition peut alerter l'agresseur.",
            ],
            detect: "Applications inconnues avec permissions d'accessibilité ou d'administration, consommation anormale de batterie et de données, applications sans icône ; outils comme TinyCheck ou MVT pour une analyse plus poussée.",
            refs: ['MITRE ATT&CK Mobile T1430', 'MITRE ATT&CK Mobile T1636'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Pegasus, 2021',
          text: "En juillet 2021, le « Projet Pegasus » (Forbidden Stories, Amnesty International) révèle une liste d'environ 50 000 numéros de cibles potentielles du logiciel espion Pegasus de NSO Group, dont des journalistes, avocats et chefs d'État. Les infections analysées reposaient sur des chaînes d'exploits « zero-click », sans aucune action de la victime. En septembre 2021, le Citizen Lab découvre FORCEDENTRY (CVE-2021-30860), un débordement d'entier dans le décodage d'images d'iOS déclenché par un fichier reçu via iMessage ; Apple le corrige dans iOS 14.8.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'mobile-zero-click',
            name: 'Exploit zero-click via un service de messagerie',
            severity: 'Critique',
            summary: "Une chaîne d'exploits compromet le téléphone à la réception d'un message, sans clic ni ouverture par la victime.",
            why: "Les messageries analysent automatiquement les contenus reçus (aperçus, images, pièces jointes) dans du code complexe, souvent écrit dans des langages non memory-safe. Une faille dans ce traitement, suivie d'une évasion de la sandbox et d'une élévation de privilèges, donne le contrôle complet.",
            exploit: "Un acteur disposant d'exploits coûteux envoie un message piégé à une cible précise. Le traitement automatique déclenche la chaîne, le logiciel espion s'installe, souvent en mémoire seulement, et efface les traces du message.",
            impact: "Accès total : messages chiffrés de bout en bout lus sur l'appareil, micro, caméra, localisation.",
            fixes: [
              "Appliquer les mises à jour du système dès leur publication : les chaînes zero-click visent des failles corrigées ou en cours de correction.",
              "Pour les personnes à risque (journalistes, avocats, militants, dirigeants) : activer le mode Isolement (Lockdown Mode, iOS 16 et plus) ou la protection avancée équivalente d'Android, qui réduisent la surface d'attaque.",
              "Redémarrer régulièrement l'appareil, ce qui supprime les implants non persistants.",
              "Côté éditeurs : isoler l'analyse des contenus reçus dans une sandbox dédiée (comme BlastDoor sur iOS) et la réécrire en langage memory-safe.",
            ],
            detect: "Mobile Verification Toolkit (MVT, Amnesty International) recherche des indicateurs de compromission connus dans les sauvegardes et journaux ; notifications de menace envoyées par Apple ou Google aux utilisateurs ciblés.",
            refs: ['CVE-2021-30860 (FORCEDENTRY)', 'CWE-190'],
          },
        },
        {
          type: 'callout',
          variant: 'info',
          title: 'Cadre légal',
          text: "Installer un logiciel espion sur le téléphone d'autrui est une atteinte à la vie privée (article 226-1 du Code pénal) et une intrusion dans un système de traitement automatisé de données (articles 323-1 et suivants), y compris au sein d'un couple. Un test d'intrusion mobile exige une autorisation écrite qui précise les applications, les appareils et les comptes concernés.",
        },
        {
          type: 'terms',
          items: [
            { term: 'MASVS', def: "Mobile Application Security Verification Standard : référentiel OWASP des exigences de sécurité d'une application mobile." },
            { term: 'MASTG', def: "Mobile Application Security Testing Guide : guide OWASP décrivant comment tester chaque exigence du MASVS sur Android et iOS." },
            { term: 'Overlay attack', def: "Attaque par superposition : une fenêtre malveillante imite et recouvre l'écran d'une application légitime pour capturer ce que l'utilisateur saisit." },
            { term: 'Service d\'accessibilité', def: "Service Android conçu pour l'aide au handicap, capable de lire l'écran et d'agir à la place de l'utilisateur ; très recherché par les malwares." },
            { term: 'Stalkerware', def: "Logiciel de surveillance installé à l'insu d'une personne par un proche pour suivre ses communications et sa localisation." },
            { term: 'Zero-click', def: "Exploit qui compromet un appareil sans aucune interaction de la victime, généralement via le traitement automatique d'un message reçu." },
          ],
        },
        {
          type: 'check',
          question: {
            q: "Une banque constate des virements frauduleux initiés depuis l'appareil habituel des clients, après validation par OTP SMS. Quelle hypothèse privilégier ?",
            options: [
              "Un vol de mot de passe par force brute sur le serveur.",
              "Un cheval de Troie bancaire Android utilisant l'accessibilité pour lire les SMS et piloter l'application sur l'appareil de la victime.",
              "Une attaque par certificat TLS invalide.",
              "Une SIM clonée uniquement.",
            ],
            answer: 1,
            explain: "L'appareil habituel et l'OTP valide orientent vers une fraude depuis l'appareil, typique des malwares à accessibilité. Une attaque serveur n'expliquerait pas l'usage de l'appareil de la victime.",
          },
        },
      ],
      keyPoints: [
        "MASVS = quoi garantir (STORAGE, CRYPTO, AUTH, NETWORK, PLATFORM, CODE, RESILIENCE, PRIVACY) ; MASTG = comment le tester.",
        "Les chevaux de Troie bancaires abusent de l'accessibilité et des superpositions : masquer les overlays, abandonner l'OTP SMS, détecter la fraude côté serveur.",
        "Le stalkerware exploite un accès physique et la confiance : code personnel, revue des permissions, accompagnement des victimes.",
        "Contre le zero-click : mises à jour immédiates, mode Isolement pour les personnes à risque, MVT pour la détection.",
      ],
      quiz: [
        {
          q: "Quel document utiliser pour savoir **comment** vérifier qu'une application Android n'écrit pas de données sensibles dans ses journaux ?",
          options: [
            "Le MASTG, qui décrit les tests correspondant aux exigences du MASVS.",
            "Le MASVS, qui contient les commandes de test.",
            "L'OWASP Top 10 web.",
            "La documentation de Frida.",
          ],
          answer: 0,
          explain: "Le MASVS dit ce qui doit être garanti, le MASTG détaille les procédures de test. Frida est un outil, pas un référentiel.",
        },
        {
          q: "Pourquoi les malwares bancaires Android ciblent-ils les services d'accessibilité ?",
          options: [
            "Parce qu'ils donnent un accès root.",
            "Parce qu'ils désactivent le chiffrement de l'appareil.",
            "Parce qu'ils permettent de lire le contenu de l'écran et d'agir à la place de l'utilisateur dans toutes les applications.",
            "Parce qu'ils contournent la signature des APK.",
          ],
          answer: 2,
          explain: "L'accessibilité ne donne pas le root, mais elle permet de lire et de piloter l'interface, ce qui suffit pour voler des codes et valider des opérations.",
        },
        {
          q: "Une journaliste craint d'être ciblée par un logiciel espion étatique. Quelles mesures lui conseiller en priorité ?",
          options: [
            "Installer un antivirus gratuit et désactiver les mises à jour.",
            "Rooter son téléphone pour mieux le contrôler.",
            "Désactiver le code de verrouillage.",
            "Mettre à jour immédiatement, activer le mode Isolement (iOS) ou la protection avancée (Android), redémarrer régulièrement, et faire analyser l'appareil avec MVT par une équipe compétente.",
          ],
          answer: 3,
          explain: "Ces mesures réduisent la surface d'attaque et la persistance des implants. Le root affaiblirait au contraire les protections du système.",
        },
        {
          q: "Une victime de violences conjugales découvre un stalkerware. Pourquoi ne pas forcément le supprimer immédiatement ?",
          options: [
            "Parce que sa suppression peut alerter l'agresseur et aggraver le danger ; il faut d'abord établir un plan de sécurité avec une association spécialisée, et préserver des preuves.",
            "Parce que c'est techniquement impossible.",
            "Parce que le logiciel est légal.",
            "Parce que le téléphone ne fonctionnerait plus.",
          ],
          answer: 0,
          explain: "La sécurité physique de la victime prime. Le logiciel reste illégal et doit être retiré, mais au bon moment et avec un accompagnement.",
        },
      ],
    },
  ],

  // --------------------------------------------------------------------
  // Examen
  // --------------------------------------------------------------------
  exam: [
    {
      q: "Un audit d'une application de santé trouve le refresh token en clair dans les SharedPreferences, et `allowBackup=\"true\"` sans règles d'exclusion. Quelle est la correction la plus complète ?",
      options: [
        "Passer `allowBackup` à `false` uniquement.",
        "Chiffrer le token avec une clé de l'Android Keystore, exclure les fichiers sensibles des sauvegardes, limiter la durée de vie du token et le révoquer côté serveur à la déconnexion.",
        "Encoder le token en Base64.",
        "Activer l'obfuscation R8.",
      ],
      answer: 1,
      explain: "Il faut traiter à la fois le stockage, l'exportation et la durée de vie du secret. Base64 n'est pas un chiffrement, et l'obfuscation ne concerne pas les données stockées.",
    },
    {
      q: "Un développeur a ajouté un `X509TrustManager` qui accepte tout « pour tester en local », et le code est parti en production. Quel scénario d'attaque est le plus réaliste ?",
      options: [
        "Un attaquant décompile l'application et vole la clé privée du serveur.",
        "Un malware lit la base SQLite.",
        "Sur un Wi-Fi public, un attaquant intercepte la connexion avec son propre certificat, lit et modifie tout le trafic, jetons compris.",
        "L'application ne peut plus se connecter au serveur.",
      ],
      answer: 2,
      explain: "La validation désactivée permet une interception transparente. L'application continue de fonctionner normalement, ce qui rend le problème invisible pour les utilisateurs.",
    },
    {
      q: "Une banque veut que son application refuse de fonctionner si l'appareil est rooté. Quelle architecture est la plus robuste ?",
      options: [
        "Détection locale de root avec obfuscation forte.",
        "Désactiver l'application sur Android.",
        "Vérifier la présence du binaire `su` au démarrage.",
        "Attestation Play Integrity avec défi lié à l'opération, vérifiée côté serveur, combinée à des contrôles locaux et à une détection de fraude serveur.",
      ],
      answer: 3,
      explain: "Seule une vérification hors de l'appareil de l'attaquant est difficile à falsifier. Les contrôles locaux augmentent le coût mais sont contournables par instrumentation.",
    },
    {
      q: "Une application expose `monapp://paiement?montant=…&beneficiaire=…` qui pré-remplit et valide directement un virement. Quel est le risque principal ?",
      options: [
        "N'importe quelle page web ou application peut déclencher le lien et provoquer un virement non voulu ; les actions sensibles doivent exiger une confirmation explicite et une authentification forte.",
        "Le lien est trop long.",
        "Le schéma personnalisé ralentit l'application.",
        "Le risque est nul si l'application utilise TLS.",
      ],
      answer: 0,
      explain: "Les paramètres d'un deep link sont des entrées non fiables venues de l'extérieur. TLS protège le réseau, pas l'origine du lien.",
    },
    {
      q: "Le certificat du serveur d'API est renouvelé avec une nouvelle paire de clés. L'application épinglait uniquement l'ancienne clé, sans clé de secours. Que se passe-t-il ?",
      options: [
        "Rien, le pinning ignore les renouvellements.",
        "L'application bascule automatiquement en HTTP.",
        "Toutes les connexions échouent jusqu'à la mise à jour de l'application par chaque utilisateur.",
        "Le système d'exploitation met à jour l'empreinte automatiquement.",
      ],
      answer: 2,
      explain: "C'est le principal risque opérationnel du pinning : il faut toujours une clé de secours préparée à l'avance et une date d'expiration.",
    },
    {
      q: "Un content provider exporté sans permission permet de lire les factures. L'équipe veut qu'une seconde application du même éditeur y accède. Quelle configuration ?",
      options: [
        "Garder `exported=\"true\"` sans permission et vérifier le nom du package appelant dans le code.",
        "Déclarer une permission personnalisée de niveau `signature` et l'exiger en lecture sur le provider.",
        "Passer `exported=\"false\"` : la seconde application y aura quand même accès.",
        "Chiffrer les factures avec une clé embarquée dans les deux applications.",
      ],
      answer: 1,
      explain: "Le niveau `signature` réserve l'accès aux applications signées par la même clé, contrôle appliqué par le système. Le nom de package n'est pas une preuve d'identité.",
    },
    {
      q: "Une application de covoiturage embarque la clé d'API d'un service cartographique, non restreinte. Que faire ?",
      options: [
        "La chiffrer avec AES dans l'application.",
        "La déplacer dans une bibliothèque native.",
        "Ne rien faire, la clé n'a pas de valeur.",
        "Si le SDK exige une clé côté client, la restreindre (identifiant et signature de l'application, API autorisées, quotas) ; sinon, faire passer les appels par le serveur.",
      ],
      answer: 3,
      explain: "Une clé côté client est toujours extractible : sa valeur pour un attaquant doit être minimale grâce aux restrictions. Chiffrement et code natif ne font que retarder l'extraction.",
    },
    {
      q: "Un SOC bancaire voit, pour un client, une session où les écrans de virement sont parcourus en 400 ms et un nouveau bénéficiaire ajouté, depuis son téléphone habituel. Que suspecter ?",
      options: [
        "Une fraude depuis l'appareil par un malware à accessibilité qui pilote l'application ; déclencher une vérification hors bande et bloquer le virement.",
        "Un client très rapide.",
        "Une attaque par force brute sur le mot de passe.",
        "Un problème de latence réseau.",
      ],
      answer: 0,
      explain: "Un rythme d'interaction non humain sur l'appareil légitime est un signal typique de l'automatisation par accessibilité. Une attaque par force brute ne viendrait pas de l'appareil du client.",
    },
    {
      q: "Pourquoi un exploit zero-click contre une messagerie est-il particulièrement difficile à prévenir pour l'utilisateur ?",
      options: [
        "Parce qu'il nécessite le mot de passe de l'utilisateur.",
        "Parce qu'il est déclenché par le traitement automatique d'un contenu reçu, sans aucune action de la victime : la vigilance ne suffit pas, seules les mises à jour et la réduction de surface d'attaque aident.",
        "Parce qu'il ne fonctionne que sur Android.",
        "Parce qu'il passe par un SMS de phishing.",
      ],
      answer: 1,
      explain: "Sans clic, la sensibilisation n'a pas de prise. Le phishing, au contraire, exige une action de la victime.",
    },
    {
      q: "Lors d'un audit, vous trouvez `android:debuggable=\"true\"` dans l'APK publié sur le Play Store. Qu'est-ce qu'un attaquant ayant un accès ADB peut faire sans root ?",
      options: [
        "Rien sans root.",
        "Extraire les clés StrongBox.",
        "Lire les fichiers privés de l'application via `run-as` et attacher un débogueur pour modifier son comportement.",
        "Modifier le système d'exploitation.",
      ],
      answer: 2,
      explain: "`run-as` fonctionne pour les applications débogables et donne l'identité de l'application. Le matériel sécurisé, lui, reste inaccessible.",
    },
    {
      q: "Quelle approche de validation des opérations bancaires résiste le mieux aux chevaux de Troie qui lisent les SMS ?",
      options: [
        "OTP par SMS avec un délai d'expiration de 30 secondes.",
        "OTP par e-mail.",
        "Question secrète.",
        "Validation dans l'application avec une clé du matériel sécurisé liée à la biométrie, affichant montant et bénéficiaire, et contrôles anti-fraude côté serveur.",
      ],
      answer: 3,
      explain: "Le malware ne peut pas extraire la clé et doit obtenir une biométrie pour chaque opération ; l'affichage du contexte limite les validations aveugles. Un OTP SMS, même court, est lu en temps réel.",
    },
    {
      q: "Une équipe veut une couverture de test mobile systématique pour sa prochaine release. Quelle démarche ?",
      options: [
        "Lancer uniquement un antivirus sur l'APK.",
        "Sélectionner les exigences MASVS applicables, dérouler les tests correspondants du MASTG (statique et dynamique, Android et iOS), et automatiser ce qui peut l'être en CI (MobSF, règles Semgrep).",
        "Faire un pentest web de l'API uniquement.",
        "Tester seulement sur émulateur sans réseau.",
      ],
      answer: 1,
      explain: "MASVS et MASTG donnent un cadre complet et reproductible. Un pentest d'API est nécessaire mais ne couvre ni le stockage local ni les interactions avec la plateforme.",
    },
  ],
};

export default mod;
