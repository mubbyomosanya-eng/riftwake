import * as THREE from 'three';

export class AnimationController {
  constructor(root, clips) {
    this.mixer = new THREE.AnimationMixer(root);
    this.actions = {};
    this.currentAction = null;
    this.isLocked = false; // Used for one-shot animations (attack, jump)

    // Create actions for each clip
    for (const clip of clips) {
      const action = this.mixer.clipAction(clip);
      this.actions[clip.name] = action;
      
      // Setup one-shot animations to clamp at the end
      if (['jump', 'attack', 'death'].includes(clip.name)) {
        action.loop = THREE.LoopOnce;
        action.clampWhenFinished = true;
      }
    }

    // When a one-shot animation finishes, unlock the controller
    this.mixer.addEventListener('finished', (e) => {
      if (e.action === this.actions.attack || e.action === this.actions.jump) {
        this.isLocked = false;
        this.play('idle');
      }
    });

    // Start with idle
    this.play('idle');
  }

  play(name, fadeTime = 0.2) {
    const nextAction = this.actions[name];
    if (!nextAction || this.currentAction === nextAction) return;

    // If locked, only allow death to interrupt (later we'll add hurt)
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
    if (this.isLocked) return;
    this.isLocked = true;
    this.play(name, 0.1);
  }

  update(dt) {
    this.mixer.update(dt);
  }
}
