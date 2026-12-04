# CHI for All — an accessible CHI 2027 attendee app

A conference companion for CHI 2027 (Pittsburgh), built by team **Allways** for the CHI 2027 Digital Experience Competition.
It helps attendees plan their days, find rooms, meet people and read the work, and every page is designed to be usable with different access needs.

**Live site:** https://huanggedv.github.io/CHI-Website-optimization-Accessibility-Award/chi_v2/

No sign-in is needed. Open the link, pick a language and go through the short welcome.

## Pages

| Page | What it does |
| --- | --- |
| Welcome | Four-step setup: name and language, role, interests, access needs. Everything after it is tailored to these answers. |
| Program | Full schedule in two layouts (Day timeline / Classic list), search, filters, session and paper details, add to plan. Includes **Ask CHI**, a site-aware assistant. |
| Map | Floor plans for every level of the venue, room search, quiet rooms, accessible restrooms, elevators, prayer and lactation rooms, step-free routes and crowding. |
| People | Speakers and authors A–Z (a vertical letter index on phones), with recommendations matched to your interests. Save people to meet. |
| Recommended | Sessions and papers picked from your interests and plan. |
| Awards | Best Paper and Honorable Mention papers, filterable by type and topic. |
| Accessibility | Access FAQ, filterable by need, with what is available on site and what must be requested in advance. |
| My | Your plan, saved papers and saved people. |
| Profile | Avatar, name, email, language, role, interests and access needs, editable at any time. |

## Accessibility features

- **Display panel on every page**: text size (100–150%), font (Standard, Atkinson Hyperlegible, Lexend, OpenDyslexic), high contrast, wide text spacing, reduced motion and greyscale photos. Five one-tap presets: Default, Larger text, High contrast, Easy reading, Calm.
- **16 languages**: English, 简体中文, 繁體中文, Español, Français, Deutsch, 日本語, 한국어, Português, Italiano, Русский, العربية, हिन्दी, Tiếng Việt, Türkçe, Bahasa Indonesia. The whole interface follows the chosen language, with local dates and 24-hour times. Arabic switches the whole layout to right-to-left. Paper titles and names stay in English.
- **Keyboard and screen reader**: skip link, visible focus, real buttons and links, labelled controls, keyboard-operable menus and dialogs.
- **Access-aware map**: quiet rooms, accessible restrooms, elevators, step-free routes and crowding, shown with icons and labels rather than colour alone.
- **Access needs from the welcome flow**: access icons that concern your needs are filled black on Program, Map, My and Recommended (Recommended shows only those); on a session page they get a small mark after the words, a lime tick for what you asked for and a black ! for what you asked to avoid; adding a session that works against your needs shows a one-line heads-up; the Accessibility FAQ opens filtered to your needs; My lengthens travel time between rooms for step-free routes or extra time; change them any time on Profile.
- **Responsive**: checked from 320 px phones to wide desktop screens; respects `prefers-reduced-motion`.
- **Quiet motion**: short transitions (150–300 ms) that explain what changed — pages fade into each other while the header and tab bar stay put, a session card's photo grows into its page, tab underlines slide, buttons press in, the saved count rolls, a new route draws itself. All of it turns off with the system's reduce-motion setting or Display → Reduce motion.
- **Calm visual design**: black and white, one small accent colour, a fixed type scale and no decoration that carries meaning on its own.

## AI

**Ask CHI** (in Program) answers questions about sessions, rooms, papers and people, and links each answer back to the page it used.

- With a server-side key it calls the OpenAI API (default model `gpt-4.1-mini`) through the local dev server. The key never reaches the browser.
- GitHub Pages is static hosting, so the live site runs Ask CHI in **Demo mode**: a small built-in answerer that uses the same site data and is clearly labelled as Demo.

## What is functional and what is mocked

Functional: navigation, all filters and search, plan and saves, display settings, language switching, the map and step-free routing, and the welcome flow.

Mocked: the CHI 2027 programme, papers, people and comments are fictional sample data; room crowding on the map is sample data; Ask CHI is in Demo mode on the live site.

## Privacy

There is no account and no server. Profile answers, language, display settings, plan and saved items stay in your browser's `localStorage` and can be cleared at any time. Fonts and photos are served from this repository, so the site sends no request to any third party.

## Repository layout

```
chi_v2/            the built site served by GitHub Pages
chi_v2/source/     source code
  app/             Program app (React + TypeScript + Vite)
  pages/           Welcome, Map, People, Awards, Accessibility, My (HTML/CSS/JS)
  shared/          shared shell, styles, i18n dictionaries, fonts, data
  scripts/         build helper that assembles the site
accessibility.html, awards.html   earlier prototype, kept for reference
```

## Build and run

Requires Node.js 20 or later.

```bash
cd chi_v2/source/app
npm install
npm run dev        # local dev server, Program app with Ask CHI
npm run build      # builds everything into chi_v2/
```

To use the real AI path locally, copy `.env.example` to `.env.local` and set `OPENAI_API_KEY`.

## Built with

React, React DOM, TypeScript, Vite, @vitejs/plugin-react. Fonts: Geist, Geist Mono, Atkinson Hyperlegible, Lexend, OpenDyslexic (all SIL Open Font License).

## Data and licences

- Code: MIT, see [LICENSE](LICENSE). Third-party material: [NOTICE.md](NOTICE.md).
- Awards list and Accessibility FAQ are adapted from CHI 2026 material, © ACM CHI 2026, CC BY-NC-SA 4.0.
- Photos: Unsplash, under the Unsplash License, saved in `chi_v2/shared/photos`.
- All other programme content is fictional sample data made for this prototype.
