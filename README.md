# Parti Jël Liñu Moom — Les Nationalistes

Site vitrine du Mouvement Nationaliste Sénégalais (MNS) : présentation du parti, actualités, programme politique et formulaire d’adhésion.

## Fonctionnalités

- Page d’accueil avec actualités, vidéo et présentation du représentant.
- Programme politique illustré et organisé par thèmes.
- Formulaire public de demande d’adhésion.
- Page d’administration `/admin` avec authentification Supabase pour publier des actualités photo ou vidéo.
- Contenu de secours local si Supabase est inaccessible ou si les données MNS n’ont pas encore été synchronisées.
- Médias statiques servis depuis `public/images`.

## Technologies

- React 18 et TypeScript
- Vite
- Tailwind CSS
- Supabase

## Prérequis

- Node.js 20.19+ ou 22.12+
- npm
- Un projet Supabase pour activer les données distantes et les demandes d’adhésion

## Installation et lancement

À la racine du projet :

```bash
npm ci
npm run dev
```

Vite affiche l’adresse locale du site dans le terminal, généralement `http://localhost:5173`.

## Configuration Supabase

Créer un fichier `.env` à la racine du projet avec les variables suivantes :

```env
VITE_SUPABASE_URL=https://<identifiant-du-projet>.supabase.co
VITE_SUPABASE_ANON_KEY=<cle-publique-anon>
```

Récupérer l’URL et la clé publique depuis les paramètres API du projet Supabase. Ces variables `VITE_` sont intégrées au code envoyé au navigateur : utiliser uniquement la clé publique `anon`/publishable. **Ne jamais mettre une clé `service_role` ou une clé secrète dans ce fichier.** Le fichier `.env` est ignoré par Git.

Sans ces variables ou sans connexion Supabase, les pages continuent d’afficher leur contenu local par défaut. Les demandes d’adhésion, elles, nécessitent une connexion Supabase fonctionnelle.

## Initialisation de la base Supabase

Dans le tableau de bord Supabase, ouvrir **SQL Editor**, puis exécuter les migrations dans l’ordre :

1. `supabase/migrations/20261229193941_create_news_program_members.sql`
2. `supabase/migrations/20261229210000_seed_party_content.sql`
3. `supabase/migrations/20270101170000_admin_news_management.sql`

La première migration crée les tables `news`, `program_domains` et `members`, ainsi que les règles RLS. La seconde ajoute les propositions détaillées, crée la table `representatives` et insère le contenu MNS initial (actualités, programme et représentant).
La troisième migration crée le stockage public des médias d’actualité et réserve l’ajout d’actualités et de fichiers aux comptes administrateurs.

La seconde migration supprime également des lignes de démonstration identifiées par leur titre dans `news` et `program_domains`. Vérifier ces entrées avant exécution si elles ont été réutilisées pour du contenu réel.

Après l’exécution, recharger le site. Si le contenu distant MNS n’est pas encore présent, le site garde les données locales de secours et affiche un message de synchronisation.

### Accès aux données

- `news`, `program_domains` et `representatives` : lecture publique.
- `members` : insertion publique d’une demande d’adhésion ; lecture et modification interdites depuis l’API publique.
- Publication d’actualités et dépôt de médias : authentification obligatoire et revendication Supabase `app_metadata.role = "admin"`.

Les demandes enregistrées dans `members` ne sont pas automatiquement envoyées par courriel.

### Configurer l’accès administrateur

1. Dans Supabase **Authentication → Users**, créez ou sélectionnez l’utilisateur qui administrera le site et vérifiez son adresse e-mail.
2. Dans les métadonnées privées (**App Metadata**) de cet utilisateur, définissez le JSON `{"role":"admin"}`. Ne placez pas ce rôle dans les métadonnées utilisateur modifiables depuis le navigateur.
3. Exécutez la troisième migration après les deux premières.
4. Ouvrez `/admin` sur le site et connectez-vous avec l’adresse e-mail et le mot de passe de cet utilisateur.

La vérification du rôle est faite par les politiques RLS de Supabase pour les insertions et les uploads, pas seulement par l’interface. Ne jamais exposer de clé `service_role` dans l’application.

## Hébergement gratuit avec Netlify

Le dépôt contient `netlify.toml` : Netlify utilisera `npm run build`, publiera `dist` et redirigera les routes de l’application vers `index.html` pour que `/admin` fonctionne aussi en accès direct.

1. Créer un compte sur [Netlify](https://app.netlify.com/signup) et choisir le forfait Free.
2. Ajouter un nouveau site en important le dépôt GitHub `pthiam1/projet_mns`, avec `main` comme branche de production.
3. Dans les paramètres du site, ajouter les variables d’environnement de build `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`, depuis **Supabase → Project Settings → API**.
4. Relancer le déploiement. Netlify fournira une adresse publique `*.netlify.app`; un nom de domaine personnalisé est facultatif.

La clé `anon`/publishable est destinée au navigateur; ne jamais saisir `service_role` ou une clé secrète dans les variables `VITE_`. Les limites d’usage du forfait gratuit s’appliquent. La vidéo locale fait environ 68 Mo et consomme de la bande passante lorsqu’elle est regardée; surveiller l’usage Netlify si le site reçoit beaucoup de visites.

## Commandes disponibles

```bash
npm run dev        # serveur de développement
npm run typecheck  # vérification TypeScript
npm run lint       # ESLint
npm run build      # compilation de production
npm run preview    # aperçu de la compilation
```

## Organisation du projet

```text
src/
  components/       # en-tête et pied de page
  hooks/            # hooks React
  lib/              # client Supabase et contenu local par défaut
  pages/            # accueil, programme et adhésion
  index.css         # styles Tailwind et utilitaires
public/
  images/           # logos, images du programme et vidéo d’actualité
supabase/
  migrations/       # schéma et données initiales Supabase
```

Les contenus de secours sont définis dans `src/lib/content.ts`. Les fichiers médias locaux sont référencés avec des chemins commençant par `/images/`.
