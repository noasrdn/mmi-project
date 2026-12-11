# Partager ses modifications avec Git, de A à Z

Ce guide explique comment **envoyer son travail sur `main`**, puis comment **l'autre personne le récupère sur sa branche**.

| Personne | Sa branche |
|----------|------------|
| Noa      | `Noa`      |
| Ayleen   | `Ayleen`   |

> ⚠️ **Toujours écrire les noms de branches avec la majuscule** (`Noa`, `Ayleen`). Sur Mac, Git peut confondre `Ayleen` et `ayleen`.

Dans les exemples ci-dessous, **Noa envoie** et **Ayleen récupère**. Si c'est l'inverse, il suffit d'échanger les deux noms.

---

## Partie 1 : celle qui envoie ses modifications (ex. Noa)

### Étape 1 : vérifier sur quelle branche on est

```bash
git status
```

La première ligne doit indiquer `On branch Noa`. Si ce n'est pas le cas :

```bash
git switch Noa
```

### Étape 2 : enregistrer ses modifications (commit)

```bash
git add .
git commit -m "Ajout du header"
```

- `git add .` prépare tous les fichiers modifiés.
- `git commit -m "..."` les enregistre, avec un message qui décrit ce qu'on a fait.

### Étape 3 : envoyer sa branche sur GitHub

```bash
git push origin Noa
```

À ce stade, les modifications sont sur GitHub, mais **seulement sur la branche `Noa`**. `main` n'a pas changé.

### Étape 4 : mettre ses modifications sur `main`

Il y a deux façons de faire. Choisissez **l'une ou l'autre**.

#### Méthode A : Pull Request sur GitHub (recommandée)

```bash
git switch main               # 1. aller sur main
git pull origin main          # 2. mettre main à jour depuis GitHub
git merge Noa                 # 3. ajouter sa branche dans main
git push origin main          # 4. envoyer main sur GitHub
git switch Noa                # 5. revenir sur sa branche
```

Le fichier .env n'es pas envoyé, car Git l'ignore. Ayleen devra donc garder sa propre configuration de base de données.

Quand elle récupérera ces changements, elle devra relancer npm install puis générer le client Prisma (npx prisma generate)

> ⚠️ **Ne pas oublier l'étape 5.** Il ne faut jamais travailler directement sur `main`.

### Étape 5 : prévenir l'autre

Frapper Ayleen au visage et metter la KO : « J'ai mis mes modifs sur main, tu peux les récupérer ».

---

## Partie 2 : celle qui récupère les modifications (ex. Ayleen)

### Étape 1 : se placer sur sa branche

```bash
git switch Ayleen
```

### Étape 2 : enregistrer son propre travail en cours

Avant de récupérer quoi que ce soit, il faut commiter ce qu'on a modifié, sinon Git peut refuser.

```bash
git status                    # voir s'il y a des modifications
git add .
git commit -m "Mon travail en cours"
```

S'il n'y a rien à commiter (`nothing to commit`), passer directement à l'étape 3.

### Étape 3 : récupérer `main` dans sa branche

```bash
git pull origin main
```

Cette commande télécharge `main` depuis GitHub **et** le fusionne dans sa branche.

- Si Git ouvre un éditeur avec un message « Merge branch 'main'… », il suffit d'enregistrer et de fermer. Dans le terminal (vim) : taper `:wq` puis `Entrée`.
- S'il y a un **conflit**, voir la partie 3.

### Étape 4 : envoyer sa branche à jour sur GitHub

```bash
git push origin Ayleen
```

Ayleen a maintenant les modifications de Noa sur sa branche, en plus de son propre travail.

---

## Partie 3 : en cas de conflit

Un conflit arrive quand **les deux personnes ont modifié les mêmes lignes** du même fichier. Git affiche alors :

```
CONFLICT (content): Merge conflict in app/layout.tsx
Automatic merge failed; fix conflicts and then commit the result.
```

### Résoudre le conflit

1. Ouvrir le fichier indiqué dans VS Code. La zone en conflit ressemble à ça :

   ```
   <<<<<<< HEAD
   ma version
   =======
   la version de l'autre
   >>>>>>> main
   ```

2. Au-dessus de la zone, VS Code propose des boutons :
   - **Accept Current Change** : garder sa version
   - **Accept Incoming Change** : garder la version de l'autre
   - **Accept Both Changes** : garder les deux

   On peut aussi modifier le texte à la main. Il faut alors **supprimer** les lignes `<<<<<<<`, `=======` et `>>>>>>>`.

3. Une fois tous les conflits réglés :

   ```bash
   git add .
   git commit -m "Résolution des conflits"
   git push origin Ayleen
   ```

### Tout annuler si on est perdu

```bash
git merge --abort
```

Cette commande remet la branche comme avant le `pull`. On peut ensuite demander de l'aide et recommencer.

---

## Récapitulatif rapide

### Celle qui envoie

```bash
git switch Noa
git add .
git commit -m "Description des modifs"
git push origin Noa
# puis Pull Request sur GitHub : main ← Noa → Merge
```

### Celle qui récupère

```bash
git switch Ayleen
git add .
git commit -m "Mon travail en cours"   # seulement s'il y a des modifs
git pull origin main
git push origin Ayleen
```

---

## Bonnes pratiques

- **Récupérer `main` chaque jour** avant de commencer à travailler : moins de conflits.
- **Se prévenir** avant de modifier le même fichier (ex. `app/layout.tsx`, `lib/data.ts`).
- **Faire des petits commits souvent**, avec des messages clairs.
- **Ne jamais travailler directement sur `main`.**
- **Ne jamais utiliser `git push --force`** sans en avoir parlé à l'autre.
- En cas de doute, taper `git status` : Git indique presque toujours quoi faire.
