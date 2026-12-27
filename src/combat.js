/**
 * RISE OF KINGDOMS: FIRST LIGHT
 * Combat & Weapon System
 * Version 0.1.0
 *
 * Handles:
 * - Weapon management
 * - Sword attacks
 * - Blocking
 * - Stamina costs
 * - Damage calculation
 * - Attack cooldowns
 * - Combat events
 */

export class CombatController {
  constructor(player, config = {}) {
    this.player = player;

    this.config = {
      swordDamage: config.swordDamage ?? 25,
      attackStaminaCost: config.attackStaminaCost ?? 18,
      blockStaminaCost: config.blockStaminaCost ?? 8,
      attackCooldown: config.attackCooldown ?? 0.65,
      blockDamageReduction: config.blockDamageReduction ?? 0.85
    };

    this.currentWeapon = {
      name: "Iron Longsword",
      damage: this.config.swordDamage,
      type: "sword",
      durability: 100,
      maxDurability: 100
    };

    this.isAttacking = false;
    this.isBlocking = false;

    this.attackTimer = 0;
    this.blockTimer = 0;

    this.comboCount = 0;
    this.lastAttackTime = 0;

    this.enemies = [];
    this.listeners = {};

    this.setupControls();
  }

  setupControls() {
    window.addEventListener("keydown", (event) => {
      if (event.repeat) return;

      if (event.code === "KeyF") {
        this.attack();
      }

      if (event.code === "KeyG") {
        this.startBlocking();
      }
    });

    window.addEventListener("keyup", (event) => {
      if (event.code === "KeyG") {
        this.stopBlocking();
      }
    });
  }

  update(deltaTime) {
    if (this.attackTimer > 0) {
      this.attackTimer -= deltaTime;
    }

    if (this.blockTimer > 0) {
      this.blockTimer -= deltaTime;
    }

    if (this.attackTimer <= 0) {
      this.isAttacking = false;
    }

    if (this.blockTimer <= 0 && this.isBlocking) {
      this.stopBlocking();
    }

    if (this.isBlocking && this.player) {
      this.player.stamina = Math.max(
        0,
        this.player.stamina - this.config.blockStaminaCost * deltaTime
      );

      if (this.player.stamina <= 0) {
        this.stopBlocking();
      }
    }
  }

  attack() {
    if (!this.player) return false;
    if (this.isAttacking) return false;
    if (this.isBlocking) return false;

    if (
      this.player.stamina <
      this.config.attackStaminaCost
    ) {
      this.emit("staminaLow");
      return false;
    }

    this.player.stamina -=
      this.config.attackStaminaCost;

    this.isAttacking = true;
    this.attackTimer = this.config.attackCooldown;

    const now = Date.now();

    if (now - this.lastAttackTime < 1500) {
      this.comboCount++;
    } else {
      this.comboCount = 1;
    }

    this.lastAttackTime = now;

    this.currentWeapon.durability = Math.max(
      0,
      this.currentWeapon.durability - 0.15
    );

    this.emit("attack", {
      weapon: this.currentWeapon.name,
      combo: this.comboCount,
      damage: this.getAttackDamage()
    });

    return true;
  }

  getAttackDamage() {
    const comboMultiplier = Math.min(
      1 + (this.comboCount - 1) * 0.1,
      1.5
    );

    const durabilityMultiplier =
      this.currentWeapon.durability > 0 ? 1 : 0.5;

    return Math.round(
      this.currentWeapon.damage *
      comboMultiplier *
      durabilityMultiplier
    );
  }

  startBlocking() {
    if (!this.player) return false;
    if (this.isAttacking) return false;
    if (this.player.stamina <= 0) return false;

    this.isBlocking = true;
    this.blockTimer = 999999;

    this.emit("blockStart");
    return true;
  }

  stopBlocking() {
    if (!this.isBlocking) return;

    this.isBlocking = false;
    this.blockTimer = 0;

    this.emit("blockEnd");
  }

  receiveHit(incomingDamage) {
    if (!this.player) return 0;

    let finalDamage = incomingDamage;

    if (this.isBlocking) {
      finalDamage *=
        1 - this.config.blockDamageReduction;
    }

    finalDamage = Math.round(finalDamage);

    this.player.takeDamage(finalDamage);

    this.emit("playerHit", {
      incomingDamage,
      finalDamage,
      blocked: this.isBlocking
    });

    return finalDamage;
  }

  registerEnemy(enemy) {
    if (!enemy) return;

    this.enemies.push(enemy);
  }

  unregisterEnemy(enemy) {
    this.enemies = this.enemies.filter(
      item => item !== enemy
    );
  }

  setWeapon(weapon) {
    if (!weapon || !weapon.name) {
      throw new Error("Invalid weapon.");
    }

    this.currentWeapon = {
      name: weapon.name,
      type: weapon.type ?? "sword",
      damage: weapon.damage ?? 20,
      durability: weapon.durability ?? 100,
      maxDurability: weapon.maxDurability ?? 100
    };

    this.emit("weaponChanged", this.currentWeapon);
  }

  repairWeapon(amount = 100) {
    this.currentWeapon.durability = Math.min(
      this.currentWeapon.maxDurability,
      this.currentWeapon.durability + amount
    );

    this.emit("weaponRepaired");
  }

  on(eventName, callback) {
    if (!this.listeners[eventName]) {
      this.listeners[eventName] = [];
    }

    this.listeners[eventName].push(callback);
  }

  emit(eventName, data = {}) {
    const callbacks = this.listeners[eventName] || [];

    callbacks.forEach(callback => callback(data));
  }

  getStatus() {
    return {
      attacking: this.isAttacking,
      blocking: this.isBlocking,
      weapon: this.currentWeapon.name,
      durability: this.currentWeapon.durability,
      combo: this.comboCount
    };
  }
}

export default CombatController;
