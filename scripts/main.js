const puppyViewer = document.getElementById('puppy-3d');
const statusEl = document.getElementById('status');
const animListEl = document.getElementById('available-anims');
const barkBubble = document.getElementById('bark-bubble');

let currentState = 'Idle';
let availableAnimations = [];
let actionTimeout;

// Map commands that don't exist verbatim in the .glb to the closest clip
const COMMAND_ALIASES = {
  stop: 'Idle',
  'small-jump': 'Gallop',
  'small jump': 'Gallop',     
  'big-jump': 'Gallop_Jump',
  'big jump': 'Gallop_Jump',  
  sit: 'Idle_2_HeadLow',      
};

// Animations that play once and return to Idle
const ONE_SHOT_ANIMS = ['Attack', 'Gallop_Jump', 'Idle_HitReact1', 'Idle_HitReact2'];

// Animations that play once and STAY frozen on the last frame
const HOLD_POSE_ANIMS = ['Sit', 'Death', 'Idle_2_HeadLow'];

// 1. Detect all built-in skeletal animations when puppy.glb loads
puppyViewer.addEventListener('load', () => {
  availableAnimations = puppyViewer.availableAnimations || [];
  console.log('Available animations:', availableAnimations);
  setPuppyAction('Idle');
});

// Keep hold-pose animations frozen on the last frame when finished
puppyViewer.addEventListener('finished', () => {
  if (HOLD_POSE_ANIMS.includes(currentState)) {
    puppyViewer.pause();
    if (puppyViewer.duration > 0) {
      puppyViewer.currentTime = Math.max(0, puppyViewer.duration - 0.05);
    }
  } else if (ONE_SHOT_ANIMS.includes(currentState)) {
    setPuppyAction('Idle');
  }
});

// --- Real MP3 Sound Controller ---
const sounds = {
  Attack: new Audio('sounds/bark.mp3'),
  Gallop_Jump: new Audio('sounds/jump.mp3'),
  Sit: new Audio('sounds/sit.mp3'),
  Idle_2_HeadLow: new Audio('sounds/sit.mp3'),
  Death: new Audio('sounds/death.mp3'),
  Walk: new Audio('sounds/walk.mp3'),
  Gallop: new Audio('sounds/gallop.mp3'),
  Eating: new Audio('sounds/eat.mp3'),
};

// Loop continuous actions
sounds.Walk.loop = true;
sounds.Gallop.loop = true;
sounds.Eating.loop = true;
sounds.Attack.loop = true;
sounds.Gallop_Jump.loop = true;
sounds.Sit.loop = true;
sounds.Idle_2_HeadLow.loop = true;
sounds.Death.loop = true;


// Adjust volume per sound (0.0 to 1.0)
sounds.Walk.volume = 0.5;
sounds.Gallop.volume = 0.65;
sounds.Eating.volume = 0.7;
sounds.Attack.volume = 0.8;
sounds.Gallop_Jump.volume = 0.8;
sounds.Sit.volume = 0.7;
sounds.Idle_2_HeadLow.volume = 0.7;
sounds.Death.volume = 0.8;
sounds.Walk.volume = 0.5;
sounds.Gallop.volume = 0.65;
sounds.Eating.volume = 0.7;

let currentSound = null;

function stopActionSounds() {
  if (currentSound) {
    currentSound.pause();
    currentSound.currentTime = 0;
    currentSound = null;
  }
}

function triggerSoundForAction(actionName) {
  stopActionSounds();

  const sound = sounds[actionName];
  if (!sound) return; // Idle stays quiet

  sound.currentTime = 0;
  sound.play().catch((err) => {
    console.warn(`Could not play sound for ${actionName}:`, err);
  });
  currentSound = sound;
}

function setPuppyAction(command) {
  clearTimeout(actionTimeout);
  barkBubble.classList.add('hidden');
  puppyViewer.timeScale = 1.0;

  const cleanCmd = command.trim().toLowerCase();
  const targetName = COMMAND_ALIASES[cleanCmd] || command.trim();

  // Match exact animation name (case-insensitive)
  const exactClip = availableAnimations.find(
    (name) => name.toLowerCase() === targetName.toLowerCase()
  );

  if (!exactClip) {
    console.warn(`Animation "${command}" not found. Available:`, availableAnimations);
    return;
  }

  currentState = exactClip;
  const isOneShot = ONE_SHOT_ANIMS.includes(exactClip);
  const isHoldPose = HOLD_POSE_ANIMS.includes(exactClip);

  puppyViewer.animationName = exactClip;
  puppyViewer.currentTime = 0;
  puppyViewer.loop = !(isOneShot || isHoldPose);
  puppyViewer.play();

  // Play matching sound (and stop any previous looping sound)
  triggerSoundForAction(exactClip);

  if (exactClip === 'Attack') {
    barkBubble.classList.remove('hidden');
    actionTimeout = setTimeout(() => barkBubble.classList.add('hidden'), 1100);
  }
}
//
// 2. Keyboard controls mapped to exact animation names
window.addEventListener('keydown', (e) => {
  if (e.key === '1') setPuppyAction('Idle');
  if (e.key === '2') setPuppyAction('Gallop');
  if (e.key === '3' || e.code === 'Space') setPuppyAction('Gallop_Jump');
  if (e.key === '4') setPuppyAction('Sit');
  if (e.key === '5') setPuppyAction('Attack');
  if (e.key === '6') setPuppyAction('Eating');
  if (e.key === '7') setPuppyAction('Walk');
  if (e.key === '8') setPuppyAction('Death');
});

// 3. Button controls
document.querySelectorAll('.action-buttons button').forEach((btn) => {
  btn.addEventListener('click', () => setPuppyAction(btn.dataset.action));
});

// 4. Voice Control + Brave/Firefox Mic Fallback
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

async function startMicVolumeFallback() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const source = audioCtx.createMediaStreamSource(stream);
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);

    const data = new Uint8Array(analyser.frequencyBinCount);
    statusEl.innerText = 'Mic Mode: Speak softly to Gallop, louder to Jump, clap to Attack!';

    let cooldown = 0;
    function listenVolume() {
      analyser.getByteFrequencyData(data);
      const avg = data.reduce((a, b) => a + b, 0) / data.length;
      if (cooldown > 0) cooldown--;
      else if (avg > 40) { setPuppyAction('Attack'); cooldown = 35; }
      else if (avg > 24) { setPuppyAction('Gallop_Jump'); cooldown = 45; }
      else if (avg > 12) { setPuppyAction('Gallop'); cooldown = 30; }
      requestAnimationFrame(listenVolume);
    }
    listenVolume();
  } catch {
    statusEl.innerText = 'Listening... Say: "Stop", "Small-jump", "Big-Jump", "Sit", "Attack", "Eating", "Walk", or "Death"';
  }
}

document.getElementById('start-btn').addEventListener('click', () => {
  if (!SpeechRecognition) { startMicVolumeFallback(); return; }

  const recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = 'en-US';
  let fellBack = false;

  recognition.onresult = (event) => {
    const latest = event.results[event.results.length - 1][0].transcript.toLowerCase().trim();
    statusEl.innerText = `Heard: "${latest}"`;

    // Check aliases first (e.g., "sit")
    for (const alias of Object.keys(COMMAND_ALIASES)) {
      if (latest.includes(alias)) {
        setPuppyAction(alias);
        return;
      }
    }

    // Match spoken words against exact available animation names
    const sortedClips = [...availableAnimations].sort((a, b) => b.length - a.length);
    for (const clip of sortedClips) {
      const spokenForm = clip.toLowerCase().replace(/_/g, ' ');
      if (latest.includes(spokenForm) || latest.includes(clip.toLowerCase())) {
        setPuppyAction(clip);
        break;
      }
    }
  };

  recognition.onerror = (event) => {
    if (event.error === 'network' && !fellBack) {
      fellBack = true;
      recognition.stop();
      startMicVolumeFallback();
    }
  };

  recognition.onend = () => { if (!fellBack) recognition.start(); };
  recognition.start();
  statusEl.innerText = `Listening... Say: Sit, ${availableAnimations.join(', ')}`;
});