# CyberLearning

Formation interactive et complète en cybersécurité, entièrement en français.

Des fondamentaux au véhicule connecté : chaque leçon explique **pourquoi** un système est vulnérable, **comment** la faille est exploitée, puis **comment la corriger et la détecter**.

## Contenu

- **20 modules** : fondamentaux, réseaux, cryptographie, web, systèmes Linux et Windows, Active Directory, cloud et conteneurs, **cybersécurité automobile**, IoT, sans-fil et radio, systèmes industriels, mobile, ingénierie sociale, logiciels malveillants, SOC, forensic, test d'intrusion, DevSecOps, sécurité de l'IA, gouvernance et conformité.
- **Fiches « faille → correctif »** : cause profonde, exploitation, impact, détection, correctifs priorisés, code vulnérable et code corrigé. Toutes regroupées dans un catalogue filtrable.
- **Véhicule 3D** : faites pivoter un véhicule, passez en vue rayons X pour voir calculateurs et bus CAN, simulez une injection CAN et ouvrez chaque surface d'attaque (clé mains libres, OBD-II, télématique, infodivertissement, TPMS, ADAS, recharge…).
- **Labs interactifs** : simulateur de bus CAN avec SecOC, attaque par relais contre UWB, injection SQL, XSS et CSP, JWT, hachage, chiffrements classiques, robustesse des mots de passe, phishing, sous-réseaux, scan de ports.
- **Quiz** à chaque leçon, **examen final** par module (80 % pour valider), **révision espacée** des questions manquées, **fiches de révision** imprimables, **glossaire**.

## Reprendre là où vous en étiez

La progression est enregistrée dans le navigateur (aucun compte, aucun serveur) : dernière leçon ouverte, position de lecture, scores, questions à réviser. Elle s'exporte et s'importe en JSON depuis la page *Progression*.

## Lancer en local

```bash
npm install
npm run dev
```

Puis ouvrir l'adresse affichée (par défaut http://localhost:5173).

```bash
npm run build     # build de production dans dist/
npm run preview   # sert le build localement
```

## Déploiement

Le workflow `.github/workflows/deploy.yml` publie le site sur GitHub Pages à chaque push sur `main`. Dans les paramètres du dépôt : *Settings → Pages → Source : GitHub Actions*.

## Structure

```
src/
  content/
    types.ts          modèle des cours (modules, leçons, blocs, questions, failles)
    modules/*.ts      un fichier par module
  components/         rendu des blocs, quiz, fiches failles, navigation
  pages/              accueil, modules, leçon, examen, révision, glossaire…
  widgets/            labs interactifs
  three/              scène 3D du véhicule
  lib/progress.ts     progression (localStorage) et révision espacée
docs/CONTENT_GUIDE.md règles de rédaction
```

## Ajouter ou modifier un cours

Créer ou éditer un fichier dans `src/content/modules/` en suivant `docs/CONTENT_GUIDE.md`. Le module apparaît automatiquement dans le catalogue, la recherche, le glossaire et le catalogue des failles.

## Avertissement

Contenu à visée pédagogique et défensive. Tester un système sans autorisation écrite est une infraction (en France, articles 323-1 et suivants du Code pénal).
