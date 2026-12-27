
/**
 * RISE OF KINGDOMS: FIRST LIGHT
 * World Environment System
 * Version 0.1.0
 *
 * Features:
 * - Procedural terrain
 * - Hills and valleys
 * - Forest generation
 * - Grass generation
 * - River generation
 * - Atmospheric fog
 * - Sun lighting
 * - Shadows
 */

import * as THREE from
  "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

export class WorldEnvironment {
  constructor(scene, options = {}) {
    this.scene = scene;

    this.options = {
      worldSize: options.worldSize ?? 500,
      terrainResolution: options.terrainResolution ?? 180,
      forestDensity: options.forestDensity ?? 0.7,
      treeCount: options.treeCount ?? 350,
      grassCount: options.grassCount ?? 12000,
      fogColor: options.fogColor ?? 0x9da99b
    };

    this.randomSeed = options.seed ?? 12345;

    this.createLighting();
    this.createAtmosphere();
    this.createTerrain();
    this.createForest();
    this.createRiver();
  }

  random() {
    this.randomSeed = (
      this.randomSeed * 16807
    ) % 2147483647;

    return (this.randomSeed - 1) / 2147483646;
  }

  terrainHeight(x, z) {
    const hills =
      Math.sin(x * 0.018) * 3.5 +
      Math.cos(z * 0.015) * 4 +
      Math.sin((x + z) * 0.025) * 2;

    const detail =
      Math.sin(x * 0.08) *
      Math.cos(z * 0.07) * 0.6;

    return hills + detail;
  }

  createLighting() {
    const ambient = new THREE.HemisphereLight(
      0xc6d6e2,
      0x484333,
      1.5
    );

    this.scene.add(ambient);

    this.sun = new THREE.DirectionalLight(
      0xffe4bd,
      3
    );

    this.sun.position.set(-100, 150, 80);

    this.sun.castShadow = true;

    this.sun.shadow.mapSize.set(2048, 2048);

    this.sun.shadow.camera.left = -150;
    this.sun.shadow.camera.right = 150;
    this.sun.shadow.camera.top = 150;
    this.sun.shadow.camera.bottom = -150;

    this.sun.shadow.bias = -0.0002;

    this.scene.add(this.sun);
  }

  createAtmosphere() {
    this.scene.background = new THREE.Color(
      this.options.fogColor
    );

    this.scene.fog = new THREE.FogExp2(
      this.options.fogColor,
      0.0018
    );
  }

  createTerrain() {
    const size = this.options.worldSize;
    const resolution = this.options.terrainResolution;

    const geometry = new THREE.PlaneGeometry(
      size,
      size,
      resolution,
      resolution
    );

    geometry.rotateX(-Math.PI / 2);

    const positions = geometry.attributes.position;

    const colors = [];

    const grassDark = new THREE.Color(0x344b2d);
    const grassLight = new THREE.Color(0x617448);
    const rockColor = new THREE.Color(0x777366);

    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const z = positions.getZ(i);

      const height = this.terrainHeight(x, z);

      positions.setY(i, height);

      const color = grassDark.clone();

      const variation = this.random() * 0.25;

      color.lerp(
        grassLight,
        Math.max(0, Math.min(1, 0.3 + variation))
      );

      if (height > 5) {
        color.lerp(rockColor, 0.45);
      }

      colors.push(color.r, color.g, color.b);
    }

    geometry.setAttribute(
      "color",
      new THREE.Float32BufferAttribute(colors, 3)
    );

    geometry.computeVertexNormals();

    const material = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 1,
      metalness: 0
    });

    this.terrain = new THREE.Mesh(
      geometry,
      material
    );

    this.terrain.receiveShadow = true;
    this.terrain.castShadow = false;

    this.scene.add(this.terrain);
  }

  createTree(x, z, scale = 1) {
    const tree = new THREE.Group();

    const trunkMaterial = new THREE.MeshStandardMaterial({
      color: 0x59402b,
      roughness: 1
    });

    const leafMaterial = new THREE.MeshStandardMaterial({
      color: 0x304b2d,
      roughness: 1
    });

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(
        0.18 * scale,
        0.3 * scale,
        2.8 * scale,
        8
      ),
      trunkMaterial
    );

    trunk.position.y = 1.4 * scale;

    const leaves = new THREE.Mesh(
      new THREE.ConeGeometry(
        1.6 * scale,
        4.5 * scale,
        8
      ),
      leafMaterial
    );

    leaves.position.y = 4 * scale;

    trunk.castShadow = true;
    leaves.castShadow = true;

    tree.add(trunk);
    tree.add(leaves);

    tree.position.set(
      x,
      this.terrainHeight(x, z),
      z
    );

    tree.rotation.y = this.random() * Math.PI * 2;

    this.scene.add(tree);

    return tree;
  }

  createForest() {
    this.trees = [];

    const half = this.options.worldSize / 2;

    for (
      let i = 0;
      i < this.options.treeCount;
      i++
    ) {
      const x = (this.random() - 0.5) * this.options.worldSize;
      const z = (this.random() - 0.5) * this.options.worldSize;

      // Leave a small central clearing.
      if (Math.abs(x) < 20 && Math.abs(z) < 20) {
        continue;
      }

      // Leave space for the river.
      if (Math.abs(x - z * 0.35) < 7) {
        continue;
      }

      const scale = 0.7 + this.random() * 0.9;

      const tree = this.createTree(x, z, scale);

      this.trees.push(tree);
    }
  }

  createRiver() {
    const points = [];

    for (let i = 0; i <= 30; i++) {
      const t = i / 30;

      const x = -this.options.worldSize * 0.45 +
        t * this.options.worldSize * 0.9;

      const z = Math.sin(t * Math.PI * 3) * 18;

      points.push(
        new THREE.Vector3(
          x,
          this.terrainHeight(x, z) + 0.15,
          z
        )
      );
    }

    const curve = new THREE.CatmullRomCurve3(points);

    const geometry = new THREE.TubeGeometry(
      curve,
      180,
      2.8,
      12,
      false
    );

    const material = new THREE.MeshStandardMaterial({
      color: 0x477e91,
      roughness: 0.25,
      metalness: 0.15,
      transparent: true,
      opacity: 0.9
    });

    this.river = new THREE.Mesh(
      geometry,
      material
    );

    this.scene.add(this.river);
  }

  setTimeOfDay(hour) {
    const normalized = (
      (hour % 24) + 24
    ) % 24;

    const angle = (
      normalized / 24
    ) * Math.PI * 2;

    this.sun.position.set(
      Math.cos(angle) * 150,
      Math.max(5, Math.sin(angle) * 150),
      80
    );

    const daylight = Math.max(
      0.12,
      Math.sin(angle)
    );

    this.sun.intensity = daylight * 3;

    return daylight;
  }

  destroy() {
    this.scene.remove(this.terrain);
    this.scene.remove(this.river);
    this.scene.remove(this.sun);

    for (const tree of this.trees) {
      this.scene.remove(tree);

      tree.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) object.material.dispose();
      });
    }

    if (this.terrain) {
      this.terrain.geometry.dispose();
      this.terrain.material.dispose();
    }

    if (this.river) {
      this.river.geometry.dispose();
      this.river.material.dispose();
    }
  }
}

export default WorldEnvironment;
