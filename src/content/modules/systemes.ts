import type { Module } from '../types';

const mod: Module = {
  id: 'systemes',
  title: 'Sécurité des systèmes Linux et Windows',
  tagline: "Permissions, élévation de privilèges, durcissement et détection sur les deux systèmes qui font tourner le SI.",
  description:
    "Un attaquant qui obtient un premier accès cherche presque toujours à devenir root ou SYSTEM, puis à rester. Ce module décortique les modèles de sécurité de Linux et de Windows, les erreurs de configuration qui permettent l'élévation de privilèges, les référentiels de durcissement (CIS, ANSSI) et la journalisation qui permet de détecter l'élévation et la persistance.",
  category: 'Infrastructure',
  level: 'Intermédiaire',
  icon: 'terminal',
  accent: '#facc15',
  order: 5,
  prerequisites: ['Utiliser un terminal Linux et PowerShell', 'Notions de réseau et de comptes utilisateurs'],
  lessons: [
    // ─────────────────────────────────────────────────────────────
    {
      id: 'permissions-linux',
      title: 'Le modèle de permissions Linux',
      minutes: 15,
      objectives: [
        'Lire et interpréter les droits rwx, SUID, SGID et sticky bit',
        'Comprendre pourquoi les capabilities et sudo découpent les privilèges de root',
        'Repérer les binaires SUID et les règles sudo dangereuses',
      ],
      blocks: [
        {
          type: 'p',
          text: "Sous Linux, tout est fichier et chaque processus s'exécute avec une identité : un **UID** (identifiant d'utilisateur) et un ou plusieurs **GID** (identifiants de groupe). Le noyau compare cette identité aux métadonnées du fichier à chaque accès. L'UID 0, **root**, contourne presque tous ces contrôles : c'est la cible de toute élévation de privilèges.",
        },
        {
          type: 'terms',
          items: [
            { term: 'DAC (Discretionary Access Control)', def: "Contrôle d'accès discrétionnaire : le propriétaire d'un fichier décide lui-même de ses droits. C'est le modèle rwx classique de Linux." },
            { term: 'SUID (Set User ID)', def: "Bit spécial d'un exécutable : le programme s'exécute avec l'UID de son propriétaire, et non avec celui de l'utilisateur qui le lance." },
            { term: 'SGID (Set Group ID)', def: "Équivalent du SUID pour le groupe. Sur un répertoire, les fichiers créés héritent du groupe du répertoire." },
            { term: 'Sticky bit', def: "Sur un répertoire partagé comme `/tmp`, seul le propriétaire d'un fichier peut le supprimer ou le renommer." },
            { term: 'Capabilities', def: "Découpage des pouvoirs de root en une quarantaine de privilèges unitaires (`CAP_NET_BIND_SERVICE`, `CAP_SYS_ADMIN`…) attribuables à un binaire ou à un processus." },
          ],
        },
        {
          type: 'table',
          head: ['Droit', 'Sur un fichier', 'Sur un répertoire'],
          rows: [
            ['r (4)', 'Lire le contenu', 'Lister les noms des entrées'],
            ['w (2)', 'Modifier le contenu', 'Créer, supprimer, renommer des entrées (même celles des autres, sans sticky bit)'],
            ['x (1)', 'Exécuter', 'Traverser le répertoire (y accéder avec `cd` ou un chemin)'],
            ['s (SUID/SGID)', "S'exécuter avec l'UID / le GID du propriétaire", 'SGID : héritage du groupe pour les nouveaux fichiers'],
            ['t (sticky)', '—', 'Suppression réservée au propriétaire du fichier'],
          ],
        },
        {
          type: 'code',
          lang: 'bash',
          caption: 'Lire les droits et inventorier les binaires privilégiés',
          code: `$ ls -l /usr/bin/passwd /tmp -d
-rwsr-xr-x 1 root root 59976 /usr/bin/passwd   # s = SUID root
drwxrwxrwt 18 root root 4096 /tmp              # t = sticky bit

# Inventaire des binaires SUID et SGID du système
find / -xdev -perm -4000 -type f 2>/dev/null
find / -xdev -perm -2000 -type f 2>/dev/null

# Inventaire des capabilities attribuées à des fichiers
getcap -r / 2>/dev/null

# Règles sudo applicables à l'utilisateur courant
sudo -l`,
        },
        {
          type: 'h',
          text: 'SUID : un privilège nécessaire mais risqué',
        },
        {
          type: 'p',
          text: "`passwd` doit écrire dans `/etc/shadow`, lisible et modifiable par root seul : il est donc SUID root. Tout binaire SUID root devient une frontière de sécurité. S'il permet d'exécuter une commande, de lire un fichier arbitraire ou de lancer un shell, il offre root à n'importe quel utilisateur local. Le projet **GTFOBins** recense les binaires courants (`find`, `vim`, `less`, `python`…) détournables de cette façon.",
        },
        {
          type: 'h',
          text: 'Capabilities et sudo : découper le pouvoir de root',
        },
        {
          type: 'p',
          text: "Les capabilities évitent de rendre un programme entièrement root : un serveur web qui doit écouter sur le port 80 n'a besoin que de `CAP_NET_BIND_SERVICE`. Certaines capabilities équivalent pourtant à root : `CAP_SYS_ADMIN`, `CAP_SETUID`, `CAP_DAC_OVERRIDE` ou `CAP_SYS_PTRACE` permettent d'en obtenir tous les pouvoirs.",
        },
        {
          type: 'p',
          text: "**sudo** autorise un utilisateur à exécuter certaines commandes sous une autre identité, selon `/etc/sudoers` et `/etc/sudoers.d/`. Il journalise chaque commande et exige le mot de passe de l'utilisateur, sauf avec l'option `NOPASSWD`. Ce fichier se modifie uniquement avec `visudo`, qui vérifie la syntaxe avant d'enregistrer.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'systemes-suid-detournable',
            name: 'Binaire SUID root détournable',
            severity: 'Critique',
            summary: "Un exécutable capable de lancer des commandes ou de lire des fichiers porte le bit SUID root.",
            why: "Le programme hérite de l'UID 0 quel que soit l'utilisateur qui le lance. Si ses fonctionnalités normales (ouvrir un shell, exécuter une commande, lire un fichier choisi) sont accessibles, elles s'exécutent avec les droits de root. L'erreur vient souvent d'un `chmod u+s` posé « pour dépanner » ou d'un paquet tiers mal empaqueté.",
            exploit: "Un utilisateur local, ou un attaquant ayant compromis un service, liste les binaires SUID, en trouve un connu de GTFOBins (interpréteur, éditeur, `find` avec `-exec`…) et utilise sa fonction d'exécution de commande. Le shell obtenu est root.",
            impact: "Compromission totale de la machine : lecture de `/etc/shadow`, installation de persistance, désactivation de la journalisation.",
            fixes: [
              "Retirer le bit SUID de tout binaire qui n'en a pas un besoin documenté : `chmod u-s <binaire>`.",
              "Remplacer le SUID par une capability précise (`setcap cap_net_bind_service=+ep`) ou par une règle sudo limitée à une commande exacte.",
              "Monter les partitions accessibles en écriture aux utilisateurs (`/tmp`, `/home`, `/var/tmp`) avec l'option `nosuid`.",
              "Établir une liste de référence des binaires SUID et l'intégrer à la gestion de configuration (Ansible, Puppet) pour corriger toute dérive.",
            ],
            detect: "Comparer régulièrement le résultat de `find / -perm -4000` à la liste de référence (AIDE, Wazuh FIM ou osquery). Une règle auditd sur les appels `chmod`/`fchmodat` détecte l'ajout du bit. Un processus fils `/bin/sh` d'UID effectif 0 dont le parent est un binaire inhabituel est un indicateur fort.",
            example: {
              lang: 'bash',
              bad: `# Posé « temporairement » pour qu'un script de sauvegarde fonctionne
chmod u+s /usr/bin/find
ls -l /usr/bin/find
-rwsr-xr-x 1 root root 224848 /usr/bin/find`,
              good: `chmod u-s /usr/bin/find
# Le script de sauvegarde passe par une règle sudo précise :
# /etc/sudoers.d/backup
backup ALL=(root) NOPASSWD: /usr/local/sbin/backup.sh ""`,
            },
            refs: ['CWE-250 (Execution with Unnecessary Privileges)', 'MITRE ATT&CK T1548.001 (Setuid and Setgid)', 'GTFOBins'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Baron Samedit (2021) et PwnKit (2022)',
          text: "En janvier 2021, Qualys publie CVE-2021-3156 : un débordement de tas dans **sudo**, présent depuis 2011, permet à tout utilisateur local de devenir root, même sans figurer dans sudoers. Un an plus tard, CVE-2021-4034 (PwnKit) touche `pkexec`, binaire SUID root de polkit installé par défaut sur la plupart des distributions depuis 2009. Les deux rappellent qu'un binaire SUID est du code privilégié exposé à tous les utilisateurs locaux.",
        },
        {
          type: 'check',
          question: {
            q: "Un utilisateur dispose d'un droit `w` sur le répertoire `/opt/app` mais d'aucun droit sur le fichier `/opt/app/config.yml`, propriété de root. Que peut-il faire ?",
            options: [
              "Rien, puisqu'il n'a aucun droit sur le fichier lui-même",
              'Lire le fichier, car w sur le répertoire donne r sur son contenu',
              'Supprimer ou renommer le fichier, puis en créer un du même nom',
              'Modifier le contenu du fichier, sans pouvoir changer son propriétaire',
            ],
            answer: 2,
            explain: "Supprimer ou renommer une entrée est une opération sur le répertoire, pas sur le fichier. Sans sticky bit, il peut remplacer `config.yml` par sa propre version. Il ne peut en revanche ni lire ni modifier le contenu de l'original.",
          },
        },
      ],
      keyPoints: [
        "Le noyau compare l'UID/GID du processus aux droits du fichier ; root (UID 0) contourne ces contrôles.",
        "Le droit w sur un répertoire permet de supprimer et remplacer les fichiers qu'il contient.",
        "Tout binaire SUID root est une frontière de sécurité ; GTFOBins liste ceux qui sont détournables.",
        "Les capabilities `CAP_SYS_ADMIN`, `CAP_SETUID` ou `CAP_DAC_OVERRIDE` équivalent pratiquement à root.",
      ],
      quiz: [
        {
          q: "Pourquoi `/usr/bin/passwd` porte-t-il le bit SUID ?",
          options: [
            'Pour écrire dans `/etc/shadow`, modifiable par root seul',
            'Pour être exécutable par tous les utilisateurs du système',
            "Pour empêcher qu'un autre utilisateur supprime le binaire",
            "Pour chiffrer le mot de passe avant de l'écrire sur disque",
          ],
          answer: 0,
          explain: "Le bit SUID fait tourner `passwd` sous l'UID root, seul autorisé à écrire dans `/etc/shadow`. L'exécution par tous relève du droit x, pas du SUID.",
        },
        {
          q: "Un audit trouve `cap_setuid+ep` sur `/usr/bin/python3`. Quel est le risque ?",
          options: [
            'Aucun : les capabilities remplacent le SUID de façon sûre',
            'Python peut ouvrir un port inférieur à 1024 sans être root',
            "Python peut lire tous les fichiers sans changer d'identité",
            'Tout utilisateur peut faire passer son processus Python en UID 0',
          ],
          answer: 3,
          explain: "`CAP_SETUID` autorise l'appel `setuid(0)` : un interpréteur doté de cette capability donne root à tout utilisateur. Écouter sous le port 1024 relève de `CAP_NET_BIND_SERVICE`.",
        },
        {
          q: 'Quel est le rôle du sticky bit sur `/tmp` ?',
          options: [
            'Rendre les fichiers déposés dans `/tmp` non exécutables',
            'Réserver la création de fichiers au propriétaire du répertoire',
            'Conserver le contenu du répertoire après un redémarrage',
            "Interdire de supprimer ou renommer le fichier d'un autre",
          ],
          answer: 3,
          explain: "`/tmp` est accessible en écriture à tous ; sans sticky bit, chacun pourrait supprimer ou remplacer les fichiers des autres. L'interdiction d'exécution relève de l'option de montage `noexec`.",
        },
        {
          q: 'Quelle méthode est recommandée pour modifier la configuration de sudo ?',
          options: [
            'Éditer `/etc/sudoers` avec un éditeur quelconque en root',
            "Ajouter l'utilisateur au groupe root plutôt qu'à sudoers",
            'Utiliser `visudo`, de préférence dans `/etc/sudoers.d/`',
            'Rendre `/etc/sudoers` modifiable par le groupe `wheel`',
          ],
          answer: 2,
          explain: "Une erreur de syntaxe dans sudoers peut bloquer tout accès administrateur : `visudo` la refuse avant l'enregistrement. Rendre le fichier modifiable par un groupe crée au contraire un chemin d'élévation.",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      id: 'privesc-linux',
      title: 'Élévation de privilèges sous Linux',
      minutes: 18,
      objectives: [
        'Dérouler une méthode d\'énumération locale comme le ferait un attaquant',
        'Comprendre les vecteurs sudo, cron, PATH et noyau',
        'Corriger et détecter chacun de ces vecteurs',
      ],
      blocks: [
        {
          type: 'p',
          text: "La **privilege escalation** (élévation de privilèges) consiste à passer d'un compte limité, souvent celui d'un service web compromis comme `www-data`, à root. Elle exploite rarement une faille spectaculaire : dans la grande majorité des cas, c'est une erreur de configuration laissée par un administrateur.",
        },
        {
          type: 'steps',
          title: "La démarche d'énumération locale",
          items: [
            { title: 'Identité et contexte', text: "`id`, groupes (`docker`, `lxd`, `disk` et `adm` sont sensibles), version du noyau et de la distribution." },
            { title: 'Droits délégués', text: "`sudo -l`, binaires SUID/SGID, capabilities de fichiers." },
            { title: 'Tâches et services', text: "`/etc/crontab`, `/etc/cron.d/`, timers systemd, scripts exécutés par root et modifiables par l'utilisateur." },
            { title: 'Fichiers sensibles', text: "Fichiers de configuration lisibles contenant des secrets, historiques shell, clés SSH, `/etc/passwd` modifiable." },
            { title: 'Noyau et logiciels', text: "Version du noyau et des paquets comparée aux vulnérabilités connues." },
          ],
        },
        {
          type: 'code',
          lang: 'bash',
          caption: "Les mêmes commandes servent à l'auditeur et à l'attaquant",
          code: `id; uname -r; cat /etc/os-release
sudo -l
find / -xdev -perm -4000 -type f 2>/dev/null
getcap -r / 2>/dev/null
cat /etc/crontab; ls -la /etc/cron.d /etc/cron.daily
systemctl list-timers --all
# Fichiers appartenant à root mais modifiables par tous
find / -xdev -type f -user root -perm -o+w 2>/dev/null
# Outils d'audit automatisés : LinPEAS, linux-smart-enumeration, lynis`,
        },
        {
          type: 'vuln',
          vuln: {
            id: 'systemes-sudo-permissif',
            name: 'Règle sudo trop permissive',
            severity: 'Critique',
            summary: "Une règle sudo autorise un programme capable de lancer un shell, souvent avec `NOPASSWD`, ou un joker dans les arguments.",
            why: "sudo vérifie le nom de la commande, pas ce qu'elle fait ensuite. Un éditeur (`vim`), un pager (`less`), un interpréteur ou `find` permettent tous d'exécuter une commande arbitraire. Un joker (`/usr/bin/systemctl restart *`) laisse l'utilisateur choisir les arguments. `NOPASSWD` supprime en plus la seule barrière restante si la session est volée.",
            exploit: "L'attaquant lance `sudo -l`, repère la commande autorisée et utilise sa fonction d'échappement vers un shell (documentée par GTFOBins). Le shell hérite de l'identité root accordée par la règle.",
            impact: "Root sur la machine, sans exploit ni mot de passe.",
            fixes: [
              "Ne déléguer que des scripts dédiés, appartenant à root, non modifiables par l'utilisateur, avec un chemin absolu et sans joker.",
              "Proscrire éditeurs, pagers, interpréteurs et outils de recherche dans sudoers ; utiliser `sudoedit` pour l'édition de fichiers.",
              "Supprimer `NOPASSWD` hors comptes de service justifiés.",
              "Ajouter `Defaults use_pty`, `Defaults log_output` et `Defaults secure_path=...` dans sudoers.",
            ],
            detect: "Les commandes sudo sont journalisées dans `/var/log/auth.log` (Debian, Ubuntu) ou `/var/log/secure` (RHEL) et dans journald. Alerter sur un shell lancé comme enfant de `vim`, `less` ou `find` exécutés par sudo. Auditer régulièrement `/etc/sudoers.d/`.",
            example: {
              lang: 'text',
              bad: `# /etc/sudoers.d/dev
dev ALL=(root) NOPASSWD: /usr/bin/vim /etc/nginx/*
dev ALL=(root) NOPASSWD: /usr/bin/systemctl *`,
              good: `# /etc/sudoers.d/dev
Defaults:dev use_pty, log_output
dev ALL=(root) sudoedit /etc/nginx/sites-available/app.conf
dev ALL=(root) /usr/bin/systemctl reload nginx`,
            },
            refs: ['CWE-269 (Improper Privilege Management)', 'MITRE ATT&CK T1548.003 (Sudo and Sudo Caching)'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'systemes-cron-modifiable',
            name: 'Script de tâche planifiée root modifiable',
            severity: 'Élevée',
            summary: "Une tâche cron ou un timer systemd exécuté par root lance un script que l'utilisateur peut modifier.",
            why: "Le script, ou le répertoire qui le contient, est accessible en écriture à un utilisateur non privilégié. Une variante utilise les jokers : `tar czf backup.tgz *` dans un répertoire où l'utilisateur peut créer des fichiers dont le nom ressemble à une option (`--checkpoint-action=...`).",
            exploit: "L'attaquant ajoute une ligne au script ou dépose un fichier piégé, puis attend la prochaine exécution planifiée. Son code s'exécute en tant que root.",
            impact: "Exécution de code root différée, souvent utilisée aussi comme persistance.",
            fixes: [
              "Scripts appelés par cron : propriétaire root, droits `0700` ou `0755`, répertoire parent non modifiable par d'autres.",
              "Utiliser des chemins absolus et placer `--` avant les jokers (`tar czf backup.tgz -- *`) ou, mieux, passer une liste explicite.",
              "Exécuter la tâche sous un compte de service dédié plutôt que root quand c'est possible.",
            ],
            detect: "Règles auditd en écriture sur `/etc/crontab`, `/etc/cron.d/`, `/var/spool/cron/` et sur les scripts appelés. Inventaire périodique des tâches avec osquery (table `crontab`).",
            refs: ['CWE-732 (Incorrect Permission Assignment for Critical Resource)', 'MITRE ATT&CK T1053.003 (Cron)'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'systemes-path-hijacking',
            name: 'Détournement du PATH',
            severity: 'Élevée',
            summary: "Un programme privilégié appelle une commande sans chemin absolu, et l'utilisateur contrôle la variable PATH.",
            why: "Le shell cherche une commande dans chaque répertoire du `PATH`, dans l'ordre. Si un binaire SUID ou un script lancé par sudo appelle `service` ou `cp` sans chemin complet, et que l'environnement de l'appelant est conservé, l'utilisateur peut placer en tête du PATH un répertoire contenant son propre `service`.",
            exploit: "L'attaquant crée un exécutable nommé comme la commande appelée, préfixe son répertoire dans PATH, puis lance le programme privilégié, qui exécute la mauvaise commande avec ses droits.",
            impact: "Exécution de code avec les droits du programme privilégié, généralement root.",
            fixes: [
              "Appeler toutes les commandes par leur chemin absolu dans les programmes et scripts privilégiés.",
              "Dans un programme SUID, réinitialiser l'environnement et utiliser `execve` avec un chemin absolu plutôt que `system()`.",
              "Conserver `Defaults env_reset` et définir `Defaults secure_path` dans sudoers.",
              "Ne jamais inclure `.` ni un répertoire modifiable par les utilisateurs dans le PATH de root.",
            ],
            detect: "auditd sur `execve` avec `auid>=1000` et `euid=0` : un exécutable lancé depuis `/tmp`, `/dev/shm` ou un répertoire personnel par un processus root est anormal.",
            example: {
              lang: 'c',
              bad: `/* binaire SUID root */
int main(void) {
    setuid(0);
    system("service apache2 restart"); /* résolu via le PATH de l'appelant */
    return 0;
}`,
              good: `int main(void) {
    char *const argv[] = { "/usr/sbin/service", "apache2", "restart", NULL };
    char *const envp[] = { "PATH=/usr/sbin:/usr/bin:/sbin:/bin", NULL };
    setuid(0);
    execve("/usr/sbin/service", argv, envp);
    return 1;
}`,
            },
            refs: ['CWE-426 (Untrusted Search Path)', 'MITRE ATT&CK T1574.007 (Path Interception by PATH Environment Variable)'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'Dirty Pipe (CVE-2022-0847, mars 2022)',
          text: "Max Kellermann découvre qu'un indicateur mal initialisé dans la gestion des pipes du noyau Linux permet d'écrire dans le cache de pages de fichiers ouverts en lecture seule. Un utilisateur local peut ainsi modifier `/etc/passwd` ou un binaire SUID et devenir root. Sont touchés les noyaux à partir de la 5.8, corrigés en 5.16.11, 5.15.25 et 5.10.102, ainsi que de nombreux appareils Android. Dirty COW (CVE-2016-5195) avait exploité une situation de compétition comparable en 2016.",
        },
        {
          type: 'vuln',
          vuln: {
            id: 'systemes-noyau-non-corrige',
            name: 'Noyau vulnérable non corrigé',
            severity: 'Critique',
            summary: "Le noyau en cours d'exécution contient une vulnérabilité d'élévation de privilèges publique.",
            why: "Le noyau s'exécute au niveau de privilège maximal et expose une grande surface aux processus locaux (appels système, systèmes de fichiers, pile réseau, eBPF, user namespaces). Les mises à jour du noyau exigent un redémarrage, souvent repoussé sur les serveurs.",
            exploit: "L'attaquant compare la version (`uname -r`) aux vulnérabilités publiques et exécute un exploit adapté. Ces exploits peuvent faire planter la machine, ce qui explique leur usage en dernier recours.",
            impact: "Root, contournement des protections de conteneur, parfois évasion vers l'hôte.",
            fixes: [
              "Appliquer les mises à jour du noyau et planifier les redémarrages ; utiliser le livepatch (Canonical Livepatch, kpatch) pour les correctifs critiques.",
              "Réduire la surface d'attaque : `kernel.unprivileged_bpf_disabled=1`, désactiver les user namespaces non privilégiés si inutiles, blacklister les modules non utilisés.",
              "Vérifier que le noyau en cours d'exécution est bien le dernier installé (`needrestart`).",
            ],
            detect: "Un crash noyau (oops) dans `dmesg` ou journald peut trahir une tentative ratée. Un processus passant à l'UID 0 sans passer par sudo, su ou un binaire SUID connu est un indicateur fort pour un EDR ou une règle Falco.",
            refs: ['CVE-2022-0847 (Dirty Pipe)', 'CVE-2016-5195 (Dirty COW)', 'MITRE ATT&CK T1068 (Exploitation for Privilege Escalation)'],
          },
        },
        {
          type: 'table',
          head: ['Vecteur', 'Vérification', 'Correctif principal'],
          rows: [
            ['SUID détournable', '`find / -perm -4000`', 'Retirer le bit, passer par sudo ciblé'],
            ['sudo permissif', '`sudo -l`', 'Commande exacte, sans joker ni shell'],
            ['cron modifiable', 'Droits des scripts appelés par root', 'Scripts root en 0700, chemins absolus'],
            ['PATH', 'Commandes sans chemin absolu', '`secure_path`, chemins absolus'],
            ['Groupe `docker` ou `lxd`', '`id`', 'Retirer du groupe : équivaut à root'],
            ['Noyau', '`uname -r`', 'Mise à jour, livepatch, réduction de surface'],
          ],
        },
        {
          type: 'callout',
          variant: 'warn',
          title: 'Cadre légal',
          text: "Ces techniques ne s'emploient que sur vos propres systèmes ou dans le cadre d'un audit autorisé par écrit. L'accès ou le maintien frauduleux dans un système, même sans dégât, est puni par l'article 323-1 du Code pénal.",
        },
        {
          type: 'check',
          question: {
            q: "Un compte de développeur appartient au groupe `docker`. Pourquoi un auditeur le signale-t-il comme équivalent à root ?",
            options: [
              'Parce que le groupe docker peut lire `/etc/shadow` directement',
              "Parce qu'il peut monter la racine de l'hôte dans un conteneur",
              "Parce que Docker désactive SELinux sur l'hôte à son installation",
              "Parce que les conteneurs héritent du mot de passe root de l'hôte",
            ],
            answer: 1,
            explain: "Le démon Docker tourne en root : un membre du groupe peut démarrer un conteneur avec `-v /:/host` et modifier l'hôte comme root. Le groupe docker n'a aucun droit direct sur `/etc/shadow`.",
          },
        },
      ],
      keyPoints: [
        "L'élévation de privilèges Linux exploite surtout des erreurs de configuration : sudo, SUID, cron, PATH, groupes privilégiés.",
        "Une règle sudo vers un éditeur, un pager ou un interpréteur équivaut à donner root.",
        "Les programmes privilégiés doivent appeler les commandes par chemin absolu avec un environnement réinitialisé.",
        "Les failles noyau (Dirty Pipe 2022) imposent des mises à jour suivies de redémarrages ou de livepatch.",
      ],
      quiz: [
        {
          q: "`sudo -l` affiche `(root) NOPASSWD: /usr/bin/less /var/log/syslog`. Quel est le problème ?",
          options: [
            "Aucun : le fichier est fixé, l'utilisateur ne lit que ce journal",
            "NOPASSWD retire l'authentification mais ne donne aucun droit en plus",
            "less permet de lancer une commande shell, qui s'exécute en root",
            'La règle laisse le mot de passe root dans le cache de sudo',
          ],
          answer: 2,
          explain: "Depuis less, la commande `!` exécute un shell avec l'identité de less, ici root. Fixer le fichier n'empêche pas cette fonctionnalité ; il faut utiliser un script dédié ou ajouter l'utilisateur au groupe `adm`.",
        },
        {
          q: "Une tâche cron root exécute `cd /srv/upload && tar czf /backup/up.tgz *`. Les utilisateurs déposent des fichiers dans `/srv/upload`. Quel est le risque ?",
          options: [
            'Un fichier nommé `--checkpoint-action=...` devient une option de tar',
            'tar suit les liens symboliques et archive `/etc/shadow` en clair',
            'Les fichiers sont archivés sans chiffrement dans `/backup`',
            'tar échoue sur les noms accentués et interrompt la sauvegarde',
          ],
          answer: 0,
          explain: "Le shell remplace `*` par les noms de fichiers avant l'appel : un nom comme `--checkpoint-action=...` devient une option de tar exécutée en root. Le correctif est `tar czf ... -- *` ou une liste explicite.",
        },
        {
          q: "Quel paramètre de sudoers empêche le détournement du PATH par l'utilisateur appelant ?",
          options: ['`Defaults secure_path=...`', '`Defaults !authenticate`', '`Defaults env_keep+=PATH`', '`Defaults timestamp_timeout=0`'],
          answer: 0,
          explain: "`secure_path` impose un PATH maîtrisé pour les commandes exécutées via sudo. `env_keep+=PATH` ferait exactement l'inverse en conservant le PATH de l'utilisateur.",
        },
        {
          q: "Un serveur exposé a reçu la mise à jour du noyau corrigeant Dirty Pipe il y a un mois. `uname -r` affiche pourtant une version vulnérable. Que faut-il en conclure ?",
          options: [
            'La mise à jour a échoué et le paquet doit être réinstallé',
            'Dirty Pipe ne concerne que les noyaux Android, pas un serveur',
            "Le serveur n'a pas redémarré : l'ancien noyau tourne toujours",
            'uname affiche la version du paquet, pas du noyau actif',
          ],
          answer: 2,
          explain: "Un nouveau noyau installé n'est chargé qu'au redémarrage, sauf livepatch. `uname -r` affiche justement le noyau en cours d'exécution ; `needrestart` signale cet écart.",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      id: 'windows-privesc',
      title: 'Modèle de sécurité Windows et élévation de privilèges',
      minutes: 20,
      objectives: [
        'Comprendre SID, jetons d\'accès, niveaux d\'intégrité et UAC',
        'Identifier les comptes et privilèges les plus puissants',
        'Corriger et détecter les services mal configurés, le DLL hijacking et AlwaysInstallElevated',
      ],
      blocks: [
        {
          type: 'p',
          text: "Windows identifie chaque utilisateur, groupe ou machine par un **SID** (Security Identifier). À l'ouverture de session, le système crée un **access token** (jeton d'accès) contenant le SID de l'utilisateur, ceux de ses groupes et ses privilèges. Chaque processus porte une copie de ce jeton, comparée aux **ACL** (listes de contrôle d'accès) de chaque objet : fichier, clé de registre, service, processus.",
        },
        {
          type: 'terms',
          items: [
            { term: 'Access token', def: "Jeton d'accès attaché à un processus : identité, groupes, privilèges et niveau d'intégrité. Il détermine ce que le processus a le droit de faire." },
            { term: "Niveau d'intégrité", def: "Étiquette Low, Medium, High ou System appliquée aux processus et objets. Un processus ne peut pas écrire dans un objet de niveau supérieur." },
            { term: 'UAC (User Account Control)', def: "Mécanisme qui fait tourner un administrateur avec un jeton filtré de niveau Medium et demande une confirmation pour passer au jeton complet de niveau High." },
            { term: 'SYSTEM (LocalSystem)', def: "Compte local le plus privilégié de Windows, utilisé par le noyau et de nombreux services. Il dépasse les droits d'un administrateur local." },
            { term: 'Privilège', def: "Droit système porté par le jeton, indépendant des ACL : `SeDebugPrivilege` (déboguer tout processus), `SeImpersonatePrivilege` (emprunter l'identité d'un client), `SeBackupPrivilege` (lire tout fichier)." },
          ],
        },
        {
          type: 'table',
          head: ['Compte', 'Usage', 'Remarque de sécurité'],
          rows: [
            ['SYSTEM', 'Noyau, services critiques', 'Contrôle total de la machine, accès à la base SAM et à LSASS'],
            ['Administrateur local', 'Administration', "Jeton filtré par UAC tant qu'il n'élève pas"],
            ['LocalService / NetworkService', 'Services à privilèges réduits', 'Possèdent `SeImpersonatePrivilege` : cible des attaques de la famille « Potato »'],
            ['Comptes de service virtuels (`NT SERVICE\\...`)', 'Isolation par service', 'Recommandés pour les nouveaux services'],
            ['Utilisateur standard', 'Usage quotidien', 'Niveau Medium, aucun privilège sensible'],
          ],
        },
        {
          type: 'callout',
          variant: 'info',
          title: "UAC n'est pas une frontière de sécurité",
          text: "Microsoft considère officiellement UAC comme une commodité, pas comme une frontière de sécurité : les contournements d'UAC ne sont généralement pas corrigés par des bulletins. Un utilisateur du quotidien ne doit donc pas être administrateur local, même avec UAC activé.",
        },
        {
          type: 'p',
          text: "Les services sont déclarés dans le registre sous `HKLM\\SYSTEM\\CurrentControlSet\\Services\\<nom>`. La valeur `ImagePath` indique le binaire lancé, `ObjectName` le compte d'exécution, très souvent LocalSystem. Toute faiblesse de droits sur un service, son binaire ou sa clé de registre devient un chemin vers SYSTEM.",
        },
        {
          type: 'code',
          lang: 'powershell',
          caption: 'Énumération locale des points faibles courants',
          code: String.raw`whoami /priv          # SeImpersonate, SeDebug, SeBackup...
whoami /groups        # niveau d'intégrité (Mandatory Label)

# Services dont le chemin contient un espace et n'est pas entre guillemets
Get-CimInstance Win32_Service |
  Where-Object { $_.PathName -notmatch '^"' -and $_.PathName -match ' .*\.exe' } |
  Select-Object Name, StartName, PathName

# Droits sur le binaire et sur la configuration d'un service
icacls "C:\Program Files\Vendor\agent.exe"
sc.exe sdshow VendorAgent

# AlwaysInstallElevated
reg query HKLM\SOFTWARE\Policies\Microsoft\Windows\Installer /v AlwaysInstallElevated
reg query HKCU\SOFTWARE\Policies\Microsoft\Windows\Installer /v AlwaysInstallElevated`,
        },
        {
          type: 'vuln',
          vuln: {
            id: 'systemes-unquoted-service-path',
            name: 'Chemin de service non entouré de guillemets',
            severity: 'Élevée',
            summary: "L'ImagePath d'un service contient des espaces sans guillemets, et l'un des répertoires intermédiaires est modifiable.",
            why: "Face à `C:\\Program Files\\Vendor App\\agent.exe` sans guillemets, Windows essaie successivement `C:\\Program.exe`, `C:\\Program Files\\Vendor.exe`, puis le chemin complet. Si un utilisateur peut écrire dans l'un de ces répertoires, il y dépose un exécutable portant le nom tenté.",
            exploit: "L'attaquant dépose un exécutable au nom tenté dans le premier répertoire modifiable du chemin, en pratique un répertoire d'installation personnalisé comme `C:\\Apps\\` (`C:\\Program Files` est protégé par défaut), et attend le redémarrage du service ou de la machine. Son binaire démarre en LocalSystem.",
            impact: "Exécution de code en SYSTEM et persistance au démarrage.",
            fixes: [
              "Mettre l'ImagePath entre guillemets : `sc.exe config <service> binPath= \"\\\"C:\\...\\agent.exe\\\"\"` ou via la clé de registre.",
              "Installer les logiciels dans `C:\\Program Files`, dont les droits par défaut interdisent l'écriture aux utilisateurs, et corriger les ACL des répertoires personnalisés.",
              "Signaler le défaut à l'éditeur du logiciel : l'installateur est fautif.",
            ],
            detect: "Inventaire par requête WMI/CIM (ci-dessus) ou par la gestion de parc. Sysmon événement 11 (création de fichier) pour un `.exe` créé à la racine de `C:\\` ou de `C:\\Program Files`. Événement 7045 (journal System) ou 4697 (journal Security) en cas de création de service.",
            example: {
              lang: 'text',
              bad: String.raw`ImagePath  REG_EXPAND_SZ  C:\Apps\Vendor App\bin\agent.exe`,
              good: String.raw`ImagePath  REG_EXPAND_SZ  "C:\Program Files\Vendor App\bin\agent.exe"`,
            },
            refs: ['CWE-428 (Unquoted Search Path or Element)', 'MITRE ATT&CK T1574.009 (Path Interception by Unquoted Path)'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'systemes-service-acl-faible',
            name: 'Service ou binaire de service modifiable',
            severity: 'Critique',
            summary: "Un utilisateur peut modifier la configuration d'un service SYSTEM ou remplacer son exécutable.",
            why: "Le descripteur de sécurité du service accorde `SERVICE_CHANGE_CONFIG` à des utilisateurs authentifiés, ou l'exécutable et son répertoire sont accessibles en écriture (`Everyone:(F)`, `BUILTIN\\Users:(M)`). Ces droits sont souvent posés par des installateurs tiers.",
            exploit: "Avec le droit de configuration, l'attaquant change `binPath` pour lancer sa commande, puis redémarre le service. Avec le droit d'écriture sur le binaire, il le remplace. Dans les deux cas, le code s'exécute avec le compte du service.",
            impact: "Exécution de code en SYSTEM, persistance.",
            fixes: [
              "Restreindre le descripteur du service (`sc.exe sdset`) : seuls Administrators et SYSTEM doivent pouvoir le configurer.",
              "Corriger les ACL : binaires et répertoires de service modifiables uniquement par Administrators, SYSTEM et TrustedInstaller.",
              "Faire tourner le service sous un compte virtuel ou un gMSA plutôt que LocalSystem quand c'est possible.",
            ],
            detect: "Sysmon événement 13 (modification de valeur de registre) sur `...\\Services\\*\\ImagePath`. Événement 7040 (type de démarrage modifié) et 7045 (nouveau service) dans le journal System. Hash du binaire de service modifié hors fenêtre de mise à jour.",
            refs: ['CWE-732 (Incorrect Permission Assignment for Critical Resource)', 'MITRE ATT&CK T1574.010 (Services File Permissions Weakness)', 'MITRE ATT&CK T1574.011 (Services Registry Permissions Weakness)'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'systemes-dll-hijacking',
            name: 'DLL hijacking',
            severity: 'Élevée',
            summary: "Un programme privilégié charge une DLL depuis un emplacement où un utilisateur peut écrire.",
            why: "Lorsqu'une application charge une DLL par son nom seul, Windows suit un ordre de recherche : répertoire de l'application, répertoires système, puis répertoires du PATH. Si la DLL est absente des premiers emplacements et qu'un répertoire suivant est modifiable, ou si le répertoire de l'application lui-même l'est, un attaquant peut y placer sa DLL.",
            exploit: "L'attaquant identifie (avec Process Monitor, par exemple) une DLL recherchée sans succès par un service, dépose une DLL du même nom dans un répertoire modifiable de l'ordre de recherche, et attend le chargement. Son code s'exécute dans le processus du service.",
            impact: "Exécution de code avec les droits du processus hôte, souvent SYSTEM ; discrétion élevée car le processus reste légitime.",
            fixes: [
              "Côté développement : charger les DLL par chemin complet, utiliser `SetDefaultDllDirectories(LOAD_LIBRARY_SEARCH_SYSTEM32)` et signer les binaires.",
              "Retirer du PATH système tout répertoire modifiable par les utilisateurs (`C:\\Python\\`, `C:\\Tools\\`…).",
              "Appliquer WDAC ou AppLocker avec règles DLL pour n'autoriser que les bibliothèques signées.",
            ],
            detect: "Sysmon événement 7 (Image loaded) : DLL non signée chargée par un processus SYSTEM, ou chargée depuis un répertoire inhabituel. Événement 11 pour la création de la DLL.",
            refs: ['CWE-427 (Uncontrolled Search Path Element)', 'MITRE ATT&CK T1574.001 (DLL)'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'systemes-alwaysinstallelevated',
            name: 'AlwaysInstallElevated activé',
            severity: 'Critique',
            summary: "La stratégie AlwaysInstallElevated permet à tout utilisateur d'installer un paquet MSI avec les droits SYSTEM.",
            why: "Lorsque la valeur `AlwaysInstallElevated` vaut 1 à la fois sous HKLM et HKCU, Windows Installer exécute toute installation MSI en SYSTEM. Elle est parfois activée pour laisser les utilisateurs installer des logiciels sans administrateur.",
            exploit: "L'attaquant construit un MSI dont une action personnalisée lance sa commande et l'installe avec `msiexec /quiet /i`. L'action s'exécute en SYSTEM.",
            impact: "SYSTEM pour tout utilisateur du poste.",
            fixes: [
              "Désactiver la stratégie « Toujours installer avec des droits élevés » dans les deux branches (Configuration ordinateur et Configuration utilisateur).",
              "Déployer les logiciels via un outil de gestion (Intune, SCCM) ou un portail d'entreprise plutôt que par élévation générale.",
            ],
            detect: "Journal Application, source MsiInstaller (événements 1033 et 11707) pour une installation lancée par un utilisateur standard. Processus `msiexec.exe` engendrant `cmd.exe` ou `powershell.exe` sous SYSTEM.",
            refs: ['MITRE ATT&CK T1218.007 (Msiexec)', 'CWE-269 (Improper Privilege Management)'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'PrintNightmare (CVE-2021-34527, 2021)',
          text: "En juin 2021, une preuve de concept publiée par erreur montre que le service Spouleur d'impression (Print Spooler), actif par défaut et tournant en SYSTEM, permet de charger une DLL de pilote d'imprimante arbitraire. Selon la configuration, la faille donne SYSTEM en local ou une exécution de code à distance sur les contrôleurs de domaine. Microsoft publie un correctif hors cycle en juillet 2021. La recommandation durable reste de désactiver le spouleur là où l'on n'imprime pas, à commencer par les contrôleurs de domaine.",
        },
        {
          type: 'check',
          question: {
            q: "Un serveur web IIS compromis s'exécute sous un compte de pool d'applications. `whoami /priv` montre `SeImpersonatePrivilege` activé. Que doit en déduire le défenseur ?",
            options: [
              'Rien : ce privilège est présent par défaut, donc sans risque',
              "L'attaquant est déjà SYSTEM, sinon ce privilège n'apparaîtrait pas",
              "L'attaquant peut lire tous les fichiers du disque sans contrôle d'ACL",
              "L'attaquant a un chemin probable vers SYSTEM (famille Potato)",
            ],
            answer: 3,
            explain: "`SeImpersonatePrivilege` permet d'emprunter le jeton d'un client qui s'authentifie ; les outils de la famille Potato forcent SYSTEM à s'authentifier localement pour récupérer son jeton. Lire tous les fichiers relève de `SeBackupPrivilege`.",
          },
        },
      ],
      keyPoints: [
        "Le jeton d'accès (SID, groupes, privilèges, niveau d'intégrité) décide de tout ce qu'un processus peut faire.",
        "UAC n'est pas une frontière de sécurité : un usage quotidien sans droits d'administrateur reste indispensable.",
        "Services en SYSTEM + droits faibles (chemin sans guillemets, ACL, DLL) = élévation de privilèges.",
        "AlwaysInstallElevated donne SYSTEM à tous ; `SeImpersonatePrivilege` est un tremplin vers SYSTEM.",
        "Événements clés : 7045/4697 (service créé), Sysmon 7 (DLL chargée), 11 (fichier créé), 13 (registre modifié).",
      ],
      quiz: [
        {
          q: "Le service `Backup` a pour ImagePath `C:\\Apps\\Backup Tool\\svc.exe` sans guillemets. Les utilisateurs peuvent écrire dans `C:\\Apps\\`. Quel fichier un attaquant déposerait-il ?",
          options: ['`C:\\Apps\\Backup Tool\\svc.dll`', '`C:\\Apps\\Backup.exe`', '`C:\\Backup.exe`', '`C:\\Apps\\Backup Tool\\svc.exe.bak`'],
          answer: 1,
          explain: "Windows essaie `C:\\Apps\\Backup.exe` avant le chemin complet, et ce répertoire est modifiable. `C:\\Backup.exe` ne fait pas partie des chemins tentés, qui coupent à chaque espace.",
        },
        {
          q: "Quelle source détecte le mieux un DLL hijacking sur un service ?",
          options: [
            "Événement 4625 : échec d'ouverture de session du service",
            "Événement 7045 : installation d'un nouveau service Windows",
            'Événement 4740 : verrouillage du compte associé au service',
            'Sysmon 7 : DLL non signée chargée par un processus SYSTEM',
          ],
          answer: 3,
          explain: "Sysmon 7 journalise chaque image chargée avec son chemin et sa signature. Le 4625 concerne les échecs d'ouverture de session et le 7045 l'installation d'un service : aucun ne voit le chargement d'une DLL.",
        },
        {
          q: "Pourquoi un administrateur local avec UAC activé ne doit-il pas utiliser ce compte au quotidien ?",
          options: [
            "UAC n'est pas une frontière de sécurité et se contourne sans exploit",
            "UAC ne s'applique pas aux scripts PowerShell lancés par l'utilisateur",
            "UAC désactive l'analyse Defender des processus lancés en élevé",
            'Ce compte ne peut pas recevoir les correctifs de Windows Update',
          ],
          answer: 0,
          explain: "Les contournements d'UAC sont nombreux et Microsoft ne les traite pas comme des vulnérabilités. Un compte standard impose au contraire une vraie élévation de privilèges.",
        },
        {
          q: "AlwaysInstallElevated vaut 1 sous HKLM mais pas sous HKCU. Que se passe-t-il ?",
          options: [
            "Toutes les installations MSI s'exécutent en SYSTEM pour tous",
            'Seuls les administrateurs locaux peuvent encore installer des MSI',
            'La stratégie reste inactive : il faut les deux valeurs à 1',
            'Windows Installer est désactivé pour les comptes non administrateurs',
          ],
          answer: 2,
          explain: "La stratégie n'agit que si les deux branches valent 1. Un audit doit néanmoins signaler la valeur HKLM : une modification de HKCU suffit alors à l'activer, et HKCU est modifiable par l'utilisateur.",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      id: 'durcissement',
      title: 'Durcissement des systèmes',
      minutes: 16,
      objectives: [
        'Choisir et appliquer un référentiel de durcissement (CIS, ANSSI)',
        'Comprendre le contrôle d\'accès obligatoire avec SELinux et AppArmor',
        'Configurer les protections Windows : ASR, Credential Guard, BitLocker',
      ],
      blocks: [
        {
          type: 'p',
          text: "Le **hardening** (durcissement) réduit la surface d'attaque d'un système : supprimer ce qui ne sert pas, restreindre ce qui reste, journaliser ce qui compte. Il s'appuie sur des référentiels publics, s'applique par la gestion de configuration et se vérifie par des outils d'audit, sinon il dérive en quelques mois.",
        },
        {
          type: 'table',
          head: ['Référentiel', 'Éditeur', 'Contenu'],
          rows: [
            ['CIS Benchmarks', 'Center for Internet Security', 'Paramètres détaillés par système et version ; niveau 1 (peu d\'impact) et niveau 2 (défense en profondeur)'],
            ['Recommandations de configuration d\'un système GNU/Linux (ANSSI-BP-028)', 'ANSSI', 'Mesures classées par niveau : minimal, intermédiaire, renforcé, élevé'],
            ['Guides et points de contrôle Active Directory', 'ANSSI', 'Durcissement des environnements Windows et AD'],
            ['Microsoft Security Baselines', 'Microsoft', 'GPO de référence distribuées avec le Security Compliance Toolkit'],
            ['DISA STIG', 'Département de la Défense américain', 'Exigences très strictes, souvent reprises dans les secteurs régulés'],
          ],
        },
        {
          type: 'terms',
          items: [
            { term: 'MAC (Mandatory Access Control)', def: "Contrôle d'accès obligatoire : une politique système, que même root ne peut pas contourner sans la modifier, limite ce que chaque processus peut faire." },
            { term: 'SELinux', def: "Implémentation MAC par étiquettes (contextes) des distributions Red Hat. Modes enforcing, permissive (journalise sans bloquer) et disabled." },
            { term: 'AppArmor', def: "Implémentation MAC par profils liés aux chemins des exécutables, par défaut sur Debian, Ubuntu et SUSE. Modes enforce et complain." },
            { term: 'ASR (Attack Surface Reduction)', def: "Règles de Microsoft Defender qui bloquent des comportements typiques d'attaque : Office qui crée des processus, vol d'identifiants dans LSASS, exécutables issus de courriels." },
            { term: 'VBS (Virtualization-Based Security)', def: "Utilisation de l'hyperviseur pour isoler des secrets et des contrôles d'intégrité du noyau Windows lui-même." },
          ],
        },
        {
          type: 'h',
          text: 'Linux : réduire, restreindre, confiner',
        },
        {
          type: 'code',
          lang: 'bash',
          caption: 'Quelques mesures de durcissement vérifiables',
          code: `# Paramètres noyau (/etc/sysctl.d/99-hardening.conf)
kernel.kptr_restrict = 2           # masque les adresses noyau
kernel.dmesg_restrict = 1          # dmesg réservé à root
kernel.yama.ptrace_scope = 1       # ptrace limité aux processus enfants
kernel.unprivileged_bpf_disabled = 1
fs.protected_symlinks = 1
fs.protected_hardlinks = 1

# Montage de /tmp sans exécution ni SUID (/etc/fstab)
tmpfs /tmp tmpfs defaults,nodev,nosuid,noexec 0 0

# État du contrôle d'accès obligatoire
getenforce                 # SELinux : doit afficher Enforcing
sudo aa-status             # AppArmor : profils en mode enforce

# Audit de conformité
sudo lynis audit system
oscap xccdf eval --profile anssi_bp28_intermediary ...   # OpenSCAP, profil ANSSI`,
        },
        {
          type: 'vuln',
          vuln: {
            id: 'systemes-mac-desactive',
            name: 'SELinux ou AppArmor désactivé',
            severity: 'Moyenne',
            summary: "Le contrôle d'accès obligatoire a été désactivé pour faire fonctionner une application.",
            why: "Lorsqu'une application échoue à cause d'une politique SELinux, le réflexe `setenforce 0` ou `SELINUX=disabled` supprime le problème… et la protection. Le système retombe sur le seul modèle DAC : un service compromis peut alors accéder à tout ce que son UID permet.",
            exploit: "Après la compromission d'un service web, l'attaquant lit des fichiers hors du répertoire web, ouvre des connexions sortantes ou écrit dans des emplacements que la politique MAC aurait interdits au domaine du service (`httpd_t`).",
            impact: "Perte du confinement : la compromission d'un service s'étend plus facilement au reste du système.",
            fixes: [
              "Laisser SELinux en `enforcing` et corriger la cause : contexte de fichier (`semanage fcontext` puis `restorecon`), booléen (`setsebool -P httpd_can_network_connect on`).",
              "Analyser les refus avec `ausearch -m AVC` et `audit2why` avant toute modification de politique.",
              "Pour un nouveau profil AppArmor, passer par le mode complain, analyser, puis basculer en enforce.",
            ],
            detect: "`getenforce` et `aa-status` dans l'inventaire de conformité. Événement auditd `MAC_STATUS` lors d'un changement de mode. Alerte sur toute exécution de `setenforce 0`.",
            refs: ['CIS Benchmark Linux (contrôle d\'accès obligatoire)', 'ANSSI-BP-028'],
          },
        },
        {
          type: 'h',
          text: 'Windows : protéger les secrets et l\'exécution',
        },
        {
          type: 'list',
          items: [
            "**Credential Guard** : isole les secrets de LSA (hashes NTLM, tickets Kerberos) dans un processus protégé par VBS, `LSAIso`. Même un attaquant SYSTEM ne peut plus les extraire de la mémoire de LSASS. Activé par défaut sur les postes compatibles depuis Windows 11 22H2 en entreprise.",
            "**Protection LSA** (`RunAsPPL`) : fait de LSASS un processus protégé, que les outils non signés en conséquence ne peuvent pas ouvrir.",
            "**Règles ASR** : à déployer d'abord en mode audit, puis en blocage.",
            "**WDAC ou AppLocker** : liste blanche des exécutables et scripts autorisés.",
            "**BitLocker avec TPM et code PIN** : chiffrement du disque, protège les données d'un poste perdu ou volé.",
            "**Réduction de surface** : SMBv1 désinstallé, Spouleur d'impression arrêté sur les serveurs qui n'impriment pas, PowerShell v2 supprimé.",
          ],
        },
        {
          type: 'code',
          lang: 'powershell',
          caption: 'Vérifier et activer quelques protections',
          code: String.raw`# Règle ASR « Bloquer le vol d'informations d'identification dans LSASS » en mode audit
$rule = '9e6c4e1f-7d60-472f-ba1a-a39ef669e4b2'
Add-MpPreference -AttackSurfaceReductionRules_Ids $rule -AttackSurfaceReductionRules_Actions AuditMode
Get-MpPreference | Select-Object AttackSurfaceReductionRules_Ids, AttackSurfaceReductionRules_Actions

# État de VBS et de Credential Guard (la valeur 1 dans SecurityServicesRunning = Credential Guard actif)
Get-CimInstance -Namespace root\Microsoft\Windows\DeviceGuard -ClassName Win32_DeviceGuard

# État du chiffrement des volumes
manage-bde -status C:

# SMBv1
Get-WindowsOptionalFeature -Online -FeatureName SMB1Protocol`,
        },
        {
          type: 'vuln',
          vuln: {
            id: 'systemes-bitlocker-tpm-seul',
            name: 'Disque non chiffré ou BitLocker en TPM seul',
            severity: 'Élevée',
            summary: "Un poste nomade n'est pas chiffré, ou BitLocker déverrouille le disque automatiquement au démarrage sans facteur utilisateur.",
            why: "Sans chiffrement, démarrer le poste sur un autre système donne accès à tout le disque. En mode TPM seul, la clé de volume est libérée par la puce TPM dès que la chaîne de démarrage est conforme, sans action de l'utilisateur. Sur les machines dont le TPM est une puce distincte, la clé transite sur un bus matériel et peut être capturée avec un équipement peu coûteux, comme l'ont montré plusieurs démonstrations publiques depuis 2019.",
            exploit: "Avec un poste volé : lecture directe du disque s'il n'est pas chiffré ; sinon, écoute du bus entre TPM et processeur au démarrage pour récupérer la clé de volume, ou exploitation d'une faille de la chaîne de démarrage.",
            impact: "Vol des données locales, des secrets en cache et des identifiants permettant un accès au SI.",
            fixes: [
              "Activer BitLocker sur tous les postes nomades avec le protecteur TPM + PIN au démarrage.",
              "Sauvegarder les clés de récupération dans Active Directory ou Entra ID, jamais sur le poste.",
              "Utiliser le chiffrement XTS-AES 256 et désactiver la mise en veille prolongée non protégée.",
              "Sous Linux, chiffrer avec LUKS2 et une phrase de passe ou un TPM associé à un PIN.",
            ],
            detect: "Rapport de conformité de la gestion de parc (Intune, SCCM) sur l'état de chiffrement et le type de protecteur. `manage-bde -protectors -get C:` doit afficher « TPM et PIN ».",
            refs: ['CWE-311 (Missing Encryption of Sensitive Data)', 'Microsoft : contre-mesures BitLocker (protecteur TPM + PIN)'],
          },
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'NotPetya (juin 2017)',
          text: "NotPetya se propage en interne en combinant des identifiants extraits de la mémoire de LSASS (technique de Mimikatz) et l'exploit EternalBlue sur SMBv1. Maersk, Merck ou Saint-Gobain subissent des pertes de plusieurs centaines de millions de dollars chacun. SMBv1 désactivé, LSASS protégé et des mots de passe d'administrateur local uniques auraient fortement freiné la propagation : trois mesures de durcissement standard.",
        },
        {
          type: 'check',
          question: {
            q: "Une application métier ne démarre pas à cause d'un refus SELinux. Quelle est la bonne démarche ?",
            options: [
              'Passer SELinux en disabled dans `/etc/selinux/config`',
              'Analyser le refus avec `audit2why` et corriger le contexte',
              "Lancer l'application en root pour lever la restriction",
              'Passer définitivement SELinux en permissive sur ce serveur',
            ],
            answer: 1,
            explain: 'Le refus, retrouvé avec `ausearch -m AVC` et expliqué par `audit2why`, indique précisément ce qui manque : un contexte de fichier ou un booléen corrige le problème sans perdre le confinement. SELinux confine aussi root, et le mode permissive journalise sans rien bloquer, ce qui revient à désactiver la protection.',
          },
        },
      ],
      keyPoints: [
        "Le durcissement s'appuie sur un référentiel (CIS, ANSSI-BP-028, baselines Microsoft), s'applique par la gestion de configuration et se vérifie par audit.",
        "SELinux et AppArmor confinent un service compromis : on corrige la politique, on ne la désactive pas.",
        "Credential Guard et RunAsPPL protègent les secrets de LSASS ; les règles ASR se déploient d'abord en audit.",
        "BitLocker doit utiliser TPM + PIN sur les postes nomades.",
      ],
      quiz: [
        {
          q: "Quelle est la différence entre les niveaux 1 et 2 des CIS Benchmarks ?",
          options: [
            'Le niveau 1 vise un faible impact, le niveau 2 une défense plus stricte',
            'Le niveau 1 couvre les postes de travail, le niveau 2 les serveurs',
            'Le niveau 2 est exigé pour obtenir la certification ISO 27001',
            'Le niveau 1 est vérifié automatiquement, le niveau 2 manuellement',
          ],
          answer: 0,
          explain: "Le niveau 1 vise une base sans impact fonctionnel majeur ; le niveau 2 ajoute une défense en profondeur plus contraignante pour les environnements sensibles. Les deux niveaux existent pour les postes comme pour les serveurs, le caractère automatisable est une autre information, et aucun niveau CIS n'est imposé par ISO 27001.",
        },
        {
          q: "Un attaquant obtient SYSTEM sur un poste où Credential Guard est actif. Que ne peut-il plus faire facilement ?",
          options: [
            "Installer un service qui s'exécute au démarrage",
            'Lire les fichiers de tous les utilisateurs du poste',
            'Extraire hashes NTLM et tickets Kerberos de LSASS',
            "Désactiver le pare-feu et l'antivirus du poste",
          ],
          answer: 2,
          explain: "Credential Guard place ces secrets dans `LSAIso`, isolé par l'hyperviseur : SYSTEM ne suffit plus pour les lire. Il ne protège en revanche pas le reste du système d'un attaquant SYSTEM.",
        },
        {
          q: "Pourquoi déployer une règle ASR d'abord en mode audit ?",
          options: [
            "Parce que le blocage n'est disponible qu'après 30 jours d'audit",
            "Parce qu'une règle en blocage ne peut plus être désactivée ensuite",
            "Parce que le mode audit bloque aussi, mais sans alerter l'utilisateur",
            "Pour mesurer les blocages d'usages légitimes avant de l'imposer",
          ],
          answer: 3,
          explain: "Certaines applications métier déclenchent des règles (macros, processus enfants) : le mode audit permet d'identifier et d'exclure ces cas avant le blocage. Le mode audit ne bloque rien, il ne protège donc pas mieux.",
        },
        {
          q: "Quelle option de montage empêche un binaire SUID déposé dans `/tmp` de s'exécuter avec les droits de son propriétaire ?",
          options: ['`nodev`', '`noatime`', '`nosuid`', '`ro`'],
          answer: 2,
          explain: "`nosuid` fait ignorer les bits SUID et SGID sur la partition. `nodev` concerne les fichiers de périphériques, pas les droits d'exécution.",
        },
      ],
    },
    // ─────────────────────────────────────────────────────────────
    {
      id: 'journalisation-persistance',
      title: 'Journalisation et persistance',
      minutes: 18,
      objectives: [
        'Configurer auditd, journald et Sysmon pour produire des traces exploitables',
        'Connaître les mécanismes de persistance courants sous Linux et Windows',
        'Chasser la persistance avec les bons événements et outils',
      ],
      blocks: [
        {
          type: 'p',
          text: "La **persistence** (persistance) regroupe les techniques qui permettent à un attaquant de conserver son accès après un redémarrage, un changement de mot de passe ou la fermeture de sa session. Elle laisse des traces dans des emplacements connus ; encore faut-il que ces emplacements soient journalisés et que les journaux quittent la machine avant que l'attaquant les efface.",
        },
        {
          type: 'terms',
          items: [
            { term: 'auditd', def: "Démon du sous-système d'audit du noyau Linux. Il journalise appels système, accès à des fichiers surveillés et changements d'identité selon des règles." },
            { term: 'journald', def: "Service de journalisation de systemd : journaux binaires indexés, consultés avec `journalctl`." },
            { term: 'Sysmon', def: "Outil gratuit de Microsoft Sysinternals qui enrichit le journal Windows : création de processus avec ligne de commande et hash, connexions réseau, DLL chargées, modifications de registre, requêtes DNS." },
            { term: 'SIEM', def: "Security Information and Event Management : plateforme qui centralise, corrèle et conserve les journaux, et génère des alertes." },
            { term: 'FIM (File Integrity Monitoring)', def: "Surveillance de l'intégrité des fichiers : alerte sur toute modification d'un fichier sensible par rapport à une référence." },
          ],
        },
        {
          type: 'table',
          head: ['Source', 'Événement', 'Ce qu\'il révèle'],
          rows: [
            ['Windows Security', '4624 / 4625', 'Ouverture de session réussie / échouée (type de logon, IP source)'],
            ['Windows Security', '4688', 'Création de processus (ligne de commande si la stratégie l\'active)'],
            ['Windows Security', '4720 / 4732', 'Compte créé / ajouté à un groupe local privilégié'],
            ['Windows Security', '4698 / 4697', 'Tâche planifiée créée / service installé'],
            ['Windows Security', '1102', 'Journal de sécurité effacé'],
            ['Windows System', '7045', 'Nouveau service installé'],
            ['PowerShell Operational', '4104', 'Script block logging : contenu des scripts exécutés, même obscurcis'],
            ['Sysmon', '1, 3, 7, 11, 13, 22', 'Processus, réseau, DLL, fichier créé, registre modifié, requête DNS'],
            ['Linux', 'auth.log / secure, journald', 'Connexions SSH, sudo, su'],
            ['Linux', 'auditd', 'execve, accès aux fichiers surveillés, changements d\'UID'],
          ],
        },
        {
          type: 'code',
          lang: 'bash',
          caption: 'Règles auditd ciblant la persistance (/etc/audit/rules.d/50-persistance.rules)',
          code: `-w /etc/passwd -p wa -k identite
-w /etc/shadow -p wa -k identite
-w /etc/sudoers -p wa -k sudoers
-w /etc/sudoers.d/ -p wa -k sudoers
-w /etc/crontab -p wa -k cron
-w /etc/cron.d/ -p wa -k cron
-w /var/spool/cron/ -p wa -k cron
-w /etc/systemd/system/ -p wa -k systemd
-w /root/.ssh/ -p wa -k ssh_root
-w /etc/ld.so.preload -p wa -k preload
# Toute exécution par un utilisateur humain devenu root
-a always,exit -F arch=b64 -S execve -F euid=0 -F auid>=1000 -F auid!=unset -k exec_root

# Recherche
ausearch -k cron -i --start today
journalctl -u ssh --since "-2h"`,
        },
        {
          type: 'table',
          head: ['Mécanisme', 'Système', 'MITRE ATT&CK', 'Où chercher'],
          rows: [
            ['Tâche cron / timer systemd', 'Linux', 'T1053.003', '`/etc/cron*`, `/var/spool/cron`, `systemctl list-timers`'],
            ['Service systemd', 'Linux', 'T1543.002', '`/etc/systemd/system/`, `~/.config/systemd/user/`'],
            ['Clé SSH autorisée', 'Linux', 'T1098.004', '`~/.ssh/authorized_keys` de chaque compte'],
            ['Scripts de shell (`.bashrc`, `/etc/profile.d`)', 'Linux', 'T1546.004', 'Fichiers d\'initialisation du shell'],
            ['`LD_PRELOAD` / `/etc/ld.so.preload`', 'Linux', 'T1574.006', 'Bibliothèque chargée dans chaque processus'],
            ['Clés Run / RunOnce', 'Windows', 'T1547.001', '`HKLM` et `HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run`'],
            ['Tâche planifiée', 'Windows', 'T1053.005', 'Événement 4698, `C:\\Windows\\System32\\Tasks`'],
            ['Service Windows', 'Windows', 'T1543.003', 'Événements 7045 / 4697'],
            ['Abonnement WMI', 'Windows', 'T1546.003', 'Sysmon 19, 20, 21'],
            ['Compte local créé', 'Les deux', 'T1136.001', '4720, `/etc/passwd`'],
          ],
        },
        {
          type: 'vuln',
          vuln: {
            id: 'systemes-journalisation-insuffisante',
            name: 'Journalisation insuffisante ou locale uniquement',
            severity: 'Élevée',
            summary: "Les journaux par défaut ne contiennent pas les informations utiles et restent sur la machine, où l'attaquant peut les effacer.",
            why: "Par défaut, Windows ne journalise pas la ligne de commande des processus (4688), ni le contenu des scripts PowerShell, et la taille du journal Security est vite saturée. Sous Linux, auditd est souvent absent ou sans règles. Un journal stocké uniquement en local est effacé par l'attaquant dès qu'il est administrateur.",
            exploit: "L'attaquant agit en sachant que ses commandes ne laissent pas de trace détaillée, puis efface les journaux (`wevtutil cl`, suppression de `/var/log/*`) pour gêner l'investigation.",
            impact: "Détection impossible ou tardive, investigation sans éléments, durée de compromission allongée.",
            fixes: [
              "Windows : activer la stratégie d'audit avancée (création de processus, ouverture de session, gestion des comptes, tâches planifiées) et « Inclure la ligne de commande dans les événements de création de processus ».",
              "Activer le PowerShell Script Block Logging (4104) et supprimer PowerShell v2, qui ne le prend pas en charge.",
              "Déployer Sysmon avec une configuration maintenue (SwiftOnSecurity, Olaf Hartong sysmon-modular).",
              "Linux : auditd avec des règles ciblées (ci-dessus), journald persistant (`Storage=persistent`).",
              "Transférer les journaux en temps quasi réel vers un SIEM (Windows Event Forwarding, rsyslog/syslog-ng en TLS) et dimensionner la rétention.",
            ],
            detect: "Événement 1102 (journal Security effacé) et 104 (journal System effacé) ; arrêt brutal du flux d'une machine vers le SIEM ; exécution de `wevtutil cl` ou `Clear-EventLog`.",
            refs: ['CWE-778 (Insufficient Logging)', 'MITRE ATT&CK T1070.001 (Clear Windows Event Logs)', 'MITRE ATT&CK T1562.002 (Disable Windows Event Logging)'],
          },
        },
        {
          type: 'vuln',
          vuln: {
            id: 'systemes-authorized-keys',
            name: 'Persistance par clé SSH autorisée',
            severity: 'Élevée',
            summary: "Un attaquant ajoute sa clé publique dans un fichier `authorized_keys` et conserve un accès sans mot de passe.",
            why: "Par défaut, chaque utilisateur, root compris, gère librement son `~/.ssh/authorized_keys`. Aucune validation centrale n'existe, et l'accès survit à un changement de mot de passe.",
            exploit: "Après une compromission, l'attaquant ajoute une ligne à `/root/.ssh/authorized_keys` ou au fichier d'un compte de service, puis se reconnecte directement par SSH.",
            impact: "Accès durable et discret, non révoqué par la réinitialisation des mots de passe.",
            fixes: [
              "Centraliser les clés : `AuthorizedKeysFile /etc/ssh/authorized_keys/%u` (répertoire root, non modifiable par les utilisateurs) ou `AuthorizedKeysCommand` vers un annuaire.",
              "Préférer les certificats SSH signés par une autorité interne, avec durée de validité courte.",
              "Interdire la connexion directe de root : `PermitRootLogin no`.",
            ],
            detect: "Règle auditd ou FIM sur les fichiers `authorized_keys`. Dans `auth.log`, la ligne `Accepted publickey` affiche l'empreinte de la clé : comparer aux clés connues.",
            refs: ['MITRE ATT&CK T1098.004 (SSH Authorized Keys)'],
          },
        },
        {
          type: 'code',
          lang: 'powershell',
          caption: 'Chasse à la persistance sous Windows',
          code: String.raw`# Services et tâches créés ces 7 derniers jours
Get-WinEvent -FilterHashtable @{ LogName = 'System'; Id = 7045; StartTime = (Get-Date).AddDays(-7) }
Get-WinEvent -FilterHashtable @{ LogName = 'Security'; Id = 4698; StartTime = (Get-Date).AddDays(-7) }

# Inventaire exhaustif des points de démarrage automatique (Sysinternals)
# -a * : toutes catégories, -h : hashes, -s : vérifie les signatures, -c : sortie CSV
autorunsc.exe -accepteula -a * -h -s -c > autoruns.csv

# Installation de Sysmon avec une configuration maintenue
sysmon64.exe -accepteula -i sysmonconfig.xml`,
        },
        {
          type: 'steps',
          title: 'Chasser la persistance sur un parc',
          items: [
            { title: 'Établir une référence', text: "Inventorier les points de démarrage (Autoruns, osquery) sur des machines saines de chaque modèle." },
            { title: 'Comparer', text: "Diffuser la même collecte sur le parc et isoler les éléments rares : présents sur une ou deux machines seulement." },
            { title: 'Qualifier', text: "Pour chaque élément rare : signature, éditeur, chemin (`AppData`, `Temp`, `ProgramData` sont suspects), date de création, réputation du hash." },
            { title: 'Corréler', text: "Retrouver dans le SIEM le processus et le compte à l'origine de la création (4698, 7045, Sysmon 11 et 13)." },
          ],
        },
        {
          type: 'callout',
          variant: 'case',
          title: 'NotPetya efface ses traces (2017)',
          text: "Avant de chiffrer les disques, NotPetya exécute `wevtutil cl` sur les journaux Setup, System, Security et Application, puis supprime le journal USN du système de fichiers. Les organisations dont les journaux étaient transférés vers un collecteur central ont pu reconstituer la propagation ; les autres n'avaient plus rien.",
        },
        {
          type: 'check',
          question: {
            q: "Un SOC reçoit l'événement 1102 sur un serveur de fichiers à 3 h du matin, sans opération de maintenance prévue. Quelle est la première action ?",
            options: [
              "Réactiver la journalisation, puis clore l'alerte comme bénigne",
              "Le traiter en incident probable et examiner l'activité antérieure",
              'Augmenter la taille du journal Security pour éviter sa rotation',
              'Redémarrer le serveur pour restaurer les journaux depuis le cache',
            ],
            answer: 1,
            explain: "L'effacement du journal Security est un geste typique d'attaquant : il faut le traiter en incident, rechercher dans le SIEM les événements déjà transférés qui précèdent l'effacement, et isoler la machine si l'intrusion se confirme. Agrandir le journal ne répond pas à l'incident.",
          },
        },
      ],
      keyPoints: [
        "Sans ligne de commande (4688), Script Block Logging (4104) et Sysmon, la plupart des attaques Windows sont invisibles.",
        "Les journaux doivent quitter la machine en temps quasi réel : un attaquant administrateur les efface (1102, 104).",
        "La persistance utilise des emplacements connus : cron, systemd, authorized_keys, clés Run, tâches planifiées, services, WMI.",
        "Chasser la persistance consiste à comparer à une référence et à isoler les éléments rares.",
      ],
      quiz: [
        {
          q: "Quel événement Windows révèle la création d'une tâche planifiée ?",
          options: ['4698', '4624', '4740', '5156'],
          answer: 0,
          explain: "4698 est journalisé à la création d'une tâche planifiée, si l'audit des « autres événements d'objets » est activé. 4624 concerne une ouverture de session réussie.",
        },
        {
          q: "Pourquoi supprimer PowerShell v2 d'un poste ?",
          options: [
            "Parce qu'il ouvre un port WinRM en écoute à chaque lancement",
            "Parce qu'il exécute tous les scripts avec les droits SYSTEM",
            "Parce qu'il empêche l'installation de PowerShell 7 sur le poste",
            "Parce qu'il contourne le Script Block Logging et l'AMSI",
          ],
          answer: 3,
          explain: "`powershell -version 2` exécute un moteur antérieur aux protections modernes, sans Script Block Logging ni AMSI : un attaquant l'appelle pour échapper à la journalisation. Il n'ouvre aucun port réseau et s'exécute avec les droits de l'appelant.",
        },
        {
          q: "Un analyste trouve `/etc/ld.so.preload` contenant `/usr/lib/libsystemd-helper.so` sur un serveur web. Que suggère ce fichier ?",
          options: [
            'Une configuration normale déployée par le paquet systemd',
            'Une optimisation du chargeur pour accélérer le démarrage',
            "Une bibliothèque injectée partout, typique d'un rootkit",
            "Un correctif de la glibc en attente d'un redémarrage",
          ],
          answer: 2,
          explain: "Ce fichier est vide ou absent sur un système standard ; une bibliothèque listée est chargée dans chaque processus et peut masquer fichiers et connexions. Le nom rassurant est un camouflage courant.",
        },
        {
          q: "Après la réinitialisation de tous les mots de passe, un attaquant se reconnecte encore en SSH sur un serveur. Quelle piste vérifier en priorité ?",
          options: [
            "Une faille dans l'algorithme d'échange de clés SSH",
            'Une entrée ajoutée dans `/etc/hosts.allow` pour son IP',
            'Une clé publique ajoutée dans `authorized_keys`',
            'Un mot de passe root resté faible et non réinitialisé',
          ],
          answer: 2,
          explain: "Une authentification par clé ne dépend pas du mot de passe : la ligne `Accepted publickey` dans auth.log donne l'empreinte de la clé à rechercher. Une faiblesse cryptographique de SSH est une hypothèse bien moins probable.",
        },
      ],
    },
  ],
  exam: [
    {
      q: "Un attaquant a compromis un site PHP (`www-data`). `sudo -l` ne donne rien, mais `getcap -r /` affiche `/usr/bin/perl = cap_setuid+ep`. Quel est le diagnostic ?",
      options: [
        'Aucune élévation possible tant que `sudo -l` ne renvoie rien',
        "La capability ne s'applique que si root lance le binaire",
        'Perl peut seulement écouter sur des ports privilégiés',
        'Perl peut appeler `setuid(0)` : élévation directe à root',
      ],
      answer: 3,
      explain: "`cap_setuid` sur un interpréteur permet à tout utilisateur de changer son UID en 0. La correction est `setcap -r /usr/bin/perl`. L'écoute sur des ports privilégiés relève de `CAP_NET_BIND_SERVICE`.",
    },
    {
      q: "Lors d'un audit Windows, vous trouvez un service SYSTEM dont l'exécutable se trouve dans `C:\\Outils\\agent.exe`, avec `BUILTIN\\Users:(M)` sur le répertoire. Quelle correction est prioritaire ?",
      options: [
        "Mettre entre guillemets le chemin de l'exécutable",
        'Activer UAC au niveau maximal sur le serveur concerné',
        'Retirer le droit M des utilisateurs et vérifier le binaire',
        'Passer le démarrage du service en manuel et le surveiller',
      ],
      answer: 2,
      explain: "Le droit M permet de remplacer l'exécutable lancé en SYSTEM : il faut corriger les ACL et contrôler l'intégrité du binaire (hash, signature). Le chemin ne contient pas d'espace, les guillemets ne changent rien.",
    },
    {
      q: "Un SOC voit `vim` lancé via sudo par un développeur, puis un processus `/bin/bash` enfant de `vim` sous UID 0. Quelle est l'interprétation la plus juste ?",
      options: [
        'Une édition légitime de fichier via sudo, sans risque',
        'Un échappement de vim vers un shell root via la règle sudo',
        "Un plantage de vim relancé par le shell de l'utilisateur",
        'Une mise à jour des greffons de vim lancée en arrière-plan',
      ],
      answer: 1,
      explain: "La commande `:!bash` de vim lance un shell avec l'identité de vim, ici root. La règle sudo doit être remplacée par `sudoedit` sur le fichier précis.",
    },
    {
      q: "Après un incident, l'équipe constate que les événements 4688 ne contiennent aucune ligne de commande. Quelle mesure aurait permis de reconstituer les commandes de l'attaquant ? (plusieurs réponses)",
      options: [
        "L'inclusion de la ligne de commande dans les 4688",
        'Le déploiement de Sysmon et de son événement 1',
        "L'allongement de la durée de verrouillage des comptes",
        'Le PowerShell Script Block Logging (événement 4104)',
      ],
      answer: [0, 1, 3],
      explain: "La stratégie dédiée et Sysmon 1 enregistrent la ligne de commande ; 4104 enregistre le contenu des scripts PowerShell. Le verrouillage des comptes n'apporte aucune trace d'exécution.",
    },
    {
      q: "Un serveur Ubuntu de production affiche `uname -r` = 5.15.0-xx. La mise à jour corrigeant une faille noyau critique est installée, mais le redémarrage n'est possible que dans trois semaines. Quelle est la meilleure option ?",
      options: [
        'Attendre la fenêtre de maintenance, le correctif étant installé',
        'Désinstaller à chaud le paquet du noyau vulnérable avec apt',
        "Appliquer un livepatch et réduire la surface d'attaque d'ici là",
        "Passer SELinux en permissive pour éviter tout conflit d'ici là",
      ],
      answer: 2,
      explain: "Le livepatch corrige le noyau en mémoire sans redémarrage ; des réglages sysctl (eBPF non privilégié, user namespaces) réduisent l'exposition à de nombreuses classes d'exploits en attendant. Désinstaller le noyau actif est impossible et dangereux.",
    },
    {
      q: "Un poste Windows présente une valeur `Updater` dans `HKCU\\...\\CurrentVersion\\Run` pointant vers `C:\\Users\\alice\\AppData\\Roaming\\upd\\svc.exe`, non signé, présent sur ce seul poste du parc. Que concluez-vous ?",
      options: [
        'Une persistance probable par clé Run, à qualifier (T1547.001)',
        "Un logiciel de mise à jour légitime installé par l'utilisateur",
        'Une tâche planifiée Windows créée par un administrateur',
        'Un pilote matériel chargé à chaque ouverture de session',
      ],
      answer: 0,
      explain: "Clé Run, binaire non signé dans AppData et rareté sur le parc sont trois signaux de persistance. Il s'agit d'une clé de registre, pas d'une tâche planifiée.",
    },
    {
      q: "Quelle combinaison protège le mieux les identifiants de domaine mis en cache sur un poste Windows face à un attaquant devenu SYSTEM ?",
      options: [
        'LAPS sur tous les postes et UAC au niveau maximal',
        'BitLocker avec code PIN au démarrage et Secure Boot',
        "Credential Guard, sans session d'administrateur du domaine",
        'Pare-feu Windows activé sur tous les profils réseau',
      ],
      answer: 2,
      explain: "Credential Guard isole les secrets hors de portée de SYSTEM ; ne jamais ouvrir de session d'administrateur de domaine sur un poste supprime la cible la plus précieuse. LAPS protège le compte administrateur local, pas les identifiants de domaine, et BitLocker protège le disque éteint, pas la mémoire d'un poste en fonctionnement.",
    },
    {
      q: "Une règle cron root exécute `/opt/scripts/purge.sh`, dont les droits sont `-rwxrwxr-x root devs`. Les membres de `devs` sont nombreux. Quel est le risque et la correction ?",
      options: [
        'Les membres de devs peuvent agir en root ; passer en 0700 root:root',
        'Aucun risque : le propriétaire root suffit à protéger le script',
        'Les membres de devs peuvent lire le script ; passer en 0711 root:devs',
        'Le risque reste limité au groupe devs ; retirer le droit x aux autres',
      ],
      answer: 0,
      explain: "Le droit w du groupe permet d'ajouter des commandes que cron exécutera en root. Le propriétaire root ne protège rien si le groupe peut écrire.",
    },
    {
      q: "Pourquoi un auditeur recommande-t-il de désactiver le service Spouleur d'impression sur les contrôleurs de domaine ?",
      options: [
        "Parce qu'il consomme trop de mémoire sur un contrôleur chargé",
        "Parce qu'il tourne en SYSTEM et permet de forcer une authentification",
        "Parce qu'il bloque la réplication AD lorsque sa file est pleine",
        "Parce qu'il est incompatible avec BitLocker sur les volumes système",
      ],
      answer: 1,
      explain: "Le spouleur est à la fois une surface d'exécution de code en SYSTEM (PrintNightmare, 2021) et un moyen de coercition d'authentification du contrôleur. Un contrôleur de domaine n'imprime pas : le service n'y a aucune utilité.",
    },
    {
      q: "Un audit trouve `SELINUX=permissive` sur tous les serveurs RHEL « depuis l'installation d'un logiciel métier ». Que recommandez-vous ?",
      options: [
        "Laisser ainsi : permissive offre la même protection qu'enforcing",
        'Passer en disabled pour gagner en performance et en stabilité',
        'Analyser les refus AVC, adapter la politique, repasser en enforcing',
        'Repasser immédiatement tous les serveurs en enforcing en une fois',
      ],
      answer: 2,
      explain: "Le mode permissive a l'avantage de journaliser tous les refus sans bloquer : ces traces servent à construire la politique adaptée avant de repasser en enforcing. Il ne bloque rien et n'offre donc aucune protection ; repasser en enforcing sans cette analyse bloquerait le logiciel métier.",
    },
    {
      q: "Un développeur propose de rendre un script Python SUID root pour qu'il puisse redémarrer un service. Quelle alternative est la plus sûre ?",
      options: [
        "Rendre l'interpréteur Python SUID root à la place du script",
        'Ajouter le développeur au groupe root pour ce seul service',
        'Donner `cap_sys_admin` à Python pour limiter les droits accordés',
        'Une règle sudo pour `systemctl restart app.service`, sans joker',
      ],
      answer: 3,
      explain: "Une règle sudo sur une commande complète et fixe limite la délégation à l'action voulue, avec journalisation. Les scripts SUID sont ignorés par Linux, et rendre Python SUID ou lui donner `cap_sys_admin` revient à offrir root.",
    },
  ],
};

export default mod;
