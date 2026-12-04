# MUSE AI — module d'assistance muséale frugale

Défi **IA frugale** de la Nuit de l'Info 2026 (FST, Université de Nouakchott).
Défi national : *Le Musée des Réussites de l'Humanité — 2006–2046*.

MUSE AI est un **module React réutilisable** : un guide qui aide les visiteurs du musée à
chercher, comprendre et explorer les contenus, **sur leur appareil et sans Internet**.
Dans l'interface, il s'appelle **Guide MUSE**. Ce dépôt contient le module et un banc d'essai minimal. Il ne contient pas le musée, développé
séparément ; l'intégration réelle reste à faire (voir [docs/INTEGRATION.md](docs/INTEGRATION.md)).

> *Faire mieux avec moins, pour rendre l'intelligence artificielle accessible au plus grand nombre.*

## Ce que fait l'assistant

- **Chercher** : un exploit, une invention, une année, une période (« entre 2015 et 2018 »), un thème ; tolère
  fautes de frappe, formes des mots, abréviations et synonymes dans trois langues.
- **Comprendre** : explication, version simplifiée, comparaison côte à côte, frise chronologique ;
  suit le fil de la conversation (« et son impact ? », « compare avec la précédente ») et demande
  une précision quand la question est ambiguë.
- **S'orienter** : recommandations d'expositions, liens vers les fiches via le routeur du musée.
- **Répondre de façon responsable** : sources citées, « scénario futur imaginé » toujours signalé,
  réponse partielle ou refus explicite quand le musée ne contient pas la réponse.
- Français, anglais, arabe (droite-à-gauche), hassaniya **provisoire** ; dictée et lecture vocales
  du navigateur.

## Ce que voit le visiteur

Moins d'interface, plus d'intelligence : le visiteur n'a pas à comprendre comment l'IA
fonctionne pour s'en servir.

- Un accueil en deux phrases (« Bonjour ! Je suis MUSE, votre guide du musée. Que
  souhaitez-vous découvrir aujourd’hui ? ») et trois actions :
  - **Découvrir le musée** : choisir un domaine parmi ceux que le musée contient réellement,
    puis voir ses exploits ;
  - **Comprendre un exploit** : l'exploit que le visiteur regarde, ou un choix parmi de vraies
    fiches ;
  - **Guider ma visite** : dire ce qui l'intéresse, recevoir des conseils et le lien vers
    l'exposition.
- La conversation, le champ de question, le micro, l'envoi, la langue, un bouton de réglages
  et une ligne « Disponible hors connexion ». Rien d'autre.
- Chaque exploit d'une liste s'ouvre : courte description, source, « Expliquer cet exploit »,
  « Voir cet exploit ».
- Sous une réponse : « Voir cet exploit », « Expliquer simplement », « En savoir plus »,
  « Écouter » ; les sources se déplient.
- Aucun nom de moteur, de modèle ni de mesure dans cette interface. Le choix du moteur reste
  automatique ; les réglages techniques et les mesures réelles sont dans Réglages →
  **Informations techniques**.

## Trois moteurs, du plus léger au plus lourd

| Moteur | Technique | Réseau | Poids |
|---|---|---|---|
| **Éco** — « Guide hors connexion » (toujours) | BM25 pondéré par champ (MiniSearch), racinisation légère, dictionnaire de concepts, reclassement, recherche par phrases, mémoire de conversation, réponses structurées — sans modèle | aucun | ≈ 0,55 Mo avec l'interface et les données |
| **Sémantique local** — « Recherche intelligente » (optionnel) | multilingual-e5-small quantifié 8 bits, ONNX/WebAssembly dans un Web Worker, vecteurs précalculés | aucun après installation | ≈ 150 Mo, installé à la demande |
| **Gemini** — « Assistance enrichie en ligne » (optionnel) | reformulation à partir des fiches trouvées localement, via une fonction Vercel | oui, avec consentement | 0 côté appareil |

Le routeur adaptatif commence toujours par Éco et n'escalade que si cela apporte quelque chose,
est possible et est autorisé. Chaque réponse indique le moteur utilisé et pourquoi. En mode
« Éco uniquement », aucun autre moteur n'est jamais appelé.

## Interface : le guide du Musée de l'Humanité

L'interface suit la **charte graphique officielle du Musée de l'Humanité** : pierre claire et
encre, Inter, rayons de 14 px et 8 px, cinq palettes de domaine, rouge réservé au repère 2026,
aucune lueur ni dégradé. Elle hérite des variables CSS du musée (`--museum-*`, `--tech-bd`…) et
suit son thème clair ou sombre.

Chaque exploit cité affiche son année, son domaine et son statut (« Exploit historique » ou
« Scénario imaginé pour 2040 », en tirets et hachures). Le vocabulaire est celui d'un visiteur :
« Guide hors connexion », « Recherche avancée », « Assistance en ligne ».

Le parcours « Comprendre un exploit » propose des fiches du musée et permet de rechercher
localement dans tout le catalogue, par nom, sujet ou année. Après une réponse, « Nouvelle
conversation » ramène directement aux trois parcours guidés.

Un seul composant, monté en mode flottant ou intégré (page, panneau d'exposition, fiche), avec
un état partagé. Détails : [docs/DESIGN-SYSTEM.md](docs/DESIGN-SYSTEM.md).

## Installation et exécution

Prérequis : Node.js ≥ 20, npm.

```bash
npm install
npm run dev          # http://localhost:5173 — banc d'essai
npm run build        # build de production dans dist/
npm run preview      # http://localhost:4173 — sert le build (Service Worker actif)
npm run build:host && npm run preview:host   # http://localhost:4174 — hôte d'intégration minimal
```

`dev` et `build` lancent d'abord `prepare:assets` (copie du runtime ONNX depuis `node_modules`,
données pour la passerelle Gemini). Aucune variable d'environnement n'est nécessaire.

## Tester le hors-ligne

1. `npm run build && npm run preview`, ouvrir <http://localhost:4173>.
2. Attendre la ligne **« Disponible hors connexion »** sous le champ de question (elle n'apparaît
   qu'une fois le Service Worker et le cache réellement vérifiés ; avant, « Guide prêt »).
3. Outils de développement → Réseau → **Hors ligne** (ou couper le Wi-Fi).
4. **Recharger la page**, poser une question nouvelle, par exemple
   « Qui a détecté les ondes gravitationnelles ? ».
5. La ligne devient « Hors connexion — le guide répond ». Dans Réglages → **Informations
   techniques**, « Questions répondues sans réseau » augmente et les requêtes vers
   l'assistance en ligne restent à 0.

Recherche avancée : Réglages → Informations techniques → Activer la recherche avancée → confirmer la
taille (connexion requise une fois), puis refaire les étapes 3–5 avec une reformulation, par exemple « Which machine smashes protons together underground near Geneva? ».

## Vérification

```bash
npm run check        # types + lint + 226 tests unitaires et d'intégration
npm run build && npm run build:host && npx playwright install chromium && npm run test:e2e   # 26 tests navigateur
npm run benchmark    # qualité des réponses Éco sur 215 questions (MUSE_SMART=1 pour ajouter le sémantique)
```

Résultats de cette session (4 décembre 2026), détaillés dans [docs/BENCHMARKS.md](docs/BENCHMARKS.md)
et [docs/ECO-ENGINE-UPGRADE.md](docs/ECO-ENGINE-UPGRADE.md) :

| Vérification | Résultat |
|---|---|
| Types, lint | sans erreur |
| Tests unitaires et d'intégration | 226 / 226 |
| Tests navigateur sur les builds de production | 26 / 26, dont hors-ligne réel (réseau coupé + rechargement), inférence WASM réelle et un hôte séparé avec ses propres styles et son thème |
| Accessibilité automatisée (axe, WCAG 2.2 AA) | 0 violation sur 17 contrôles (clair, sombre, arabe, mobile, hôte séparé…) |
| Conformité à la charte (couleurs, rayons, ombre unique, rouge réservé au repère 2026) | vérifiée sur les valeurs calculées par le navigateur |
| Interface principale : langue, réglages, trois actions, micro, envoi, une ligne d'état ; aucun terme technique | vérifié avant et après une réponse |
| Clavier dans un hôte qui écoute les touches (scène 3D simulée) | aucune touche tapée dans le guide n'atteint l'hôte ; l'hôte est prévenu |
| Mise en page à 320, 360, 390, 768, 1024 et 1440 px | aucun débordement, commandes ≥ 40 px |

Moteur Éco avant et après la mise à niveau, sur les 95 questions tenues à l'écart du réglage :

| Mesure | Avant | Éco 2.0 |
|---|---|---|
| Bonne fiche en tête (77) | 59 | **72** |
| Intention reconnue (74) | 62 | 72 |
| Questions de suivi résolues (12) | 7 | 12 |
| Fait attendu présent dans la réponse (25) | 13 | 20 |
| Questions hors sujet refusées (15) | 14 | 15 |
| Temps de réponse, médiane | 0,53 ms | 0,76 ms |

Sur 28 questions écrites après le gel du moteur : 22 / 24 bonnes fiches en tête (18 avant), mais
seulement 2 questions hors sujet refusées sur 4 au premier passage ; deux règles ont alors été
corrigées (4 / 4 ensuite, chiffre qui n'est donc plus « à l'aveugle »).

Le test navigateur du pack sémantique a besoin du modèle servi localement ; sans lui il est
signalé « ignoré » (voir l'en-tête de `tests/e2e/muse-ai.spec.ts`).

## Limites connues

- **Intégration au musée non réalisée** : le module a été testé dans son banc d'essai et dans un
  hôte minimal séparé, pas dans l'application réelle du Musée de l'Humanité.
- La correspondance entre les contenus réels et les cinq domaines officiels reste à fournir par
  le musée ; MUSE n'a pas d'identifiant de défi attribué.
- **Gemini non testé avec une vraie clé** : passerelle couverte par des tests simulés uniquement.
- **Hassaniya** : glossaire limité, non relu par des locuteurs natifs ; l'interface le signale.
- **Voix** : dépend du navigateur ; la reconnaissance vocale hors ligne n'a pas été vérifiée.
- **Matériel modeste** : aucune mesure sur un vrai téléphone d'entrée de gamme.
- Le pack sémantique pèse environ 150 Mo ; aucun modèle multilingue plus léger n'a pu être évalué.
- En mode sémantique, une question hors sujet sur 15 est encore traitée à tort.
- Interface non essayée sur de vrais téléphones, iOS Safari, Firefox, ni avec un lecteur d'écran.
- Les serveurs MCP et plugins de conception sont déclarés dans le dépôt mais n'ont pas été
  chargés ni utilisés pour cette refonte (voir [docs/DEVELOPMENT-TOOLS.md](docs/DEVELOPMENT-TOOLS.md)).
- Les vidéos de `deliverables/` montrent l'interface précédente (trois questions proposées) ;
  le fonctionnement hors ligne filmé est inchangé.
- Le jeu de données (38 fiches) est un **échantillon de démonstration**, pas le contenu du musée.

## Organisation

```
src/modules/muse-ai/   le module (seul dossier à intégrer) — API publique : index.ts
src/demo/              banc d'essai : fournit les jetons du musée, Inter (local) et des données d'exemple
host-fixture/          hôte d'intégration minimal et séparé (styles, thème et navigation 3D propres)
public/muse-ai/        vecteurs précalculés (+ runtime ONNX copié au build)
api/ai/                passerelle Gemini optionnelle (fonctions Vercel)
scripts/               préparation des ressources, vecteurs, benchmark
tests/                 unitaires, intégration, navigateur, jeu de questions
docs/                  audit, architecture, intégration, système de design (charte du musée),
                       mesures, confidentialité, moteur Éco 2.0, démonstration, outils de
                       développement (MCP, plugins), captures d'écran
benchmarks/            résultats bruts (avant / après, ablation, premier passage à l'aveugle)
TECHNICAL-SHEET.md     fiche technique (2 pages)
deliverables/          script de la vidéo de démonstration, fiche en PDF
```

## Déploiement (optionnel)

`vercel.json` est prêt (build Vite + fonctions `api/`). Pour activer Gemini, définir côté serveur
`CLOUD_AI_ENABLED=true` et `GEMINI_API_KEY` (voir `.env.example`). Aucun déploiement n'a été effectué.
