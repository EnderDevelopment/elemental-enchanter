# Elemental Enchanter — Magic Add-On for Minecraft Bedrock

Elemental Enchanter is a Minecraft Bedrock Edition add-on that brings a full wand-based magic system into your worlds: it starts every player on a magical journey with a Quest Master NPC who hands out quests, a spellbook of 300 spells across 15 schools of magic (Restoration, Electric, Pyromancy, Frost, Necromancy, Arcane, Nature, Wind, Earth, Shadow, Light, Blood, Poison, Temporal and Void), a mana resource that regenerates over time, and a skill tree with three upgrade branches so you can shape your mage exactly the way you want.

## Install

1. Get the project as a `.mcaddon` file (the marketplace listing and the GitHub releases provide it).
2. Open the `.mcaddon` file with Minecraft Bedrock Edition — both the behavior pack and the resource pack are imported automatically.
3. Create or edit a world and activate both packs: the **Elemental Enchanter** behavior pack and the **Elemental Enchanter (Resources)** resource pack.
4. Make sure the experiment "Beta APIs" style scripting is allowed for your world if your game version asks for it, then start the world.

## Use

**Getting started**

- When you join a world, a **Quest Master** NPC spawns a few blocks near you and greets you. Quest Masters also spawn naturally on the surface in plains and taiga biomes, and they defend themselves against monsters. You can also spawn one with `/summon bwm:quest_master`.

**Quests and spell unlocks**

- Interact with a Quest Master to see the quest list. Accept a quest by typing `!quest <number>` in chat.
- Quests are of two kinds: **kill quests** (slay a number of a specific mob — progress is tracked automatically) and **collect quests** (bring items such as blaze rods, diamonds, ender pearls, glowstone dust, packed ice and more — the NPC takes them from your inventory when you have enough).
- Completing a quest rewards you with skill points and unlocks a new spell from the rewarded school of magic.

**Casting spells**

- Hold a **stick** as your wand. Interact with a block while sneaking with the wand in hand to open your spellbook in chat (or just type `!spells`).
- Type `!cast <number>` to select a spell, then interact with the wand while aiming at a target (up to 12 blocks away) to cast it. Spells include single-target damage, area blasts, damage over time, chain hits that jump to nearby foes, freezes, slows, pulls, blinks, summons, flashes and self-buffs (healing, speed, jump boost, invisibility, regeneration, absorption shields).
- Type `!schools` to see how many spells you know per school, and `!mana` to check your current mana.

**Skill tree**

- Type `!tree` to view your skill tree and current bonuses. Spend skill points with `!skill <number>`:
  - **Power** — up to +50% spell damage (5 levels)
  - **Mana** — up to +100 maximum mana (5 levels)
  - **Swift Casting** — up to 25% reduced spell pacing (5 levels)

**Chat commands**

- `!spells` — open your spellbook
- `!cast <n>` — select a spell to bind to your wand
- `!quest [n]` — show quests or accept quest number n
- `!tree` — show the skill tree
- `!skill <n>` — spend a skill point on branch n
- `!schools` — spell progress per school
- `!mana` — current mana

## Notes

- Mana regenerates automatically (1 per second up to your maximum).
- The resource pack references a texture at `textures/entity/quest_master`; without adding a PNG the NPC renders using the default humanoid geometry without a custom texture.
- Behavior packs cannot modify world generation, so no new terrain structures are added; the Quest Master serves as the quest hub instead and spawns on the surface.

---

More Minecraft Bedrock add-on projects by EnderDevelopment: https://github.com/EnderDevelopment

Project page: https://dash.enderdevelopment.com/community/e871b7ce-0131-4d51-b248-33fb1ede42ff?utm_source=github&utm_medium=readme&utm_campaign=auto_publish&utm_content=e871b7ce-0131-4d51-b248-33fb1ede42ff
