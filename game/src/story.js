// story.js — the mystery of Marrow Bay: flags, puzzle logic, and every line
// Elin and Old Tomas say. Puzzles solve from the story, not by combining
// everything with everything.
import { Dialogue } from './dialogue.js';
import { Inventory } from './inventory.js';
import { AudioFX } from './audio.js';

export const Story = {
  metTomas: false,
  chestOpen: false,
  lanternFixed: false,
  lanternLit: false,
  won: false,
  clicks: 0,
  startTime: Date.now(),

  reset() {
    this.metTomas = false; this.chestOpen = false;
    this.lanternFixed = false; this.lanternLit = false; this.won = false;
    this.clicks = 0; this.startTime = Date.now();
  },
  get elapsedSec() { return Math.floor((Date.now() - this.startTime) / 1000); },

  intro() {
    Dialogue.sayMany([
      ['Elin, keeper of Marrow Bay', 'The storm took the light an hour ago. If the beam stays dark, the ships will find the rocks instead of the harbour.'],
      ['Elin, keeper of Marrow Bay', 'The lantern’s lens is cracked, and Tomas — God rest him — hid the spare somewhere in this room. I have to find it.'],
    ]);
  },

  // Called when Elin arrives at a hotspot. `item` is the selected inventory
  // item id, or null for a plain click.
  act(id, item) {
    switch (id) {
      case 'portrait': return this.examinePortrait();
      case 'chest': return this.useChest(item);
      case 'lantern': return this.useLantern(item);
      case 'window': return this.examineWindow();
      case 'fireplace': return this.examineFireplace();
      case 'door': return this.useDoor();
      default: return false;
    }
  },

  examinePortrait() {
    if (!this.metTomas) {
      this.metTomas = true;
      Dialogue.sayMany([
        ['Old Tomas', '“If the light ever dies, girl, the spare lens is where I kept my secrets — under lock and key, in the old sea-chest.”'],
        ['Elin, keeper of Marrow Bay', 'The sea-chest. Of course. Tomas never threw anything away — and he never lost a key either.'],
      ]);
    } else {
      Dialogue.say('Old Tomas', 'His painted eyes seem to follow the lantern. “Under lock and key,” he always said.');
    }
    return true;
  },

  useChest(item) {
    if (this.chestOpen) {
      Dialogue.say('Elin, keeper of Marrow Bay', 'Empty now, save for the smell of salt and old rope.');
      return true;
    }
    if (item === 'key') {
      this.chestOpen = true;
      Inventory.remove('key');
      Inventory.add('lens');
      AudioFX.unlock();
      Dialogue.sayMany([
        ['Elin, keeper of Marrow Bay', 'The brass key turns — and there it is, wrapped in oilcloth: Tomas’s spare glass lens, still perfect.'],
        ['Elin, keeper of Marrow Bay', 'One lens, one lantern. Now to fit it before the next ship rounds the point.'],
      ]);
      return true;
    }
    AudioFX.denied();
    Dialogue.say('Elin, keeper of Marrow Bay',
      this.metTomas
        ? 'Locked tight. The brass key on my ring should fit it — Tomas’s key, for Tomas’s chest.'
        : 'Locked tight. Whatever Tomas hid in there, he meant it to stay hidden.');
    return true;
  },

  useLantern(item) {
    if (this.lanternLit) {
      Dialogue.say('Elin, keeper of Marrow Bay', 'The beam is burning steady. Marrow Bay can see again.');
      return true;
    }
    if (item === 'lens') {
      if (!this.lanternFixed) {
        this.lanternFixed = true;
        Inventory.remove('lens');
        AudioFX.pickup();
        Dialogue.say('Elin, keeper of Marrow Bay', 'The spare lens seats into the frame with a soft click. The lantern is whole again — it only needs a flame.');
        return true;
      }
    }
    if (!this.lanternFixed) {
      AudioFX.denied();
      Dialogue.say('Elin, keeper of Marrow Bay', 'The lens is cracked clean through. Lighting it now would scatter the beam — I need a whole glass first.');
      return true;
    }
    // fixed but unlit: light it
    this.lanternLit = true;
    AudioFX.fanfare();
    Dialogue.sayMany([
      ['Elin, keeper of Marrow Bay', 'A match from my apron, a breath held — and the lamp catches. The beam swings out over the storm like a held hand.'],
      ['Elin, keeper of Marrow Bay', 'The lamp room is open to me now. Time to tend the light properly.'],
    ]);
    return true;
  },

  examineWindow() {
    if (this.lanternLit) {
      Dialogue.say('Elin, keeper of Marrow Bay', 'The beam cuts through the rain now. Somewhere out there, a captain breathes easier.');
    } else {
      AudioFX.thunder();
      Dialogue.say('Elin, keeper of Marrow Bay', 'Rain hammers the glass and the sea is black as pitch. Without the light, no ship can find the harbour mouth.');
    }
    return true;
  },

  examineFireplace() {
    Dialogue.say('Elin, keeper of Marrow Bay',
      this.lanternLit
        ? 'The fire has caught at last. The cottage is warm, and so is the light.'
        : 'Cold ash. I let the fire die while I worried over the lantern — the room can wait; the light cannot.');
    return true;
  },

  useDoor() {
    if (!this.lanternLit) {
      AudioFX.denied();
      Dialogue.say('Elin, keeper of Marrow Bay', 'The lamp-room door is barred from inside while the lamp is dark. Tomas’s rule: never climb to a dead light.');
      return true;
    }
    this.won = true;
    AudioFX.fanfare();
    return true;
  },

  // Reading an inventory item directly.
  readItem(id) {
    this.clicks++;
    if (id === 'letter') {
      Dialogue.sayMany([
        ['Torn Letter — in Tomas’s hand', '“Elin — if you are reading this, the light has failed and I am gone. The spare lens is in the chest. The key never left your ring. Trust the beam.”'],
        ['Elin, keeper of Marrow Bay', 'He knew. He always knew. All right, Tomas — the beam it is.'],
      ]);
    } else if (id === 'key') {
      Dialogue.say('Elin, keeper of Marrow Bay', 'My brass key, warm from my pocket. Tomas cut it himself, for the chest he never opened twice.');
    } else if (id === 'lens') {
      Dialogue.say('Elin, keeper of Marrow Bay', 'The spare lens — thick glass, ground by hand, without a flaw. Tomas kept it oiled and wrapped like a child.');
    }
    return true;
  },
};
