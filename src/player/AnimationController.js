import * as THREE from 'three';

export class AnimationController {
  constructor(root, clips) {
    this.mixer = new THREE.AnimationMixer(root);
    this.actions = {};
    this.currentAction = null;
    this.isLocked = false;

    for (const clip of clips) {
      const action = this.mixer.clipAction(clip);
      this.actions[clip.name] = action;
      
      if (['jump', 'attack', 'death'].includes(clip.name)) {
        action.loop = THREE.LoopOnce;
        action.clampWhenFinished = true;
      }
    }

    this.mixer.addEventListener('finished', (e) => {
      if (e.action === this.actions.attack || e.action === this.actions.jump) {
        this.isLocked = false;
        this.play('idle');
      }
    });

    this.play('idle');
  }

  play(name, fadeTime = 0.2) {
    const nextAction = this.actions[name];
    if (!nextAction || this.currentAction === nextAction) return;
    if (this.isLocked && name !== 'death') return;

    if (this.currentAction) {
      nextAction.reset().fadeIn(fadeTime).play();
      this.currentAction.fadeOut(fadeTime);
    } else {
      nextAction.fadeIn(fadeTime).play();
    }

    this.currentAction = nextAction;
  }

  triggerOneShot(name) {
  if (this.isLocked || !this.actions[name]) return;

  // Start the animation before locking the controller.
  this.play(name, 0.1);
  this.isLocked = true;
  }

  update(dt) {
    this.mixer.update(dt);
  }
}
