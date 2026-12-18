// ============================================
// API_URL - رابط الـ Web App بتاعك
// ============================================
const API_URL = 'https://script.google.com/macros/s/AKfycbyCi62jDbZE_99vUX3WAO24Sdp1CfRD8oYE1Suy0PQhKtTY2oFqOQwAJ296JXJcUQv0Xg/exec';

// ============================================
// أصوات
// ============================================
let audioCtx = null;
function getAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}
function playTone(freq, duration, type = 'sine', volume = 0.15) {
  const ctx = getAudio();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.value = volume;
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.stop(ctx.currentTime + duration);
}
function soundSuccess() {
  playTone(523, 0.15);
  setTimeout(() => playTone(659, 0.15), 120);
