# Fati's Biostat Lab 🌸❤️

Plateforme web éducative interactive de biostatistique pour une étudiante BCG S3
(Université Sultan Moulay Slimane, Béni Mellal), reconstruite uniquement à partir
des TD fournis (TD 1, TD 2 et TD scan introductif). Ce n'est pas le cours
officiel du professeur : chaque leçon indique sa source (TD et exercice),
les compléments pédagogiques sont étiquetés.

## Lancer le site

```bash
npm install
npm run dev
```

Puis ouvrir l'adresse affichée (par défaut http://localhost:5173).

## Vérifier

```bash
npm test        # tests des moteurs de calcul (probabilités, lois, descriptive)
npm run build   # build de production dans dist/
```

## Déployer gratuitement

1. `npm run build`
2. Déposer le dossier `dist/` sur Netlify Drop (app.netlify.com/drop),
   Vercel ou GitHub Pages. Aucun backend, aucune API payante :
   la progression est sauvegardée dans le navigateur (localStorage).

## Architecture

- `src/content/lecons.json` — chapitres, leçons (10 étapes), quiz, flashcards,
  rappels maths, formules, erreurs fréquentes, examen blanc d'entraînement.
- `src/content/exercices.json` — les 36 exercices des TD (énoncés, indices,
  corrections détaillées, erreurs fréquentes).
- `src/engine/proba.mjs` — moteurs de calcul testés (binomiale, géométrique,
  hypergéométrique, Poisson, uniforme, Bayes, descriptive).
- `src/App.tsx` — interface et visualisations interactives (urne, Venn,
  arbre/Bayes, descriptive, laboratoire des lois, densité uniforme).
- `src/style.css` — design pastel premium, responsive, mode clair/sombre.

Dépendances : React, TypeScript, Vite, KaTeX (vraies formules LaTeX partout, composant
centralisé src/components/Tex.tsx). Licences MIT/Apache des bibliothèques.


## Édition Fati (mise à jour)

- Formules mathématiques en vrai LaTeX (KaTeX) dans tout le site : leçons,
  exercices TD, corrections, quiz, flashcards, fiches, examen blanc,
  visualisations, rappels.
- Calculs visuels progressifs (bouton « Étape suivante », couleurs par variable).
- Bibliothèque de rappels mathématiques interactive (21 notions, laboratoires
  fractions et puissances, section « Quelle formule dois-je utiliser ? »).
- Flashcards premium 3D avec répétition espacée, filtres et révision rapide.
- Personnalisation Fati : accueil, messages d'encouragement, carte surprise ❤️.

## Ajouts « science-fiction douce » (mise à jour)

- **Laboratoire holographique** : mode hologramme (verre, halo pastel, grille
  lumineuse) sur les 10 laboratoires, interrupteur persistant (localStorage,
  clé `fati-holo`), `prefers-reduced-motion` respecté.
- **Exercices TD en animation laboratoire** : les 36 exercices ont un mode
  « 🎬 Animation laboratoire » — visualisation animée paramétrée par les
  données réelles de l'énoncé (univers, Venn, arbre, tableau croisé, loi en
  barres, densité, droite graduée, descriptive, cellules/germination,
  combinatoire, comparaisons), synchronisée avec la correction LaTeX étape
  par étape (lecture/pause, étape précédente/suivante, points d'étapes).
- **Badges + certificat** : badge « Mission accomplie » par chapitre (6),
  débloqué quand toutes les leçons du chapitre sont terminées, collection sur
  l'accueil, dates de déblocage sauvegardées localement ; certificat final
  personnalisé Fati téléchargeable en PNG (canvas) et imprimable en PDF
  (zone d'impression dédiée), débloqué quand les 22 leçons sont terminées.
- **Voyage dans le temps** : 10e laboratoire, loi des grands nombres —
  10/100/1 000/10 000 tirages, fréquence en direct contre p théorique
  modifiable, courbe SVG (abscisse logarithmique), lecture/pause/vitesse/reset,
  écart et fluctuation typique √(p(1−p)/n).

Implémentation : `src/features.tsx` (nouveau), intégrations minimales dans
`src/App.tsx`, styles ajoutés en fin de `src/style.css`. Aucun contenu ni
design existant retiré.
