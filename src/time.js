
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

export class TimeSystem {
    constructor(scene, options = {}) {
        this.scene = scene;

        this.dayLengthSeconds = options.dayLengthSeconds ?? 900;
        this.timeScale = options.timeScale ?? 1;

        this.hour = options.startHour ?? 8;
        this.isPaused = false;

        this.sun = options.sunLight ?? new THREE.DirectionalLight(
            0xffe3b0,
            2.2
        );

        this.moon = new THREE.DirectionalLight(
            0x9bbcff,
            0.15
        );

        this.ambient = new THREE.HemisphereLight(
            0xc3d9ff,
            0x493b2d,
            0.65
        );

        this.ownsSun = !options.sunLight;

        if (this.ownsSun) {
            this.scene.add(this.sun);
        }

        this.scene.add(this.moon);
        this.scene.add(this.ambient);

        this.sun.castShadow = true;
        this.moon.castShadow = false;

        this.sun.position.set(100, 150, 50);
        this.moon.position.set(-100, -100, -50);

        this.updateLighting();
    }

    update(deltaTime) {
        if (this.isPaused) return;

        const hoursPerSecond = 24 / this.dayLengthSeconds;

        this.hour += deltaTime * hoursPerSecond * this.timeScale;

        if (this.hour >= 24) {
            this.hour %= 24;
        }

        this.updateLighting();
    }

    setTime(hour) {
        this.hour = ((hour % 24) + 24) % 24;
        this.updateLighting();
    }

    setTimeScale(scale) {
        this.timeScale = Math.max(0, scale);
    }

    pause() {
        this.isPaused = true;
    }

    resume() {
        this.isPaused = false;
    }

    updateLighting() {
        const angle = ((this.hour - 6) / 24) * Math.PI * 2;

        const sunHeight = Math.sin(angle);
        const sunX = Math.cos(angle);

        const sunDirection = new THREE.Vector3(
            sunX,
            sunHeight,
            0.35
        ).normalize();

        const sunPosition = sunDirection.clone().multiplyScalar(150);

        this.sun.position.copy(sunPosition);

        const daylight = THREE.MathUtils.clamp(
            (sunHeight + 0.15) / 0.65,
            0,
            1
        );

        const night = 1 - daylight;

        // Sun intensity
        this.sun.intensity = THREE.MathUtils.lerp(
            0.08,
            2.4,
            daylight
        );

        // Sun colour
        const sunriseColor = new THREE.Color(0xff8c55);
        const daylightColor = new THREE.Color(0xffe5c0);
        const sunsetColor = new THREE.Color(0xff7545);

        let sunColor;

        if (this.hour >= 5 && this.hour < 8) {
            sunColor = sunriseColor.clone().lerp(
                daylightColor,
                (this.hour - 5) / 3
            );
        } else if (this.hour >= 16 && this.hour < 20) {
            sunColor = daylightColor.clone().lerp(
                sunsetColor,
                (this.hour - 16) / 4
            );
        } else {
            sunColor = daylightColor;
        }

        this.sun.color.copy(sunColor);

        // Moonlight
        this.moon.position.copy(
            sunPosition.clone().negate()
        );

        this.moon.intensity = THREE.MathUtils.lerp(
            0.22,
            0.02,
            daylight
        );

        // Ambient lighting
        this.ambient.intensity = THREE.MathUtils.lerp(
            0.22,
            0.85,
            daylight
        );

        // Sky-independent ambient colours
        this.ambient.color.set(
            daylight > 0.4 ? 0xb8d8ff : 0x52658c
        );

        this.ambient.groundColor.set(
            daylight > 0.4 ? 0x66513c : 0x171b2b
        );

        this.sun.castShadow = daylight > 0.15;

        this.isNight = daylight < 0.15;
    }

    getTime() {
        const hours = Math.floor(this.hour);
        const minutes = Math.floor(
            (this.hour - hours) * 60
        );

        return {
            hour: hours,
            minutes,
            formatted:
                String(hours).padStart(2, '0') +
                ':' +
                String(minutes).padStart(2, '0'),
            isNight: this.isNight
        };
    }

    destroy() {
        if (this.ownsSun) {
            this.scene.remove(this.sun);
        }

        this.scene.remove(this.moon);
        this.scene.remove(this.ambient);
    }
}
