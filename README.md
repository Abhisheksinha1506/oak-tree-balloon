# Oak Tree Balloon

![Concept art: Ned and his cat Biscuit plan how to rescue a red balloon snagged high in the backyard oak.](docs/concept-art.svg)

Point-and-click adventure: a boy and his talking cat try to get a red balloon out of an old oak.

> Inspired by an older game. It is not affiliated with or endorsed by that game's creators or rights holders.

**Play it:** https://oak-tree-balloon.vercel.app

![oak-tree-balloon Architecture](docs/architecture.svg)

<details>
<summary>Technical Architecture &amp; Audit Flowchart (Mermaid)</summary>

```mermaid
flowchart TB
    subgraph Entry["1. Entry & Interface (JavaScript/HTML)"]
        UI["render.js, sim.js"]
    end
    subgraph Core["2. Audited Code Modules"]
        Logic["resize, begin, rect, door"]
    end
    subgraph Data["3. State, Assets & Integrations"]
        Store["Stripe"]
        Audit["[AUDIT] No CI/CD workflow (.github/workflows)"]
    end
    UI -->|"Invokes / Events"| Logic
    Logic -->|"Reads / Writes"| Store
    Logic -.->|"Audit Finding"| Audit
```

</details>

## Features

- **Five connected scenes** — street, living room, kitchen, bedroom, and backyard, each with multiple clickable hotspots.
- **Inventory system** — pick up items, select them, and use them on hotspots; the brass key opens the locked bedroom door.
- **Item combining** — fish combined with a hotdog produces a deluxe feast, which Tabby requires.
- **Branching dialog** — Tabby's conversation tree grows as story flags are set; some questions only unlock after meeting her or feeding her.
- **Flag-driven state** — the sim tracks story flags that change Look descriptions, gate dialog options, and unlock the ending.
- **Headless testability** — all game logic lives in a pure-JS simulation with no DOM dependencies, exercised by a 29-assertion Node smoke test.

## How to Play / Controls

- **Click** a hotspot to interact with the active verb.
- **Icon bar** (top of screen): Walk, Look, Talk, Use — or press **1–4**.
- **Escape** clears the selected item or returns to the Walk verb.
- **Inventory** (right panel): click an item to select it, then click a hotspot to use it on that hotspot.

### The verbs

Every hotspot responds differently depending on the selected verb:

- **Walk** — moves Ned toward the hotspot (or simply acknowledges it).
- **Look** — returns a descriptive line about what Ned sees. Descriptions change as story flags are set.
- **Talk** — opens a dialog tree. Lines advance with clicks or Enter; Escape skips.
- **Use** — applies the default action: doors open, items are picked up, locked doors report that they need a key. If an inventory item is selected, it is used on the hotspot instead.

## Getting Started / Run

```bash
# open directly
open game/index.html

# or serve the folder
python3 -m http.server
# then visit http://localhost:8000/game/
```

## Verification

```bash
node game/tests/smoke.js   # 29 passed, 0 failed
```

The smoke test runs the entire puzzle chain programmatically — verb selection, hotspot responses across all five scenes, dialog gating, inventory, item combining, the key-door chain, feeding Tabby, and the ending — so regressions in any mechanic are caught immediately.

## Game Content

### Walkthrough

1. On the street, **Talk** to Tabby to meet Biscuit.
2. Enter the house through the front door into the living room.
3. **Talk** to the sofa — Ned finds a brass key under the cushion.
4. Select the key in your inventory and **Use** it on the upstairs door to enter the bedroom.
5. In the kitchen, take the **fish** from the fridge and the **sandwich** from the counter. Combine fish with a hotdog to make a **deluxe feast**.
6. Select the deluxe feast and **Talk** to Tabby — she eats happily and story flags update.
7. Return to the bedroom and open the **toybox** — Tabby has fetched the red balloon from the tall oak tree.
8. Taking the balloon triggers the ending.

## Project Structure

| File | Purpose |
|---|---|
| `game/js/data.js` | Scene definitions, hotspot rectangles, items, dialog trees, combine recipes |
| `game/js/sim.js` | Pure-JS game simulation — all logic, no DOM dependencies |
| `game/js/render.js` | Canvas renderer — scenes, icon bar, inventory panel, dialog box, message line |
| `game/js/game.js` | Shell — input handling, mouse/keyboard, animation loop |
| `game/tests/smoke.js` | Headless Node test — 29 assertions covering the full game |
| `docs/` | Build plan, playtest notes, known issues |
| `wiki/` | Source project, mechanics, scenes, characters, build documentation |

## Roadmap / Known Issues

- The demo's full quest chain is condensed into a single representative puzzle path.

## Credits

- Code, art and text in this repository: the project author, with AI assistance.

## License

MIT, see [LICENSE](LICENSE). It covers this project's own code, art and text.
