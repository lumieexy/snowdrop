# Interactive tool format

Each tool is one file, `tools/<id>.js`, with no build step and no libraries other than the global `math` (math.js 12.4.2, already on the page). Children aged 7–16 use these on a projector, a laptop or a tablet.

Copy the shape of `../clock.js` and `../circuit.js`:

```js
(TT => {
  // Pure logic first, on TT, so checks/*.js can test it in node without a browser.
  TT.myLogic = (a, b) => ...;

  TT.tools['my-id'] = {
    name: 'Short name', subject: 'Maths' | 'Physics' | 'Chemistry' | 'Science' | 'Biology' | 'Computing' | 'English' | 'Chinese' | 'Study skills' | 'All subjects',
    level: 'P3–P6' | 'Sec 1–4' | ...,
    blurb: 'One sentence: what you do with it.',
    mount(el) {           // el is an empty <div>; build everything inside it
      el.innerHTML = `...`;
      const $ = id => el.querySelector('#' + id);
      ...
    }
  };
})(globalThis.TT = globalThis.TT || {});
```

## Rules

- **Nothing runs at load except definitions.** Only `mount(el)` touches the DOM, so `node` can `require` the file.
- **Ids:** prefix every element id with a short tool prefix (`fr-`, `pv-`) so tools never clash. Query inside `el` only.
- **Styling:** use the page's classes, which already handle light and dark themes:
  `split` (picture left, controls right; stacks on phones), `panel`, `panel wide`, `row` (wrapping flex row), `chips` + `chip` (preset buttons), `seg` (button group; set `aria-pressed="true"` on the chosen one), `card`, `big` (large result text), `ok` / `bad` (feedback colours), `note`, `facts` (list of readouts), `steps` (ordered working), `pri` (main button), `stepper` (label, −, value, + grid), `tile`, `scroll` (wrap wide tables), `mono`.
  CSS variables: `--bg`, `--ink`, `--soft` (light panel), `--line`, `--sun` (#ffcc29), `--blue`, `--red`, `--ok`, `--bad`.
  If you need more CSS, add ONE `<style>` element inside `el`, with every selector starting with a class unique to your tool (e.g. `.fr-…`).
- **Drawing:** SVG with `viewBox` and `width:100%` for diagrams; canvas only for heavy plotting (resolve colours with `getComputedStyle(el).color`). Fixed diagram colours are fine on a light `--soft` or white panel.
- **Touch:** dragging uses pointer events with `touch-action:none` on the drag surface. Every button ≥ 44 px tall (the page's button style does this). Labels on all inputs.
- **Open in a working state:** show a realistic example at once, never an empty tool.
- **Teach, not just show:** live readouts that explain the rule ("Each bulb gets the full 6 V because …"), and where it fits, a "Challenge" card with a random question, Check button and feedback, like the clock trainer.
- **Accuracy:** physics and chemistry values must be right (g = 10 N/kg as Singapore schools use, unless the syllabus says 9.81).
- **No** network calls, `eval`, `alert`/`prompt`, direct localStorage (use `TT.store`, and only for things the user typed or chose), or timers left running after the tool's element leaves the page (check `el.isConnected` in loops and stop).
- **Escape** any text a user types before putting it in HTML (`TT.esc`).
- **Check:** write `checks/<your-name>.js` with `assert` tests for your pure logic (see the bottom of `test.js` for style). `node test.js` from the `tuition-tools` folder must pass, and `node --check tools/<id>.js` for each file.
- **English and Chinese tools** use `langkit.js` (`TT.lang`): question banks by level band, drills, word tiles, dictation, planners and oral practice. Set `levels: true` and add search terms in `words`.
- **Courses:** if a tool does not suit every secondary course, add its id to the G2 or G3 list beside `TT.streamsOf` in `app.js`.
