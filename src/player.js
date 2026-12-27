/**
 * RISE OF KINGDOMS: FIRST LIGHT
 * Player Controller
 * Version 0.1.0
 *
 * Handles:
 * - Player creation
 * - Movement
 * - Sprinting
 * - Jumping
 * - Health
 * - Stamina
 * - Basic animation states
 */

import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

export class PlayerController {
  constructor(scene, camera, config = {}) {
    this.scene = scene;
    this.camera = camera;

    this.config = {
      walkSpeed: config.walkSpeed ?? 5.5,
      sprintSpeed: config.sprintSpeed ?? 9,
      jumpHeight: config.jumpHeight ?? 2.5,
      maxHealth: config.maxHealth ?? 100,
      maxStamina: config.maxStamina ?? 100
    };

    this.health = this.config.maxHealth;
    this.stamina = this.config.maxStamina;

    this.velocity = new THREE.Vector3();
    this.direction = new THREE.Vector3();

    this.isMoving = false;
    this.isSprinting = false;
    this.isJumping = false;
    this.isGrounded = true;

    this.keys = {};

    this.createPlayer();
    this.setupControls();
  }

  createPlayer() {
    this.group = new THREE.Group();

    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: 0x30343b,
      roughness: 0.88
    });

    const skinMaterial = new THREE.MeshStandardMaterial({
      color: 0xb58b6b,
      roughness: 0.9
    });

    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.38, 0.85, 6, 12),
      bodyMaterial
    );

    body.position.y = 1.05;
    body.castShadow = true;
    body.receiveShadow = true;

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 16, 16),
      skinMaterial
    );

    head.position.y = 1.85;
    head.castShadow = true;

    this.group.add(body);
    this.group.add(head);

    this.group.position.set(0, 0, 0);

    this.scene.add(this.group);
  }

  setupControls() {
    window.addEventListener("keydown", (event) => {
      this.keys[event.code] = true;
    });

    window.addEventListener("keyup", (event) => {
      this.keys[event.code] = false;
    });
  }

  update(deltaTime) {
    if (!this.group) return;

    this.handleMovement(deltaTime);
    this.handleStamina(deltaTime);
    this.handleJump(deltaTime);
    this.updateCamera();
  }

  handleMovement(deltaTime) {
    const forward =
      this.keys["KeyW"] || this.keys["ArrowUp"];

    const backward =
      this.keys["KeyS"] || this.keys["ArrowDown"];

    const left =
      this.keys["KeyA"] || this.keys["ArrowLeft"];

    const right =
      this.keys["KeyD"] || this.keys["ArrowRight"];

    this.direction.set(0, 0, 0);

    if (forward) this.direction.z -= 1;
    if (backward) this.direction.z += 1;
    if (left) this.direction.x -= 1;
    if (right) this.direction.x += 1;

    this.isMoving = this.direction.lengthSq() > 0;

    if (!this.isMoving) return;

    this.direction.normalize();

    this.isSprinting =
      this.keys["ShiftLeft"] ||
      this.keys["ShiftRight"];

    const canSprint =
      this.isSprinting && this.stamina > 0;

    const speed = canSprint
      ? this.config.sprintSpeed
      : this.config.walkSpeed;

    const movement = this.direction.clone()
      .multiplyScalar(speed * deltaTime);

    this.group.position.add(movement);

    this.group.rotation.y = Math.atan2(
      this.direction.x,
      this.direction.z
    );
  }

  handleStamina(deltaTime) {
    if (this.isMoving && this.isSprinting) {
      this.stamina = Math.max(
        0,
        this.stamina - 22 * deltaTime
      );
    } else {
      this.stamina = Math.min(
        this.config.maxStamina,
        this.stamina + 14 * deltaTime
      );
    }
  }

  handleJump(deltaTime) {
    if (
      this.keys["Space"] &&
      this.isGrounded
    ) {
      this.velocity.y = Math.sqrt(
        this.config.jumpHeight * 2 * 9.81
      );

      this.isGrounded = false;
      this.isJumping = true;
    }

    this.velocity.y -= 9.81 * deltaTime;

    this.group.position.y +=
      this.velocity.y * deltaTime;

    if (this.group.position.y <= 0) {
      this.group.position.y = 0;
      this.velocity.y = 0;
      this.isGrounded = true;
      this.isJumping = false;
    }
  }

  updateCamera() {
    if (!this.camera) return;

    const target = this.group.position.clone();
    target.y += 1.5;

    // Temporary third-person camera position.
    // The full camera system will replace this later.
    const offset = new THREE.Vector3(0, 3.5, 6);

    this.camera.position.lerp(
      target.clone().add(offset),
      0.08
    );

    this.camera.lookAt(target);
  }

  takeDamage(amount) {
    this.health = Math.max(0, this.health - amount);

    if (this.health <= 0) {
      console.log("Player defeated.");
    }
  }

  heal(amount) {
    this.health = Math.min(
      this.config.maxHealth,
      this.health + amount
    );
  }

  getStatus() {
    return {
      health: this.health,
      stamina: this.stamina,
      isMoving: this.isMoving,
      isSprinting: this.isSprinting,
      isJumping: this.isJumping
    };
  }

  destroy() {
    this.scene.remove(this.group);

    this.group.traverse((object) => {
      if (object.geometry) object.geometry.dispose();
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

export default PlayerController;
