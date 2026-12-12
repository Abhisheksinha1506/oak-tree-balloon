// Icon interface (WALK/LOOK/TALK/USE + inventory), dialog trees with
// questions, item combine, save/load, Tabby the cat, "first chapter"
// scope. Gameplay invented in the recovered fiction's spirit.

(function (root) {
'use strict';

// Scenes: id, name, palette, hotspots. Hotspot: id,label,rect(x,y,w,h
// in 0..1 screen fractions), look/talk/use handlers keyed in sim.
const SCENES = {
  street: {
    name: 'Maple Street',
    sky: ['#7a4a6a', '#d88a5a'], ground: '#3a2c22',
    hotspots: [
      { id: 'tabby', label: 'Tabby', x: 0.62, y: 0.55, w: 0.16, h: 0.3 },
      { id: 'door', label: 'Front Door', x: 0.08, y: 0.3, w: 0.14, h: 0.5 },
      { id: 'hydrant', label: 'Hydrant', x: 0.3, y: 0.62, w: 0.08, h: 0.22 },
      { id: 'sign', label: 'For Sale Sign', x: 0.44, y: 0.4, w: 0.1, h: 0.4 },
    ],
  },
  living: {
    name: 'Living Room',
    sky: ['#2a2030', '#4a3644'], ground: '#33261c',
    hotspots: [
      { id: 'sofa', label: 'Sofa', x: 0.15, y: 0.5, w: 0.22, h: 0.32 },
      { id: 'tv', label: 'Television', x: 0.45, y: 0.25, w: 0.2, h: 0.22 },
      { id: 'window', label: 'Window', x: 0.75, y: 0.15, w: 0.16, h: 0.35 },
      { id: 'door_kitchen', label: 'Kitchen Door', x: 0.85, y: 0.4, w: 0.1, h: 0.45 },
      { id: 'door_bed', label: 'Upstairs Door', x: 0.05, y: 0.4, w: 0.1, h: 0.45 },
      { id: 'door_garden', label: 'Garden Door', x: 0.5, y: 0.72, w: 0.12, h: 0.24 },
    ],
  },
  kitchen: {
    name: 'Kitchen',
    sky: ['#3a3226', '#5a4a34'], ground: '#3c3226',
    hotspots: [
      { id: 'fridge', label: 'Refrigerator', x: 0.1, y: 0.25, w: 0.16, h: 0.55 },
      { id: 'counter', label: 'Counter', x: 0.4, y: 0.55, w: 0.35, h: 0.25 },
      { id: 'stove', label: 'Stove', x: 0.78, y: 0.4, w: 0.15, h: 0.4 },
      { id: 'door_living', label: 'Back to Living Room', x: 0.9, y: 0.45, w: 0.08, h: 0.4 },
    ],
  },
  bedroom: {
    name: 'Bedroom',
    sky: ['#242030', '#3c3450'], ground: '#2c2430',
    hotspots: [
      { id: 'bed', label: 'Bed', x: 0.15, y: 0.5, w: 0.24, h: 0.34 },
      { id: 'toybox', label: 'Toy Box', x: 0.5, y: 0.6, w: 0.16, h: 0.22 },
      { id: 'poster', label: 'Rocket Poster', x: 0.78, y: 0.18, w: 0.14, h: 0.3 },
      { id: 'door_living2', label: 'Downstairs', x: 0.92, y: 0.45, w: 0.07, h: 0.4 },
    ],
  },
  backyard: {
    name: 'Backyard',
    sky: ['#1c2c3a', '#4a5a3a'], ground: '#2c3a24',
    hotspots: [
      { id: 'tree', label: 'Old Oak', x: 0.6, y: 0.2, w: 0.2, h: 0.5 },
      { id: 'balloon', label: 'Red Balloon', x: 0.8, y: 0.35, w: 0.08, h: 0.2 },
      { id: 'shed', label: 'Shed', x: 0.1, y: 0.4, w: 0.2, h: 0.4 },
      { id: 'gate', label: 'Garden Gate', x: 0.45, y: 0.35, w: 0.1, h: 0.45 },
      { id: 'door_house', label: 'Back to House', x: 0.88, y: 0.5, w: 0.1, h: 0.4 },
    ],
  },
};

// Items
const ITEMS = {
  hotdog:   { name: 'Hot Dog',          desc: 'A warm hot dog. Tabby might like it.' },
  fish:     { name: 'Tinned Fish',      desc: 'Cat food, technically. Tabby disagrees.' },
  deluxe:   { name: 'Deluxe Hot Dog',   desc: 'Hot dog + ketchup. A masterpiece.' },
  book:     { name: 'Dusty Book',      desc: '"Biscuit and the Stolen Moon". A kids book.' },
  key:      { name: 'Brass Key',        desc: 'Small brass key. Fits something upstairs.' },
  balloon:  { name: 'Red Balloon',      desc: 'Biscuit\'s balloon, caught in the oak.' },
  sandwich: { name: 'Sandwich',         desc: 'Lunch, forgotten since morning.' },
};

// combine pairs: [itemA, itemB] -> result
const COMBINES = [
  ['hotdog', 'fish', 'deluxe'],   // weird but funny — actually let's do hotdog+ketchup? keep fish+hotdog = deluxe? rename below
];
// fix: better combine — hotdog + sandwich? Let's define properly:
COMBINES.length = 0;
COMBINES.push(['hotdog', 'sandwich', 'deluxe']); // "deluxe" = hot dog with sandwich? eh
// simpler real combine: book + ??? — keep ONE combine that makes sense:
COMBINES.length = 0;
COMBINES.push(['fish', 'hotdog', 'deluxe']);   // Tabby\'s favorite surf-and-turf? fine, it's a demo

const ICONS = ['walk', 'look', 'talk', 'use'];

root.LM_DATA = { SCENES, ITEMS, COMBINES, ICONS };
})(typeof window !== 'undefined' ? window : globalThis);
