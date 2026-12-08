# Travailler à deux avec Git : Noa ↔ Ayleen

Dépôt : `https://github.com/noasrdn/mmi-project.git`

Chacune a **sa branche** et on se transmet le travail en passant par `main` :

```
Noa     ──●──●──┐              ┌──●──
                ▼              │
main    ────────●──────●───────●─────
                       ▲       │
Ayleen  ──●──●──●──────┘       └──●──
```

| Personne | Branche sur GitHub |
|----------|--------------------|
| Noa      | `Noa`              |
| Ayleen   | `Ayleen`           |

> ⚠️ **Attention aux majuscules.** Sur GitHub les branches s'appellent `Noa` et `Ayleen` (majuscule). Sur Mac, Git peut afficher `noa` ou `ayleen` en minuscule, ce qui crée des doublons. Écrivez **toujours** le nom avec la majuscule dans les commandes.

---

## 1. Avant de commencer à travailler (chaque jour)

Se placer sur sa branche et récupérer ce que l'autre a mis dans `main` :

```bash
git switch Noa                 # ou Ayleen
git fetch origin               # télécharge les nouveautés de GitHub
git merge origin/main          # ajoute le travail de main dans ma branche
```

---

## 2. Enregistrer et envoyer son travail

```bash
git status                     # voir les fichiers modifiés
git add .                      # tout préparer (ou git add <fichier>)
git commit -m "Ajout du formulaire de soumission"
git push origin Noa            # ou Ayleen
```

La première fois sur une branche, utiliser `git push -u origin Noa` : ensuite un simple `git push` suffit.

---

## 3. Transmettre son travail à l'autre (fusion dans `main`)

### Option A : Pull Request sur GitHub (recommandé)

1. Faire l'étape 2 (push).
2. Sur GitHub : **Pull requests → New pull request**.
3. `base: main` ← `compare: Noa` (ou `Ayleen`).
4. **Create pull request**, l'autre relit, puis **Merge**.

L'avantage : l'autre voit exactement ce qui change avant que ça arrive dans `main`.

### Option B : en ligne de commande

```bash
git switch main
git pull origin main           # main à jour
git merge Noa                  # ou Ayleen
git push origin main
git switch Noa                 # revenir sur sa branche
```

---

## 4. Récupérer le travail de l'autre

Une fois que l'autre a fusionné dans `main` :

```bash
git switch Ayleen              # sa propre branche
git fetch origin
git merge origin/main
```

### Récupérer directement la branche de l'autre (sans passer par main)

Pour tester son travail avant qu'il soit fusionné :

```bash
git fetch origin
git switch Noa                 # crée la branche locale à partir de origin/Noa
# … tester …
git switch Ayleen              # revenir sur sa branche
```

Ou pour l'intégrer directement dans sa propre branche :

```bash
git switch Ayleen
git fetch origin
git merge origin/Noa
```

---

## 5. En cas de conflit

Si Git affiche `CONFLICT (content): Merge conflict in <fichier>` :

1. Ouvrir le fichier. Les zones en conflit ressemblent à :
   ```
   <<<<<<< HEAD
   ma version
   =======
   la version de l'autre
   >>>>>>> origin/main
   ```
2. Garder la bonne version (ou un mélange des deux) et **supprimer** les lignes `<<<<<<<`, `=======` et `>>>>>>>`. Dans VS Code, les boutons *Accept Current / Incoming / Both* le font automatiquement.
3. Terminer la fusion :
   ```bash
   git add <fichier>
   git commit                   # valide la fusion
   git push
   ```

Pour annuler une fusion qui se passe mal : `git merge --abort`.

---

## 6. Bonnes pratiques

- **Se prévenir** avant de modifier le même fichier (ex. `app/layout.tsx`, `lib/data.ts`).
- **Commiter souvent**, avec des messages clairs.
- **Faire l'étape 1 tous les jours** : moins on attend, moins il y a de conflits.
- **Ne jamais commiter** de fichiers secrets (`.env`, mots de passe, clés API).
- Ne pas travailler directement sur `main`.

---

## Récapitulatif

| Je veux…                         | Commande                                         |
|----------------------------------|--------------------------------------------------|
| Voir sur quelle branche je suis  | `git branch`                                     |
| Changer de branche               | `git switch Noa`                                 |
| Voir mes modifications           | `git status`                                     |
| Enregistrer                      | `git add .` puis `git commit -m "message"`       |
| Envoyer sur GitHub               | `git push origin Noa`                            |
| Récupérer main dans ma branche   | `git fetch origin` puis `git merge origin/main`  |
| Récupérer la branche de l'autre  | `git fetch origin` puis `git merge origin/Ayleen`|
| Annuler une fusion en cours      | `git merge --abort`                              |
