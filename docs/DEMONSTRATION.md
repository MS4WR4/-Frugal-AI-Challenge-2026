# Démonstration — avec et sans connexion

Ce document décrit la démonstration à présenter au jury et ce qui existe déjà. La démonstration
finale doit se faire **dans le musée national intégré** ; tout ce qui suit a été réalisé sur le
banc d'essai du module (données d'exemple), ce que les écrans indiquent eux-mêmes.

## 1. Ce qui est déjà enregistré

| Fichier (`deliverables/`) | Contenu | Durée |
|---|---|---|
| `MUSE-AI-demo-1-avec-internet.mp4` | questions, sources, navigation, refus d'une question hors sujet, activation de la recherche avancée, question reformulée | 1 min 28 |
| `MUSE-AI-demo-2-hors-connexion.mp4` | réseau coupé dans le navigateur, page rechargée, quatre questions nouvelles, mesures | 1 min 17 |
| `MUSE-AI-demo-complete.mp4` | les deux à la suite | 2 min 45 |

Ce sont des enregistrements réels d'une session dans Chrome 158 (machine de test Linux), sans
son, sous-titrés. À savoir :

- ils montrent **l'interface précédente** (trois questions proposées à l'accueil) ; les moteurs
  et le fonctionnement hors ligne filmés sont ceux d'aujourd'hui ;
- le modèle de recherche avancée y est servi par un serveur local (le site du modèle n'était
  pas joignable depuis la machine de test) : le sous-titre le dit ;
- l'assistance en ligne (Gemini) n'y apparaît pas : aucune clé n'était disponible ;
- pendant la partie hors connexion, aucune requête vers l'extérieur n'a été émise (compté par
  l'outil d'enregistrement), et le guide affiche « 4 questions répondues sans réseau ».

## 2. Scénario à rejouer devant le jury

Préparation : `npm run build && npm run preview`, ouvrir <http://localhost:4173> (ou le musée
intégré), attendre « Disponible hors connexion » sous le champ de question.

### Avec connexion

1. « Découvrir le musée » → un domaine → ouvrir une fiche → « Voir cet exploit » : le musée
   navigue.
2. Question libre : « Parle-moi des vaccins à ARN messager » ; déplier les sources.
3. Question hors sujet : « Quel temps fera-t-il demain à Nouakchott ? » — le guide refuse.
4. Réglages → Informations techniques → « Activer la recherche avancée » : taille annoncée,
   confirmation, téléchargement.
5. Question reformulée : « Quelle machine fait se percuter des particules sous terre près de
   Genève ? » ; dans Informations techniques, la dernière réponse indique le moteur SMART.

### Sans connexion

1. Couper le réseau (mode avion, ou Outils de développement → Réseau → Hors ligne).
2. **Recharger la page** : « Hors connexion — le guide répond ».
3. « Guider ma visite » → un thème ; puis « Qui a détecté les ondes gravitationnelles ? » ;
   puis « Et son impact ? ».
4. Question reformulée : « Comment a-t-on rendu l’eau de mer buvable sur les côtes arides ? »
   (si la recherche avancée a été activée avant la coupure).
5. Réglages → Informations techniques : « Questions répondues sans réseau », « Connexion : sans
   réseau », « Requêtes réseau vers l’assistance en ligne : 0 ».

Ce qui ne fonctionne pas sans connexion : le téléchargement du modèle, l'assistance en ligne,
et en général la dictée vocale (elle dépend du navigateur ; non vérifiée hors ligne).

## 3. Environnement des mesures présentées

Xeon 2,1 GHz, 2 cœurs, 7,8 Go, Linux ; Chrome 158 sans écran ; Node.js 22. Aucune mesure sur
téléphone. Temps de réponse, tailles et mémoire : [BENCHMARKS.md](BENCHMARKS.md). Refaites au
moins les temps de réponse sur l'appareil présenté au jury (Réglages → Informations techniques
les affiche).

## 4. Vidéo finale (3 minutes maximum)

Le script est dans `deliverables/DEMONSTRATION_VIDEO_SCRIPT.md`. Elle reste à tourner : elle
doit montrer le musée réel avec le module intégré.
