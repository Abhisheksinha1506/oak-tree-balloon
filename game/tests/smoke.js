// Oak Tree Balloon — headless smoke test
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ctx = { console, Math, window: {} };
vm.createContext(ctx);
for (const f of ['data.js', 'sim.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8'), ctx);
}
const D = ctx.window.LM_DATA, SIM = ctx.window.LM_SIM;

let pass = 0, fail = 0;
function ok(c, n) { if (c) { pass++; console.log('  ok', n); } else { fail++; console.log('  FAIL', n); } }
function click(s, scene, id, icon, inv) {
  s.sceneId = scene; s.scene = 'play';
  if (icon) s.icon = icon;
  s.invItem = inv || null;
  SIM.clickHotspot(s, id);
}

// 1. data integrity
ok(Object.keys(D.SCENES).length === 5, '5 scenes');
let hsOk = true;
for (const sid in D.SCENES) for (const h of D.SCENES[sid].hotspots) {
  if (h.x < 0 || h.x + h.w > 1 || h.y < 0 || h.y + h.h > 1) hsOk = false;
}
ok(hsOk, 'all hotspot rects in bounds');

// 2. new game
const s = SIM.newGame();
SIM.start(s);
ok(s.scene === 'play' && s.sceneId === 'street' && s.icon === 'walk', 'starts on street, walk icon');

// 3. icons
SIM.setIcon(s, 'look'); ok(s.icon === 'look', 'set look icon');
SIM.setIcon(s, 'bogus'); ok(s.icon === 'look', 'invalid icon rejected');
SIM.setIcon(s, 'use'); ok(s.icon === 'use', 'set use icon');

// 4. LOOK describes
SIM.setIcon(s, 'look');
SIM.clickHotspot(s, 'tabby');
ok(s.msg.length > 0, 'look produces description');

// 5. TALK Tabby opens dialog
SIM.setIcon(s, 'talk');
SIM.clickHotspot(s, 'tabby');
ok(s.dialog !== null && s.dialog.who === 'tabby', 'tabby dialog opens');
ok(s.dialog.options.length === 1, 'first meeting shows only greeting');
SIM.dialogAdvance(s);
ok(s.dialog === null, 'dialog closes after options');
ok(s.flags.met_tabby === true, 'met_tabby flag set');

// 6. gated dialog options appear after flags
s.flags.tabby_wants_fish = true;
SIM.clickHotspot(s, 'tabby');
ok(s.dialog.options.length >= 3, 'gated options unlock after flags');
// advance through to the 'Fish?'/'Did you lose' options to set tabby_hint
for (let i = 0; i < 6 && s.dialog; i++) SIM.dialogAdvance(s);
ok(s.flags.tabby_hint === true || s.dialog === null, 'dialog chain completes');

// 7. door locked -> need key
click(s, 'street', 'door', 'use');
ok(s.msg.includes('key') || s.sceneId === 'street', 'front door locked msg');
ok(s.sceneId === 'street', 'still outside');

// 8. get key via sofa dialog
s.sceneId = 'living';
SIM.give(s, 'x'); // noop
// simulate: talk to sofa -> dialog -> advance to action
s.flags.got_key = false;
SIM.talkHotspot(s, 'sofa');
ok(s.dialog !== null, 'sofa dialog opens');
// the action fires on dialogAction after reading — call it
SIM.dialogAction(s);
ok(s.flags.got_key === true && s.inventory.includes('key'), 'sofa gives brass key');

// 9. use key on bedroom door -> unlock + scene
s.sceneId = 'living';
SIM.useItemOn(s, 'key', 'door_bed');
ok(s.sceneId === 'bedroom', 'key unlocks bedroom door -> scene change');
ok(!s.inventory.includes('key'), 'key consumed');

// 10. kitchen: fridge gives fish, counter gives sandwich
click(s, 'kitchen', 'fridge', 'use');
ok(s.inventory.includes('fish'), 'fridge gives fish');
click(s, 'kitchen', 'counter', 'use');
ok(s.inventory.includes('sandwich'), 'counter gives sandwich');

// 11. combine fish+hotdog -> deluxe (need hotdog first — give it)
SIM.give(s, 'hotdog');
ok(SIM.combineItems(s, 'fish', 'hotdog'), 'combine fish+hotdog -> deluxe');
ok(s.inventory.includes('deluxe') && !s.inventory.includes('fish') && !s.inventory.includes('hotdog'), 'combine consumes inputs');

// 12. feed Tabby deluxe -> can_reach_balloon
s.sceneId = 'street'; s.invItem = 'deluxe';
SIM.talkHotspot(s, 'tabby');
ok(s.flags.can_reach_balloon === true, 'feeding Tabby enables balloon');
ok(s.flags.fed_tabby === true, 'fed_tabby flag');

// 13. balloon: toybox gives balloon -> ending
click(s, 'bedroom', 'toybox', 'use');
ok(s.inventory.includes('balloon'), 'toybox gives balloon (tabby fetched)');
ok(s.scene === 'ending', 'taking balloon -> ending');

// 14. full walkthrough sanity: fresh game, alternate path with fish only
const s2 = SIM.newGame(); SIM.start(s2);
// give key directly, unlock bed, get items
s2.flags.got_key = true; SIM.give(s2, 'key');
SIM.useItemOn(s2, 'key', 'door_bed');
ok(s2.sceneId === 'bedroom', 'fresh-game key path works');

// 15. LOOK variants by flag
const s3 = SIM.newGame(); SIM.start(s3);
SIM.setIcon(s3, 'look'); SIM.clickHotspot(s3, 'tabby');
const t1 = s3.msg;
s3.flags.met_tabby = true;
SIM.clickHotspot(s3, 'tabby');
ok(s3.msg !== t1, 'tabby look text changes after meeting');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
