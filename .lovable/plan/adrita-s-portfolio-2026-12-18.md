# Adrita’s Portfolio

## Goal

Create a complete, working personal portfolio that feels like entering Adrita’s own digital universe: imaginative and dimensional, but readable, professional and unmistakably personal. Deliver all sections in the uploaded brief, not just the opening screen.

## Visual direction

- Lavender, baby blue, soft white, muted purple and cool grey, with restrained texture and generous whitespace.
- Oversized editorial typography, curved compositions and a small collection of meaningful dimensional objects rather than scattered stars or excessive effects.
- A distinctive opening composition: typography layered around Adrita’s illustrated avatar, with a subtle 3D environment and Mitzu nearby. Avoid the standard two-column portfolio layout.
- Cohesive transitions between editorial, project, research and community sections. No neon, heavy glow, generic glass panels or excessive gradients.

## Implementation order

### 1. Foundation and personal artwork

- Scaffold a React/TypeScript web app with Tailwind, Three.js/React Three Fiber, GSAP, Framer Motion and Lucide icons.
- Use Lovable’s supported TanStack Start scaffold, rather than a standalone Vite SPA. Preserve the requested React-based visual experience and use server-side functions for secure email handling.
- Establish reusable layouts, typography, navigation, section anchors, mobile menu and motion settings.
- Generate a polished illustrated portrait from the supplied photograph through the Lovable media CLI, preserving recognizable features, a friendly expression and tasteful pastel clothing. Inspect it against the source before integrating it.
- Treat the portrait as an illustration within a real 3D environment, not as a rigged model. Keep the portrait slot replaceable by an animated GLB/GLTF later.
- Do not generate media or contact external services before approval. Check media costs before generation and obtain any additional spending approval required.

### 2. Persistent Mitzu companion

- Create a lightweight animated character asset with distinct walk, sit, sleep, pause, look-around and reaction states; do not use one static cat picture as the final companion.
- Give Mitzu fluffy white and ash-grey styling, an expressive face and organic movement around safe viewport areas.
- Maintain presence between sections, occasionally follow the cursor, show “meow!” on pointer interaction and trigger a playful reaction on click or keyboard activation.
- Keep navigation, text and buttons unobstructed; simplify movement on small screens and under reduced-motion preferences.
- Add subtle meow audio only following user interaction, with a visible mute/unmute control. Use a small Mitzu animation in the footer too.

### 3. Opening, About, academics and skills

- Opening: “hello, world!”, “Hi, I’m Adrita.”, “Computer Science Student”, the exact supplied introduction, avatar, floating 3D details and restrained parallax.
- “Explore My Work” scrolls to projects. Until a real CV is supplied, the CV control clearly explains its availability rather than downloading a fabricated document.
- About: “A little about me.” with the exact supplied paragraphs and interactive Problem Solving, Creativity, Curiosity and Learning by Building elements.
- Academics: “Where my journey is taking me.”, Asian University for Women, Undergraduate Computer Science Student; no semester, GPA or graduation claims.
- Skills: “Things I’m Learning & Using”, grouped exactly as provided: C, Java, Python, JavaScript, PHP; HTML5; Figma, Uizard, Canva, Adobe Express; Microsoft Office, Google Workspace. No proficiency numbers or invented ratings.

### 4. Projects and research

- “Things I’ve Built”: showcase RobiTrail, NASA Mission 27, HerWill, AUW Chess Club Official Website, ARMEDXIS and Xyren in an asymmetric, varied layout rather than repetitive cards.
- Emphasize RobiTrail’s bdapps Tech Quest 2026 Champion achievement and HerWill’s First Runner-up result.
- Use supplied project URLs and technology tags only. Clearly mark missing descriptions, screenshots, technology details, GitHub links and HerWill URL; do not invent them.
- Make available project links functional. Missing-link controls explain what is unavailable rather than pointing to dead destinations.
- “Exploring Beyond the Classroom”: separate research-paper-inspired presentations for ARMEDXIS and Xyren using the exact supplied research titles. Make no publication claims.

### 5. Experience, leadership, achievements and interests

- “Where I’ve Contributed”: animated entries for the four supplied teaching/examination roles with their exact years.
- “Beyond the Classroom”: present all seven supplied leadership and community roles with exact dates, including AUW Chess Club, Hult Prize, MUN, Women Techmakers, Badminton Club and Japanese Club.
- “Some Things I’m Proud Of”: all six achievements, the exact subtitle and dates supplied. Preserve “Experience Japan Program 2016” alongside its supplied March–April 2017 dates without silently correcting either.
- Prominently feature bdapps and HerWill. Certificate controls show a clear pending state until actual files are available.
- “Outside my little world of code.”: Chess, Travel and Creativity with playful, tasteful visual interactions.

### 6. Secure interactive mailbox and footer

- Use the exact contact heading and description with an animated mailbox, From, Subject, Message and “Send Message”.
- Keep the destination [guhaadrita27@gmail.com](mailto:guhaadrita27@gmail.com) exclusively on the server; never include it in public page content or browser code.
- Connect Resend through its connection flow during implementation, following the brief’s preferred provider. Sending to this inbox requires suitable Resend credentials and a verified sender domain; do not substitute the project owner’s sign-in inbox without agreement.
- Enable Lovable Cloud to save private contact submissions, so messages remain available if email sending fails. Allow no public reading, updating or deleting of messages.
- Validate all fields on the server, use the visitor’s validated address as Reply-To, prevent duplicate clicks, use idempotency and a hidden spam-trap field.
- Because the repeat-sender question was skipped, do not implement a custom sender limit. That part waits for explicit approval of the nonstandard approach; it is not claimed as complete.
- Show sending progress, a truthful success state only after Resend accepts the send, and clear failure/retry states. Provider acceptance is not proof of inbox arrival; verify delivery separately before claiming it.
- If credentials or a verified sender are unavailable, complete the interface and secure integration points but clearly state sending is not configured. Never simulate a successful email.
- Footer: “Built with curiosity, code & a little bit of chaos 🐈”, navigation, social-link placeholders, back-to-top and Mitzu.

### 7. Accessibility, performance and verification

- Check desktop, laptop, tablet and mobile layouts, navigation, all section anchors, project links, pending-file controls and mailbox states.
- Check keyboard navigation, visible focus, accessible control names, contrast and reduced-motion behavior.
- Lazy-load heavy 3D assets, cap rendering cost, stop offscreen animation work and provide a polished non-WebGL fallback. Load primary text without waiting for 3D.
- Add small tests for contact validation, duplicate handling and Mitzu’s safe movement rules.
- Test a contact submission, confirm its private stored copy, check Resend’s send result and distinguish accepted sending from actual inbox delivery. Remove only the test submission.
- Confirm no private email or credentials are present in the client output. Fix build and runtime errors before declaring completion.

## Technical details

- Organize section content separately from presentation so missing assets can be replaced without changing layouts.
- Separate the 3D scene, avatar slot and persistent Mitzu controller. Keep animation state out of per-frame React renders.
- Keep secure Resend calls and destination configuration in server-only code; use the connected service’s verified authentication mode.
- Store only the contact fields, submission identifier, creation timestamp and necessary delivery status in Lovable Cloud. No sign-in system or public inbox is needed.
- Do not add an AI chat feature or model calls: the brief requests a portfolio, not a runtime AI product.

## Inputs and approvals still needed

- Resend connection and a verified sender domain before live mailbox sending can be confirmed.
- Optional explicit approval for custom repeat-sender limiting; otherwise it remains omitted.
- Real CV, certificates, project images, social/GitHub links and missing project details. Use transparent pending states until supplied.
- A rigged avatar or cat model is optional for a later replacement, not required for the illustrated-avatar and multi-state-character approach above.