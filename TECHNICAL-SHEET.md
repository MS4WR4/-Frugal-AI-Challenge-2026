# MUSE AI — Fiche technique

**Défi IA frugale · Nuit de l'Info 2026 · FST, Université de Nouakchott** — module intelligent pour
*Le Musée des Réussites de l'Humanité (2006–2046)*.

## Problème et solution

Un visiteur veut retrouver une réussite, la comprendre et savoir quoi voir ensuite, souvent sur un
téléphone modeste et avec une connexion instable. MUSE AI est un guide intégré au musée qui répond
**sur l'appareil, sans Internet**, cite ses sources, distingue faits historiques et scénarios
imaginés, suit le fil de la conversation et dit clairement quand il ne sait pas. C'est un composant
React unique (intégré dans une page ou flottant) que le musée alimente avec ses propres données.
Le visiteur ne voit qu'un accueil, trois actions guidées et la conversation ; le choix du
moteur est automatique.

## Architecture

Question → **routeur adaptatif**, du moteur le plus léger au plus lourd :

1. **Éco** (toujours, sans modèle ni réseau) : normalisation et racinisation légère (français,
   anglais, arabe) → compréhension (17 intentions, périodes, négation, références aux tours
   précédents) → expansion pondérée par un dictionnaire de 51 concepts → BM25 pondéré sur 8 champs
   → reclassement multi-signaux → recherche par phrases → mémoire de conversation → sélection des
   preuves → réponse structurée (fiche, liste, frise, comparaison) → validation.
2. **Sémantique local** (optionnel) : *multilingual-e5-small* quantifié 8 bits, en WebAssembly dans
   un Web Worker ; vecteurs des fiches précalculés, seule la question est encodée.
3. **Gemini** (optionnel) : reformulation des fiches déjà trouvées, via une fonction serveur,
   uniquement avec le consentement du visiteur.

Chaque réponse affiche le moteur utilisé, la raison du choix et son issue : étayée, partielle,
précision demandée, information insuffisante ou hors du contenu du musée. En mode « Éco
uniquement », aucun autre moteur n'est appelé. Stockage : IndexedDB et Cache Storage ; le Service
Worker reste celui du musée.

## Interface : un guide de musée, pas un outil d'IA

Charte graphique officielle du Musée de l'Humanité : pierre claire et encre, Inter, cinq palettes
de domaine, rouge réservé au repère 2026, aucun dégradé ni lueur ; clair et sombre pilotés par le
musée, dont le module hérite les variables CSS. Accueil en français, trois actions (découvrir, comprendre, être guidé),
rien à configurer. Chaque exploit cité affiche son domaine et son statut : trait plein et point
plein pour l'historique, tirets, point creux et hachures pour le « futur imaginé ». Vocabulaire
simple ; aucun nom de moteur dans la conversation : moteurs et mesures sont dans les réglages,
sous « Informations techniques ». Flottant ou intégré, même état partagé ; navigation
vers des routes (2D) ou des scènes (3D). Arabe de droite à gauche, clavier, mouvement réduit.

## Technologies

React 19, TypeScript, Vite · MiniSearch 7 · Transformers.js 4 + ONNX Runtime Web (CPU, sans GPU) ·
`Xenova/multilingual-e5-small` (révision figée, 384 dimensions) · Web Speech API · SDK Google
GenAI côté serveur. Dépendances d'exécution : MiniSearch et, à la demande, Transformers.js.

## Pourquoi c'est frugal

- Le moteur le plus léger répond d'abord ; années, périodes, thèmes, recommandations, comparaisons
  et questions de suivi n'utilisent jamais de modèle.
- L'essentiel (interface, moteur Éco, 38 fiches en 4 langues) pèse **563 Kio** (≈ 190 ko transférés).
- Le modèle neuronal n'est **jamais téléchargé automatiquement** ; il est déconseillé sur les
  appareils signalant ≤ 2 Go de mémoire.
- Aucune requête réseau pour répondre ; aucune image, script ou service tiers ; la police est
  celle du musée (aucun fichier de police dans le module).
- La mise à niveau du moteur Éco coûte 5,7 ko (gzip), 0,2 ms par réponse et 1,7 Mo de mémoire.

## Résultats mesurés (banc d'essai indépendant, 4 décembre 2026)

215 questions (français, anglais, arabe, hassaniya) sur un échantillon de 38 fiches, dont 95
tenues à l'écart du réglage. Machine : Xeon 2,1 GHz, 2 cœurs, 7,8 Go ; Chrome 158 sans écran.

| Questions tenues à l'écart | Éco avant | **Éco 2.0** | Sémantique local |
|---|---|---|---|
| Bonne fiche en tête (77) | 59 | **72** | 76 |
| Bonne fiche parmi les 5 premières (77) | 74 | 76 | 77 |
| Intention reconnue (74) | 62 | 72 | 72 |
| Questions de suivi résolues (12) | 7 | 12 | 12 |
| Fait attendu présent dans la réponse (25) | 13 | 20 | 21 |
| Questions hors sujet refusées (15) | 14 | 15 | 14 |
| Réponses contenant un chiffre absent des fiches citées | 0 | 0 | 0 |
| Temps de réponse | 0,53 ms | 0,76 ms (médiane) | 71–87 ms dans le navigateur |
| Poids sur l'appareil | 0,5 Mo | 0,56 Mo | 149,9 Mo (mesuré) |

Sur 28 questions écrites après le gel du moteur : 22 / 24 bonnes fiches en tête (18 avant), mais
2 questions hors sujet refusées sur 4 au premier passage ; deux règles ont été corrigées ensuite.

**Hors-ligne vérifié expérimentalement** : réseau coupé au niveau du navigateur, page rechargée,
quatre questions nouvelles résolues, zéro requête sortante ; même essai réussi avec le moteur
sémantique. Tests automatisés : 226 unitaires et d’intégration, 26 dans le navigateur, dont un
hôte séparé ayant ses propres styles et son thème ; 0 violation d'accessibilité (axe, WCAG 2.2 AA)
sur 17 contrôles ; aucun débordement de 320 à 1440 px ; couleurs de la charte vérifiées.

Ces résultats sont ceux du **module seul**. Aucun test n'a encore été fait dans le musée réel.

## Données personnelles et réponses incertaines

Traitement local par défaut, sans compte ni traceur. La mémoire de conversation ne contient que des
identifiants de fiches. L'envoi à Gemini et la dictée vocale en ligne exigent un consentement
explicite ; un bouton efface toutes les données locales. Sans preuve suffisante dans le contenu du
musée, l'assistant le dit, ou demande une précision, au lieu d'inventer.

## Limites

- Intégration au musée réel non réalisée ; résultats et correspondance des domaines à refaire
  sur le contenu réel.
- Les questions « tenues à l'écart » ont inspiré le vocabulaire du dictionnaire de concepts ; le
  jeu écrit après le gel du moteur a révélé une régression, corrigée depuis.
- Gemini non essayé avec une vraie clé (tests simulés). Aucune mesure sur téléphone d'entrée de
  gamme, iOS Safari, Firefox ou lecteur d'écran.
- Hassaniya : glossaire restreint, non validé par des locuteurs natifs, signalé comme provisoire.
- Voix : dépend du navigateur ; reconnaissance vocale hors ligne non vérifiée.
- Éco échoue encore sur 5 questions sur 77 ; le pack sémantique qui y remédie pèse 150 Mo et
  laisse passer une question hors sujet sur 15.

## Perspectives

Évaluer un modèle d'encodage plus léger ; faire relire le hassaniya par des locuteurs ; mesurer
sur téléphones modestes et réseau dégradé ; refaire le banc d'essai sur le contenu réel du musée.
