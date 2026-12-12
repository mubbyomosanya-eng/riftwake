import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loader = new GLTFLoader();

function loadGLTF(url) {
  return new Promise((resolve, reject) => {
    loader.load(url, resolve, undefined, (err) => {
      reject(new Error(`Failed to load: ${url}`));
    });
  });
}

export class AssetManager {
  static async loadAll(onProgress) {
    const base = '/assets/models/';
    
    // We list them exactly as they are on GitHub
    const files = [
      { key: 'paladin', name: 'paladin.glb' },
      { key: 'idle', name: 'idle.glb' },
      { key: 'walk', name: 'walk.glb' },
      { key: 'run', name: 'Run.glb' },
      { key: 'jump', name: 'jump.glb' },
      { key: 'attack', name: 'attack.glb' },
      { key: 'death', name: 'death.glb' },
    ];

    const loaded = {};

    // Load them one by one so we can report progress
    for (const file of files) {
      if (onProgress) onProgress(`Loading ${file.name}...`);
      try {
        loaded[file.key] = await loadGLTF(`${base}${file.name}`);
      } catch (err) {
        // If one fails, throw an error that tells us exactly which file broke
        throw new Error(`Could not load ${file.name}. Check if the file exists in GitHub and capitalization matches.`);
      }
    }

    // Map animation names cleanly
    const clips = {
      idle: loaded.idle.animations[0],
      walk: loaded.walk.animations[0],
      run: loaded.run.animations[0],
      jump: loaded.jump.animations[0],
      attack: loaded.attack.animations[0],
      death: loaded.death.animations[0],
    };

    // Rename clips so the AnimationController can find them
    clips.idle.name = 'idle';
    clips.walk.name = 'walk';
    clips.run.name = 'run';
    clips.jump.name = 'jump';
    clips.attack.name = 'attack';
    clips.death.name = 'death';

    return {
      scene: loaded.paladin.scene,
      clips: Object.values(clips),
    };
  }
}
