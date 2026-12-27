
/**
 * RISE OF KINGDOMS: FIRST LIGHT
 * Dynamic Weather System
 * Version 0.1.0
 *
 * Features:
 * - Clear weather
 * - Cloudy weather
 * - Rain
 * - Heavy rain
 * - Snow
 * - Fog
 * - Wind
 * - Weather transitions
 * - Atmospheric lighting
 */

import * as THREE from
  "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

export class WeatherSystem {
  constructor(scene, options = {}) {
    this.scene = scene;

    this.options = {
      rainCount: options.rainCount ?? 2500,
      snowCount: options.snowCount ?? 1800,
      mobile: options.mobile ?? false,
      worldSize: options.worldSize ?? 180
    };

    this.weather = "clear";
    this.windStrength = 0;
    this.windDirection = new THREE.Vector3(1, 0, 0);

    this.rainParticles = null;
    this.snowParticles = null;

    this.clock = new THREE.Clock();

    this.createParticles();
    this.createSky();
    this.createClouds();
    this.applyWeather("clear");
  }

  createParticles() {
    const rainCount = this.options.mobile
      ? Math.floor(this.options.rainCount * 0.35)
      : this.options.rainCount;

    const snowCount = this.options.mobile
      ? Math.floor(this.options.snowCount * 0.35)
      : this.options.snowCount;

    this.rainPositions = new Float32Array(rainCount * 3);
    this.snowPositions = new Float32Array(snowCount * 3);

    for (let i = 0; i < rainCount; i++) {
      this.rainPositions[i * 3] =
        (Math.random() - 0.5) * this.options.worldSize;

      this.rainPositions[i * 3 + 1] =
        Math.random() * 50;

      this.rainPositions[i * 3 + 2] =
        (Math.random() - 0.5) * this.options.worldSize;
    }

    for (let i = 0; i < snowCount; i++) {
      this.snowPositions[i * 3] =
        (Math.random() - 0.5) * this.options.worldSize;

      this.snowPositions[i * 3 + 1] =
        Math.random() * 50;

      this.snowPositions[i * 3 + 2] =
        (Math.random() - 0.5) * this.options.worldSize;
    }

    const rainGeometry = new THREE.BufferGeometry();

    rainGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(this.rainPositions, 3)
    );

    const snowGeometry = new THREE.BufferGeometry();

    snowGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(this.snowPositions, 3)
    );

    this.rainParticles = new THREE.Points(
      rainGeometry,
      new THREE.PointsMaterial({
        color: 0xb9d5e5,
        size: 0.16,
        transparent: true,
        opacity: 0.75
      })
    );

    this.snowParticles = new THREE.Points(
      snowGeometry,
      new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.28,
        transparent: true,
        opacity: 0.9
      })
    );

    this.rainParticles.visible = false;
    this.snowParticles.visible = false;

    this.scene.add(this.rainParticles);
    this.scene.add(this.snowParticles);
  }

  createSky() {
    this.sky = new THREE.Mesh(
      new THREE.SphereGeometry(400, 32, 16),
      new THREE.MeshBasicMaterial({
        color: 0x9bb7ce,
        side: THREE.BackSide
      })
    );

    this.scene.add(this.sky);
  }

  createClouds() {
    this.clouds = [];

    const count = this.options.mobile ? 8 : 18;

    const cloudMaterial = new THREE.MeshStandardMaterial({
      color: 0xe2e2df,
      roughness: 1
    });

    for (let i = 0; i < count; i++) {
      const cloud = new THREE.Group();

      const parts = 4 + Math.floor(Math.random() * 4);

      for (let j = 0; j < parts; j++) {
        const puff = new THREE.Mesh(
          new THREE.SphereGeometry(
            3 + Math.random() * 3,
            8,
            6
          ),
          cloudMaterial
        );

        puff.position.set(
          (Math.random() - 0.5) * 10,
          Math.random() * 2,
          (Math.random() - 0.5) * 5
        );

        puff.scale.set(1.5, 0.6, 1);

        cloud.add(puff);
      }

      cloud.position.set(
        (Math.random() - 0.5) * 250,
        55 + Math.random() * 20,
        (Math.random() - 0.5) * 250
      );

      this.scene.add(cloud);
      this.clouds.push(cloud);
    }
  }

  applyWeather(type) {
    const presets = {
      clear: {
        sky: 0x9bb7ce,
        fog: 0xb5c2c5,
        fogDensity: 0.0008,
        rain: false,
        snow: false,
        cloudOpacity: 0.9,
        wind: 0.5
      },

      cloudy: {
        sky: 0x74818b,
        fog: 0x89949a,
        fogDensity: 0.0015,
        rain: false,
        snow: false,
        cloudOpacity: 1,
        wind: 2
      },

      rain: {
        sky: 0x566674,
        fog: 0x707d83,
        fogDensity: 0.002,
        rain: true,
        snow: false,
        cloudOpacity: 1,
        wind: 5
      },

      storm: {
        sky: 0x343d4b,
        fog: 0x555e67,
        fogDensity: 0.003,
        rain: true,
        snow: false,
        cloudOpacity: 1,
        wind: 12
      },

      fog: {
        sky: 0xa4aaa9,
        fog: 0xc0c6c2,
        fogDensity: 0.009,
        rain: false,
        snow: false,
        cloudOpacity: 0.3,
        wind: 0.2
      },

      snow: {
        sky: 0x9ba9b4,
        fog: 0xcbd5d9,
        fogDensity: 0.0025,
        rain: false,
        snow: true,
        cloudOpacity: 1,
        wind: 3
      }
    };

    const preset = presets[type];

    if (!preset) {
      throw new Error("Unknown weather type: " + type);
    }

    this.weather = type;
    this.windStrength = preset.wind;

    this.rainParticles.visible = preset.rain;
    this.snowParticles.visible = preset.snow;

    this.sky.material.color.setHex(preset.sky);

    this.scene.fog = new THREE.FogExp2(
      preset.fog,
      preset.fogDensity
    );

    this.clouds.forEach(cloud => {
      cloud.visible = preset.cloudOpacity > 0;
    });
  }

  setWind(direction, strength) {
    this.windDirection.copy(direction).normalize();

    this.windStrength = Math.max(
      0,
      Math.min(20, strength)
    );
  }

  updateRain(deltaTime) {
    if (!this.rainParticles.visible) return;

    const positions =
      this.rainParticles.geometry.attributes.position;

    for (let i = 0; i < positions.count; i++) {
      let y = positions.getY(i);

      y -= deltaTime * 35;

      if (y < 0) {
        y = 50;
      }

      positions.setY(i, y);

      positions.setX(
        i,
        positions.getX(i) +
        this.windDirection.x *
        this.windStrength *
        deltaTime
      );

      positions.setZ(
        i,
        positions.getZ(i) +
        this.windDirection.z *
        this.windStrength *
        deltaTime
      );
    }

    positions.needsUpdate = true;
  }

  updateSnow(deltaTime) {
    if (!this.snowParticles.visible) return;

    const positions =
      this.snowParticles.geometry.attributes.position;

    for (let i = 0; i < positions.count; i++) {
      let y = positions.getY(i);

      y -= deltaTime * 2.5;

      if (y < 0) {
        y = 50;
      }

      const sway = Math.sin(
        this.clock.elapsedTime * 2 + i
      ) * 0.015;

      positions.setY(i, y);

      positions.setX(
        i,
        positions.getX(i) +
        (sway + this.windDirection.x * this.windStrength * 0.03) *
        deltaTime
      );

      positions.setZ(
        i,
        positions.getZ(i) +
        this.windDirection.z *
        this.windStrength *
        0.03 *
        deltaTime
      );
    }

    positions.needsUpdate = true;
  }

  updateClouds(deltaTime) {
    for (const cloud of this.clouds) {
      cloud.position.x +=
        this.windStrength * deltaTime * 0.3;

      if (cloud.position.x > 150) {
        cloud.position.x = -150;
      }
    }
  }

  update(deltaTime) {
    this.clock.getDelta();

    this.updateRain(deltaTime);
    this.updateSnow(deltaTime);
    this.updateClouds(deltaTime);
  }

  getWeather() {
    return {
      type: this.weather,
      windStrength: this.windStrength,
      raining: this.rainParticles.visible,
      snowing: this.snowParticles.visible
    };
  }

  destroy() {
    this.scene.remove(this.rainParticles);
    this.scene.remove(this.snowParticles);
    this.scene.remove(this.sky);

    this.rainParticles.geometry.dispose();
    this.rainParticles.material.dispose();

    this.snowParticles.geometry.dispose();
    this.snowParticles.material.dispose();

    this.sky.geometry.dispose();
    this.sky.material.dispose();

    for (const cloud of this.clouds) {
      this.scene.remove(cloud);

      cloud.traverse(object => {
        if (object.geometry) object.geometry.dispose();
      });
    }

    if (this.clouds.length) {
      this.clouds[0].traverse(object => {
        if (object.material) {
          object.material.dispose();
        }
      });
    }

    this.clouds = [];
  }
}

export default WeatherSystem;
