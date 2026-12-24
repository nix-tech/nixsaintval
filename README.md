# La Petite Librairie

Site responsive statique pour une librairie, déployable sur Vercel. L’interface est en HTML, CSS et JavaScript ; Supabase fournit les comptes lecteurs, le salon de discussion en temps réel et les données du tableau de bord.

## Pages

- `index.html` : accueil
- `rayons.html` : catalogue et recherche
- `apropos.html` : présentation de la librairie
- `connexion.html` : inscription et connexion
- `chat.html` : conversation réservée aux lecteurs connectés
- `admin.html` : indicateurs et journal d’activité réservés aux administrateurs

## Fonctionnalités

- Indicateur circulaire animé pendant la connexion et l’inscription
- Chat temps réel et tableau de bord avec contrôle d’accès par rôle

## Configuration Supabase

1. Créez un projet Supabase.
2. Dans **SQL Editor**, exécutez [`supabase/schema.sql`](./supabase/schema.sql). Le script crée les profils, les messages, les événements du site, les politiques RLS et le déclencheur qui crée un profil lors d’une inscription.
3. Dans **Project Settings → API**, copiez l’URL du projet et sa clé publique (**publishable** ou ancienne clé **anon**). Remplacez les deux valeurs de [`supabase-config.js`](./supabase-config.js).
4. Dans **Authentication → URL Configuration**, définissez l’URL du site et autorisez la redirection vers `/connexion` sur le domaine Vercel ainsi que `http://localhost:8000/connexion.html` en local.
5. Inscrivez votre compte, puis promouvez-le administrateur depuis le SQL Editor en remplaçant l’adresse :

   ```sql
   update public.profiles
   set role = 'admin'
   where id = (
       select id
       from auth.users
       where email = 'admin@example.com'
   );
   ```

Ne mettez jamais une clé **service_role** ou une clé secrète dans le code du navigateur. La clé publique est conçue pour être visible ; les politiques RLS du schéma limitent les opérations permises. Les visiteurs peuvent créer un compte, mais seul un administrateur attribué depuis Supabase peut ouvrir le tableau de bord.

Le chat est commun aux lecteurs connectés. L’administrateur voit le nombre de comptes, les consultations de pages, les recherches, les messages et les dernières activités sur `/admin`. Le journal conserve la page et l’heure, pas les mots recherchés. Les événements de visite sont envoyés depuis le navigateur et donnent des indicateurs approximatifs, pas une mesure antifraude.

## Déploiement Vercel

Importer le dépôt dans Vercel avec le preset **Other**. Aucun build n’est nécessaire : le site est servi depuis la racine du dépôt. `vercel.json` active les URL propres, par exemple `/chat` pour `chat.html`.

Le SDK Supabase est chargé depuis jsDelivr ; le navigateur doit donc avoir accès à Internet pour les comptes, le chat et les statistiques.

## Développement local

Depuis la racine du projet :

```bash
python3 -m http.server 8000
```

Ouvrir <http://localhost:8000>. Le serveur et le navigateur doivent avoir accès à Internet pour joindre Supabase.

## Personnalisation

Les livres sont décrits dans les cartes de `rayons.html`. Les couleurs et les composants des formulaires, du chat et du tableau de bord sont dans `style.css`. La logique d’authentification, de discussion et d’administration se trouve dans `js/`.
