# Ninja del Bosc

Joc de plataformes per a tauleta, pensat per a nens d'uns 5 anys. Tres ninges (Kai, Mei i Pip la guineu) corren pel bosc,
salten troncs i roques, fan voltes sobre els obstacles grans, reboten als bolets, volen i tallen pastissos amb les mans.

**30 missions en 6 boscos:** Bosc Verd, Bosc dels Bolets, Bosc de Tardor, Bosc Nevat, Bosc de Nit i Bosc Màgic.
L'última missió té un pastís gegant.

## Com es juga
- **Toca la pantalla** per saltar. El ninja ajusta el salt sol per passar l'obstacle.
- Si l'obstacle és **molt gros**, el ninja fa una **volta** automàticament.
- **Toca un altre cop a l'aire** per fer una volta de ninja.
- **Mantén el dit** a la pantalla mentre baixa per **volar**.
- Quan arribes a un **pastís**, el ninja s'atura: **toca** per tallar-lo (de vegades cal tallar-lo 2 o 3 cops).
- No es perd mai: si el ninja ensopega, només rebota una mica enrere.
- Cada missió té 3 reptes (estrelles, pastissos i un repte de ninja). Sempre guanyes almenys 1 estrella.
- Una veu llegeix les missions en català (si la tauleta té veu catalana instal·lada). Els botons de dalt a la pantalla d'inici
  activen o desactiven el so i la veu.

## Publicar a GitHub Pages
1. Puja tots aquests fitxers a l'arrel del repositori (substitueixen els anteriors amb el mateix nom).
2. *Settings → Pages → Deploy from branch → main / (root)*.
3. Obre l'adreça que et doni GitHub des de la tauleta.
   - iPad: *Compartir → Afegeix a la pantalla d'inici*.
   - Android: menú del navegador → *Instal·la l'aplicació*.

Un cop obert una vegada, funciona sense connexió. Si després actualitzes el joc i la tauleta encara mostra la versió vella,
tanca'l i torna'l a obrir (o canvia `ninja-bosc-v2` per `ninja-bosc-v3` a `sw.js`).

## Fitxers
- `index.html` – pantalles i botons
- `game.js` – tot el joc (gràfics, nivells, sons, música i veu, generats per codi)
- `sw.js` – permet jugar sense connexió
- `manifest.json`, `icon.png`, `icon.svg` – per instal·lar-lo com una app

## Personalitzar
- Noms i colors dels ninges: `NINJAS` al principi de `game.js`.
- Boscos i colors: `WORLDS`.
- Velocitat: funció `speed()`. Dificultat i longitud: `levelInfo()` i `build()`.
