
/**
 * RISE OF KINGDOMS: FIRST LIGHT
 * Vegetation & Nature System
 * Version 0.1.0
 *
 * Features:
 * - Multiple tree species
 * - Procedural forests
 * - Bushes
 * - Grass patches
 * - Fallen logs
 * - Rocks
 * - Mobile-friendly instancing
 */

import * as THREE from
  "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

export class VegetationSystem {
  constructor(scene, options = {}) {
    this.scene = scene;

    this.options = {
      worldSize: options.worldSize ?? 500,
      treeCount: options.treeCount ?? 450,
      bushCount: options.bushCount ?? 250,
      grassCount: options.grassCount ?? 6000,
      rockCount: options.rockCount ?? 120,
      terrainHeight: options.terrainHeight ?? (() => 0),
      mobile: options.mobile ?? false,
      seed: options.seed ?? 98765
    };

    this.objects = [];
    this.instancedMeshes = [];

    this.seed = this.options.seed;

    this.materials = {
      trunk: new THREE.MeshStandardMaterial({
        color: 0x493321,
        roughness: 1
      }),

      pine: new THREE.MeshStandardMaterial({
        color: 0x263d2c,
        roughness: 1
      }),

      oak: new THREE.MeshStandardMaterial({
        color: 0x3e5935,
        roughness: 1
      }),

      bush: new THREE.MeshStandardMaterial({
        color: 0x425e34,
        roughness: 1
      }),

      grass: new THREE.MeshStandardMaterial({
        color: 0x647c42,
        roughness: 1,
        side: THREE.DoubleSide
      }),

      rock: new THREE.MeshStandardMaterial({
        color: 0x77746b,
        roughness: 1
      })
    };

    this.createGeometries();
    this.generate();
  }

  random() {
    this.seed = (
      this.seed * 16807
    ) % 2147483647;

    return (this.seed - 1) / 2147483646;
  }

  range(min, max) {
    return min + this.random() * (max - min);
  }

  createGeometries() {
    this.geometry = {
      trunk: new THREE.CylinderGeometry(
        0.22, 0.38, 1, 8
      ),

      pine: new THREE.ConeGeometry(
        1, 2.5, 8
      ),

      oak: new THREE.IcosahedronGeometry(
        1, 1
      ),

      bush: new THREE.IcosahedronGeometry(
        0.8, 1
      ),

      grass: new THREE.BufferGeometry(),

      rock: new THREE.IcosahedronGeometry(
        1, 1
      )
    };

    const vertices = new Float32Array([
      -0.5, 0, 0,
       0.5, 0, 0,
      -0.1, 1, 0
    ]);

    this.geometry.grass.setAttribute(
      "position",
      new THREE.BufferAttribute(vertices, 3)
    );

    this.geometry.grass.computeVertexNormals();
  }

  generate() {
    this.createTrees();
    this.createBushes();
    this.createGrass();
    this.createRocks();
  }

  createTrees() {
    const count = this.options.mobile
      ? Math.floor(this.options.treeCount * 0.5)
      : this.options.treeCount;

    const trunkMesh = new THREE.InstancedMesh(
      this.geometry.trunk,
      this.materials.trunk,
      count
    );

    const pineMesh = new THREE.InstancedMesh(
      this.geometry.pine,
      this.materials.pine,
      count
    );

    const oakMesh = new THREE.InstancedMesh(
      this.geometry.oak,
      this.materials.oak,
      count
    );

    const dummy = new THREE.Object3D();

    let pineIndex = 0;
    let oakIndex = 0;

    for (let i = 0; i < count; i++) {
      const x = this.range(
        -this.options.worldSize / 2,
        this.options.worldSize / 2
      );

      const z = this.range(
        -this.options.worldSize / 2,
        this.options.worldSize / 2
      );

      // Central clearing.
      if (Math.abs(x) < 22 && Math.abs(z) < 22) {
        continue;
      }

      const scale = this.range(0.7, 1.7);

      const y = this.options.terrainHeight(x, z);

      dummy.position.set(x, y + scale * 1.5, z);
      dummy.scale.set(scale, scale * 3, scale);
      dummy.rotation.y = this.range(0, Math.PI * 2);
      dummy.updateMatrix();

      trunkMesh.setMatrixAt(i, dummy.matrix);

      const isPine = this.random() > 0.45;

      if (isPine) {
        dummy.position.y = y + scale * 4;
        dummy.scale.set(
          scale * 1.5,
          scale * 2,
          scale * 1.5
        );
        dummy.rotation.y = this.range(0, Math.PI * 2);
        dummy.updateMatrix();

        pineMesh.setMatrixAt(pineIndex++, dummy.matrix);
      } else {
        dummy.position.y = y + scale * 4;
        dummy.scale.set(
          scale * 1.7,
          scale * 1.5,
          scale * 1.7
        );
        dummy.updateMatrix();

        oakMesh.setMatrixAt(oakIndex++, dummy.matrix);
      }
    }

    trunkMesh.count = count;
    pineMesh.count = pineIndex;
    oakMesh.count = oakIndex;

    trunkMesh.instanceMatrix.needsUpdate = true;
    pineMesh.instanceMatrix.needsUpdate = true;
    oakMesh.instanceMatrix.needsUpdate = true;

    this.addInstanced(trunkMesh);
    this.addInstanced(pineMesh);
    this.addInstanced(oakMesh);
  }

  createBushes() {
    const count = this.options.mobile
      ? Math.floor(this.options.bushCount * 0.4)
      : this.options.bushCount;

    const bushes = new THREE.InstancedMesh(
      this.geometry.bush,
      this.materials.bush,
      count
    );

    const dummy = new THREE.Object3D();

    for (let i = 0; i < count; i++) {
      const x = this.range(
        -this.options.worldSize / 2,
        this.options.worldSize / 2
      );

      const z = this.range(
        -this.options.worldSize / 2,
        this.options.worldSize / 2
      );

      const scale = this.range(0.5, 1.3);

      dummy.position.set(
        x,
        this.options.terrainHeight(x, z) + scale * 0.45,
        z
      );

      dummy.scale.set(
        scale * 1.3,
        scale,
        scale * 1.3
      );

      dummy.rotation.y = this.range(0, Math.PI * 2);
      dummy.updateMatrix();

      bushes.setMatrixAt(i, dummy.matrix);
    }

    bushes.instanceMatrix.needsUpdate = true;

    this.addInstanced(bushes);
  }

  createGrass() {
    const count = this.options.mobile
      ? Math.floor(this.options.grassCount * 0.2)
      : this.options.grassCount;

    const grass = new THREE.InstancedMesh(
      this.geometry.grass,
      this.materials.grass,
      count
    );

    const dummy = new THREE.Object3D();

    for (let i = 0; i < count; i++) {
      const x = this.range(
        -this.options.worldSize / 2,
        this.options.worldSize / 2
      );

      const z = this.range(
        -this.options.worldSize / 2,
        this.options.worldSize / 2
      );

      const scale = this.range(0.4, 1.2);

      dummy.position.set(
        x,
        this.options.terrainHeight(x, z),
        z
      );

      dummy.scale.set(
        scale,
        scale,
        scale
      );

      dummy.rotation.y = this.range(0, Math.PI * 2);
      dummy.updateMatrix();

      grass.setMatrixAt(i, dummy.matrix);
    }

    grass.instanceMatrix.needsUpdate = true;

    this.addInstanced(grass);
  }

  createRocks() {
    const count = this.options.mobile
      ? Math.floor(this.options.rockCount * 0.5)
      : this.options.rockCount;

    const rocks = new THREE.InstancedMesh(
      this.geometry.rock,
      this.materials.rock,
      count
    );

    const dummy = new THREE.Object3D();

    for (let i = 0; i < count; i++) {
      const x = this.range(
        -this.options.worldSize / 2,
        this.options.worldSize / 2
      );

      const z = this.range(
        -this.options.worldSize / 2,
        this.options.worldSize / 2
      );

      const scale = this.range(0.5, 2.5);

      dummy.position.set(
        x,
        this.options.terrainHeight(x, z) + scale * 0.4,
        z
      );

      dummy.scale.set(
        scale * 1.4,
        scale,
        scale * 1.2
      );

      dummy.rotation.set(
        this.range(0, 1),
        this.range(0, Math.PI),
        this.range(0, 1)
      );

      dummy.updateMatrix();

      rocks.setMatrixAt(i, dummy.matrix);
    }

    rocks.instanceMatrix.needsUpdate = true;

    this.addInstanced(rocks);
  }

  addInstanced(mesh) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    this.scene.add(mesh);
    this.instancedMeshes.push(mesh);
  }

  setVisibility(distance, playerPosition) {
    for (const mesh of this.instancedMeshes) {
      mesh.visible = true;
    }

    // Future expansion:
    // Distance-based vegetation LOD and
    // camera-frustum culling will go here.
  }

  destroy() {
    for (const mesh of this.instancedMeshes) {
      this.scene.remove(mesh);
      mesh.dispose();
    }

    for (const geometry of Object.values(this.geometry)) {
      geometry.dispose();
    }

    for (const material of Object.values(this.materials)) {
      material.dispose();
    }

    this.instancedMeshes = [];
  }
}

export default VegetationSystem;
