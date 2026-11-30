# WAW & CO. – Bozza del sito

Bozza del sito WAW & CO. (copytrading e arbitraggio), creata come canvas di design in Claude.

## Pagine

| File | Pagina |
|---|---|
| `project/Main.dc.html` | Home |
| `project/Copytrading.dc.html` | Copytrading (Millennium, Sniper, Flip) |
| `project/Arbitraggio.dc.html` | Arbitraggio |
| `project/Recensioni.dc.html` | Recensioni |
| `project/Contatti.dc.html` | Contatti con form |
| `project/Footer.dc.html` | Footer comune, importato in tutte le pagine |
| `project/canvas.json` | Disposizione delle tavole sul canvas |

## Note

- I file `.dc.html` sono componenti del formato Design di Claude: si visualizzano nell'editor del canvas, che fornisce `support.js`.
- Il sito pubblicato è in `public/` (HTML statico). Le pagine si rigenerano dalle bozze con `node scripts/converti-design.mjs project public`.
- Le recensioni e i nomi dei clienti sono **di esempio** e vanno sostituiti con recensioni reali, raccolte con il consenso dei clienti, prima di qualsiasi pubblicazione.
- Il form contatti del sito pubblicato invia le richieste a Netlify Forms (form `contatti`).
- I dati di Millennium e Sniper provengono da Myfxbook (aggiornati a novembre 2026).
