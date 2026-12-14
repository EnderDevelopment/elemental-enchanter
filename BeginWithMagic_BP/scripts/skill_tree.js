import { world } from "@minecraft/server";

// Skill tree: a player ranks up by earning skill points from quests and XP levels.
// Levels 1..5 per branch. Points come from quest turn-ins; 1 level = 1 point per branch.

export const BRANCHES = [
  {
    id: "power",
    name: "Power",
    desc: "Higher spell damage",
    levels: [10, 20, 30, 40, 50] // % damage bonus per level
  },
  {
    id: "mana",
    name: "Mana",
    desc: "Larger mana pool",
    levels: [20, 40, 60, 80, 100] // extra max mana per level
  },
  {
    id: "swift",
    name: "Swift Casting",
    desc: "Shorter cooldowns",
    levels: [5, 10, 15, 20, 25] // % cooldown reduction per level
  }
];

export function ensurePlayerData(player) {
  const key = "bwm:data";
  let data = world.getDynamicProperty(key + ":" + player.id);
  if (typeof data !== "string") {
    data = JSON.stringify({
      unlocked: [], // spell ids
      points: 0,
      totalSpent: 0,
      tree: { power: 0, mana: 0, swift: 0 },
      quests: {}, // questId -> "done" or "cd:<time>"
      questsDone: 0
    });
  }
  return data;
}

export function setData(player, dataStr) {
  world.setDynamicProperty("bwm:data:" + player.id, dataStr);
}

export function parseData(player) {
  return JSON.parse(ensurePlayerData(player));
}

export function saveData(player, data) {
  setData(player, JSON.stringify(data));
}

export function getPlayerBonus(player) {
  const d = parseData(player);
  const power = d.tree.power || 0;
  const mana = d.tree.mana || 0;
  const swift = d.tree.swift || 0;
  return {
    damagePct: power > 0 ? BRANCHES[0].levels[power - 1] : 0,
    bonusMana: mana > 0 ? BRANCHES[1].levels[mana - 1] : 0,
    cooldownPct: swift > 0 ? BRANCHES[2].levels[swift - 1] : 0,
    questsDone: d.questsDone || 0
  };
}
