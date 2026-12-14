export const SCHOOL_ORDER = [
  "restoration", "electric", "pyromancy", "frost", "necromancy",
  "arcane", "nature", "wind", "earth", "shadow",
  "light", "blood", "poison", "temporal", "void"
];

export const SCHOOLS = {
  restoration: "Restoration",
  electric: "Electric",
  pyromancy: "Pyromancy",
  frost: "Frost",
  necromancy: "Necromancy",
  arcane: "Arcane",
  nature: "Nature",
  wind: "Wind",
  earth: "Earth",
  shadow: "Shadow",
  light: "Light",
  blood: "Blood",
  poison: "Poison",
  temporal: "Temporal",
  void: "Void"
};

// A spell = { id, name, school, tier, mana, type, value }
// Types: heal_self, heal_aoe, regen, cleanse, damage_single, damage_aoe,
// strike, blast, dot, slow, freeze, shield, speed, jump, invis, teleport,
// summon, flash, pull, chain
const NAMES = {
  restoration: ["Mend", "Soothe", "Cure", "Renew", "Vigor", "Balm", "Aid", "Salve", "Relief", "Comfort", "Restore", "Revive", "Sanctify", "Consecrate", "Divine Mending", "Greater Cure", "Radiant Renewal", "Sacred Vigor", "Blessed Recovery", "Miracle of Life"],
  electric: ["Spark", "Jolt", "Zap", "Bolt", "Charge", "Shock", "Voltage", "Arc", "Thunder", "Storm Bolt", "Lightning Lance", "Storm Call", "Chain Lightning", "Thunderclap", "Electrocute", "Ion Storm", "Skyfire", "Maelstrom", "Judgement Bolt", "Wrath of the Storm"],
  pyromancy: ["Ember", "Flame", "Ignite", "Firebolt", "Cinder", "Scorch", "Blaze", "Sear", "Fireball", "Flame Wave", "Meteor", "Combust", "Immolate", "Firestorm", "Hellfire", "Inferno", "Pyre", "Cataclysm", "Solar Flare", "Phoenix Wrath"],
  frost: ["Chill", "Frostbite", "Ice Shard", "Glacial Spike", "Freeze", "Icicle", "Snow Burst", "Hail", "Frost Nova", "Ice Wall", "Blizzard", "Permafrost", "Glacier", "Winter's Grasp", "Absolute Zero", "Avalanche", "Ice Age", "Frozen Cataclysm", "Rime Storm", "Heart of Winter"],
  necromancy: ["Shadow Touch", "Wither", "Grave Bolt", "Soul Drain", "Bone Spear", "Corpse Chill", "Death Grip", "Cursed Wail", "Soul Siphon", "Ritual of Rot", "Grave Storm", "Plague of Death", "Unholy Blight", "Reaper's Call", "Spirit Harvest", "Doom", "Necrotic Eruption", "Final Rites", "Death's Embrace", "Dominion of Souls"],
  arcane: ["Missile", "Barrage", "Focus", "Rune Burst", "Arcane Orb", "Mana Bolt", "Sigil", "Prism", "Arcane Blast", "Runic Storm", "Mana Surge", "Arcane Nova", "Spellweave", "Rift Lance", "Arcane Cataclysm", "Mana Tempest", "Prismatic Ruin", "Astral Flare", "Arcane Judgment", "Omniblast"],
  nature: ["Thorn", "Vine Whip", "Root", "Bramble", "Leaf Dart", "Bloom", "Thornburst", "Wild Growth", "Nature's Grasp", "Grove Slam", "Entangle", "Forest Wrath", "Seeding Storm", "Verdant Nova", "Bark Blast", "Ancient Roots", "World Tree Wrath", "Gaia's Fury", "Overgrowth", "Wild Requiem"],
  wind: ["Gust", "Breeze", "Whirl", "Air Slash", "Cyclone", "Tailwind", "Updraft", "Tempest", "Wind Blade", "Tornado", "Hurricane", "Zephyr Strike", "Skyfall", "Storm Wall", "Air Nova", "Eye of the Storm", "Vortex", "Squall", "Sky Sunder", "Ultima Gale"],
  earth: ["Pebble", "Stone Shot", "Rock Throw", "Boulder", "Quake", "Sand Blast", "Stone Nova", "Ground Slam", "Terra Lance", "Landslide", "Fissure", "Mountain Call", "Gravel Storm", "Tremor", "Magma Rock", "Colossus Fist", "Titan Quake", "Continental Rift", "Gaia's Hammer", "Tectonic Wrath"],
  shadow: ["Shade Bolt", "Dark Dart", "Umbral Cut", "Blackout", "Night Slash", "Creeping Dark", "Shadow Nova", "Void Slash", "Eclipse", "Umbral Storm", "Nightfall", "Dark Maelstrom", "Shade Chain", "Black Star", "Umbra Blast", "Silhouette Ruin", "Midnight Nova", "Dark Requiem", "Night Eternal", "Shroud of Nothing"],
  light: ["Glimmer", "Ray", "Radiant Bolt", "Halo", "Sun Dart", "Beam", "Luminance", "Dawn Strike", "Holy Nova", "Sunburst", "Light Lance", "Daybreak", "Solar Crown", "Divine Ray", "Aurora", "Seraph Blast", "Light Everlasting", "Celestial Judgment", "Sun Requiem", "Dawn Eternal"],
  blood: ["Leech", "Blood Dart", "Drain", "Hemorrhage", "Crimson Slash", "Vital Siphon", "Blood Lance", "Red Nova", "Exsanguinate", "Crimson Storm", "Scarlet Chain", "Vampire's Kiss", "Blood Tempest", "Arterial Ruin", "Crimson Cataclysm", "Sanguine Halo", "Life Steal", "Blood Eternal", "Carnage", "Elixir of Ruin"],
  poison: ["Toxin", "Venom Spit", "Blight", "Contagion", "Acid Spray", "Toxic Dart", "Venom Nova", "Plague Bolt", "Miasma", "Pandemic", "Rot Cloud", "Venom Tempest", "Corrosive Chain", "Lethal Brew", "Toxic Requiem", "Plague Eternal", "Virulent Ruin", "Serpent's Wrath", "Bio Cataclysm", "Blight Eternal"],
  temporal: ["Haste", "Slow", "Tick", "Chrono Bolt", "Rewind", "Stutter", "Time Dart", "Clock Strike", "Time Nova", "Chrono Chain", "Hour Hand", "Time Tempest", "Paradox", "Second Skin", "Chrono Ruin", "Time Eternal", "Aeon Blast", "Century Strike", "Eternity Nova", "Master of Hours"],
  void: ["Null", "Void Dart", "Collapse", "Rift Bite", "Nothing", "Devour", "Void Nova", "Rift Storm", "Nullify", "Event Horizon", "Void Chain", "Entropy", "Singularity", "Void Tempest", "Null Eternal", "Collapse Requiem", "Unmaking", "Void Eternal", "Beyond", "The Last Word"]
};

const TEMPLATES = [
  // tier 1-4: simple single / self
  { type: "damage_single", mana: t => 5 + t, value: t => 4 + t * 3, tag: "basic bolt" },
  { type: "damage_single", mana: t => 6 + t, value: t => 5 + t * 3, tag: "aimed shot" },
  { type: "heal_self", mana: t => 8, value: t => 4 + t * 4, tag: null },
  { type: "strike", mana: t => 10 + t * 2, value: t => 6 + t * 3, tag: null },
  // tier 5-8: utility & control
  { type: "damage_aoe", mana: t => 14 + t, value: t => 8 + t * 2, tag: "radius 4 blast" },
  { type: "dot", mana: t => 12 + t, value: t => 3 + t, tag: "damage over time" },
  { type: "slow", mana: t => 10 + t, value: t => Math.min(80, 30 + t * 5), tag: "slow effect" },
  { type: "speed", mana: t => 8 + t, value: t => 20 + t * 4, tag: "speed boost (ticks)" },
  { type: "shield", mana: t => 12 + t, value: t => 2 + t * 4, tag: "absorption (seconds)" },
  { type: "jump", mana: t => 8 + t, value: t => 30 + t * 5, tag: "jump boost (ticks)" },
  // tier 9-12: heavy
  { type: "strike", mana: t => 18 + t * 2, value: t => 10 + t * 3, tag: "call from the sky" },
  { type: "chain", mana: t => 20 + t * 2, value: t => 7 + t * 2, tag: "jumps to nearby foes" },
  { type: "pull", mana: t => 16 + t, value: t => 3 + Math.floor(t / 3), tag: "drag target closer" },
  { type: "damage_aoe", mana: t => 24 + t, value: t => 12 + t * 2, tag: "radius 5 blast" },
  { type: "teleport", mana: t => 10 + t, value: t => 10 + t * 5, tag: "blink forward" },
  { type: "invis", mana: t => 14 + t, value: t => 5 + t, tag: "invisibility (seconds)" },
  { type: "regen", mana: t => 16 + t, value: t => 3 + Math.floor(t / 2), tag: "regeneration (seconds)" },
  { type: "freeze", mana: t => 14 + t, value: t => 2 + Math.floor(t / 3), tag: "freeze target (seconds)" },
  { type: "summon", mana: t => 22 + t * 2, value: t => 20 + t * 4, tag: "ally for a short time" },
  { type: "flash", mana: t => 6, value: t => 2, tag: "blinding flash" }
];

function numToWords(n) {
  const w = ["Zero","One","Two","Three","Four","Five","Six","Seven","Eight","Nine","Ten","Eleven","Twelve","Thirteen","Fourteen","Fifteen","Sixteen","Seventeen","Eighteen","Nineteen","Twenty"];
  return w[n] || String(n);
}

export function getAllSpells() {
  const spells = [];
  let idNum = 1;
  for (const school of SCHOOL_ORDER) {
    const names = NAMES[school];
    for (let tier = 1; tier <= 20; tier++) {
      const tpl = TEMPLATES[tier - 1];
      spells.push({
        id: "bwm:" + school + "_" + tier,
        name: numToWords(tier) + " " + names[tier - 1],
        school,
        tier,
        mana: tpl.mana(tier),
        type: tpl.type,
        value: tpl.value(tier),
        desc: tpl.tag
      });
    }
  }
  return spells;
}

export const SPELL_COUNT = SCHOOL_ORDER.length * 20;

export const SCHOOL_SPELLS = SCHOOL_ORDER.map(school => ({
  school,
  label: SCHOOLS[school],
  spells: getAllSpells().filter(sp => sp.school === school)
}));
