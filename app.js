/**
 * Family Roulette - Main Application
 * FULLSCREEN VERSION with random duration and slow stop
 */

// ============================================
// Sound Engine - Web Audio API Synthesizer
// ============================================
class SoundEngine {
  constructor() {
    this.audioContext = null;
    this.enabled = true;
    this.initialized = false;
  }

  init() {
    if (this.initialized) return;
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      this.initialized = true;
    } catch (e) {
      console.warn('Web Audio API not supported');
      this.enabled = false;
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  // Play a tick sound (for wheel spinning)
  playTick(pitch = 1) {
    if (!this.enabled || !this.audioContext) return;

    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.connect(gain);
    gain.connect(this.audioContext.destination);

    osc.frequency.value = 600 * pitch;
    osc.type = 'triangle';

    gain.gain.setValueAtTime(0.15, this.audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.08);

    osc.start(this.audioContext.currentTime);
    osc.stop(this.audioContext.currentTime + 0.08);
  }

  // Play victory fanfare (for positive outcomes)
  playFanfare() {
    if (!this.enabled || !this.audioContext) return;

    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    const duration = 0.15;

    notes.forEach((freq, i) => {
      const osc = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();

      osc.connect(gain);
      gain.connect(this.audioContext.destination);

      osc.frequency.value = freq;
      osc.type = 'sine';

      const startTime = this.audioContext.currentTime + i * duration;
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.2, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration + 0.1);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.2);
    });

    // Add a sparkle effect
    setTimeout(() => {
      for (let i = 0; i < 3; i++) {
        setTimeout(() => {
          const osc = this.audioContext.createOscillator();
          const gain = this.audioContext.createGain();
          osc.connect(gain);
          gain.connect(this.audioContext.destination);
          osc.frequency.value = 2000 + Math.random() * 1000;
          osc.type = 'sine';
          gain.gain.setValueAtTime(0.05, this.audioContext.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.1);
          osc.start();
          osc.stop(this.audioContext.currentTime + 0.1);
        }, i * 80);
      }
    }, 500);
  }

  // Play sad trombone (for negative outcomes)
  playSadTrombone() {
    if (!this.enabled || !this.audioContext) return;

    const notes = [311.13, 293.66, 277.18, 261.63]; // Eb4, D4, C#4, C4 (descending)
    const durations = [0.3, 0.3, 0.3, 0.6];

    let time = this.audioContext.currentTime;

    notes.forEach((freq, i) => {
      const osc = this.audioContext.createOscillator();
      const gain = this.audioContext.createGain();

      osc.connect(gain);
      gain.connect(this.audioContext.destination);

      osc.frequency.value = freq;
      osc.type = 'sawtooth';

      // Add vibrato for the last note
      if (i === notes.length - 1) {
        const vibrato = this.audioContext.createOscillator();
        const vibratoGain = this.audioContext.createGain();
        vibrato.connect(vibratoGain);
        vibratoGain.connect(osc.frequency);
        vibrato.frequency.value = 5;
        vibratoGain.gain.value = 10;
        vibrato.start(time);
        vibrato.stop(time + durations[i]);
      }

      gain.gain.setValueAtTime(0.15, time);
      gain.gain.exponentialRampToValueAtTime(0.01, time + durations[i]);

      osc.start(time);
      osc.stop(time + durations[i] + 0.1);

      time += durations[i];
    });
  }

  // Play whoosh sound (for spinning start)
  playWhoosh() {
    if (!this.enabled || !this.audioContext) return;

    const noise = this.audioContext.createBufferSource();
    const noiseBuffer = this.audioContext.createBuffer(1, this.audioContext.sampleRate * 0.5, this.audioContext.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    for (let i = 0; i < noiseBuffer.length; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    noise.buffer = noiseBuffer;

    const filter = this.audioContext.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1000;
    filter.Q.value = 0.5;

    const gain = this.audioContext.createGain();

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.audioContext.destination);

    gain.gain.setValueAtTime(0.1, this.audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);

    noise.start();
    noise.stop(this.audioContext.currentTime + 0.3);
  }
}

// ============================================
// Icon Matcher - Keyword to Emoji Mapping
// ============================================
const ICON_MAP = {
  // Exercise & Fitness
  'push-up': '💪', 'pushup': '💪', 'pushups': '💪', 'exercise': '💪',
  'workout': '💪', 'gym': '🏋️', 'lift': '🏋️', 'squat': '🦵',
  'plank': '🧘', 'yoga': '🧘', 'stretch': '🤸',
  'run': '🏃', 'jog': '🏃', 'sprint': '🏃', 'jumping': '🦘',
  'jump': '🦘', 'burpee': '🏃', 'situp': '🔄', 'sit-up': '🔄',

  // Food & Drink
  'vegetable': '🥦', 'vegetables': '🥦', 'salad': '🥗', 'healthy': '🥗',
  'broccoli': '🥦', 'carrot': '🥕', 'fruit': '🍎', 'apple': '🍎',
  'snack': '🍿', 'snacks': '🍿', 'candy': '🍬', 'chocolate': '🍫',
  'sweet': '🍭', 'dessert': '🍰', 'cake': '🎂', 'ice cream': '🍦',
  'cookie': '🍪', 'pizza': '🍕', 'burger': '🍔', 'fries': '🍟',
  'drink': '🥤', 'water': '💧', 'juice': '🧃', 'coffee': '☕',

  // Chores & Tasks
  'clean': '🧹', 'cleaning': '🧹', 'sweep': '🧹', 'mop': '🧹',
  'dishes': '🍽️', 'wash': '🧼', 'laundry': '🧺', 'fold': '👕',
  'vacuum': '🧹', 'trash': '🗑️', 'garbage': '🗑️', 'tidy': '🧹',
  'organize': '📦', 'dust': '✨',

  // Fun & Entertainment
  'dance': '💃', 'dancing': '💃', 'sing': '🎤', 'song': '🎵',
  'music': '🎵', 'game': '🎮', 'play': '🎮', 'movie': '🎬',
  'tv': '📺', 'read': '📚', 'book': '📖', 'story': '📖',

  // Social & Emotional
  'hug': '🤗', 'kiss': '😘', 'love': '❤️', 'cuddle': '🥰',
  'compliment': '😊', 'joke': '😂', 'funny': '🤣', 'laugh': '😆',
  'tickle': '🤭', 'massage': '💆',

  // Rest & Relaxation
  'sleep': '😴', 'nap': '💤', 'rest': '🛋️', 'relax': '😌',
  'break': '☕', 'meditate': '🧘',

  // Misc
  'phone': '📱', 'call': '📞', 'screen': '📱', 'selfie': '🤳',
  'photo': '📸', 'picture': '📷',
  'money': '💰', 'pay': '💵', 'dollar': '💵',
  'star': '⭐', 'win': '🏆', 'trophy': '🏆', 'prize': '🎁',
  'gift': '🎁', 'present': '🎁', 'surprise': '🎊',
  'pet': '🐕', 'dog': '🐕', 'cat': '🐱', 'animal': '🐾',
  'outside': '🌳', 'outdoor': '🏞️', 'walk': '🚶', 'nature': '🌿',
  'skip': '⏭️', 'pass': '⏭️', 'next': '⏭️',
};

// Negative keywords for auto-detection
const NEGATIVE_KEYWORDS = [
  'push-up', 'pushup', 'exercise', 'workout', 'squat', 'plank', 'burpee', 'situp',
  'vegetable', 'salad', 'healthy', 'broccoli', 'carrot',
  'clean', 'dishes', 'wash', 'laundry', 'vacuum', 'trash', 'garbage', 'chore',
  'wait', 'skip', 'lose', 'forfeit', 'challenge', 'dare', 'punishment'
];

function getIconForText(text) {
  const lower = text.toLowerCase();

  for (const [keyword, icon] of Object.entries(ICON_MAP)) {
    if (lower.includes(keyword)) {
      return icon;
    }
  }

  return '🎯'; // Default icon
}

function autoDetectSentiment(text) {
  const lower = text.toLowerCase();

  for (const keyword of NEGATIVE_KEYWORDS) {
    if (lower.includes(keyword)) {
      return 'negative';
    }
  }

  return 'positive';
}

// ============================================
// Wheel Colors - Vibrant palette
// ============================================
const WHEEL_COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4',
  '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
  '#BB8FCE', '#85C1E9', '#F8B500', '#FF8C94'
];

// ============================================
// Main Application
// ============================================
class WheelApp {
  constructor() {
    this.canvas = document.getElementById('wheelCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.spinBtn = document.getElementById('spinBtn');
    this.optionInput = document.getElementById('optionInput');
    this.addOptionForm = document.getElementById('addOptionForm');
    this.optionsList = document.getElementById('optionsList');
    this.resultOverlay = document.getElementById('resultOverlay');
    this.resultIcon = document.getElementById('resultIcon');
    this.resultText = document.getElementById('resultText');
    this.resultSentiment = document.getElementById('resultSentiment');
    this.closeResultBtn = document.getElementById('closeResultBtn');
    this.audioToggle = document.getElementById('audioToggle');

    // Sidebar elements
    this.optionsToggleBtn = document.getElementById('optionsToggleBtn');
    this.optionsOverlay = document.getElementById('optionsOverlay');
    this.optionsSidebar = document.getElementById('optionsSidebar');
    this.closeSidebarBtn = document.getElementById('closeSidebarBtn');

    this.options = [];
    this.rotation = 0;
    this.isSpinning = false;
    this.selectedSentiment = 'positive';

    this.sound = new SoundEngine();

    // Resize handling for fullscreen
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());

    this.init();
  }

  resizeCanvas() {
    const container = this.canvas.parentElement;
    const size = Math.min(container.offsetWidth, container.offsetHeight);

    // Set canvas internal resolution (for crisp rendering)
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = size * dpr;
    this.canvas.height = size * dpr;

    // Scale context for high DPI
    this.ctx.scale(dpr, dpr);

    // CSS size
    this.canvas.style.width = size + 'px';
    this.canvas.style.height = size + 'px';

    this.canvasSize = size;
    this.drawWheel();
  }

  init() {
    this.loadOptions();
    this.setupEventListeners();
    this.drawWheel();
    this.updateOptionsList();
  }

  setupEventListeners() {
    // Spin button
    this.spinBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.spin();
    });
    this.canvas.addEventListener('click', () => this.spin());

    // Add option form
    this.addOptionForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.addOption();
    });

    // Sentiment toggle
    document.querySelectorAll('.sentiment-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.sentiment-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.selectedSentiment = btn.dataset.sentiment;
      });
    });

    // Close result
    this.closeResultBtn.addEventListener('click', () => this.hideResult());
    this.resultOverlay.addEventListener('click', (e) => {
      if (e.target === this.resultOverlay) this.hideResult();
    });

    // Audio toggle
    this.audioToggle.addEventListener('click', () => {
      this.sound.init();
      const enabled = this.sound.toggle();
      this.audioToggle.textContent = enabled ? '🔊' : '🔇';
      this.audioToggle.classList.toggle('muted', !enabled);
    });

    // Sidebar toggle
    this.optionsToggleBtn.addEventListener('click', () => this.openSidebar());
    this.optionsOverlay.addEventListener('click', () => this.closeSidebar());
    this.closeSidebarBtn.addEventListener('click', () => this.closeSidebar());

    // Initialize audio on first touch (iOS requirement)
    document.addEventListener('touchstart', () => this.sound.init(), { once: true });
    document.addEventListener('click', () => this.sound.init(), { once: true });
  }

  openSidebar() {
    this.optionsOverlay.classList.add('active');
    this.optionsSidebar.classList.add('active');
  }

  closeSidebar() {
    this.optionsOverlay.classList.remove('active');
    this.optionsSidebar.classList.remove('active');
  }

  loadOptions() {
    const saved = localStorage.getItem('wheelOptions');
    if (saved) {
      this.options = JSON.parse(saved);
    } else {
      // More default options = narrower slices = more exciting near-misses!
      this.options = [
        { text: 'Do 10 push-ups', sentiment: 'negative', icon: '💪' },
        { text: 'Eat a vegetable', sentiment: 'negative', icon: '🥦' },
        { text: 'Get a snack', sentiment: 'positive', icon: '🍿' },
        { text: 'Give someone a hug', sentiment: 'positive', icon: '🤗' },
        { text: 'Tell a joke', sentiment: 'positive', icon: '😂' },
        { text: 'Do the dishes', sentiment: 'negative', icon: '🍽️' },
        { text: 'Dance for 30 seconds', sentiment: 'negative', icon: '💃' },
        { text: 'Skip your turn', sentiment: 'negative', icon: '⏭️' },
        { text: 'Get ice cream', sentiment: 'positive', icon: '🍦' },
        { text: '20 jumping jacks', sentiment: 'negative', icon: '🦘' },
        { text: 'Pick the movie', sentiment: 'positive', icon: '🎬' },
        { text: 'Sing a song', sentiment: 'negative', icon: '🎤' },
      ];
    }
  }

  saveOptions() {
    localStorage.setItem('wheelOptions', JSON.stringify(this.options));
  }

  addOption() {
    const text = this.optionInput.value.trim();
    if (!text) return;

    const icon = getIconForText(text);
    const sentiment = this.selectedSentiment;

    this.options.push({ text, sentiment, icon });
    this.saveOptions();
    this.updateOptionsList();
    this.drawWheel();

    this.optionInput.value = '';
    this.optionInput.focus();
  }

  removeOption(index) {
    this.options.splice(index, 1);
    this.saveOptions();
    this.updateOptionsList();
    this.drawWheel();
  }

  updateOptionsList() {
    if (this.options.length === 0) {
      this.optionsList.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🎡</div>
          <p>Add some options to spin the wheel!</p>
        </div>
      `;
      return;
    }

    this.optionsList.innerHTML = this.options.map((opt, i) => `
      <div class="option-item">
        <span class="option-icon">${opt.icon}</span>
        <span class="option-text">${opt.text}</span>
        <span class="option-sentiment ${opt.sentiment}">
          ${opt.sentiment === 'positive' ? '😊' : '😈'}
        </span>
        <button class="delete-btn" data-index="${i}" title="Remove">×</button>
      </div>
    `).join('');

    // Add delete handlers
    this.optionsList.querySelectorAll('.delete-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.removeOption(parseInt(btn.dataset.index));
      });
    });
  }

  drawWheel() {
    const ctx = this.ctx;
    const size = this.canvasSize || 600;
    const centerX = size / 2;
    const centerY = size / 2;
    const radius = (size / 2) - 15;

    ctx.clearRect(0, 0, size, size);

    if (this.options.length === 0) {
      // Draw empty wheel
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.fillStyle = '#2a2a4a';
      ctx.fill();
      ctx.strokeStyle = '#4a4a6a';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = '#666';
      ctx.font = 'bold 20px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Add options ⚙️', centerX, centerY);
      return;
    }

    const sliceAngle = (Math.PI * 2) / this.options.length;

    // Save context and apply rotation
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(this.rotation);
    ctx.translate(-centerX, -centerY);

    // Draw slices
    this.options.forEach((option, i) => {
      const startAngle = i * sliceAngle - Math.PI / 2;
      const endAngle = startAngle + sliceAngle;

      // Draw slice
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();

      // Gradient fill
      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
      const color = WHEEL_COLORS[i % WHEEL_COLORS.length];
      gradient.addColorStop(0, this.lightenColor(color, 30));
      gradient.addColorStop(0.7, color);
      gradient.addColorStop(1, this.darkenColor(color, 15));
      ctx.fillStyle = gradient;
      ctx.fill();

      // Slice border
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw text and icon
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(startAngle + sliceAngle / 2);

      // Text styling - larger and more readable
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';

      // Calculate font size based on number of options
      const fontSize = Math.max(12, Math.min(18, 200 / this.options.length));
      ctx.font = `bold ${fontSize}px Inter, sans-serif`;

      // Add text shadow for readability
      ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
      ctx.shadowBlur = 4;
      ctx.shadowOffsetX = 1;
      ctx.shadowOffsetY = 1;

      // Truncate text if too long
      let displayText = option.text;
      const maxWidth = radius * 0.5;
      while (ctx.measureText(displayText).width > maxWidth && displayText.length > 5) {
        displayText = displayText.substring(0, displayText.length - 2) + '…';
      }

      // Draw text
      ctx.fillText(displayText, radius - 20, 0);

      // Reset shadow
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;

      // Icon - larger
      ctx.font = `${fontSize + 8}px sans-serif`;
      ctx.textAlign = 'left';
      ctx.fillText(option.icon, radius * 0.15, 0);

      ctx.restore();
    });

    // Outer ring - thicker
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.restore();

    // Center circle (drawn after rotation reset)
    const centerRadius = Math.min(45, size * 0.08);
    ctx.beginPath();
    ctx.arc(centerX, centerY, centerRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#1a1a2e';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  lightenColor(color, percent) {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.min(255, (num >> 16) + amt);
    const G = Math.min(255, ((num >> 8) & 0x00FF) + amt);
    const B = Math.min(255, (num & 0x0000FF) + amt);
    return `rgb(${R}, ${G}, ${B})`;
  }

  darkenColor(color, percent) {
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = Math.max(0, (num >> 16) - amt);
    const G = Math.max(0, ((num >> 8) & 0x00FF) - amt);
    const B = Math.max(0, (num & 0x0000FF) - amt);
    return `rgb(${R}, ${G}, ${B})`;
  }

  spin() {
    // TWO-TAP CONTROL:
    // First tap = start spinning continuously
    // Second tap = trigger deceleration to stop

    if (this.options.length < 2) return;

    // If already spinning, trigger the stop
    if (this.isSpinning && !this.isStopping) {
      this.triggerStop();
      return;
    }

    // If already stopping, ignore taps
    if (this.isStopping) return;

    // Start the continuous spin
    this.isSpinning = true;
    this.isStopping = false;
    this.spinBtn.textContent = 'STOP';
    this.canvas.classList.add('spinning');

    this.sound.init();
    this.sound.playWhoosh();

    // Continuous spin speed (radians per frame at 60fps)
    const spinSpeed = 0.25; // Constant speed while spinning
    let lastTickAngle = this.rotation % (Math.PI * 2);
    const sliceAngle = (Math.PI * 2) / this.options.length;

    const animateContinuous = () => {
      if (!this.isSpinning) return;

      // If stop was triggered, switch to deceleration
      if (this.isStopping) {
        this.animateDeceleration();
        return;
      }

      // Continuous rotation
      this.rotation += spinSpeed;
      this.drawWheel();

      // Play tick sound when crossing slice boundaries
      const normalizedRotation = this.rotation % (Math.PI * 2);
      const currentSliceIndex = Math.floor(normalizedRotation / sliceAngle);
      const lastSliceIndex = Math.floor(lastTickAngle / sliceAngle);

      if (currentSliceIndex !== lastSliceIndex) {
        this.sound.playTick(1.0); // Full speed pitch
      }
      lastTickAngle = normalizedRotation;

      requestAnimationFrame(animateContinuous);
    };

    requestAnimationFrame(animateContinuous);
  }

  triggerStop() {
    // Called when user taps to stop the wheel
    this.isStopping = true;
    this.spinBtn.textContent = '...';
    this.spinBtn.classList.add('disabled');

    // Store current rotation for deceleration starting point
    this.stopStartRotation = this.rotation;
    this.stopStartTime = performance.now();

    // Random additional distance (2-5 full rotations) for unpredictability
    const additionalSpins = 2 + Math.random() * 3;
    this.stopTargetRotation = this.rotation + (additionalSpins * Math.PI * 2);

    // Random stop duration (3-6 seconds)
    this.stopDuration = 3000 + Math.random() * 3000;
  }

  animateDeceleration() {
    const sliceAngle = (Math.PI * 2) / this.options.length;
    let lastTickAngle = this.rotation % (Math.PI * 2);

    const animate = (currentTime) => {
      const elapsed = currentTime - this.stopStartTime;
      const progress = Math.min(elapsed / this.stopDuration, 1);

      // Smooth deceleration using quartic ease-out
      const easeOut = 1 - Math.pow(1 - progress, 4);
      const totalDistance = this.stopTargetRotation - this.stopStartRotation;

      this.rotation = this.stopStartRotation + totalDistance * easeOut;
      this.drawWheel();

      // Play tick sound when crossing slice boundaries
      const normalizedRotation = this.rotation % (Math.PI * 2);
      const currentSliceIndex = Math.floor(normalizedRotation / sliceAngle);
      const lastSliceIndex = Math.floor(lastTickAngle / sliceAngle);

      if (currentSliceIndex !== lastSliceIndex) {
        // Pitch decreases as wheel slows
        const speed = Math.pow(1 - progress, 2);
        const pitch = 0.6 + speed * 0.8;
        this.sound.playTick(pitch);
      }
      lastTickAngle = normalizedRotation;

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        this.onSpinComplete();
      }
    };

    requestAnimationFrame(animate);
  }

  onSpinComplete() {
    this.isSpinning = false;
    this.isStopping = false;
    this.spinBtn.textContent = 'SPIN';
    this.spinBtn.classList.remove('disabled');
    this.canvas.classList.remove('spinning');

    // Determine winner
    const sliceAngle = (Math.PI * 2) / this.options.length;
    const normalizedRotation = this.rotation % (Math.PI * 2);

    // The pointer is at the top (12 o'clock position)
    const winningIndex = Math.floor(
      (this.options.length - (normalizedRotation / sliceAngle) % this.options.length)
    ) % this.options.length;

    const winner = this.options[winningIndex];
    this.showResult(winner);
  }

  showResult(option) {
    this.resultIcon.textContent = option.icon;
    this.resultText.textContent = option.text;
    this.resultSentiment.textContent = option.sentiment === 'positive' ? '🎉 Reward!' : '😈 Challenge!';
    this.resultSentiment.className = `result-sentiment ${option.sentiment}`;

    this.resultOverlay.classList.add('active');

    // Play appropriate sound
    if (option.sentiment === 'positive') {
      this.sound.playFanfare();
    } else {
      this.sound.playSadTrombone();
    }
  }

  hideResult() {
    this.resultOverlay.classList.remove('active');
  }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.app = new WheelApp();
});
