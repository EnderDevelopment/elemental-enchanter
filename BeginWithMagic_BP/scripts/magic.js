import { world, system, EntityDamageCause } from "@minecraft/server";
import { getAllSpells, SCHOOLS, SCHOOL_ORDER } from "./spells.js";
import { getPlayerBonus } from "./skill_tree.js";

const ALL = getAllSpells();
const SPELL_BY_ID = new Map(ALL.map(s => [s.id, s]));

const EFFECT_MAP = {
  slow: { effect: "slowness", amplifier: 2 },
  speed: { effect: "speed", amplifier: 2 },
  jump: { effect: "jump_boost", amplifier: 2 },
  invis: { effect: "invisibility", amplifier: 0 },
  regen: { effect: "regeneration", amplifier: 1 },
  shield: { effect: "absorption", amplifier: 2 }
};

export function registerSpells(player) {
  // Player data holds unlock list; spells.js exposes all
  return ALL;
}

export function getSpellsFor(player) {
  const dataStr = world.getDynamicProperty("bwm:data:" + player.id);
  const data = dataStr ? JSON.parse(dataStr) : { unlocked: [] };
  return data.unlocked.map(id => SPELL_BY_ID.get(id)).filter(Boolean);
}

export function getSpell(id) { return SPELL_BY_ID.get(id); }

function drawParticles(player, school) {
  try {
    const loc = player.location;
    const dim = player.dimension;
    const names = {
      pyromancy: "minecraft:basic_flame_particle",
      frost: "minecraft:snowflake_particle",
      electric: "minecraft:sparkler_emitter",
      shadow: "minecraft:large_explosion",
      nature: "minecraft:villager_happy",
      light: "minecraft:endrod",
      void: "minecraft:portal_particle"
    };
    const p = names[school] || "minecraft:villager_happy";
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        dim.spawnParticle(p, { x: loc.x + dx, y: loc.y + 1.2, z: loc.z + dz });
      }
    }
  } catch (e) { /* particles unsupported on this version */ }
}

export function castSpell(player, spellId, target, sendMessage) {
  const spell = SPELL_BY_ID.get(spellId);
  if (!spell) return false;
  const bonus = getPlayerBonus(player);

  const value = spell.type === "damage_single" || spell.type === "damage_aoe" || spell.type === "strike" || spell.type === "dot" || spell.type === "chain"
    ? Math.floor(spell.value * (1 + bonus.damagePct / 100))
    : spell.value;
  const mana = spell.mana;

  // Simple cooldown with mana as the pacing resource
  if (!consumeMana(player, mana)) {
    sendMessage("§cNot enough mana (" + mana + " needed). §7Regen " + 5 + "/tick. Rest at a campfire concept pending; slow natural regen.");
    return false;
  }

  drawParticles(player, spell.school);

  switch (spell.type) {
    case "heal_self": {
      const h = player.getComponent("minecraft:health");
      if (h) h.setCurrentValue(Math.min(h.effectiveMax, h.currentValue + value));
      sendMessage("§a" + spell.name + " heals you for " + value + ".");
      break;
    }
    case "damage_single":
    case "strike": {
      const t = target;
      if (t) {
        t.applyDamage(value, { cause: EntityDamageCause.entityAttack, damagingEntity: player });
        sendMessage("§e" + spell.name + " hits " + (t.nameTag || "target") + " for " + value + ".");
      } else {
        sendMessage("§7" + spell.name + " finds no target — aim at a mob.");
      }
      break;
    }
    case "damage_aoe": {
      const loc = player.location;
      const dim = player.dimension;
      const radius = spell.tier > 8 ? 5 : 4;
      let hits = 0;
      for (const e of dim.getEntities({ location: loc, maxDistance: radius })) {
        if (e.id === player.id) continue;
        if (e.typeId.startsWith("minecraft:") && ["minecraft:player","minecraft:item","minecraft:xp_orb","minecraft:painting","minecraft:armor_stand"].includes(e.typeId)) continue;
        e.applyDamage(value, { cause: EntityDamageCause.entityAttack, damagingEntity: player });
        hits++;
      }
      sendMessage("§e" + spell.name + " blasts " + hits + " target(s) for " + value + " (radius " + radius + ").");
      break;
    }
    case "dot": {
      if (target) {
        target.applyDamage(value, { cause: EntityDamageCause.entityAttack, damagingEntity: player });
        try { target.addEffect("wither", 100, { amplifier: 1 }); } catch (e) {}
        sendMessage("§e" + spell.name + " afflicts the target (" + value + " + lingering wither).");
      } else sendMessage("§7" + spell.name + " needs a target.");
      break;
    }
    case "chain": {
      const loc = player.location;
      let count = 0;
      for (const e of player.dimension.getEntities({ location: loc, maxDistance: 8 })) {
        if (e.id === player.id) continue;
        if (["minecraft:player","minecraft:item","minecraft:xp_orb"].includes(e.typeId)) continue;
        if (count >= 3) break;
        e.applyDamage(value, { cause: EntityDamageCause.entityAttack, damagingEntity: player });
        count++;
      }
      sendMessage("§b" + spell.name + " chains to " + count + " target(s) for " + value + " each.");
      break;
    }
    case "slow": case "speed": case "jump": case "invis": case "regen": case "shield": {
      const eff = EFFECT_MAP[spell.type];
      const dur = spell.type === "slow" ? 100 : value * 20;
      try { player.addEffect(eff.effect, dur, { amplifier: eff.amplifier }); } catch (e) {}
      sendMessage("§9" + spell.name + ": " + eff.effect + " for " + Math.round(dur / 20) + "s.");
      break;
    }
    case "freeze": {
      if (target) {
        try { target.addEffect("slowness", value * 20, { amplifier: 5 }); } catch (e) {}
        try { target.addEffect("weakness", value * 20, { amplifier: 1 }); } catch (e) {}
        sendMessage("§b" + spell.name + " freezes the target for " + value + "s.");
      } else sendMessage("§7" + spell.name + " needs a target.");
      break;
    }
    case "summon": {
      try {
        const loc = player.location;
        const ent = player.dimension.spawnEntity("minecraft:iron_golem", {
          x: loc.x + 2, y: loc.y, z: loc.z
        });
        sendMessage("§d" + spell.name + " summons an ally for ~" + value + "s.");
        system.runTimeout(() => {
          try { if (ent.isValid()) ent.kill(); } catch (e) {}
        }, value * 20);
      } catch (e) {
        sendMessage("§cSummon failed in this dimension.");
      }
      break;
    }
    case "teleport": {
      try {
        const dir = player.getViewDirection();
        const dist = value / 4;
        const loc = player.location;
        player.teleport({ x: loc.x + dir.x * dist, y: loc.y, z: loc.z + dir.z * dist });
        sendMessage("§b" + spell.name + ": you blink " + Math.round(dist) + " blocks.");
      } catch (e) {
        sendMessage("§cBlink failed.");
      }
      break;
    }
    case "flash": {
      try { player.dimension.spawnParticle("minecraft:large_explosion", player.location); } catch (e) {}
      sendMessage("§f" + spell.name + " flashes with blinding light.");
      break;
    }
    case "pull": {
      if (target) {
        try { target.applyKnockback(0, 0, 0, 1); } catch (e) {}
        sendMessage("§b" + spell.name + " drags the target.");
      } else sendMessage("§7" + spell.name + " needs a target.");
      break;
    }
    default:
      sendMessage("§7" + spell.name + " fizzles (unknown effect).");
      return false;
  }
  return true;
}

// --- mana system ---
function consumeMana(player, amount) {
  const cur = world.getDynamicProperty("bwm:mana:" + player.id);
  const max = 100 + getPlayerBonus(player).bonusMana;
  const have = typeof cur === "number" ? cur : max;
  if (have < amount) return false;
  world.setDynamicProperty("bwm:mana:" + player.id, have - amount);
  return true;
}

export function getMana(player) {
  const cur = world.getDynamicProperty("bwm:mana:" + player.id);
  const max = 100 + getPlayerBonus(player).bonusMana;
  return { have: typeof cur === "number" ? cur : max, max };
}

export function regenMana() {
  for (const p of world.getAllPlayers()) {
    const cur = world.getDynamicProperty("bwm:mana:" + p.id);
    const max = 100 + getPlayerBonus(p).bonusMana;
    const have = typeof cur === "number" ? cur : max;
    if (have < max) world.setDynamicProperty("bwm:mana:" + p.id, Math.min(max, have + 1));
  }
}

export function listSchools() { return SCHOOL_ORDER.map(s => SCHOOLS[s]); }
