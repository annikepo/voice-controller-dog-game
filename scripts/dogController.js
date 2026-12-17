import * as THREE from 'three';

export class DogController {
  constructor(gltf) {
    this.mixer = new THREE.AnimationMixer(gltf.scene);
    this.clips = gltf.animations;
    this.currentAction = null;
    this.isSitting = false;

    // Map exact commands to the glTF animation clip names
    this.commands = {
      attack: 'Attack',
      eat: 'Eating',
      eating: 'Eating',
      gallop: 'Gallop',
      jump: 'Gallop_Jump',
      idle: 'Idle',
      idle2: 'Idle_2',
      headlow: 'Idle_2_HeadLow',
      hit1: 'Idle_HitReact1',
      hit2: 'Idle_HitReact2',
      sit: 'Sit', // Make sure this matches the exact Sit clip name in your file
      walk: 'Walk',
      death: 'Death'
    };

    // Return to Idle automatically after one-shot actions (except Sit)
    this.mixer.addEventListener('finished', () => {
      if (!this.isSitting) {
        this.playCommand('idle');
      }
    });
  }

  playCommand(rawInput) {
    const cmd = rawInput.trim().toLowerCase();
    const clipName = this.commands[cmd];

    if (!clipName) {
      console.warn(`Unknown command: "${rawInput}"`);
      return;
    }

    const clip = THREE.AnimationClip.findByName(this.clips, clipName);
    if (!clip) {
      console.warn(`Animation clip "${clipName}" not found in model.`);
      return;
    }

    const nextAction = this.mixer.clipAction(clip);

    if (this.currentAction && this.currentAction !== nextAction) {
      this.currentAction.fadeOut(0.2);
    }

    nextAction.reset().fadeIn(0.2);

    if (cmd === 'sit') {
      // Play once and freeze on the final seated frame
      this.isSitting = true;
      nextAction.setLoop(THREE.LoopOnce);
      nextAction.clampWhenFinished = true;
    } else if (['attack', 'jump', 'hit1', 'hit2', 'death'].includes(cmd)) {
      // Play once, then return to Idle (except Death, which stays down)
      this.isSitting = (cmd === 'death');
      nextAction.setLoop(THREE.LoopOnce);
      nextAction.clampWhenFinished = true;
    } else {
      // Continuous looping animations (Idle, Walk, Gallop, Eating)
      this.isSitting = false;
      nextAction.setLoop(THREE.LoopRepeat);
      nextAction.clampWhenFinished = false;
    }

    nextAction.play();
    this.currentAction = nextAction;
  }

  update(deltaSeconds) {
    this.mixer.update(deltaSeconds);
  }
}