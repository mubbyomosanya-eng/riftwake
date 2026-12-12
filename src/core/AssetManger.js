import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loader = new GLTFLoader();

function loadGLTF(url) {
  return new Promise((resolve, reject) => {
    loader.load(url, resolve, undefined, (err) => {
      console.error(`Failed to load ${url}`, err);
      reject(err);
    });
  });
}

export class AssetManager {
  static async loadAll() {
    const base = '/assets/models/';
    
    // Load all files concurrently. 
    // NOTE: Vercel/Linux is case-sensitive. 'Run.glb' has a capital R.
    const [paladin, idle, walk, run, jump, attack, death] = await Promise.all([
      loadGLTF(`${base}paladin.glb`),
      loadGLTF(`${base}idle.glb`),
      loadGLTF(`${base}walk.glb`),
      loadGLTF(`${base}Run.glb`), // <--- Capital R here
      loadGLTF(`${base}jump.glb`),
      loadGLTF(`${base}attack.glb`),
      loadGLTF(`${base}death.glb`),
    ]);

    // Map animation names cleanly (Mixamo exports them with weird names)
    const clips = {
      idle: idle.animations[0],
      walk: walk.animations[0],
      run: run.animations[0],
      jump: jump.animations[0],
      attack: attack.animations[0],
      death: death.animations[0],
    };

    // Fix Mixamo weird naming by assigning specific names to clips so we can find them later
    clips.idle.name = 'idle';
    clips.walk.name = 'walk';
    clips.run.name = 'run';
    clips.jump.name = 'jump';
    clips.attack.name = 'attack';
    clips.death.name = 'death';

    return {
      scene: paladin.scene,
      clips: Object.values(clips),
    };
  }
}
