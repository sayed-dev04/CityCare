# CityCare — Modular 5-member project

## Run
Open `index.html` in a modern browser. A local static server (VS Code Live Server) is recommended. Font Awesome and Chart.js are loaded from CDNs.

## Member file ownership
| Member | HTML | CSS | JavaScript |
|---|---|---|---|
| Md. Sayed Hasan — Citizen & Complaint Management | `pages/citizen.html` | `css/citizen.css` | `js/citizen.js` |
| Moriom Siddika — Admin & Campaign Approval | `pages/admin.html` | `css/admin.css` | `js/admin.js` |
| Israt Jahan Asha — Department & Fund Management | `pages/department.html` | `css/department.css` | `js/department.js` |
| Tasmia Tasmin — Worker & Supervisor Management | `pages/worker-supervisor.html` | `css/worker-supervisor.css` | `js/worker-supervisor.js` |
| Member 5 (name not supplied) — Campaign, Donation & Donor Management | `pages/campaign-donation.html` | `css/campaign-donation.css` | `js/campaign-donation.js` |

## Shared integration
- `index.html`: original integrated login and CityCare workspace shell.
- `css/shared.css`: common original design and responsive styles.
- `js/shared.js`: shared state, authentication, persistence, navigation and common utilities.
- `js/app.js`: original page dispatcher and app startup.
- All five module JavaScript files contain extracted original feature handlers/page renderers.

## Prototype limitations
This remains the original browser-side academic prototype. Authentication is browser-side; verification codes are in client JavaScript; localStorage is not a server database. Data is shared only within the same browser profile and origin.
