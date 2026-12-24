# La Petite Librairie

Site vitrine responsive pour une librairie, réalisé en HTML, CSS et JavaScript. Le projet est configuré pour être publié comme site statique sur Vercel : il ne nécessite ni PHP, ni base de données, ni étape de compilation.

## Fonctionnalités

- Pages d'accueil, de rayons et de présentation
- Recherche de livres par titre, auteur ou catégorie
- Squelettes de chargement et message de remplacement en cas d'image indisponible
- Mise en page responsive, navigation au clavier et métadonnées SEO

## Développement local

Avec Python installé, lancer depuis la racine du projet :

```bash
python3 -m http.server 8000
```

Ouvrir ensuite <http://localhost:8000>. (Pour utiliser les URL sans extension configurées par Vercel, lancer `vercel dev` avec le CLI Vercel installé.)

## Déploiement sur Vercel

1. Importer le dépôt Git dans Vercel et choisir le preset **Other**.
2. Laisser la commande de build vide : le site est servi directement depuis la racine du dépôt.
3. Vérifier que le dossier de sortie est la racine du projet (valeur par défaut), puis lancer le déploiement.

`vercel.json` active les URL propres : par exemple, `/rayons.html` est accessible sous `/rayons`. Les fichiers PHP ont été remplacés par des pages HTML statiques ; Vercel n'a donc pas besoin d'interpréter de PHP.

## Fichiers principaux

- `index.html` : page d'accueil
- `rayons.html` : catalogue et recherche
- `apropos.html` : présentation de la librairie
- `style.css` : charte graphique et mise en page responsive
- `script.js` : recherche, année du pied de page et états de chargement d'images
- `vercel.json` : configuration des URL propres

Modifiez les cartes HTML de `rayons.html` pour mettre à jour le catalogue. Les couleurs de la charte se trouvent dans les variables CSS de `:root` dans `style.css`.
