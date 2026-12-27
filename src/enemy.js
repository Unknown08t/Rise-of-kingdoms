
/**
 * RISE OF KINGDOMS: FIRST LIGHT
 * Enemy AI System
 * Version 0.1.0
 *
 * Features:
 * - Enemy creation
 * - Patrol behaviour
 * - Player detection
 * - Alert states
 * - Pursuit
 * - Combat behaviour
 * - Health and damage
 * - Defeat state
 */

import * as THREE from
  "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

export class EnemyController {
  constructor(scene, player, options = {}) {
    this.scene = scene;
    this.player = player;

    this.options = {
      name: options.name ?? "Bandit",
      health: options.health ?? 100,
      damage: options.damage ?? 12,
      movementSpeed: options.movementSpeed ?? 2.5,
      detectionRange: options.detectionRange ?? 16,
      attackRange: options.attackRange ?? 2,
      attackCooldown: options.attackCooldown ?? 1.8,
      patrolRadius: options.patrolRadius ?? 8
    };

    this.health = this.options.health;
    this.state = "patrol";

    this.attackTimer = 0;
    this.patrolTimer = 0;
    this.isAlive = true;

    this.position = new THREE.Vector3();
    this.patrolTarget = new THREE.Vector3();

    this.createEnemy();
    this.choosePatrolTarget();
  }

  createEnemy() {
    this.group = new THREE.Group();

    const armorMaterial = new THREE.MeshStandardMaterial({
      color: 0x443c35,
      roughness: 0.95,
      metalness: 0.12
    });

    const skinMaterial = new THREE.MeshStandardMaterial({
      color: 0x9c745a,
      roughness: 0.9
    });

    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.38, 0.85, 6, 12),
      armorMaterial
    );

    body.position.y = 1.05;
    body.castShadow = true;

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.23, 16, 16),
      skinMaterial
    );

    head.position.y = 1.85;
    head.castShadow = true;

    this.group.add(body);
    this.group.add(head);

    this.group.position.copy(this.position);

    this.scene.add(this.group);
  }

  update(deltaTime) {
    if (!this.isAlive) return;

    this.attackTimer = Math.max(
      0,
      this.attackTimer - deltaTime
    );

    this.position.copy(this.group.position);

    const playerPosition = this.getPlayerPosition();

    if (!playerPosition) return;

    const distance = this.position.distanceTo(
      playerPosition
    );

    this.updateState(distance);

    switch (this.state) {
      case "patrol":
        this.patrol(deltaTime);
        break;

      case "alert":
        this.faceTarget(playerPosition, deltaTime);
        break;

      case "pursuit":
        this.pursue(playerPosition, deltaTime);
        break;

      case "attack":
        this.attackPlayer(distance);
        break;

      case "defeated":
        return;
    }
  }

  getPlayerPosition() {
    if (!this.player) return null;

    if (this.player.group) {
      return this.player.group.position;
    }

    if (this.player.position) {
      return this.player.position;
    }

    return null;
  }

  updateState(distance) {
    if (distance <= this.options.attackRange) {
      this.state = "attack";
    } else if (
      distance <= this.options.detectionRange
    ) {
      this.state = "pursuit";
    } else if (distance <= this.options.detectionRange * 1.2) {
      this.state = "alert";
    } else {
      this.state = "patrol";
    }
  }

  choosePatrolTarget() {
    const angle = Math.random() * Math.PI * 2;
    const distance =
      Math.random() * this.options.patrolRadius;

    this.patrolTarget.set(
      this.position.x + Math.cos(angle) * distance,
      0,
      this.position.z + Math.sin(angle) * distance
    );
  }

  patrol(deltaTime) {
    const distance = this.position.distanceTo(
      this.patrolTarget
    );

    if (distance < 0.7) {
      this.patrolTimer += deltaTime;

      if (this.patrolTimer > 2) {
        this.patrolTimer = 0;
        this.choosePatrolTarget();
      }

      return;
    }

    this.moveTowards(
      this.patrolTarget,
      deltaTime,
      this.options.movementSpeed * 0.55
    );
  }

  pursue(target, deltaTime) {
    this.moveTowards(
      target,
      deltaTime,
      this.options.movementSpeed
    );
  }

  faceTarget(target, deltaTime) {
    const direction = new THREE.Vector3()
      .subVectors(target, this.position);

    direction.y = 0;

    if (direction.lengthSq() === 0) return;

    direction.normalize();

    const targetRotation = Math.atan2(
      direction.x,
      direction.z
    );

    this.group.rotation.y = THREE.MathUtils.lerp(
      this.group.rotation.y,
      targetRotation,
      Math.min(1, deltaTime * 5)
    );
  }

  moveTowards(target, deltaTime, speed) {
    const direction = new THREE.Vector3()
      .subVectors(target, this.position);

    direction.y = 0;

    if (direction.lengthSq() === 0) return;

    direction.normalize();

    this.group.position.addScaledVector(
      direction,
      speed * deltaTime
    );

    this.faceTarget(target, deltaTime);
  }

  attackPlayer(distance) {
    if (distance > this.options.attackRange) return;
    if (this.attackTimer > 0) return;

    if (this.player && this.player.takeDamage) {
      this.player.takeDamage(this.options.damage);
    }

    this.attackTimer = this.options.attackCooldown;
  }

  takeDamage(amount) {
    if (!this.isAlive) return;

    this.health = Math.max(0, this.health - amount);

    if (this.health <= 0) {
      this.defeat();
    } else {
      this.state = "pursuit";
    }
  }

  defeat() {
    this.isAlive = false;
    this.state = "defeated";

    this.group.rotation.x = -Math.PI / 2;
    this.group.position.y = 0.35;
  }

  getStatus() {
    return {
      name: this.options.name,
      health: this.health,
      state: this.state,
      alive: this.isAlive
    };
  }

  destroy() {
    this.scene.remove(this.group);

    this.group.traverse((object) => {
      if (object.geometry) {
        object.geometry.dispose();
      }

      if (object.material) {
        if (Array.isArray(object.material)) {
          object.material.forEach(material => material.dispose());
        } else {
          object.material.dispose();
        }
      }
    });
  }
}

export default EnemyController;
