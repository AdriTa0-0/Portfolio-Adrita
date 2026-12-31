# Adrita Guha | Portfolio
#### Curious. Creative. Always Building.

**Designed and developed by Adrita Guha**

A minimalist, interactive portfolio that brings together my projects, research, experience, achievements and creative work, with a little chess and a curious cat along the way.

**🌐 Live Website:** [Visit my portfolio](https://guha-adrita.vercel.app)

---

## Project Overview

A résumé can list what someone has done, but it rarely shows who they are. I wanted a space that does both.

I'm an undergraduate Computer Science student at Asian University for Women (AUW), and I learn best by building, experimenting and turning new ideas into things people can actually use. This website reflects that: visitors can read about my work, play a game of chess, spin a globe and send me a message, all in one place.

---

## Explore the Portfolio

| Section | What you'll find |
|---|---|
| **About** | A short introduction, presented as a code snippet |
| **Experience** | Teaching and student assistant roles, leadership and communities |
| **Skills & Certificates** | Technical tools and an interactive bookshelf of courses |
| **Achievements** | Competition results with their certificates |
| **Projects** | Websites and platforms I have worked on |
| **Research** | Academic projects in databases and AI security |
| **Graphic Design** | Posters, logos and illustrations |
| **Involvement** | Extracurricular activities and volunteering |
| **Interests** | Chess, travel and creativity |
| **Contact** | A letter-style form that reaches my inbox |

---

## Key Features

- **Mitzu, the Cat Companion:** An animated cat, named after my own, who walks, climbs, sits and naps around the page.
- **Playable Chess:** Play against the computer, swap sides, undo a move or start a new game.
- **3D Travel Globe:** Drag and spin a globe with pinned destinations.
- **Interactive Galleries:** Drag or swipe through design work and click any piece to zoom in.
- **Sticky Notes:** A playful wall of to-dos, deadlines and favourite lines.
- **Responsive Design:** Built to work across desktop and mobile screens.
  
---

## Featured Work

### Projects

- **RobiTrail:** A gamified digital exploration platform. 🏆 Champion, bdapps Tech Quest 2026.
- **Mission M27:** An interactive space exploration platform using NASA data, built for the NASA Space Apps Challenge 2026.
- **AUW Chess Club Website:** The official website of the club, designed and published with Canva.

### Research

- **ARMEDXIS:** A relational database system for checking drug interactions and allergies across healthcare providers.
- **XYREN:** A study on detecting backdoor attacks in deep learning models for chest X-ray classification.

---
## Technology Stack

| Technology | Purpose |
|---|---|
| React | Component-based user interface |
| TypeScript | Type-safe development |
| TanStack Start | Routing and server-side rendering |
| Tailwind CSS | Styling |
| Three.js | 3D graphics |
| Framer Motion & GSAP | Animations and transitions |
| chess.js | Chess rules and moves |
| Zod | Form validation |
| Resend | Email delivery |
| Vite & Bun | Build tools and package management |
| Vitest | Testing |
| Vercel | Deployment and hosting |

---

## How the Contact Form Works

1. A visitor writes a message and clicks **Send**.
2. The input is validated, and a hidden field helps catch spam bots.
3. A server function sends the message through Resend.
4. It arrives in my inbox, ready for a direct reply.

API keys stay on the server and are never exposed to the browser.

---

## Run Locally

You need [Bun](https://bun.sh) installed.

```sh
git clone https://github.com/AdriTa0-0/Portfolio-Adrita.git
cd Portfolio-Adrita
bun install
bun run dev
```

Open `http://localhost:3000` in your browser.

To enable email, add these to a local `.env` file:

```env
RESEND_API_KEY=
CONTACT_TO_EMAIL=
CONTACT_FROM_EMAIL=
```

---

## Project Structure

```
src/
├── components/portfolio/   # Page sections and interactive pieces
├── content/portfolio.ts    # Text, links and project details
├── routes/                 # Pages
└── lib/                    # Contact form and helpers
public/                     # Images and favicon
```
---

## Final Note

This portfolio is a small corner of the internet that grows as I do. Every project here taught me something, and there is always something new to learn, create and explore.

© 2026 Adrita Guha. All rights reserved.
