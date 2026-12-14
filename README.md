<p align="center">
  <img src="favicon.svg" alt="Snowdrop Learning logo" width="96" height="96">
</p>

<h1 align="center">Snowdrop Learning</h1>

<p align="center">
  A free teaching toolbox for Singapore MOE Maths, Science and Computing, from P1 to JC2 (H1 and H2 A-Level).
</p>

<p align="center">
  <a href="https://snowdrop-learning.netlify.app"><b>Open the toolbox</b></a> ·
  <a href="https://snowdrop-learning.netlify.app/tutor/">Tutor and student sign-in</a> ·
  <a href="https://github.com/lumieexy/snowdrop">Source on GitHub</a>
</p>

---

## What it is

Snowdrop Learning is a website for tuition teachers and their students. Its front page is a toolbox of 83 interactive tools to open on a projector, a laptop or an iPad. Anyone can use them for free, with no account.

- **Maths:** place value, fractions, bar models, column methods, factor trees, algebra tiles, inequalities, simultaneous equations, quadratics, graphs, trigonometry, nets of solids, bearings, pie charts, standard form, statistics and more.
- **Science:** circuits, motion, waves, light, moments, the electromagnetic spectrum, radioactivity, heating curves, particles, atoms and the periodic table, bonding, electrolysis, separation techniques, rates, cells, the human body, plants, microscopes and quadrat sampling.
- **Computing:** a Python lab, binary, logic gates, algorithms, flowcharts, pixels and file size, and spreadsheet formulas.
- **JC (A-Level):** 3D vectors, lines and planes; sequences and series; graph transformations; circular motion and gravitation; simple harmonic motion; energetics with Hess and Born–Haber cycles; chemical equilibrium; VSEPR shapes; mitosis and meiosis; DNA to protein; complex numbers; the normal distribution and hypothesis tests; the photoelectric effect and energy levels; electrochemical cells; integration areas and volumes; slope fields for differential equations; the binomial distribution; correlation and regression; electric fields; electromagnetic induction; binding energy; titration curves; an organic reaction map; transition-metal colours; chi-squared tests; Hardy–Weinberg and natural selection.
- **Computing (JC):** data structures (stacks, queues, linked lists, binary trees); a recursion tracer; Big O timing; hash tables; a SQL playground; IP addressing and packets; encryption and password hashing.
- **Rules:** Fleming's left- and right-hand rules, the grip rule and Lenz's law; order of operations, divisibility, indices, angle rules, surds and circle properties; solubility, the reactivity series, oxidation states and the tests for ions and gases; DNA base pairing, surface area to volume, osmosis, energy in food chains and inheritance ratios.
- **Labs:** a Physics lab (vernier and micrometer, pendulum, Hooke's law, density, moments, heat capacity, refraction, critical angle, speed of sound, I–V graphs), a Chemistry lab (gas, cation and anion tests, titration, preparing salts, rates, chromatography), a Biology lab (food tests, enzymes, osmosis, photosynthesis, transpiration, respiration) and a Circuit lab with resistors. Teachers can switch on experimental errors for students to spot.
- **Classroom:** flashcards, a timer, a name picker, a group maker, dice and spinners, a team scoreboard, exit tickets, a whiteboard and a quiz battle.

## Teaching with it

- **Classroom mode** fills the screen and hides the teacher's own panel, such as the flashcard answers or the class list. Students see only the tool.
- **Mini player** shrinks a tool into a small window you can drag and resize, and keeps it running while you use the rest of the site.
- **Pop out** (Chrome or Edge on a computer) opens a tool in its own always-on-top window. You can move it anywhere, even onto a projector screen.
- **Slides:** any pre-made lesson or lesson plan becomes a slide deck to present full screen, or to download as a PowerPoint.
- **Flashcards:** 56 kinds of picture cards across Maths, Science, Physics, Chemistry, Biology, Computing and JC (read a clock or vernier calipers, name a part of the heart, find a gradient, name a logic gate, read an Argand diagram and more), or fill in a front and a back for each card, or make a deck from the lessons, your lesson plans or your question bank once signed in.

## For tutors, students and the owner

Signing in adds tabs to the toolbox page:

- **Tutors:** lesson settings, a question bank, students, homework and worksheets, and lesson plans.
- **Students:** their homework.
- **The owner:** the pre-made lesson plans, lesson sharing with tutors, every tutor's lesson plans, an accounts list of everyone who has signed up (with their students and the homework they have given), their own students, homework and question bank, and the feedback visitors send.

## How it is built

- **Toolbox:** plain HTML, CSS and JavaScript with no build step. Each tool is one file in `tools/`.
- **Sign-in area:** React and Vite, in `tutor-app/`.
- **Accounts and data:** [Convex](https://www.convex.dev), in `convex/`.
- **Hosting:** [Netlify](https://www.netlify.com).

```powershell
node test.js
```

```powershell
python build.py <output folder>
```
