# Lancer AnimeDle

Depuis la racine du dépôt, avec Node.js 24.5 ou supérieur, lancez `node --use-env-proxy server.mjs`, puis ouvrez le port 3000. Le serveur lit les variables de proxy de l’environnement. Aucun paquet npm ni clé API n’est nécessaire.

## Serveur avec API et statistiques

En production, placez le processus derrière un reverse proxy HTTPS muni d’un certificat valide. Définissez `PUBLIC_BASE_URL` avec l’adresse publique complète terminée par une barre oblique, par exemple `https://jeux.example.org/`. La valeur peut inclure le chemin de montage, par exemple `https://jeux.example.org/animedle/`. Transmettez ce chemin au serveur sans le retirer.

Le serveur écoute alors uniquement sur `127.0.0.1` par défaut. Le proxy doit être le seul client autorisé à joindre son port. Faites-lui transmettre le nom d’hôte public et remplacer `X-Forwarded-Proto` par le protocole réellement reçu. Les requêtes HTTP sont redirigées en 308 vers l’origine configurée et les réponses HTTPS portent l’en-tête HSTS. `PORT` et `HOST` permettent de configurer l’écoute. Pour un sous-chemin, routez également `/robots.txt` au service si vous gérez tout le domaine.

Le navigateur lit les catalogues sur la même origine, sous `game-data/`. Le serveur effectue uniquement les requêtes prédéfinies vers AniList et l’API officielle Jikan. Il met en cache les réponses pendant six heures, regroupe les requêtes simultanées et espace les nouvelles tentatives après un échec. Les images proviennent de leurs CDN. Le lecteur vidéo utilise YouTube après activation.

Après consentement, le serveur compte les pages vues dans `.data/views.sqlite`. Pour conserver les totaux lors des redéploiements, configurez `ANALYTICS_DB` sur un fichier dans un volume persistant. `node analytics.mjs` affiche le bilan depuis le serveur avec la même configuration. Avant publication, renseignez le contact de l’éditeur et vérifiez les pratiques de journalisation et de conservation de votre hébergeur dans la page de confidentialité.

## Hébergement GitHub Pages

Dans les paramètres Pages du dépôt, choisissez **GitHub Actions** comme source. Depuis **Actions**, lancez **Publier AnimeDle sur Pages**. Le workflow manuel génère des instantanés JSON des trois pages du catalogue et des dix univers de personnages, puis publie les ressources publiques. Le workflow interroge les deux sources et conserve les données disponibles. Les routes de la source indisponible renvoient une liste vide, ce qui active le repli dans le jeu. Si les deux échouent, la construction s’arrête avant le déploiement. Relancez le workflow pour actualiser les jeux ou le catalogue.

Pour vérifier l’artefact localement, exécutez `node --use-env-proxy scripts/build-pages.mjs /tmp/animedle-public` avec un nouveau répertoire de destination, puis `python3 -m http.server 3000 --directory /tmp/animedle-public`. Les appels API et le travail d’agrégation des données ont lieu pendant la construction. Le navigateur lit ensuite les fichiers JSON sur Pages. Les portraits et bandes-annonces restent des médias distants. La mesure d’audience est disponible uniquement dans la version serveur. Si les fichiers de données ou les médias sont indisponibles, les deux jeux proposent des indices écrits.

Activez **Enforce HTTPS** dans les réglages GitHub Pages. Les URL publiques intégrées aux fichiers statiques ciblent `https://rxse0.github.io/animedle-infini/`. Pour une autre adresse statique, adaptez cette base dans les métadonnées, le plan du site, le fichier robots et la page 404 avant la construction. Les robots consultent `/robots.txt` à la racine du domaine, y compris pour un site Pages publié dans un sous-répertoire.
