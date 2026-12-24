<div align="center">

# PokéPuzzle — "Who's That Pokémon?" Web App

**An interactive Pokémon silhouette puzzle game, searchable Pokédex, live leaderboard, and admin panel — built with Semantic HTML5, Tailwind CSS, and Modular JavaScript.**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript_ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![PokéAPI](https://img.shields.io/badge/Pok%C3%A9API-EF5350?style=for-the-badge&logo=pokemon&logoColor=white)

</div>

---

## About This Project

> **This is the very first Computer Science project of my life!**  
> It began as a static HTML/CSS Web Technology assignment and was transformed through a structured 6-phase engineering roadmap ([BUILDLIST.md](./BUILDLIST.md)) into a responsive, data-driven web application.

PokéPuzzle challenges trainers to identify Pokémon from their silhouettes, unlock entries in their personal Pokédex, compete on the leaderboard, and manage game content through a functional admin dashboard.

---

## Key Features

- **Interactive Puzzle Arena (`pages/game.html`)**
  - **Classic Mode** (type the Pokémon's name with forgiving normalization) & **Multiple Choice Mode** (4 options).
  - **3 Difficulty/Region Modes**: Kanto (1–151), All Generations (1–898), and **Timed Blitz (60s)**.
  - **Score & Streak Multiplier**, **Hints** (Type, First Letter, Era), **Skip**, and **Save Score**.
- **Dynamic Pokédex (`pages/pokedex.html`)**
  - Live search by name or `#ID`, type filter pills, Caught vs. Wild status filter, and on-demand batch loading from PokéAPI.
  - **Detail Modal** displaying artwork, height/weight, types, and `HP`, `Attack`, `Defense`, and `Speed` stat bars.
- **Trainer Auth & Leaderboard (`pages/login.html`, `pages/register.html`, `pages/leaderboard.html`)**
  - Client-side registration/login with inline validation, password visibility toggle, and active session navbar.
  - Searchable, filterable, and sortable leaderboard highlighting the logged-in trainer.
- **Functional Admin Panel (`pages/admin/`)**
  - Live KPI dashboard, User Management (search, edit modal, delete), Puzzle Pool Management (add with live preview, enable/disable, remove), Leaderboard Moderation, and Global Site Settings (Site Name, Welcome Message, and **Maintenance Mode**).

---

## Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Markup** | Semantic HTML5 | Accessible landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), forms, and modals |
| **Styling** | Tailwind CSS + Custom CSS | Responsive utility-first design, custom Pokémon theme tokens, silhouette/pulse animations |
| **Logic** | Vanilla JavaScript (ES6 Modules) | Modular architecture (`app.js`, `store.js`, `pokeapi.js`, `game.js`, `pokedex.js`, `auth.js`, `admin.js`) |
| **Data & API** | PokéAPI + `localStorage` + JSON Fallback | Live Pokémon fetching with `localStorage` caching and offline fallback dataset |

---

## Project Structure

```text
Web_Technology_Project/
├── index.html                  # Home / Landing page
├── BUILDLIST.md                # 6-phase improvement & development roadmap
├── README.md                   # Project documentation
├── assets/
│   ├── favicon.svg             # Custom Pokéball SVG favicon
│   ├── css/
│   │   └── custom.css          # Background gradient, silhouette filter & reduced-motion rules
│   ├── data/
│   │   └── fallback-pokemon.json  # Offline fallback Pokémon dataset
│   └── js/
│       ├── tailwind-config.js  # Tailwind custom colors, fonts, and pixel shadows
│       ├── app.js              # Shared navbar, mobile drawer, footer, toasts & maintenance mode
│       ├── store.js            # Isolated localStorage data layer (API-ready)
│       ├── pokeapi.js          # PokéAPI client with caching & choice generator
│       ├── game.js             # Game loop, hints, timer, streak & scoring
│       ├── pokedex.js          # Search, filters, skeleton loading & detail modal
│       ├── auth.js             # Login & registration validation/session handlers
│       └── admin.js            # Admin dashboard KPIs & CRUD controllers
└── pages/
    ├── game.html               # Playable puzzle arena
    ├── pokedex.html            # Interactive Pokédex
    ├── leaderboard.html        # Dynamic trainer rankings
    ├── how-to-play.html        # Game rules & guide
    ├── about.html              # About PokéPuzzle
    ├── contact.html            # Contact form with toast feedback
    ├── login.html              # Trainer login
    ├── register.html           # Trainer registration
    └── admin/
        ├── dashboard.html      # Live admin metrics
        ├── users.html          # User management
        ├── puzzles.html        # Puzzle pool management
        ├── leaderboard.html    # Score moderation
        └── settings.html       # Global site settings & maintenance toggle
```

---

## Getting Started

Because the project uses **ES6 Modules** (`type="module"`) and `fetch()` for local JSON data, run it through a local HTTP server rather than opening `.html` files directly via `file://`:

1. **Clone the repository**
   ```bash
   git clone https://github.com/Parth4u5/Web_Technology_Project.git
   cd Web_Technology_Project
   ```
2. **Start a local server** (pick any one):
   - **VS Code**: Install the *Live Server* extension and click **Go Live** on `index.html`.
   - **Node.js**:
     ```bash
     npx serve .
     ```
   - **Python**:
     ```bash
     python -m http.server 5500
     ```
3. **Open in your browser**: Visit `http://localhost:5500` (or the port shown in your terminal).

### Demo Trainer Account
- **Username**: `AshKetchum1`
- **Password**: `password123`

---

## Roadmap

All 6 planned development phases have been completed. See [BUILDLIST.md](./BUILDLIST.md) for the full phase-by-phase breakdown.

---

<div align="center">

*Made with curiosity as my first Computer Science project. Not affiliated with Nintendo or The Pokémon Company.*

</div>
