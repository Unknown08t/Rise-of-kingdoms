
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

import { GAME_CONFIG } from './config.js';
import { PlayerController } from './player.js';
import { CombatController } from './combat.js';
import { EnemyController } from './enemy.js';
import { WorldEnvironment } from './world.js';
import { StructureBuilder } from './structures.js';
import { VegetationSystem } from './vegetation.js';
import { WeatherSystem } from './weather.js';
import { TimeSystem } from './time.js';

// ==========================================
// RISE OF KINGDOMS: FIRST LIGHT
// Main game engine
// ==========================================

const isMobile =
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    window.innerWidth < 800;

const quality = isMobile
    ? GAME_CONFIG.mobile
    : GAME_CONFIG.desktop;

// ==========================================
// BASIC HTML INTERFACE
// ==========================================

document.body.style.margin = '0';
document.body.style.overflow = 'hidden';
document.body.style.background = '#10151a';

const gameContainer = document.createElement('div');
gameContainer.id = 'game-container';

Object.assign(gameContainer.style, {
    position: 'fixed',
    inset: '0',
    width: '100%',
    height: '100%',
    overflow: 'hidden'
});

document.body.appendChild(gameContainer);

const hud = document.createElement('div');

Object.assign(hud.style, {
    position: 'absolute',
    top: '15px',
    left: '15px',
    color: '#f0e2c0',
    fontFamily: 'Georgia, serif',
    fontSize: '14px',
    textShadow: '1px 2px 4px black',
    pointerEvents: 'none',
    zIndex: '10'
});

hud.innerHTML = `
    <div style="font-size:21px;letter-spacing:2px;">
        FIRST LIGHT
    </div>
    <div id="health-display">HEALTH: 100</div>
    <div id="gold-display">GOLD: 0</div>
    <div id="time-display">TIME: 08:00</div>
`;

gameContainer.appendChild(hud);

// ==========================================
// THREE.JS SCENE
// ==========================================

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x9bb5c5);

const camera = new THREE.PerspectiveCamera(
    GAME_CONFIG.camera.fov,
    window.innerWidth / window.innerHeight,
    0.1,
    1500
);

camera.position.set(0, 5, 10);

const renderer = new THREE.WebGLRenderer({
    antialias: !isMobile,
    powerPreference: 'high-performance'
});

renderer.setSize(window.innerWidth, window.innerHeight);

renderer.setPixelRatio(
    Math.min(
        window.devicePixelRatio,
        quality.pixelRatioLimit
    )
);

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

gameContainer.appendChild(renderer.domElement);

// ==========================================
// WORLD ENVIRONMENT
// ==========================================

const world = new WorldEnvironment(scene, {
    worldSize: GAME_CONFIG.world.worldSize,
    terrainResolution: isMobile ? 128 : GAME_CONFIG.world.terrainResolution,
    forestDensity: GAME_CONFIG.world.forestDensity,
    seed: 12345
});

// ==========================================
// PLAYER
// ==========================================

const spawnX = 0;
const spawnZ = 0;

const groundHeight = world.terrainHeight
    ? world.terrainHeight(spawnX, spawnZ)
    : 0;

const player = new PlayerController(
    scene,
    camera,
    GAME_CONFIG.player
);

// Position the player at the starting location.
if (player.group) {
    player.group.position.set(
        spawnX,
        groundHeight + 1,
        spawnZ
    );
}

// ==========================================
// COMBAT
// ==========================================

const combat = new CombatController(
    player,
    GAME_CONFIG.combat
);

// ==========================================
// STRUCTURES
// ==========================================

const structures = new StructureBuilder(scene, {
    terrainHeight: (x, z) => world.terrainHeight(x, z),
    quality: isMobile ? 'medium' : 'high'
});

// Starting village
structures.createVillage(-55, -35, {
    name: 'First Light'
});

// A distant castle
structures.createCastle(85, 75, {
    name: 'Kingdom Castle'
});

// ==========================================
// VEGETATION
// ==========================================

const vegetation = new VegetationSystem(scene, {
    terrainHeight: (x, z) => world.terrainHeight(x, z),
    mobile: isMobile
});

// ==========================================
// WEATHER
// ==========================================

const weather = new WeatherSystem(scene, {
    mobile: isMobile
});

// ==========================================
// DAY AND NIGHT
// ==========================================

const time = new TimeSystem(scene, {
    startHour: 8,
    dayLengthSeconds: 900
});

// ==========================================
// ENEMIES
// ==========================================

const enemies = [];

function spawnEnemy(x, z, name) {
    const enemy = new EnemyController(
        scene,
        player,
        {
            name,
            health: 100,
            damage: 8,
            movementSpeed: 2.5,
            detectionRange: 25,
            attackRange: 2,
            attackCooldown: 1.5,
            patrolRadius: 12
        }
    );

    if (enemy.group) {
        const height = world.terrainHeight
            ? world.terrainHeight(x, z)
            : 0;

        enemy.group.position.set(x, height + 1, z);
    }

    enemies.push(enemy);
}

spawnEnemy(18, 12, 'Bandit');
spawnEnemy(-22, 25, 'Raider');
spawnEnemy(35, -18, 'Outlaw');
spawnEnemy(-40, -12, 'Bandit');

// ==========================================
// GAME STATE
// ==========================================

const gameState = {
    running: true,
    elapsedTime: 0,
    lastFrame: 0
};

// ==========================================
// HUD UPDATE
// ==========================================

function updateHUD() {
    const healthElement = document.getElementById(
        'health-display'
    );

    const goldElement = document.getElementById(
        'gold-display'
    );

    const timeElement = document.getElementById(
        'time-display'
    );

    if (healthElement && player.getStatus) {
        const status = player.getStatus();

        healthElement.textContent =
            `HEALTH: ${Math.round(status.health ?? 100)}`;
    }

    if (goldElement && player.getStatus) {
        const status = player.getStatus();

        goldElement.textContent =
            `GOLD: ${status.gold ?? 0}`;
    }

    if (timeElement) {
        const currentTime = time.getTime();

        timeElement.textContent =
            `TIME: ${currentTime.formatted}`;
    }
}

// ==========================================
// GAME UPDATE
// ==========================================

function update(deltaTime) {
    if (!gameState.running) return;

    gameState.elapsedTime += deltaTime;

    player.update(deltaTime);
    combat.update(deltaTime);

    for (const enemy of enemies) {
        enemy.update(deltaTime);
    }

    weather.update(deltaTime);
    time.update(deltaTime);

    updateHUD();
}

// ==========================================
// MAIN GAME LOOP
// ==========================================

const clock = new THREE.Clock();

function gameLoop() {
    requestAnimationFrame(gameLoop);

    const deltaTime = Math.min(
        clock.getDelta(),
        0.05
    );

    update(deltaTime);

    renderer.render(scene, camera);
}

// ==========================================
// WINDOW RESIZE
// ==========================================

window.addEventListener('resize', () => {
    camera.aspect =
        window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    renderer.setPixelRatio(
        Math.min(
            window.devicePixelRatio,
            quality.pixelRatioLimit
        )
    );
});

// ==========================================
// BASIC KEYBOARD CONTROLS
// ==========================================

window.addEventListener('keydown', (event) => {
    if (event.code === 'Escape') {
        gameState.running = !gameState.running;
    }
});

// ==========================================
// START GAME
// ==========================================

console.log('RISE OF KINGDOMS: FIRST LIGHT');
console.log('Game engine initialized.');
console.log('Mobile device:', isMobile);
console.log('Enemies:', enemies.length);

gameLoop();
