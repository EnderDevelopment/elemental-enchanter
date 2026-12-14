import { world, system } from "@minecraft/server";
import { SCHOOLS, SCHOOL_ORDER, getAllSpells, SCHOOL_SPELLS } from "./spells.js";
import { castSpell, getMana, getSpell, regenMana } from "./magic.js";
import { BRANCHES, parseData, saveData, getPlayerBonus } from "./skill_tree.js";
import { QUESTS } from "./quests_data.js";

const WAND_ID = "minecraft:stick";
const NPC_TAG = "bwm_npc";
const MENU_TITLE = "§5§lBegin With Magic";

// ---------- NPC spawning: one Quest Master near each new player's spawn ----------
system.runTimeout(() => {
  for (const p of world.getAllPlayers()) {
    const spawned = world.getDynamicProperty("bwm:npc:" + p.id);
    if (spawned) continue;
    world.setDynamicProperty("bwm:npc:" + p.id, true);
    try {
      const loc = p.location;
      p.dimension.spawnEntity("bwm:quest_master", { x: loc.x + 3, y: loc.y, z: loc.z + 3 });
      send(p, "§5A §dQuest Master§5 has arrived nearby. Interact with them to take quests and unlock spells.");
    } catch (e) { /* dimension not ready yet */ }
  }
}, 60);

world.afterEvents.entitySpawn.subscribe(ev => {
  if (ev.entity && ev.entity.typeId === "bwm:quest_master") {
    try { ev.entity.nameTag = "§dQuest Master"; } catch (e) {}
  }
});

// ---------- Quest state helpers ----------
function getQuestState(player, questId) {
  const d = parseData(player);
  return d.quests[questId] || null; // null | "active" | {progress} | "done"
}

function activeQuestOf(player) {
  const d = parseData(player);
  return d.activeQuest || null;
}

function startQuest(player, quest) {
  const d = parseData(player);
  if (d.quests[quest.id] === "done") { send(player, "§7You already completed §f" + quest.title + "§7."); return; }
  d.activeQuest = { id: quest.id, progress: 0 };
  d.quests[quest.id] = { progress: 0 };
  saveData(player, d);
  send(player, "§6Quest accepted: §f" + quest.title);
  send(player, "§7" + quest.desc);
}

function questObjectiveText(q) {
  return q.kind === "kill"
    ? "Slay " + q.count + " " + q.target.replace("minecraft:", "") + (q.count > 1 ? "s" : "")
    : "Bring " + q.count + " " + q.item.replace("minecraft:", "").replace(/_/g, " ");
}

function completeQuest(player, quest) {
  const d = parseData(player);
  d.quests[quest.id] = "done";
  d.activeQuest = null;
  d.points = (d.points || 0) + quest.rewardPoints;
  d.questsDone = (d.questsDone || 0) + 1;
  saveData(player, d);
  send(player, "§aQuest complete: §f" + quest.title);
  send(player, "§a+" + quest.rewardPoints + " skill point(s) and a " + (SCHOOLS[quest.rewardSpellSchool] || quest.rewardSpellSchool) + " spell unlocked!");
  unlockSchoolSpell(player, quest.rewardSpellSchool);
}

function unlockSchoolSpell(player, school) {
  const list = SCHOOL_SPELLS[school] || [];
  const d = parseData(player);
  const owned = new Set(d.unlocked);
  for (const s of list) {
    if (!owned.has(s.id)) {
      d.unlocked.push(s.id);
      send(player, "§5New spell: §f" + s.name + " §7(T" + s.tier + ", " + s.mana + " mana)");
      break;
    }
  }
  saveData(player, d);
}

function countItem(player, itemId) {
  const inv = player.getComponent("minecraft:inventory");
  if (!inv || !inv.container) return 0;
  let n = 0;
  for (let i = 0; i < inv.container.size; i++) {
    const it = inv.container.getItem(i);
    if (it && it.typeId === itemId) n += it.amount;
  }
  return n;
}

function removeItems(player, itemId, amount) {
  const inv = player.getComponent("minecraft:inventory");
  if (!inv || !inv.container) return false;
  let left = amount;
  for (let i = 0; i < inv.container.size && left > 0; i++) {
    const it = inv.container.getItem(i);
    if (it && it.typeId === itemId) {
      const take = Math.min(it.amount, left);
      if (take === it.amount) inv.container.setItem(i, undefined);
      else { it.amount = it.amount - take; inv.container.setItem(i, it); }
      left -= take;
    }
  }
  return left === 0;
}

// ---------- Kill / interact tracking ----------
world.afterEvents.entityDie.subscribe(ev => {
  const dead = ev.deadEntity;
  const killer = ev.damageSource && ev.damageSource.damagingEntity;
  if (!killer || killer.typeId !== "minecraft:player") return;
  const d = parseData(killer);
  const aq = d.activeQuest;
  if (!aq) return;
  const q = QUESTS.find(x => x.id === aq.id);
  if (!q || q.kind !== "kill") return;
  if (dead.typeId !== q.target) return;
  aq.progress++;
  d.quests[q.id] = { progress: aq.progress };
  send(killer, "§7Progress: §f" + aq.progress + "/" + q.count + " §7— " + questObjectiveText(q));
  if (aq.progress >= q.count) completeQuest(killer, q);
  else saveData(killer, d);
});

// ---------- Interaction: NPC quest menu / wand cast ----------
world.afterEvents.playerInteractWithEntity.subscribe(ev => {
  const player = ev.player;
  const target = ev.target;

  if (target && target.typeId === "bwm:quest_master") {
    system.run(() => showQuestMenu(player));
    return;
  }

  const item = ev.itemStack;
  if (item && item.typeId === WAND_ID) {
    system.run(() => {
      const spellId = world.getDynamicProperty("bwm:selected:" + player.id);
      if (!spellId) { send(player, "§7Hold §fempty hand + sneak + interact with a block§7 (or use §d!spells§7) to select a spell first."); return; }
      const spell = getSpell(spellId);
      if (!spell) { send(player, "§cSelected spell no longer exists."); return; }
      // raycast for a target entity up to 12 blocks
      let hit = null;
      try {
        const hits = player.getEntitiesFromViewDirection({ maxDistance: 12 });
        if (hits.length > 0) hit = hits[0].entity;
      } catch (e) {}
      castSpell(player, spellId, hit, m => send(player, m));
    });
  }
});

world.beforeEvents.playerBreakBlock.subscribe(ev => {
  // Sneak + interact on a block with empty hand opens the spell menu (use after-event instead)
});

world.afterEvents.playerPlaceBlock.subscribe(ev => {
  const player = ev.player;
  const sneak = player.isSneaking;
  if (!sneak) return;
  const inv = player.getComponent("minecraft:inventory");
  const held = inv.container && inv.container.getItem(player.selectedSlotIndex);
  if (held && held.typeId === WAND_ID) {
    system.run(() => showSpellMenu(player));
  }
});

// ---------- Menus (chat-action based, no UI forms) ----------
function showQuestMenu(player) {
  const d = parseData(player);
  const aq = d.activeQuest;
  send(player, MENU_TITLE + " §8— Quest Master");
  if (aq) {
    const q = QUESTS.find(x => x.id === aq.id);
    if (q) {
      if (q.kind === "collect") {
        const have = countItem(player, q.item);
        send(player, "§6Active: §f" + q.title + " §7(" + have + "/" + q.count + " " + q.item.replace("minecraft:", "").replace(/_/g, " ") + ")");
        if (have >= q.count) {
          if (removeItems(player, q.item, q.count)) {
            completeQuest(player, q);
          } else send(player, "§cCould not take the items.");
        } else {
          send(player, "§7" + questObjectiveText(q) + ". Come back when you have them all.");
        }
        return;
      } else {
        send(player, "§6Active: §f" + q.title + " §7(" + aq.progress + "/" + q.count + ") — " + questObjectiveText(q));
        send(player, "§7Finish it to earn " + q.rewardPoints + " point(s).");
        return;
      }
    }
  }
  send(player, "§7Available quests (use §d!quest <number>§7 to accept):");
  QUESTS.forEach((q, i) => {
    const done = d.quests[q.id] === "done";
    send(player, (done ? "§8✔ " : "§e" + (i + 1) + ". ") + "§f" + q.title + (done ? "" : " §7— " + questObjectiveText(q) + " §8(" + q.rewardPoints + "p)"));
  });
  send(player, "§7" + d.questsDone + " quest(s) done. Skill points: §a" + (d.points || 0));
}

function showSpellMenu(player) {
  const d = parseData(player);
  send(player, MENU_TITLE + " §8— Your Spellbook §7(" + d.unlocked.length + "/300 unlocked)");
  if (d.unlocked.length === 0) {
    send(player, "§7No spells yet. Complete quests with the §dQuest Master§7 to unlock spells and earn skill points.");
    return;
  }
  const mana = getMana(player);
  send(player, "§9Mana: " + Math.floor(mana.have) + "/" + mana.max);
  let n = 1;
  for (const id of d.unlocked) {
    const s = getSpell(id);
    if (s) send(player, "§b" + n + ". §f" + s.name + " §7[T" + s.tier + " " + SCHOOLS[s.school] + " | " + s.mana + " mana]");
    n++;
  }
  send(player, "§7Select with §d!cast <number>§7, then interact with the wand in hand.");
}

function showTreeMenu(player) {
  const d = parseData(player);
  const b = getPlayerBonus(player);
  send(player, MENU_TITLE + " §8— Skill Tree §7(points: §a" + (d.points || 0) + "§7)");
  BRANCHES.forEach((br, i) => {
    const lvl = d.tree[br.id] || 0;
    const next = lvl < 5 ? br.levels[lvl] : null;
    send(player, "§d" + (i + 1) + ". " + br.name + " §7Lv " + lvl + "/5 — " + br.desc +
      (next !== null ? " §8(next: +" + next + " — cost 1p, §d!skill " + (i + 1) + "§8)" : " §8(maxed)"));
  });
  send(player, "§7Your bonuses: +" + b.damagePct + "% damage, +" + b.bonusMana + " mana, -" + b.cooldownPct + "% pacing");
}

// ---------- Chat commands ----------
world.beforeEvents.chatSend.subscribe(ev => {
  const msg = ev.message.trim();
  const player = ev.sender;
  if (!msg.startsWith("!")) return;
  ev.cancel = true;
  system.run(() => {
    const d = parseData(player);
    const [cmd, arg] = msg.split(/\s+/);

    if (cmd === "!spells") { showSpellMenu(player); return; }

    if (cmd === "!quest") {
      if (!arg) { showQuestMenu(player); return; }
      const idx = parseInt(arg, 10) - 1;
      if (isNaN(idx) || idx < 0 || idx >= QUESTS.length) { send(player, "§cUsage: !quest <1-" + QUESTS.length + ">"); return; }
      startQuest(player, QUESTS[idx]);
      return;
    }

    if (cmd === "!tree") { showTreeMenu(player); return; }

    if (cmd === "!skill") {
      const idx = parseInt(arg, 10) - 1;
      if (isNaN(idx) || idx < 0 || idx >= BRANCHES.length) { send(player, "§cUsage: !skill <1-3>"); return; }
      const br = BRANCHES[idx];
      const lvl = d.tree[br.id] || 0;
      if (lvl >= 5) { send(player, "§7" + br.name + " is already maxed."); return; }
      if ((d.points || 0) < 1) { send(player, "§cNot enough skill points. Complete quests first."); return; }
      d.points--;
      d.tree[br.id] = lvl + 1;
      saveData(player, d);
      send(player, "§a" + br.name + " is now level " + (lvl + 1) + ". §7(+" + br.levels[lvl] + ")");
      return;
    }

    if (cmd === "!cast") {
      const idx = parseInt(arg, 10);
      const id = d.unlocked[idx - 1];
      const s = id ? getSpell(id) : null;
      if (!s) { send(player, "§cUsage: !cast <number from !spells>"); return; }
      world.setDynamicProperty("bwm:selected:" + player.id, s.id);
      send(player, "§5Selected: §f" + s.name + " §7— interact with your wand (stick) to cast.");
      return;
    }

    if (cmd === "!schools") {
      send(player, MENU_TITLE + " §8— 15 Schools of Magic");
      SCHOOL_ORDER.forEach(s => {
        const list = SCHOOL_SPELLS[s] || [];
        const have = list.filter(x => d.unlocked.includes(x.id)).length;
        send(player, "§d" + SCHOOLS[s] + " §7— " + have + "/" + list.length + " spells known");
      });
      return;
    }

    if (cmd === "!mana") {
      const m = getMana(player);
      send(player, "§9Mana: " + Math.floor(m.have) + "/" + m.max);
      return;
    }

    send(player, "§7Commands: §d!spells !cast <n> !quest [n] !tree !skill <n> !schools !mana");
  });
});

// ---------- Mana regeneration ----------
system.runInterval(() => regenMana(), 20);

// ---------- Survival guard: quest masters defend themselves ----------
world.afterEvents.entityHurt.subscribe(ev => {
  const ent = ev.hurtEntity;
  if (!ent || ent.typeId !== "bwm:quest_master") return;
  if (Math.random() < 0.5) {
    try { ent.dimension.spawnParticle("minecraft:villager_angry", ent.location); } catch (e) {}
  }
});

send(world, "§5§lBegin With Magic §r§7loaded — 300 spells, quests and a skill tree. Talk to the Quest Master!");
function send(to, msg) { try { to.sendMessage(msg); } catch (e) {} }
