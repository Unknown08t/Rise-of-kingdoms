
/**
 * RISE OF KINGDOMS
 * Central Game Configuration
 * Version 0.1
 */

export const GAME_CONFIG = {

  title: "Rise of Kingdoms",
  subtitle: "First Light",
  version: "0.1.0",

  // WORLD SETTINGS
  world: {
    size: 500,
    terrainResolution: 256,
    forestDensity: 0.75,
    villageCount: 8,
    castleCount: 3,
    dayNightCycle: true,
    weatherSystem: true
  },

  // PLAYER SETTINGS
  player: {
    walkSpeed: 5.5,
    sprintSpeed: 9,
    jumpHeight: 2.5,
    maxHealth: 100,
    startingGold: 0,
    startingLevel: 1
  },

  // COMBAT SETTINGS
  combat: {
    swordDamage: 25,
    shieldBlocking: true,
    staminaSystem: true,
    weaponDurability: true,
    enemyAI: true
  },

  // GRAPHICS SETTINGS
  graphics: {

    shadows: true,
    shadowMapResolution: 2048,

    volumetricFog: true,
    atmosphericLighting: true,

    globalIllumination: true,
    screenSpaceReflections: true,

    ambientOcclusion: true,
    antialiasing: true,

    toneMapping: "ACES",
    textureQuality: "high",

    // These are desired features.
    // Actual renderer implementations
    // will be added in later development.
  },

  // MOBILE GRAPHICS
  mobile: {
    enabled: true,
    joystick: true,
    touchCamera: true,
    touchCombat: true,

    defaultGraphics: "medium",
    pixelRatioLimit: 1.5,
    shadowResolution: 1024
  },

  // DESKTOP GRAPHICS
  desktop: {
    defaultGraphics: "high",
    pixelRatioLimit: 2,
    shadowResolution: 4096
  },

  // CAMERA SETTINGS
  camera: {
    firstPerson: true,
    thirdPerson: true,
    defaultMode: "thirdPerson",
    fieldOfView: 70,
    mouseSensitivity: 0.0025,
    touchSensitivity: 0.006
  },

  // PROGRESSION
  progression: {
    experienceSystem: true,
    recruitment: true,
    kingdomManagement: true,
    territoryConquest: true,
    diplomacy: true
  }

};

export default GAME_CONFIG;
