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
    
    const files = [
      { key: 'paladin', name: 'paladin.glb' },
      { key: 'idle', name: 'idle.glb' },
      { key: 'walk', name: 'walk.glb' },
      { key: 'run', name: 'Run.glb' },
      { key: 'jump', name: 'jump.glb' },
      { key: 'attack', name: 'attack.glb' },
      { key: 'death', name: 'death.glb' },
    ];

    if (onProgress) onProgress('Downloading 3D models (this may take a moment)...');

    // Load them ALL at the same time (Parallel)
    const promises = files.map(async (file) => {
      try {
        const data = await loadGLTF(`${base}${file.name}`);
        return { key: file.key, data };
      } catch (err) {
        throw new Error(`Could not load ${file.name}. Check GitHub for exact spelling/capitalization.`);
      }
    });

    // Wait for all downloads to finish
    const results = await Promise.all(promises);

    // Convert array back to an object
    const loaded = {};
    results.forEach(res => loaded[res.key] = res.data);

    // Map animation names cleanly
    const clips = {
      idle: loaded.idle.animations[0],
      walk: loaded.walk.animations[0],
      run: loaded.run.animations[0],
      jump: loaded.jump.animations[0],
      attack: loaded.attack.animations[0],
      death: loaded.death.animations[0],
    };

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
