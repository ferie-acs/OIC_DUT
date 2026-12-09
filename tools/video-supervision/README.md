# Vidéo « Supervision DUT » — démonstration 3D

Vidéo de 76 s, style « jumeau numérique » : une vue 3D isométrique animée (Three.js) surmontée d'une interface de supervision aux couleurs de l'OIC.

**Toutes les données sont fictives** (plaques, transporteurs, chiffres). La page l'indique à l'écran par la mention « Données de démonstration ».

## Déroulé

| Temps | Séquence |
|---|---|
| 0–15 s | Port d'Abidjan, antenne de Vridi : vue d'ensemble, DUT à valider, numéros disponibles |
| 15–26 s | Sélection du camion AB-1234-CD, fiche DUT-CI-2026-001063 (cacao, 35 t), sortie par le portail |
| 26–39 s | Poste de contrôle de l'axe Abidjan – Bouaké : scan du QR, le système répond « Conforme » |
| 39–53 s | Copie d'un DUT retiré (CI-5521-AB) : le système répond « Retiré », alerte au siège, mise à l'écart |
| 53–66 s | Antenne de Bouaké : arrivée du camion, suivi du DUT complet de « Créé » à « Arrivé » |
| 66–76 s | Écran de fin OIC |

## Prévisualiser

```bash
python3 -m http.server 8090 --directory tools/video-supervision
```

- Lecture en boucle : http://localhost:8090/
- Image figée à un instant donné : http://localhost:8090/?t=32.8

## Exporter le MP4

Prérequis : `tools/video-export` installé (`npm install`) et ffmpeg.

```bash
node tools/video-supervision/render.mjs --port 8090
```

Sortie : `output/video/supervision-dut.mp4`.

## Modifier

- **Chronologie** (caméra, camions, panneaux) : `scene.js`. Chaque élément est une fonction du temps `t`. Pour modifier la vidéo, il suffit d'ajuster les temps des images clés : `CAM` pour la caméra, `truckA` et `truckB` pour les camions, `renderUI` pour les panneaux.
- **Textes et panneaux** : `index.html`.
- **Styles** : `style.css`.
- **Icônes** : Lucide (sous-ensemble local, en tête de `scene.js`).
