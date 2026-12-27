/**
 * RISE OF KINGDOMS: FIRST LIGHT
 * Medieval Structures System
 * Version 0.1.0
 *
 * Structures:
 * - Medieval houses
 * - Timber buildings
 * - Stone buildings
 * - Watchtowers
 * - Defensive walls
 * - Castle gates
 * - Royal castles
 * - Village generation
 */

import * as THREE from
  "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

export class StructureBuilder {
  constructor(scene, options = {}) {
    this.scene = scene;

    this.options = {
      terrainHeight: options.terrainHeight ?? (() => 0),
      quality: options.quality ?? "high"
    };

    this.structures = [];

    this.materials = {
      stone: new THREE.MeshStandardMaterial({
        color: 0x777267,
        roughness: 0.95
      }),

      darkStone: new THREE.MeshStandardMaterial({
        color: 0x45443f,
        roughness: 0.96
      }),

      timber: new THREE.MeshStandardMaterial({
        color: 0x49301e,
        roughness: 0.9
      }),

      wood: new THREE.MeshStandardMaterial({
        color: 0x795333,
        roughness: 0.9
      }),

      plaster: new THREE.MeshStandardMaterial({
        color: 0xc0ad8b,
        roughness: 1
      }),

      roof: new THREE.MeshStandardMaterial({
        color: 0x51483e,
        roughness: 0.95
      }),

      roofRed: new THREE.MeshStandardMaterial({
        color: 0x794638,
        roughness: 0.92
      }),

      iron: new THREE.MeshStandardMaterial({
        color: 0x34383a,
        metalness: 0.65,
        roughness: 0.55
      }),

      glass: new THREE.MeshStandardMaterial({
        color: 0x303e43,
        roughness: 0.2,
        metalness: 0.1
      })
    };

    this.createGeometries();
  }

  createGeometries() {
    this.geometries = {
      unitBox: new THREE.BoxGeometry(1, 1, 1),

      cylinder: new THREE.CylinderGeometry(
        0.5, 0.5, 1, 12
      ),

      cone: new THREE.ConeGeometry(
        0.5, 1, 12
      )
    };
  }

  addMesh(geometry, material, parent, position, scale) {
    const mesh = new THREE.Mesh(geometry, material);

    mesh.position.set(
      position.x,
      position.y,
      position.z
    );

    if (scale) {
      mesh.scale.set(
        scale.x,
        scale.y,
        scale.z
      );
    }

    mesh.castShadow = true;
    mesh.receiveShadow = true;

    parent.add(mesh);

    return mesh;
  }

  createBox(parent, material, x, y, z, sx, sy, sz) {
    return this.addMesh(
      this.geometries.unitBox,
      material,
      parent,
      { x, y, z },
      { x: sx, y: sy, z: sz }
    );
  }

  createHouse(x, z, options = {}) {
    const width = options.width ?? 8;
    const height = options.height ?? 5;
    const depth = options.depth ?? 7;

    const house = new THREE.Group();

    const wallMaterial =
      options.wallMaterial ?? this.materials.plaster;

    const roofMaterial =
      options.roofMaterial ?? this.materials.roofRed;

    const groundY = this.options.terrainHeight(x, z);

    // Main building.
    this.createBox(
      house,
      wallMaterial,
      0, height / 2, 0,
      width, height, depth
    );

    // Timber frame.
    const beam = 0.22;

    for (const side of [-1, 1]) {
      this.createBox(
        house,
        this.materials.timber,
        side * (width / 2 - beam / 2),
        height / 2,
        depth / 2 + 0.04,
        beam, height, 0.18
      );

      this.createBox(
        house,
        this.materials.timber,
        0,
        height - beam / 2,
        depth / 2 + 0.04,
        width, beam, 0.18
      );
    }

    // Wooden support beams.
    for (let i = -1; i <= 1; i++) {
      this.createBox(
        house,
        this.materials.wood,
        i * width / 3,
        height / 2,
        depth / 2 + 0.08,
        0.16, height, 0.15
      );
    }

    // Roof slopes.
    const roofAngle = Math.atan2(
      height * 0.65,
      width / 2
    );

    const roofLength = Math.sqrt(
      (width / 2) ** 2 +
      (height * 0.65) ** 2
    );

    for (const side of [-1, 1]) {
      const roof = this.createBox(
        house,
        roofMaterial,
        side * width / 4,
        height + height * 0.3,
        0,
        roofLength,
        0.28,
        depth + 1
      );

      roof.rotation.z = side * roofAngle;
    }

    // Roof ridge.
    this.createBox(
      house,
      this.materials.timber,
      0,
      height + height * 0.65,
      0,
      0.25, 0.25, depth + 1
    );

    // Front door.
    this.createBox(
      house,
      this.materials.wood,
      0,
      1.15,
      depth / 2 + 0.12,
      1.25, 2.3, 0.18
    );

    // Door frame.
    for (const side of [-1, 1]) {
      this.createBox(
        house,
        this.materials.timber,
        side * 0.72,
        1.2,
        depth / 2 + 0.2,
        0.16, 2.45, 0.2
      );
    }

    // Windows.
    for (const side of [-1, 1]) {
      this.createBox(
        house,
        this.materials.iron,
        side * width / 4,
        height * 0.65,
        depth / 2 + 0.12,
        0.85, 1.05, 0.12
      );

      this.createBox(
        house,
        this.materials.glass,
        side * width / 4,
        height * 0.65,
        depth / 2 + 0.2,
        0.62, 0.8, 0.08
      );
    }

    house.position.set(x, groundY, z);

    this.scene.add(house);
    this.structures.push(house);

    return house;
  }

  createStoneHouse(x, z, options = {}) {
    const house = this.createHouse(x, z, {
      width: options.width ?? 11,
      height: options.height ?? 7,
      depth: options.depth ?? 10,
      wallMaterial: this.materials.stone,
      roofMaterial: this.materials.roof
    });

    return house;
  }

  createWatchtower(x, z, options = {}) {
    const tower = new THREE.Group();

    const height = options.height ?? 12;
    const width = options.width ?? 4;

    // Stone foundation and shaft.
    this.createBox(
      tower,
      this.materials.stone,
      0, height / 2, 0,
      width, height, width
    );

    // Defensive upper platform.
    this.createBox(
      tower,
      this.materials.darkStone,
      0, height, 0,
      width + 1.5, 0.8, width + 1.5
    );

    // Battlements.
    for (let i = -1; i <= 1; i++) {
      this.createBox(
        tower,
        this.materials.stone,
        i * 1.25,
        height + 0.85,
        width / 2 + 0.4,
        0.8, 1, 0.8
      );

      this.createBox(
        tower,
        this.materials.stone,
        i * 1.25,
        height + 0.85,
        -width / 2 - 0.4,
        0.8, 1, 0.8
      );

      this.createBox(
        tower,
        this.materials.stone,
        width / 2 + 0.4,
        height + 0.85,
        i * 1.25,
        0.8, 1, 0.8
      );

      this.createBox(
        tower,
        this.materials.stone,
        -width / 2 - 0.4,
        height + 0.85,
        i * 1.25,
        0.8, 1, 0.8
      );
    }

    // Wooden roof.
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(
        width * 0.9,
        3,
        4
      ),
      this.materials.roof
    );

    roof.position.y = height + 3;
    roof.rotation.y = Math.PI / 4;
    roof.castShadow = true;

    tower.add(roof);

    tower.position.set(
      x,
      this.options.terrainHeight(x, z),
      z
    );

    this.scene.add(tower);
    this.structures.push(tower);

    return tower;
  }

  createWall(x1, z1, x2, z2, options = {}) {
    const wall = new THREE.Group();

    const height = options.height ?? 6;
    const thickness = options.thickness ?? 1.5;

    const dx = x2 - x1;
    const dz = z2 - z1;

    const length = Math.sqrt(dx * dx + dz * dz);

    const angle = Math.atan2(-dz, dx);

    const sections = Math.max(
      1,
      Math.floor(length / 3)
    );

    for (let i = 0; i < sections; i++) {
      const t = (i + 0.5) / sections;

      const block = this.createBox(
        wall,
        this.materials.stone,
        -length / 2 + t * length,
        height / 2,
        0,
        length / sections + 0.04,
        height,
        thickness
      );

      block.castShadow = true;

      // Battlements.
      if (i % 2 === 0) {
        this.createBox(
          wall,
          this.materials.darkStone,
          -length / 2 + t * length,
          height + 0.45,
          0,
          1.1, 0.9, thickness + 0.2
        );
      }
    }

    wall.position.set(
      (x1 + x2) / 2,
      this.options.terrainHeight(
        (x1 + x2) / 2,
        (z1 + z2) / 2
      ),
      (z1 + z2) / 2
    );

    wall.rotation.y = angle;

    this.scene.add(wall);
    this.structures.push(wall);

    return wall;
  }

  createCastle(x, z, options = {}) {
    const castle = new THREE.Group();

    const size = options.size ?? 38;
    const wallHeight = options.wallHeight ?? 9;

    const half = size / 2;

    // Castle courtyard foundation.
    this.createBox(
      castle,
      this.materials.darkStone,
      0, 0.3, 0,
      size, 0.6, size
    );

    // Four defensive walls.
    this.createWall(
      -half, -half,
      half, -half,
      { height: wallHeight }
    );

    this.createWall(
      half, -half,
      half, half,
      { height: wallHeight }
    );

    this.createWall(
      half, half,
      -half, half,
      { height: wallHeight }
    );

    this.createWall(
      -half, half,
      -half, -half,
      { height: wallHeight }
    );

    // Four corner towers.
    const towerOffset = half - 1;

    for (const tx of [-towerOffset, towerOffset]) {
      for (const tz of [-towerOffset, towerOffset]) {
        const tower = this.createWatchtower(
          tx, tz,
          {
            height: wallHeight + 5,
            width: 6
          }
        );

        castle.add(tower);
      }
    }

    // Main keep.
    const keep = new THREE.Group();

    this.createBox(
      keep,
      this.materials.stone,
      0, 9, 0,
      14, 18, 14
    );

    // Keep roof.
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(10, 7, 4),
      this.materials.roof
    );

    roof.position.y = 21;
    roof.rotation.y = Math.PI / 4;

    roof.castShadow = true;
    keep.add(roof);

    // Keep windows.
    for (let i = -1; i <= 1; i++) {
      this.createBox(
        keep,
        this.materials.iron,
        i * 4,
        11,
        7.12,
        1.2, 2, 0.2
      );
    }

    castle.add(keep);

    // Gatehouse.
    const gatehouse = new THREE.Group();

    this.createBox(
      gatehouse,
      this.materials.darkStone,
      0, 4, 0,
      12, 8, 5
    );

    // Gate opening.
    this.createBox(
      gatehouse,
      this.materials.wood,
      0, 2, 2.6,
      3.2, 4, 0.25
    );

    castle.add(gatehouse);

    castle.position.set(
      x,
      this.options.terrainHeight(x, z),
      z
    );

    this.scene.add(castle);
    this.structures.push(castle);

    return castle;
  }

  createVillage(centerX, centerZ, options = {}) {
    const count = options.houseCount ?? 8;
    const radius = options.radius ?? 24;

    const village = new THREE.Group();

    for (let i = 0; i < count; i++) {
      const angle = (
        i / count
      ) * Math.PI * 2;

      const distance =
        radius * (0.65 + Math.random() * 0.4);

      const x =
        Math.cos(angle) * distance;

      const z =
        Math.sin(angle) * distance;

      const house = this.createHouse(
        x,
        z,
        {
          width: 6 + Math.random() * 3,
          height: 4 + Math.random() * 2,
          depth: 6 + Math.random() * 3
        }
      );

      village.add(house);
    }

    // Village watchtower.
    const tower = this.createWatchtower(
      0,
      -radius * 0.5,
      { height: 10 }
    );

    village.add(tower);

    village.position.set(
      centerX,
      0,
      centerZ
    );

    this.scene.add(village);
    this.structures.push(village);

    return village;
  }

  destroy() {
    for (const structure of this.structures) {
      this.scene.remove(structure);

      structure.traverse((object) => {
        // Shared materials and geometries are disposed
        // once by the builder, not by every structure.
      });
    }

    for (const material of Object.values(this.materials)) {
      material.dispose();
    }

    for (const geometry of Object.values(this.geometries)) {
      geometry.dispose();
    }

    this.structures = [];
  }
}

export default StructureBuilder;
