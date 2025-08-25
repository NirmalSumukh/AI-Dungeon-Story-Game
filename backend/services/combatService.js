// backend/services/combatService.js
// Deterministic combat resolution utilities.

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

/**
 * Calculate damage with simple formula.
 * You can evolve into dice-like rolls or enemy templates later.
 */
export function calculateDamage({ attackerAtk = 10, defenderDef = 5 }) {
  const base = attackerAtk - defenderDef;
  return Math.max(1, Math.floor(base + Math.random() * 3)); // slight variability
}

/**
 * Resolve a single round of combat from player's perspective.
 */
export function resolvePlayerAttack({ player, enemy }) {
  const dmg = calculateDamage({ attackerAtk: player.atk || 10, defenderDef: enemy.def || 5 });
  enemy.hp = Math.max(0, (enemy.hp || 20) - dmg);
  return { enemy, dmg };
}

export function resolveEnemyAttack({ player, enemy }) {
  const dmg = calculateDamage({ attackerAtk: enemy.atk || 8, defenderDef: player.def || 5 });
  player.hp = clamp((player.hp || 100) - dmg, 0, player.maxHp || 100);
  return { player, dmg };
}

/**
 * Applies a consumable item effect.
 */
export function applyItemEffect(player, item) {
  const effects = item.effects || {};
  if (typeof effects.heal === 'number') {
    player.hp = Math.min((player.hp || 0) + effects.heal, player.maxHp || 100);
  }
  // Add more mechanics here (atkBonus, defBonus, temporary buffs, etc.)
  return player;
}
