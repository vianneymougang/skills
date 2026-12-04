# Revue de `product-map` : fidélité à l'OOUX et angles manquants

Revue du 30 novembre 2026. Deux questions :

1. Le skill `product-map` applique-t-il vraiment l'OOUX de Sophia Prater, ou des biais se sont-ils glissés parce qu'il est parti d'un autre skill (`s1dd4rth/ooux`) au lieu de la méthode elle-même ?
2. Résout-il le problème de départ : une app construite fonctionnalité par fonctionnalité finit en modules juxtaposés derrière un menu latéral ? Et qu'a-t-on encore oublié ?

Sources primaires lues : l'article fondateur de Prater sur A List Apart (2015), ooux.com, la présentation de Rik Williams qui détaille ORCA (2022), l'introduction de Fundament, l'analyse d'OddBird sur les objets contre-intuitifs, et l'article d'UX Mastery sur l'opposition objet / tâche. Deux articles Medium de Prater ont renvoyé une erreur 403. Ooux.com annonce que la description détaillée des étapes d'ORCA est encore en préparation. Le découpage en 15 étapes vient donc de sources secondaires.

## 1. Verdict

L'intuition est juste : il y a des biais, et le plus grave touche le cœur de la méthode. Le skill tire les objets du code et de la base de données en premier. L'OOUX les tire du modèle mental des utilisateurs, et range les documents projet parmi les sources secondaires. Sur une app déjà construite, partir du code revient à cartographier le découpage existant, celui qu'on cherche justement à corriger.

Le reste se divise en trois groupes :
- des parties fidèles (objets d'abord, relations comme navigation, cardinalités, objets cassés) ;
- des parties de la méthode qui manquent (attributs, exigences de relation, représentation cohérente, validation) ;
- des parties qui viennent de moi ou du skill d'origine et que rien dans les sources ne justifie (P1 à P3, « menu = objets P1 + hubs », objectif de zéro passage par le menu). Elles ne sont pas fausses, mais le skill les présente comme si elles faisaient partie de la méthode.

## 2. Biais introduits par la démarche

**Biais de source.** La recherche initiale a fouillé des catalogues de skills (skills.sh, agentskill.sh) avant les textes de la méthode. On a donc évalué ce que des auteurs de skills avaient retenu de l'OOUX, et pas l'OOUX. Le skill `ooux` est le seul trouvé qui suit ORCA. Il a 4 stars et 3 commits, et j'en ai repris des éléments sans les confronter aux sources.

**Biais du système contre le modèle mental.** Le skill ouvre l'étape 2 par « database tables and ORM entities, API resources, route segments ». Le test des objets repris d'`ooux` contient la question « un développeur lui créerait-il une table ? ». Prater fait l'inverse. Elle extrait les objets des objectifs et du brief, issus d'entretiens utilisateurs, d'une analyse concurrentielle et des parties prenantes. Elle précise que les objets reflètent le monde réel de l'utilisateur, pas des actions numériques comme rechercher, filtrer ou comparer. La présentation de Williams classe les documents projet en « secondary and non user verbatim sources ». Le code dit comment le système est construit, pas comment l'utilisateur pense. Partir de lui reconduit les silos.

**Biais de l'agent de code.** Le skill tourne dans un agent qui lit facilement le code et ne mène pas d'entretiens. Il privilégie donc ce qui est facile à lire. Il faut l'assumer et le compenser : demander les sources utilisateur à l'utilisateur, marquer chaque objet selon son origine (utilisateur ou système), et prévoir une validation humaine.

**Biais du problème de départ.** J'ai cadré le sujet comme un problème de navigation : silos, menu, liens. L'OOUX le cadre comme un problème de modèle : si les objets sont justes et représentés de la même façon partout, la navigation suit. Le skill mesure surtout la navigation (passages par le menu, orphelins, impasses) et presque pas la représentation (le même objet affiché de la même façon partout).

## 3. Écarts avec la méthode

| Élément OOUX | Dans les sources | Dans `product-map` | Écart |
|---|---|---|---|
| Source des objets | Recherche utilisateur d'abord ; documents projet et données en secondaire | Glossaire, specs, schéma de base, API, routes | Ordre inversé (section 2) |
| Test des objets | Tangible, agnostique (indépendant de la plateforme), durable, a une structure (contenu ou métadonnées), a plusieurs instances, a un sens pour l'utilisateur, accepte des actions | 10 questions reprises d'`ooux`, dont « table en base » | À réécrire d'après Prater |
| Vues contre objets | Calendrier, catalogue, carte sont des vues d'un objet, pas des objets. Les actions numériques ne sont pas des objets. | Absent | Règle à ajouter |
| Consolidation et instances | Fusionner les synonymes, vérifier sur des instances réelles | Synonymes seulement | Ajouter la vérification sur instances |
| Attributs | Pilier d'ORCA : contenu principal (texte, images) et métadonnées (tout ce qui sert à trier ou filtrer), avec exigences et priorité | Absent du skill | Manque le plus visible : les attributs fixent ce qu'affiche une carte, une ligne de liste ou un filtre |
| Exigences de relation | Mécanique, cardinalité, tri, filtres, affichage | Cardinalité et affichage | Ajouter le tri et le filtre des listes imbriquées |
| CTA | Découverts, puis spécifiés et priorisés | Matrice par rôle, action principale | Proche. Le découpage par rôle est plausible mais pas confirmé |
| États d'un objet | Prater liste les états (posté, en cours, fermé) | Partiel, via les actions de cycle de vie | Rendre les états explicites |
| Priorisation | Classement forcé ; objets ajoutés, éliminés ou réordonnés à chaque itération | P1 à P3, rétrograder, fusionner, éliminer | Esprit fidèle, vocabulaire repris d'`ooux` et pas de Prater |
| Navigation | « The content is the navigation, and it's all in context ». La navigation persistante est l'issue de secours | Relations = liens contextuels. Menu = objets P1 + hubs | La première règle est fidèle. La seconde est une heuristique à moi |
| Représentation | Concevoir une fois la vue liste, la carte et la vue détail de chaque objet, puis les réutiliser partout. Objets « masqués » : objets différents sous la même carte | « Une vue détail par objet » | Carte et ligne de liste uniques manquantes. Objet masqué absent des objets cassés |
| Validation | Round 4 : croquis, prototype, validation | Aucune validation avec des utilisateurs | Manque |
| Hors champ | L'OOUX ne conçoit ni les interactions détaillées ni les flux linéaires, et ne sert pas aux vitrines, portfolios, landing pages | Une ligne dans les règles globales | À dire dans le skill |

## 4. Ce qui vient de nous

À garder, mais en le présentant comme des heuristiques ajoutées à la méthode :

- **Menu = objets P1 + hubs.** UX Mastery va dans ce sens (des noms, pas des verbes), mais aucune source de Prater ne fixe le contenu du menu. Le risque : un produit dont l'usage principal est un flux (saisir une note de frais) aurait besoin d'une entrée « tâche ».
- **Zéro passage par le menu.** C'est cohérent avec l'idée de « l'issue de secours », mais l'objectif est trop strict tel qu'il est écrit. Commencer une nouvelle tâche par le menu est normal. Seuls les passages par le menu au milieu d'un parcours devraient compter.
- **Accueil « à traiter », palette de commandes, notifications.** Pratiques reconnues, hors OOUX.
- **Audit des routes et signaux de silo.** C'est une transposition dans le code de l'analyse d'OddBird (objets isolés, cassés, masqués, qui changent de forme). L'idée est solide, mais aucune source ne décrit cette méthode.

## 5. Les limites de l'OOUX face au problème de départ

L'OOUX règle la structure. Il ne règle pas tout ce qui fait qu'une app paraît faite d'un seul tenant.

**Les flux qui traversent plusieurs objets.** Les sources sont muettes sur ce point, et Williams écrit que l'OOUX définit les actions sans dire ce qui se passe après. Or beaucoup d'apps métier tiennent sur des flux : créer un devis depuis un chantier, le transformer en facture, relancer. Le skill modélise les parcours comme des sauts entre pages. Il ne modélise pas :
- la création en contexte (créer l'objet lié depuis le parent, avec le parent pré-rempli, puis revenir au parent) ;
- les transformations d'un objet en un autre (devis vers facture) ;
- les actions en lot, sur plusieurs objets à la fois ;
- les flux en plusieurs étapes qui créent plusieurs objets.

La bonne réponse est de compléter l'OOUX par les tâches, comme le fait UX Mastery : l'objet d'abord, les tâches ensuite, comme actions sur les objets. Pour les flux linéaires, la méthode des parcours ou JTBD prend le relais.

## 6. Angles manquants, au-delà de ma première liste

Ma première liste ajoutait les surfaces transversales, l'état dans l'URL, les rôles, les tests par parcours et la mesure. Elle regardait la navigation. Voici ce qu'elle ne couvrait pas, classé par impact sur le problème de départ.

1. **La cause en amont : la façon d'écrire les fonctionnalités.** Les silos naissent dans la demande avant de naître dans le code. Une fonctionnalité spécifiée comme un module (« le module de facturation ») sort comme un module. Le mode Update intervient une fois la fonctionnalité décidée. Il faudrait qu'une demande de fonctionnalité s'écrive d'emblée comme un changement d'objets : quels objets, quelles actions, quels attributs, quelles relations. Les outils de planification (backlog, tickets) devraient suivre ce format.
2. **L'architecture du code.** Un code rangé par fonctionnalité (`features/billing/`, `features/planning/`) reproduit les silos dans l'interface (loi de Conway). Chaque fonctionnalité réécrit sa liste de clients, sa carte de client et son lien vers un client. Le remède correspond à la représentation OOUX : un jeu de composants par objet (carte, ligne de liste, lien, fiche, sélecteur) dans une bibliothèque partagée, que toute fonctionnalité réutilise. L'audit devrait chercher ces composants dupliqués.
3. **La cohérence des données entre les vues.** Si une modification faite sur une fiche ne se voit pas dans la liste d'un autre module avant un rechargement, l'utilisateur sent deux applications. Il faut un cache partagé par objet (une seule clé de requête par objet, invalidée partout).
4. **La cohérence des schémas d'interaction.** Créer, modifier, supprimer, confirmer, filtrer, trier : le même schéma pour tous les objets. `impeccable extract` traite les tokens et les composants visuels, pas ce comportement. C'est le « même objet, même manière » de l'OOUX, étendu aux actions.
5. **Les états vides des relations.** Une fiche client sans facture est le meilleur endroit pour proposer « créer la première facture ». C'est là que les objets se relient à l'usage. `clarify` traite les états vides écran par écran, sans la carte.
6. **La validation avec de vrais utilisateurs.** Tree testing (retrouver un objet dans l'arborescence), card sorting (regrouper les objets), test du premier clic. L'agent ne peut pas les mener, mais il peut les préparer à partir de la carte et signaler qu'ils n'ont pas été faits. Le skill `ghaida/intent/organize` les couvre.
7. **La migration d'une app existante.** Restructurer la navigation casse les habitudes et les URL. Il faut des redirections des anciennes routes, un déploiement progressif (feature flag) et un message de changement. L'audit propose des corrections sans plan de migration.
8. **Le maintien dans le temps.** Le skill dépend d'un agent qui pense à l'appeler. Un contrôle automatique comparerait les routes du routeur au tableau de la carte et signalerait une route sans objet, par exemple en hook ou en CI.
9. **La recherche globale et l'historique.** Une recherche qui couvre tous les objets, les éléments récents et les favoris. Ma première liste citait la recherche mais pas l'historique, qui relie les modules au quotidien.
10. **La langue commune.** Un objet porte le même nom dans le menu, les titres, les boutons, les notifications et les e-mails. Les objets cassés le couvrent pour le menu, pas pour les textes. Le glossaire doit servir de référence à la rédaction (`clarify`).
11. **Les autres plateformes.** Si une app mobile s'ajoute, la carte reste la même et seule la représentation change. `adapt` sait faire, à condition de partir de la carte.

## 7. Proposition pour une v2

1. **Inverser les sources.** Commencer par ce que disent les utilisateurs : entretiens, tickets de support, verbatims, ou à défaut ce que l'utilisateur sait de ses clients. Le code et la base viennent en contrôle. Chaque objet est marqué selon son origine, utilisateur ou système.
2. **Réécrire le test des objets** d'après Prater et Williams, sans question sur la base de données, et ajouter les règles « une vue n'est pas un objet » et « une action numérique n'est pas un objet ».
3. **Ajouter les attributs** : contenu principal et métadonnées, ce que chacun affiche sur la carte, la ligne de liste et la fiche, et les filtres ou tris qu'ils permettent.
4. **Ajouter la représentation** : une carte, une ligne de liste et une fiche par objet, construites une fois dans une bibliothèque de composants par objet. Ajouter l'objet masqué aux objets cassés.
5. **Compléter les relations** avec le tri et le filtre des listes imbriquées, et les actions avec les états de l'objet.
6. **Ajouter les flux** : création en contexte, transformation d'un objet en un autre, actions en lot. Pour les flux linéaires, passer la main à un skill de parcours.
7. **Séparer la méthode des heuristiques** dans le texte, pour que l'agent sache ce qui est discutable (menu, hubs, passages par le menu au milieu d'un parcours).
8. **Étendre l'audit** à la représentation (composants d'objet dupliqués), aux données (caches non partagés), aux schémas d'interaction, et ajouter un plan de migration.
9. **Ajouter un format de demande de fonctionnalité** exprimé en objets, et un contrôle automatique routes ↔ carte.
10. **Ajouter une étape de validation** : plan de tree testing et de card sorting préparé par l'agent, mené par un humain.
11. **Dire quand ne pas l'appliquer** : vitrine, landing, flux linéaire.

La v2 serait plus longue. Pour garder `SKILL.md` lisible, les nouvelles parties iraient dans les références : `attributes-representation.md`, `flows.md`, `feature-request.md`, et la migration dans `silo-audit.md`.

## Sources

- [Object-Oriented UX, Sophia Prater, A List Apart](https://alistapart.com/article/object-oriented-ux/)
- [What is OOUX, ooux.com](https://www.ooux.com/what-is-ooux)
- [What is Object-Oriented UX?, Rik Williams](https://noti.st/rikwilliams/TzJf12/slides)
- [Introduction to Object-Oriented UX, Fundament](https://www.fundament.design/p/introduction-to-object-oriented-ux)
- [Unintuitive objects, OddBird](https://www.oddbird.net/2023/11/09/unintuitive-objects)
- [Object-focused vs Task-focused Design, UX Mastery](https://uxmastery.com/object-focused-vs-task-focused/)
- [ooux-skill, s1dd4rth](https://github.com/s1dd4rth/ooux-skill)
