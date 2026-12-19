
import * as THREE from 'three';

export class AnimationController {
  constructor(root, clips) {
    this.mixer = new THREE.AnimationMixer(root);
    this.actions = {};
    this.currentAction = null;
    this.isLocked = false;

    this.oneShotAction = null;
    this.oneShotRemaining = 0;

    for (const clip of clips) {
      const action = this.mixer.clipAction(clip);
      this.actions[clip.name] = action;

      if (['jump', 'attack', 'death'].includes(clip.name)) {
        action.setLoop(THREE.LoopOnce, 1);
        action.clampWhenFinished = true;
      }
    }

    this.mixer.addEventListener('finished', (event) => {
      if (event.action === this.oneShotAction) {
        this.finishOneShot();
      }
    });

    this.play('idle');
  }

  play(name, fadeTime = 0.2) {
    const nextAction = this.actions[name];

    if (!nextAction) return;
    if (this.currentAction === nextAction) return;
    if (this.isLocked && name !== 'death') return;

    nextAction.reset();
    nextAction.enabled = true;
    nextAction.paused = false;
    nextAction.fadeIn(fadeTime).play();

    if (this.currentAction) {
      this.currentAction.fadeOut(fadeTime);
    }

    this.currentAction = nextAction;
  }

  triggerOneShot(name) {
    if (this.isLocked || !this.actions[name]) return;

    const action = this.actions[name];

    this.play(name, 0.1);

    this.isLocked = true;
    this.oneShotAction = action;
    this.oneShotRemaining = action.getClip().duration;
  }

  finishOneShot() {
    if (!this.oneShotAction) return;

    this.oneShotAction = null;
    this.oneShotRemaining = 0;
    this.isLocked = false;

    this.play('idle', 0.12);
  }

  update(dt) {
    this.mixer.update(dt);

    if (this.oneShotAction) {
      this.oneShotRemaining -= dt;

      if (this.oneShotRemaining <= 0) {
        this.finishOneShot();
      }
    }
  }
}
