# Build Plan — Oak Tree Balloon

## Source
- Help docs: icon verbs (walk/look/talk/use/pick/work), right-click icon cycling, inventory + item combining, dialog questions, Escape to skip
- Changes.txt (Sept 2001): options F1, inventory remove, save/load quirks

## design
- 5 scenes: street, living room, kitchen, bedroom, backyard
- 4 icon verbs + inventory panel + item combining
- Dialog trees with flag-gated options
- Puzzle chain: key (sofa dialog) -> bedroom door -> fish/hotdog -> deluxe -> feed Tabby -> balloon in toybox -> ending
- Pure-JS sim (headless-testable), canvas renderer

## Build commands
test: node game/tests/smoke.js
smoke: node game/tests/smoke.js
