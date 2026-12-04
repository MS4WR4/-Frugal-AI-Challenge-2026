# Vidéo de démonstration — script et storyboard (180 secondes maximum)

**État : script prêt pour la vidéo finale, à tourner dans le musée intégré.** Trois enregistrements réels du banc d'essai existent déjà (`MUSE-AI-demo-*.mp4`, avec puis sans connexion) ; ils montrent l'interface précédente, à trois questions proposées.

**Rappel :** La vidéo finale doit montrer le musée national avec le
module intégré : elle ne peut donc être tournée qu'après l'intégration. L'ancienne vidéo
`muse-ai-demo.mp4` montre une interface supprimée et ne doit plus être utilisée.

Débit visé : environ 150 mots par minute. La voix off ci-dessous compte environ 265 mots, soit 1 min 45 s de parole ;
le reste du temps est occupé par les manipulations à l'écran. Chronométrer une prise complète avant de tourner.

| Temps | À l'écran | Voix off |
|---|---|---|
| 0:00–0:20 | Le musée, sur un téléphone. L'icône réseau se barre. | « Au Musée des Réussites de l'Humanité, un visiteur veut comprendre ce qu'il voit. Mais son téléphone est modeste et la connexion va et vient. Une IA qui dépend du cloud le laisserait sans réponse. » |
| 0:20–0:40 | Bouton « Guide MUSE » dans le musée ; le guide s'ouvre : « Bonjour ! Je suis MUSE, votre guide du musée. », trois actions. « Découvrir le musée » → domaine « Santé » → une fiche s'ouvre. | « MUSE est un guide intégré au musée, aux couleurs du musée. Il cherche dans les contenus du musée directement sur l'appareil, avec le moteur le plus léger possible. » |
| 0:40–1:05 | Question : « Parle-moi du télescope James Webb ». Fiche : année, titre, domaine, « Exploit historique », sources dépliées. Aucun terme technique à l'écran. | « Une question : la réponse arrive en quelques millisecondes, avec ses sources. C'est le moteur Éco : pas de modèle, pas de réseau. Le visiteur n'a rien à régler ni à comprendre : le guide choisit seul le moteur le plus léger. » |
| 1:05–1:25 | « Expliquer simplement », puis « Parle-moi de CRISPR », puis « Compare avec la précédente » : comparaison côte à côte. « Quels sont les scénarios futurs imaginés ? » : scénarios en tirets et hachures. Clic sur « Voir cet exploit » : le musée navigue. | « Il suit la conversation : une question de suivi, une comparaison avec la fiche précédente, sans modèle de langage. Et il emmène le visiteur vers la bonne salle. » |
| 1:25–1:45 | Bouton de langue de l'en-tête : arabe (mise en page de droite à gauche), puis question en hassaniya ; bandeau « provisoire ». Question hors sujet : « Hors du contenu du musée ». | « Il parle français, anglais, arabe, et propose un premier pont vers le hassaniya, signalé comme provisoire. Quand le musée n'a pas la réponse, il le dit au lieu d'inventer. » |
| 1:45–2:15 | « Disponible hors connexion » sous le champ de question. Mode avion activé. **Rechargement de la page.** « Hors connexion — le guide répond ». Nouvelle question ; réponse. | « Coupons le réseau et rechargeons la page. Une question nouvelle : la réponse est calculée sur l'appareil. Ce n'est pas une page mise en cache, c'est le moteur lui-même qui fonctionne hors ligne. » |
| 2:15–2:35 | Réglages → Informations techniques : « Activer la recherche avancée », taille affichée et confirmée (en ligne), puis question reformulée ; « Recherche par sujet en cours… ». | « Pour les questions reformulées, un petit modèle multilingue peut être installé, à la demande. Il tourne dans le navigateur, sans carte graphique, et fonctionne lui aussi hors ligne. » |
| 2:35–2:55 | Réglages → Informations techniques : dernières réponses (moteur utilisé, raison, traitement local, temps), requêtes en ligne 0, tailles. | « Pour le jury, tout est là : quel moteur a répondu, et pourquoi. Les mesures sont réelles : un demi-mégaoctet pour l'essentiel, zéro requête cloud, quelques millisecondes par réponse. Gemini reste une option, avec consentement. » |
| 2:55–3:00 | Logo, devise. | « MUSE AI : faire mieux avec moins. » |

## Avant de tourner

- [ ] Intégration dans le musée terminée et testée (liste de contrôle de `docs/INTEGRATION.md`).
- [ ] Remplacer les chiffres de la voix off par ceux mesurés sur le musée intégré.
- [ ] Le rechargement hors ligne doit être visible à l'écran (mode avion puis rechargement).
- [ ] Montrer une séquence connectée (installation du pack ou Gemini) et une séquence hors ligne.
- [ ] Durée finale strictement inférieure ou égale à 3 minutes.
