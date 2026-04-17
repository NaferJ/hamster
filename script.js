const videoEl = document.getElementById("webcam");
const canvasEl = document.getElementById("overlay");
const canvasCtx = canvasEl.getContext("2d");
const imgEl = document.getElementById("status-image");

// Imágenes por gesto
// hamster-0: default (sonriendo)
// hamster-1: beso + dedo apuntando arriba (índice solo extendido)
// hamster-2: amor y paz doble ✌️✌️
// hamster-3: boca abierta + dedo en boca (boca abierta detectada por cara)
// hamster-4: 👍 pulgar arriba
// hamster-5: palma abierta (stop)
// hamster-6: manos juntas pose pensativa 🙏

function setCanvasSize() {
  const w = videoEl.videoWidth || 640;
  const h = videoEl.videoHeight || 480;
  canvasEl.width = w;
  canvasEl.height = h;
}

function dist2D(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

// ─── Helpers de dedos ───────────────────────────────────────────────────────

function fingerExtended(landmarks, tipIndex, pipIndex, wristIndex = 0, threshold = 0.06) {
  const tip = landmarks[tipIndex];
  const pip = landmarks[pipIndex];
  const wrist = landmarks[wristIndex];
  return dist2D(tip, wrist) - dist2D(pip, wrist) > threshold;
}

function thumbExtended(landmarks) {
  // El pulgar se compara horizontalmente (tip vs ip)
  return dist2D(landmarks[4], landmarks[0]) > dist2D(landmarks[3], landmarks[0]) + 0.04;
}

// ─── Detección de gestos de mano ────────────────────────────────────────────

/** ✌️ Paz (índice + medio extendidos, anular + meñique cerrados) */
function isPeace(lm) {
  const indexExt  = fingerExtended(lm, 8, 6);
  const middleExt = fingerExtended(lm, 12, 10);
  const ringExt   = fingerExtended(lm, 16, 14);
  const pinkyExt  = fingerExtended(lm, 20, 18);
  const close     = dist2D(lm[8], lm[12]) < 0.09;
  return indexExt && middleExt && !ringExt && !pinkyExt && close;
}

/** ☝️ Índice solo extendido (señalando arriba) */
function isPointing(lm) {
  const indexExt  = fingerExtended(lm, 8, 6);
  const middleExt = fingerExtended(lm, 12, 10);
  const ringExt   = fingerExtended(lm, 16, 14);
  const pinkyExt  = fingerExtended(lm, 20, 18);
  return indexExt && !middleExt && !ringExt && !pinkyExt;
}

/** 👍 Pulgar arriba (solo pulgar extendido, resto cerrado) */
function isThumbsUp(lm) {
  const indexExt  = fingerExtended(lm, 8, 6);
  const middleExt = fingerExtended(lm, 12, 10);
  const ringExt   = fingerExtended(lm, 16, 14);
  const pinkyExt  = fingerExtended(lm, 20, 18);
  const thumb     = thumbExtended(lm);
  return thumb && !indexExt && !middleExt && !ringExt && !pinkyExt;
}

/** 🖐️ Palma abierta (todos los dedos extendidos) */
function isOpenPalm(lm) {
  const th = 0.03; // umbral más bajo para tolerar la perspectiva del gesto "stop"
  const indexExt  = fingerExtended(lm, 8, 6,  0, th);
  const middleExt = fingerExtended(lm, 12, 10, 0, th);
  const ringExt   = fingerExtended(lm, 16, 14, 0, th);
  const pinkyExt  = fingerExtended(lm, 20, 18, 0, th);
  return indexExt && middleExt && ringExt && pinkyExt;
}

// ─── Detección facial ────────────────────────────────────────────────────────

/** Cualquier parte de la mano cerca de la boca */
function isFingerNearMouth(faceLm, handLm) {
  if (!faceLm || !handLm) return false;
  // Punto 13 = labio superior, centro de la boca aprox
  const mouthCenter = faceLm[13];
  // Comprobamos el tip del índice (8) y el del pulgar (4) — el que esté más cerca
  const dIndex = dist2D(handLm[8], mouthCenter);
  const dThumb = dist2D(handLm[4], mouthCenter);
  const dWrist = dist2D(handLm[0], mouthCenter);
  return Math.min(dIndex, dThumb, dWrist) < 0.20;
}

// ─── Detección de manos juntas (🙏 pose pensativa) ──────────────────────────

function isHandsTogether(leftLm, rightLm) {
  if (!leftLm || !rightLm) return false;
  // Centro de cada palma (punto 9)
  const dPalms = dist2D(leftLm[9], rightLm[9]);
  return dPalms < 0.18;
}

// ─── Mapa de imágenes ────────────────────────────────────────────────────────

const IMAGES = [
  "./01-hamster.jpg",  // 0: default (sonriendo)
  "./02-hamster.jpg",  // 1: beso + índice apuntando
  "./03-hamster.jpg",  // 2: amor y paz ✌️✌️
  "./04-hamster.jpg",  // 3: boca abierta / dedo en boca
  "./05-hamster.jpg",  // 4: 👍 pulgar arriba
  "./06-hamster.jpg",  // 5: palma abierta
  "./07-hamster.jpg",  // 6: manos juntas 🙏
];

// ─── Árbitro: decide qué imagen mostrar ─────────────────────────────────────

function getHamsterIndex(leftHand, rightHand, faceLm) {
  const hasLeft  = !!leftHand;
  const hasRight = !!rightHand;

  // Prioridad: de más específico a más genérico

  // hamster-6: manos juntas 🙏
  if (hasLeft && hasRight && isHandsTogether(leftHand, rightHand)) return 6;

  // hamster-2: doble paz ✌️✌️
  if (hasLeft && hasRight && isPeace(leftHand) && isPeace(rightHand)) return 2;

  // Gestos de una sola mano (cualquiera de las dos)
  const singleHand = rightHand || leftHand;

  if (singleHand) {
    if (isOpenPalm(singleHand))                    return 5; // hamster-5: palma abierta
    if (isThumbsUp(singleHand))                    return 4; // hamster-4: 👍
    if (isFingerNearMouth(faceLm, singleHand))     return 3; // hamster-3: dedo en boca
    if (isPeace(singleHand))                       return 2; // hamster-2: paz una mano
    if (isPointing(singleHand))                    return 1; // hamster-1: señalando/beso
  }

  return 0; // hamster-0: default sonriendo
}

// ─── Holistic ────────────────────────────────────────────────────────────────

const holistic = new Holistic({
  locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/holistic/${file}`,
});

holistic.setOptions({
  modelComplexity: 1,
  smoothLandmarks: true,
  minDetectionConfidence: 0.6,
  minTrackingConfidence: 0.6,
});

holistic.onResults((results) => {
  setCanvasSize();
  canvasCtx.save();
  canvasCtx.clearRect(0, 0, canvasEl.width, canvasEl.height);
  canvasCtx.drawImage(results.image, 0, 0, canvasEl.width, canvasEl.height);

  // Dibujar manos
  if (results.leftHandLandmarks) {
    drawConnectors(canvasCtx, results.leftHandLandmarks, HAND_CONNECTIONS, { color: "#00FF00", lineWidth: 2 });
    drawLandmarks(canvasCtx, results.leftHandLandmarks, { color: "#FF0000", lineWidth: 1, radius: 2 });
  }
  if (results.rightHandLandmarks) {
    drawConnectors(canvasCtx, results.rightHandLandmarks, HAND_CONNECTIONS, { color: "#00CFFF", lineWidth: 2 });
    drawLandmarks(canvasCtx, results.rightHandLandmarks, { color: "#FF6600", lineWidth: 1, radius: 2 });
  }


  canvasCtx.restore();

  const idx = getHamsterIndex(
    results.leftHandLandmarks  || null,
    results.rightHandLandmarks || null,
    results.faceLandmarks      || null
  );

  imgEl.src = IMAGES[idx];
});

// ─── Inicio ──────────────────────────────────────────────────────────────────

async function start() {
  const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
  videoEl.srcObject = stream;
  await new Promise((resolve) => (videoEl.onloadedmetadata = resolve));
  videoEl.play();
  setCanvasSize();

  const camera = new Camera(videoEl, {
    onFrame: async () => {
      await holistic.send({ image: videoEl });
    },
    width: 640,
    height: 480,
  });
  camera.start();
}

start();
