# Unifier une app construite fonctionnalité par fonctionnalité

Recherche du 30 novembre 2026. But : trouver ce qui manque au workflow actuel (ux-psychology, Mobbin, séquence impeccable) pour qu'une app développée par incréments forme un seul produit, et pas une collection de modules derrière un menu latéral.

## 1. Le problème, nommé

Une app construite feature par feature reproduit le découpage du backlog dans l'interface : une entrée de menu par module, chaque module avec sa liste, son formulaire et son détail. L'utilisateur ne raisonne pas en modules. Il raisonne en objets (un client, un chantier, une facture) et en tâches qui traversent ces objets (« relancer un client en retard de paiement »).

Deux méthodes établies traitent ce décalage :

- **OOUX / ORCA** (Object-Oriented UX, Sophia Prater) : on recense d'abord les objets du domaine, leurs relations, leurs actions et leurs attributs (Objects, Relationships, CTAs, Attributes). Les écrans et la navigation découlent de cette carte. Un objet a un seul écran de détail, qui montre ses objets liés, et chaque fonctionnalité devient une action sur un objet au lieu d'un module.
- **Jobs-to-be-done et parcours** : on liste les tâches de bout en bout, puis on vérifie qu'elles se font sans passer par le menu pour changer de module.

La navigation qui en sort ressemble à : objets principaux dans le menu, une page d'accueil qui agrège « ce qui demande mon attention », et des liens contextuels entre objets liés.

## 2. Vérification de la réponse Perplexity

| Skill cité | Constat |
|---|---|
| `plan-uiux-unification` | Existe, mais dans le dépôt `kensaurus/cursor-kenji` (34 installs, 10 stars). La commande donnée (`kensaurus/skills`) pointe vers un autre dépôt. Surtout, il traite la cohérence visuelle et le design system (tokens, typo, layout), en lecture seule. Il ne touche ni la navigation ni le lien entre fonctionnalités. Il ne répond donc pas au problème posé. |
| `information-architecture-navigation` (hueyexe) | Existe, 719 installs. Critique ou refonte de la navigation, sitemap, taxonomie, libellés, et peut implémenter les composants. Pertinent. |
| `ux-flow-and-information-architecture` (kedarrio) | Introuvable sur skills.sh et ailleurs. Probablement inventé. |
| `ui-consolidation` (dotlas) | Existe, 3 installs. Refactoring de composants en trois niveaux, rendu inchangé. Utile pour le code, sans effet sur l'expérience. |
| `ui-style-consistency` (arcadi4) | Auteur introuvable. Un skill du même nom existe sur claudskills.com sans auteur identifiable. |

Bilan : deux skills sur cinq traitent vraiment le sujet, et le premier recommandé n'en fait pas partie.

## 3. Skills retenus

Classés par pertinence pour le problème d'unification.

1. **`ghaida/intent`** : collection de 17 skills (environ 3 700 installs chacun, 282 stars, licence CC0). Les plus utiles ici :
   - `organize` : architecture d'information, navigation à trois niveaux (globale, secondaire, contextuelle), audit structurel, card sorting, tree testing. Se déclenche sur « où doit vivre cette fonctionnalité ? » et sur la fusion de zones produit.
   - `journey` : parcours de bout en bout, flux écran par écran, reprise après interruption, navigation entre sections. Sortie en markdown ou HTML, sans toucher au code.
   - `blueprint` : carte du système et dépendances entre parties du produit.
   - `evaluate` : évaluation UX qui route vers les autres skills.
   - Les autres (`articulate`, `fortify`, `include`, `wireframe`) recoupent impeccable (`clarify`, `harden`, `audit`, `shape`). À ne pas installer en doublon.
2. **`ooux` (s1dd4rth, agentskill.sh)** : le seul skill trouvé qui applique ORCA. 1 star, mis à jour le 29 novembre 2026. Méthode juste, auteur peu éprouvé : lire le SKILL.md (14 Ko) avant de l'installer, ou s'en servir comme base pour écrire le nôtre.
3. **`hueyexe/information-architecture-navigation`** : alternative à `organize`, plus orientée implémentation.
4. **`owl-listener/designer-skills/information-architecture`** (3 500 stars) : sitemap avec orphelins et impasses, modèle de navigation avec liens contextuels. L'inventaire des orphelins et impasses sert directement à repérer les silos.
5. **`wondelai/improve-app`** : orchestrateur en 9 phases pour une app livrée mais brute, avec reprise entre sessions via des fichiers `docs/`. À lire comme modèle d'orchestration plus qu'à installer.
6. **`plan-uiux-unification`** et **`ui-consolidation`** : utiles en dernière étape pour la cohérence visuelle et le code, après la restructuration. `impeccable extract` couvre déjà une partie.

Déjà installé et utile : `domain-modeling` (glossaire `CONTEXT.md`). Le glossaire liste les termes du domaine, qui sont presque exactement les objets d'une carte ORCA.

## 4. Où ça s'insère dans le workflow actuel

La séquence impeccable travaille écran par écran. Ce qui manque est le niveau au-dessus : le produit entier. Deux moments à ajouter.

**A. Carte du produit, avant les premiers écrans, mise à jour à chaque fonctionnalité**

1. Objets et relations (ORCA), en partant du glossaire `domain-modeling`.
2. Modèle de navigation (`organize`) : objets principaux, accueil, liens contextuels. Règle : une nouvelle fonctionnalité s'attache d'abord à un objet existant. Une entrée de menu nouvelle se justifie par écrit.
3. Trois à cinq parcours clés (`journey`) qui traversent plusieurs objets.
4. Mobbin `search_flows` sur ces parcours, pas seulement sur des écrans isolés.

Le `shape` d'impeccable part ensuite de cette carte : le brief d'un écran indique quel objet il sert et vers quels objets il mène.

**B. Passe d'unification, toutes les 3 ou 4 fonctionnalités ou avant une release**

1. Inventaire des routes confronté à la carte des objets : deux listes du même objet, écrans orphelins, impasses sans lien vers les objets liés, entrées de menu qui correspondent à un module et non à un objet.
2. Rejouer les parcours clés et compter les passages par le menu principal. Chaque passage est un lien contextuel manquant.
3. Plan de restructuration validé par l'utilisateur, puis exécution.
4. Seulement ensuite, la cohérence visuelle (`plan-uiux-unification` ou `impeccable extract` + `audit`).

## 5. Aspects front-end pas encore couverts

Ce que la séquence actuelle ne traite pas, ou seulement écran par écran :

- **Surfaces transversales** : recherche globale ou palette de commandes, centre de notifications, fil d'activité, accueil « à traiter ». Ce sont elles qui relient les modules. Aucune ne naît d'une fonctionnalité isolée, il faut les prévoir explicitement.
- **État dans l'URL** : liens profonds vers un objet, filtres conservés, retour arrière qui restaure la liste et le défilement. Une app unifiée se partage par lien.
- **Rôles et permissions** : ce que chaque rôle voit dans le menu et sur l'accueil. Souvent ajouté en fin de projet en masquant des modules, ce qui recrée des silos.
- **Tests E2E par parcours** : `dev-browser` sur les parcours clés de la carte, pas page par page. Un test qui traverse trois objets détecte les ruptures que les tests unitaires ignorent.
- **Mesure par parcours** : `product-tracking-skills` est déjà installé. Instrumenter les parcours clés de la carte, pour voir où les utilisateurs repassent par le menu.
- **Performance perçue entre écrans** : préchargement du détail d'un objet lié, transitions qui conservent le contexte (impeccable `animate` et `optimize`, à appliquer aux passages entre objets).
- **i18n**, si le produit vise plusieurs langues : `harden` couvre les textes longs, pas les formats de date, de monnaie ni l'adaptation culturelle (`ghaida/intent/localize`).

## 6. Skill, règles globales ou règles de projet : premier avis

À trancher plus tard, mais trois constats orientent déjà :

- Les familles de skills existantes font chacune leur travail. Ce qui manque est le moment où on les appelle et l'artefact qui relie les étapes (la carte du produit). Un skill routeur qui redécrit tout dupliquerait leurs instructions.
- Les règles globales tiennent déjà la séquence impeccable. Y ajouter les moments A et B est court et cohérent.
- La carte du produit est propre à chaque projet. Elle vit dans le dépôt (par exemple `docs/product-map.md`), comme `PRODUCT.md` et `DESIGN.md`.

Piste : moments A et B dans les règles globales, carte dans chaque projet, et un skill écrit seulement pour la passe d'unification (étape B), qui a une procédure assez précise pour le justifier. On pourrait partir du skill `ooux` et de `owl-listener/information-architecture`.

## 7. Lecture du skill `ooux` (s1dd4rth)

Dépôt `s1dd4rth/ooux-skill`, licence MIT, 4 stars, 3 commits. SKILL.md d'environ 2 500 mots, plus deux références (`object-discovery.md`, `artifact-templates.md`). Aucune commande shell ni appel réseau.

**Ce qu'il fait.** Il anime l'ORCA de Sophia Prater dans le chat, une question à la fois. L'intake propose trois profondeurs : Quick (Discovery seul, environ 20 min), Working (avec la priorisation, environ 60 min) et Full (les quatre rounds, sur plusieurs sessions).
- Discovery : recherche des noms dans les documents, avec un Litmus Test en 10 questions et une liste d'« objets cassés ». Puis la matrice des objets imbriqués (relations dans les deux sens, cardinalité), la matrice CTA objets × rôles (avec les contre-CTA : annuler, signaler) et les attributs.
- Requirements : un Object Guide par objet (cycle de vie, droits, cas limites).
- Prioritization : objets P1 à P3 (garder, rétrograder, fusionner, supprimer), CTA primaire.
- Representation : vues liste, carte et détail pour chaque objet P1, avec cette règle : « les relations deviennent les liens de navigation ».

**Ce qui est bon.** La méthode est fidèle à Prater. Le Litmus Test, les objets cassés, les contre-CTA et la priorisation keep/downgrade/combine/eliminate ont une vraie valeur. La règle relations = navigation est exactement le remède au menu par module.

**Ce qui ne colle pas à notre besoin.**
- Rien n'est écrit dans un fichier : tous les artefacts restent dans le chat. Une carte du produit qui doit vivre dans le dépôt et se mettre à jour à chaque fonctionnalité se perdrait.
- Il ne lit pas le code. L'audit d'une app existante passe par des captures ou une URL, avec comme seule consigne « identifier les objets visibles ». C'est trop mince pour la passe d'unification (moment B), qui doit confronter les routes réelles à la carte.
- Il ne produit pas de modèle de navigation explicite (menu, accueil, surfaces transversales) et ne s'articule pas avec impeccable.
- Petites incohérences : l'intake demande cinq questions alors que la règle dit « une ou deux à la fois », le format de carte diffère entre SKILL.md et les références, et les objets imbriqués sont traités deux fois (étapes 4 et 10).
- Sa description très large risque de déclencher le skill sur tout sujet UX proche.

**Verdict.** Ne pas l'installer tel quel. S'en servir comme matière première, ce que la licence MIT permet en citant l'auteur, pour un skill à nous qui :
1. reprend Discovery et Prioritization (étapes 1 à 3 et 9 à 11), le Litmus Test et les objets cassés ;
2. part du glossaire `domain-modeling` au lieu de recommencer la recherche des noms ;
3. écrit la carte dans `docs/product-map.md` (objets, relations, CTA par rôle, modèle de navigation, parcours clés) ;
4. ajoute un mode audit qui lit les routes et les écrans du code et liste les silos : listes en double, orphelins, impasses, entrées de menu qui correspondent à un module ;
5. passe la main à `shape` d'impeccable avec, pour chaque écran, l'objet servi et les objets liés.

## Sources

- [ooux-skill (s1dd4rth), dépôt GitHub](https://github.com/s1dd4rth/ooux-skill)

- [plan-uiux-unification (kensaurus/cursor-kenji)](https://www.skills.sh/kensaurus/cursor-kenji/plan-uiux-unification)
- [information-architecture-navigation (hueyexe)](https://www.skills.sh/hueyexe/frontend-agent-skills/information-architecture-navigation)
- [ui-consolidation (dotlas)](https://www.skills.sh/dotlas/skills/ui-consolidation)
- [ghaida/intent, collection](https://claudeskills.info/skills/ghaida/intent/)
- [organize (ghaida/intent)](https://www.skills.sh/ghaida/intent/organize)
- [journey (ghaida/intent)](https://claudeskills.info/skills/ghaida/intent/journey/)
- [ooux-skill (s1dd4rth)](https://agentskill.sh/@s1dd4rth/ooux-skill)
- [information-architecture (owl-listener)](https://www.skills.sh/owl-listener/designer-skills/information-architecture)
- [improve-app (wondelai)](https://raw.githubusercontent.com/wondelai/skills/main/improve-app/SKILL.md)
- [information-architecture-and-navigation (podo), stub vers jpoindexter/design-and-ai-skills](https://www.skills.sh/podo/design-agent-skills/information-architecture-and-navigation)
- [Object-Oriented UX, LogRocket](https://blog.logrocket.com/ux-design/object-oriented-ux-ooux/)
- [ux-writing-content-design (hueyexe)](https://www.skills.sh/hueyexe/frontend-agent-skills/ux-writing-content-design)
- [accessibility-audit (accesslint)](https://www.skills.sh/accesslint/skills/accessibility-audit)
