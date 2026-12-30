# Rebuild the portfolio in the style of your recording

## Goal

Make the site look and move like the recording, using your real content. Your original brief stays the source for wording. Everything you asked to keep stays: HerWill, both research projects, Interests, and the older roles and awards. Mitzu keeps wandering.

## Which wording wins

You skipped this question, so this is my choice:

- Where the two disagree, the original brief wins. Examples: your introduction and About text, "NASA Mission 27" rather than "Mission M27", "Graphics Designer" rather than "Secretary of Graphics", the brief's section headings, and the From / Subject / Message mailbox.
- Where the recording only adds detail, I use it: schools, project descriptions, team names, semesters for your roles, certificates and volunteering.
- "Academic Level: Spring 2026" is left out, because your brief asks for no semester details.
- Your typing speed (35–40 WPM) is shown, since it is your own figure from the recording.

## The look

- Near-white page with flat, full-width lavender, baby blue and periwinkle bands. Deep plum text and buttons.
- A soft, rounded sans-serif for headings, with old-style numbers like the recording, replacing the current serif.
- Floating pill menu: Home, About, Education, Experience, Projects, Achievements, Contact. A lavender highlight slides to the current section, with "Open to collaborate" on the right, linking to Contact.
- Headings rise in word by word. Dark buttons fill with purple on hover. A ring around the back-to-top button shows scroll progress.

## Page, top to bottom

1. **Opening.** Large name and brief introduction on the left. On the right, your illustrated avatar in a lavender arch, behind a 3D stage with a chess queen, pawn, cube, signal tower and small trees, plus a floating ringed planet, ring and spheres. Explore My Work, Get in Touch, CV, GitHub and LinkedIn.
2. **Meet my little companions.** Mitzu, Mimo and Mimi on a lilac sofa. Names appear on hover, they blink, and a click gets a reaction. I will not invent personalities for them; send me a line about each if you want one shown.
3. **About.** Your avatar on a blue panel, with the text darkening as visitors scroll. Your four traits stay as coloured pills.
4. **Education.** A timeline that draws itself: Asian University for Women (2024–Present), Chattogram Cantonment Public College (HSC, 2023), Ispahani Public School & College (SSC, 2021).
5. **Experience.** Your four roles as rising colour steps.
6. **Projects.** Full-width bands with 3D models visitors can drag: a RobiTrail city with signal towers, a NASA Mission 27 planet with a satellite, and a chessboard. HerWill gets its own band and a new model in the same style. Each has its live link and a details panel.
7. **Research.** ARMEDXIS and Xyren in the new style, with their full titles. They appear here only, instead of in both Projects and Research.
8. **Achievements.** Large rows that fill with colour on hover. All six awards, including CCPC Chess Champion 2022 and Experience Japan.
9. **Skills and typing challenge.** Your existing skills plus CSS, React, Firebase, Cloudflare and the professional skills from the recording. Visitors can type a line and see their own speed.
10. **Certifications.** Seven folded-corner cards with filters: All, Programming, Technology, Design, Leadership, AI.
11. **Leadership.** Main roles in a staggered row, including Badminton Club, then Memberships and Volunteering lists.
12. **Interests.** Chess, Travel and Creativity, restyled.
13. **Contact and footer.** Lavender band with the current mailbox form, Mimo sitting on the edge, then a giant ADRITA GUHA with your original footer line.

Mitzu is redrawn to match the sofa cats and keeps her current behaviour: walking, sitting, sleeping, reacting, and never covering a button. The sound switch stays.

## What stays the same

- The mailbox still saves messages privately but does not email you until a Resend connection and a verified sender domain exist.
- No repeat-sender limit is added.

## What I need from you

None of this blocks the build. Anything missing shows "coming soon".

- GitHub and LinkedIn links, and GitHub links for RobiTrail and NASA Mission 27
- Certificate links for awards and certifications
- The HerWill link and description
- Your CV

The addresses in the recording are too small to copy safely, so I will not guess them.

## Build order

1. New colours, lettering, menu and content
2. Cat and sofa artwork, which uses some of your credits
3. Opening and the project models
4. Remaining sections, then Mitzu and the footer
5. Checks on desktop, tablet and phone

## Technical details

- Extend `src/content/portfolio.ts` with education, certifications, memberships, volunteering, professional skills and companions; `null` still renders an honest pending state.
- Update tokens and fonts in `src/styles.css` and `__root.tsx`. Compare Ysabeau and similar humanist sans families against the recording before choosing.
- Replace `HeroScene.tsx`. Build shared low-poly parts (chess pieces, tower, tree, building, planet) once, with instancing for repeated pieces. Follow the `3d-game` skill for lighting, performance and rendering traps.
- Load project models lazily behind `ClientOnly`, render only near the viewport, and cap live WebGL contexts. Keep a static fallback when WebGL is unavailable.
- Drag rotates horizontally with `touch-action: pan-y`, so phones can still scroll. A movement threshold separates drag from click; the project link is always a normal button too.
- Generate the sofa scene, matching closed-eye frames, a Mimo cut-out and six Mitzu poses through the media CLI, using one shared reference for consistency. Hotspots are real, labelled buttons.
- Put typing-speed and certificate-filter logic in pure functions with small tests. Keep the existing Mitzu and contact tests passing.
- Honour reduced motion throughout: no word rises, scroll-darkening or autorotation, and all text visible.
- No database, mailbox or secret changes.
- Verify in the browser: menu highlight, dragging, details panels, filters, typing challenge, cat clicks, mailbox validation, 390px layout, and Mitzu avoiding controls including the back-to-top button.
