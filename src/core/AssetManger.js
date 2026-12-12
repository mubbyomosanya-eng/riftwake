import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loader = new GLTFLoader();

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

    let totalBytes = 0;
    let loadedBytes = 0;
    const loadedData = {};

    // Load all files and track total progress
    await Promise.all(files.map(async (file) => {
      return new Promise((resolve, reject) => {
        loader.load(
          `${base}${file.name}`,
          (gltf) => {
            loadedData[file.key] = gltf;
            resolve();
          },
          (xhr) => {
            // This updates the progress bar
            if (xhr.lengthComputable) {
              loadedBytes = xhr.loaded;
              // Note: this logic gets a bit rough with parallel downloads, 
              // but it gives a good visual estimate.
              if (onProgress && xhr.total) {
                const percent = Math.round((loadedBytes / xhr.total) * 100);
                onProgress(percent);
              }
            }
          },
          (err) => {
            reject(new Error(`Could not load ${file.name}. Check GitHub.`));
          }
        );
      });
    }));

    // Map animation names cleanly
    const clips = {
      idle: loadedData.idle.animations[0],
      walk: loadedData.walk.animations[0],
      run: loadedData.run.animations[0],
      jump: loadedData.jump.animations[0],
      attack: loadedData.attack.animations[0],
      death: loadedData.death.animations[0],
    };

    clips.idle.name = 'idle';
    clips.walk.name = 'walk';
    clips.run.name = 'run';
    clips.jump.name = 'jump';
    clips.attack.name = 'attack';
    clips.death.name = 'death';

    return {
      scene: loadedData.paladin.scene,
      clips: Object.values(clips),
    };
  }
}
