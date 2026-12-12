// Oak Tree Balloon (demo) — simulation core
// Point-and-click adventure engine: scenes, icon modes (walk/look/
// talk/use), hotspots, dialog trees, inventory + combine, flags.
// Headless-testable: all state in one object, no DOM.

(function (root) {
'use strict';
const D = root.LM_DATA;
const { SCENES, ITEMS, COMBINES, ICONS } = D;

function newGame() {
  return {
    scene: 'title',          // title | play | ending
    sceneId: 'street',
    icon: 'walk',            // walk|look|talk|use
    invItem: null,           // selected inventory item id or null
    inventory: [],
    flags: {},
    dialog: null,            // {speaker, text, options[], idx}
    msg: '', msgT: 0,
    time: 0,
    visited: {},
  };
}

function start(s) {
  s.scene = 'play';
  s.sceneId = 'street';
  say(s, 'Oak Tree Balloon — Demo (Chapter 1)', 4);
}

function say(s, text, dur) { s.msg = text; s.msgT = dur || 3; }

function scene(s) { return SCENES[s.sceneId]; }
function hotspot(s, id) { return scene(s).hotspots.find(h => h.id === id); }

function hasItem(s, id) { return s.inventory.includes(id); }
function give(s, id) {
  if (!hasItem(s, id)) s.inventory.push(id);
}
function take(s, id) {
  const i = s.inventory.indexOf(id);
  if (i >= 0) s.inventory.splice(i, 1);
}

function setIcon(s, icon) {
  if (ICONS.includes(icon)) s.icon = icon;
}
function selectInv(s, id) {
  s.invItem = s.invItem === id ? null : id;
}

// dialog tree: each entry {q, a, once?, requiresFlag?, setsFlag?}
const DIALOGS = {
  tabby: [
    { q: 'Hello, Tabby!', a: 'Mrow! (She flicks her tail.)', once: 'met_tabby' },
    { q: 'What do you want?', a: 'Mrow mrow! (She stares at the kitchen window.)', requiresFlag: 'met_tabby' },
    { q: 'Fish?', a: 'MRRRROWWW! (Excited purring.)', requiresFlag: 'met_tabby', setsFlag: 'tabby_wants_fish' },
    { q: 'Did you lose something?', a: 'Mrow! (She points her nose at the oak tree outside.)', requiresFlag: 'tabby_wants_fish', setsFlag: 'tabby_hint' },
  ],
  sofa: [
    { q: 'Search the sofa.', a: 'Dust, a remote, and... a brass key! You take it.', setsFlag: 'has_key_hint', action: 'give_key' },
  ],
};

function openDialog(s, who) {
  const tree = DIALOGS[who];
  if (!tree) { say(s, 'Nothing to say here.', 2); return; }
  const options = tree.filter(d => !d.requiresFlag || s.flags[d.requiresFlag]);
  s.dialog = { who, options, idx: 0, shown: {} };
  showOption(s);
}

function showOption(s) {
  const d = s.dialog;
  const opt = d.options[d.idx];
  s.dialog.text = opt.a;
  d.shown[opt.q] = true;
  // effects apply when the line is shown (read = happened)
  if (opt.action === 'give_key' && !s.flags.got_key) {
    s.flags.got_key = true;
    give(s, 'key');
  }
  if (opt.setsFlag) s.flags[opt.setsFlag] = true;
  if (opt.once) s.flags[opt.once] = true;
}

function dialogAdvance(s) {
  const d = s.dialog;
  if (!d) return;
  d.idx++;
  if (d.idx >= d.options.length) { s.dialog = null; return; }
  showOption(s);
}

// apply deferred action after dialog line is read
function dialogAction(s) {
  const d = s.dialog;
  if (!d) return;
  const opt = d.options[d.idx];
  if (opt.action === 'give_key' && !s.flags.got_key) {
    s.flags.got_key = true;
    give(s, 'key');
  }
  if (opt.setsFlag) s.flags[opt.setsFlag] = true;
  if (opt.once) s.flags[opt.once] = true;
}

// LOOK text per hotspot (with flag variants)
function lookText(s, id) {
  const L = {
    tabby: s.flags.met_tabby ? 'Tabby watches you with green eyes.' : 'A fat orange cat. She stares at you.',
    door: 'The front door. Locked tight — Ned lost the key again.',
    hydrant: 'A fire hydrant. Painted over many times.',
    sign: '"FOR SALE" — the neighbors keep asking about the house.',
    sofa: 'A comfy sofa. Something glints underneath.',
    tv: 'The TV is off. The rabbit ears are dusty.',
    window: 'Rain on the window. The streetlight flickers.',
    door_kitchen: 'The kitchen. Smells like last night\'s dinner.',
    door_bed: 'Upstairs. The stairs creak.',
    fridge: s.flags.fridge_open ? 'An empty fridge. Just condiments.' : 'A humming refrigerator.',
    counter: 'Crumbs and a forgotten sandwich.',
    stove: 'Four burners. One is slightly crooked.',
    door_living: 'Back to the living room.',
    bed: 'Ned\'s bed. The sheets are bumpy.',
    toybox: 'A toy box. Something red glints inside.',
    poster: 'A rocket poster. Ned wants to be an astronaut.',
    door_living2: 'Back downstairs.',
    tree: 'An old oak. Something red is tangled in the branches.',
    balloon: 'A red balloon — Biscuit\'s! It drifted up here.',
    shed: 'A dusty shed. Locked.',
    gate: 'The garden gate. It sticks.',
  };
  return L[id] || 'Nothing special.';
}

// USE on hotspot (no item selected)
function useHotspot(s, id) {
  switch (id) {
    case 'door':
      if (s.flags.door_unlocked) { goScene(s, 'living'); return; }
      say(s, 'Locked. You need the brass key.', 2.5);
      break;
    case 'door_kitchen': goScene(s, 'kitchen'); break;
    case 'door_bed':
      if (s.flags.got_key) { goScene(s, 'bedroom'); break; }
      say(s, 'The door is stuck. Maybe the key under the sofa helps.', 2.5);
      break;
    case 'door_living': case 'door_living2': goScene(s, 'living'); break;
    case 'door_garden': goScene(s, 'backyard'); break;
    case 'door_house': goScene(s, 'living'); break;
    case 'fridge':
      if (!s.flags.fridge_open) {
        s.flags.fridge_open = true;
        if (!hasItem(s, 'fish')) { give(s, 'fish'); say(s, 'Inside: a tinned fish. Tabby food!', 3); }
        else say(s, 'Just condiments now.', 2);
      } else say(s, 'Empty fridge.', 2);
      break;
    case 'counter':
      if (!hasItem(s, 'sandwich')) { give(s, 'sandwich'); say(s, 'A forgotten sandwich. Lunch!', 2.5); }
      else say(s, 'Just crumbs.', 2);
      break;
    case 'sofa':
      if (!s.flags.got_key) { s.flags.sofa_searched = true; say(s, 'You should TALK to the sofa. Maybe it has something to say.', 3); }
      else say(s, 'Nothing but dust now.', 2);
      break;
    case 'toybox':
      if (!hasItem(s, 'balloon') && s.flags.can_reach_balloon) {
        give(s, 'balloon'); s.flags.got_balloon = true;
        say(s, 'Tabby left something in the toy box — the red balloon! Biscuit will love this!', 3);
        s.scene = 'ending';
      } else if (s.flags.can_reach_balloon) {
        say(s, 'The toy box is empty now.', 2);
      } else {
        say(s, 'A toy box full of blocks and stuffed animals.', 2.5);
      }
      break;
    case 'tree':
      if (hasItem(s, 'balloon')) { say(s, 'The balloon is already yours.', 2); break; }
      if (s.flags.tabby_wants_fish && hasItem(s, 'fish')) {
        s.flags.can_reach_balloon = true;
        say(s, 'Tabby meows — she\'ll hold something for you. Check the toy box!', 3);
      } else {
        say(s, 'The balloon is tangled too high to reach.', 2.5);
      }
      break;
    case 'balloon':
      say(s, "The balloon sways in the oak. Tabby could reach it — if she'd fetch it for you.", 3);
      break;
    case 'shed': say(s, 'Locked tight.', 2); break;
    case 'gate': say(s, 'The gate squeaks but won\'t budge.', 2); break;
    case 'stove': say(s, 'The stove is cold.', 2); break;
    case 'window': say(s, 'Rain streaks the glass.', 2); break;
    case 'poster': say(s, 'An astronaut poster. Ned touches it gently.', 2); break;
    case 'bed': say(s, 'Ned\'s bed. Bumpy sheets.', 2); break;
    case 'tv': say(s, 'Static snow on the dead channel.', 2); break;
    case 'hydrant': say(s, 'A fire hydrant.', 2); break;
    case 'sign': say(s, 'FOR SALE. The house has been empty for years.', 2); break;
    default: say(s, 'Nothing happens.', 2);
  }
}

// TALK on hotspot
function talkHotspot(s, id) {
  if (id === 'tabby') {
    if (s.invItem === 'fish' || s.invItem === 'deluxe') {
      // feed Tabby
      take(s, s.invItem);
      s.flags.fed_tabby = true;
      s.flags.tabby_wants_fish = false;
      s.flags.can_reach_balloon = true;
      s.flags.tabby_met_balloon = true;
      s.invItem = null;
      say(s, 'Tabby devours it instantly and meows proudly — she\'ll hold something for you. Check the toy box!', 4);
      return;
    }
    openDialog(s, 'tabby');
    return;
  }
  if (id === 'sofa' && !s.flags.got_key) {
    openDialog(s, 'sofa');
    return;
  }
  const quips = {
    door: '"Open up!" — no answer.', hydrant: 'The hydrant doesn\'t talk.',
    sign: 'The sign doesn\'t answer.', fridge: 'The fridge hums.',
    counter: 'The counter stays silent.', stove: 'The stove is cold.',
    bed: 'The bed creaks.', toybox: 'The toy box rattles.',
    poster: 'The poster smiles at you.', window: 'The window fogs.',
    tree: 'The tree rustles.', balloon: 'The balloon squeaks!',
    shed: 'The shed is silent.', gate: 'The gate creaks.', tv: 'Static.',
  };
  say(s, quips[id] || 'Nothing to say.', 2.5);
}

// USE with inventory item on hotspot
function useItemOn(s, itemId, hotspotId) {
  // combos first
  for (const [a, b, res] of COMBINES) {
    if ((itemId === a && hotspotId === null) || false) {}
  }
  if (itemId === 'hotdog' && hotspotId === 'tabby') {
    take(s, 'hotdog'); s.flags.fed_tabby = true; s.flags.can_reach_balloon = true;
    say(s, 'Tabby snatches the hot dog and meows — she\'ll hold something for you. Check the toy box!', 4);
    return true;
  }
  if (itemId === 'fish' && hotspotId === 'tabby') {
    take(s, 'fish'); s.flags.fed_tabby = true; s.flags.can_reach_balloon = true;
    say(s, 'Tabby devours the fish and meows proudly — check the toy box!', 4);
    return true;
  }
  if (itemId === 'deluxe' && hotspotId === 'tabby') {
    take(s, 'deluxe'); s.flags.fed_tabby = true; s.flags.can_reach_balloon = true;
    say(s, 'Tabby loses her mind over the deluxe dog. Toy box!', 4);
    return true;
  }
  if (itemId === 'book' && hotspotId === 'poster') {
    say(s, 'You compare the book cover to the poster. Same rocket!', 3);
    return true;
  }
  if (itemId === 'key' && hotspotId === 'door_bed') {
    take(s, 'key'); s.flags.door_unlocked = true;
    goScene(s, 'bedroom');
    return true;
  }
  return false;
}

// item-on-item combine (inventory UI)
function combineItems(s, a, b) {
  for (const [x, y, res] of COMBINES) {
    if ((a === x && b === y) || (a === y && b === x)) {
      take(s, a); take(s, b); give(s, res);
      say(s, `Combined into: ${ITEMS[res].name}.`, 3);
      return true;
    }
  }
  return false;
}

function goScene(s, id) {
  s.sceneId = id;
  s.visited[id] = true;
  s.invItem = null;
  say(s, SCENES[id].name, 2);
}

// main click dispatch: icon mode + optional invItem + hotspot id
function clickHotspot(s, hotspotId) {
  if (s.scene !== 'play') return;
  const h = hotspot(s, hotspotId);
  if (!h) return;
  if (s.invItem) {
    const ok = useItemOn(s, s.invItem, hotspotId);
    if (!ok) say(s, `Nothing happens with ${ITEMS[s.invItem].name} here.`, 2);
    else s.invItem = null;
    return;
  }
  if (s.icon === 'walk') {
    // walk = move Ned near hotspot then look
    s.playerX = h.x; s.playerY = h.y + h.h * 0.5;
    say(s, `Ned walks to the ${h.label}.`, 1.5);
  } else if (s.icon === 'look') {
    say(s, lookText(s, hotspotId), 3.5);
  } else if (s.icon === 'talk') {
    talkHotspot(s, hotspotId);
  } else if (s.icon === 'use') {
    useHotspot(s, hotspotId);
  }
}

function update(s, dt) {
  if (s.scene === 'play' || s.scene === 'title') s.time += dt;
  if (s.msgT > 0) s.msgT -= dt;
}

root.LM_SIM = { newGame, start, update, setIcon, selectInv, clickHotspot,
  openDialog, dialogAdvance, dialogAction, combineItems, give, take,
  hasItem, scene, hotspot, say, goScene, useHotspot, talkHotspot, lookText, useItemOn };
})(typeof window !== 'undefined' ? window : globalThis);
