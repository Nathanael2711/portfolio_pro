
# Synthèse - Skill Shop

## Choix d’implémentation

- **Catalogue fixe (option A)** : les douze compétences, avec leurs catégories, leurs tarifs et leurs descriptions, sont directement renseignées dans `skill-shop.js`. Cette solution permet de conserver un catalogue facile à vérifier sans intégrer une interface de création qui ne fait pas partie du fonctionnement principal.
- **Ajout au panier par bouton (option A)** : chaque carte dispose de son propre bouton d’ajout. Une compétence déjà présente dans le panier ou déjà acquise ne peut pas être ajoutée une deuxième fois.
- **Technologies** : le projet repose exclusivement sur HTML, CSS et JavaScript natif, sans utiliser de bibliothèque externe.

## État et persistance

Les données de l'application sont sauvegardées dans le navigateur, dans `localStorage`, sous la clé `portfolio-skill-shop-v1` :

```json
{
  "credits": 500,
  "cart": ["css-layout"],
  "acquired": []
}
```

`credits` correspond à un nombre entier supérieur ou égal à zéro ; `cart` et `acquired` regroupent les identifiants uniques des compétences présentes dans le catalogue. Au démarrage, l'application contrôle la validité des informations sauvegardées. Si les données sont illisibles ou incorrectes, un message est affiché et un état initial est chargé en mémoire. Avant chaque mise à jour de l'interface, les modifications sont enregistrées. Si la sauvegarde échoue, l'action est annulée et un message informe l'utilisateur du problème.

## Achats et production

Lors de la validation d'un achat, l'application additionne les prix des compétences sélectionnées et vérifie que le solde disponible est suffisant avant d'effectuer une modification. Si le nombre de crédits est suffisant, le montant correspondant est retiré du portefeuille, les compétences sont ajoutées à la collection acquise et le panier est réinitialisé. Dans le cas contraire, un message précise le nombre de crédits manquants.

Le formulaire de production permet de saisir une durée comprise entre 1 et 24 heures et attribue 20 crédits pour chaque heure de production. Une fois la production terminée avec succès, JavaScript bloque temporairement le bouton pendant trois secondes à l'aide de `setTimeout`, avant de le rendre de nouveau disponible.

Un bonus aléatoire est proposé à intervalles de 30 à 60 secondes et reste accessible pendant dix secondes. Lorsque l'utilisateur clique dessus, un nombre aléatoire de crédits est ajouté au portefeuille et enregistré dans la même sauvegarde.

## Interface, accessibilité et interactions

L'interface reprend l'identité visuelle du portfolio, notamment sa palette de couleurs sombre composée de vert forêt et de turquoise, ses typographies, ses composants et sa navigation. L'organisation de la page comprend une introduction, un portefeuille, un catalogue avec filtres, une collection de compétences acquises ainsi qu'un panneau dédié au panier et à la production, conformément à la maquette Skill Shop.

Les catégories du catalogue peuvent être sélectionnées au clic pour filtrer les compétences affichées. Le passage de la souris sur les cartes et l'ajout d'une compétence au panier activent des classes CSS pilotées par JavaScript. Après la validation d'un achat, le bouton correspondant affiche également un retour visuel. Le raccourci **C** permet de vider le panier tandis que **P** sert à masquer ou à afficher le panneau du panier, sauf lorsque le curseur se trouve dans un champ, un bouton ou une zone éditable. Enfin, les boutons, les filtres, les messages d'état et les champs possèdent des libellés accessibles afin de permettre une utilisation de la page au clavier.
