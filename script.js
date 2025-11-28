const videoEl = document.getElementById("webcam");
const canvasEl = document.getElementById("overlay");
const canvasCtx = canvasEl.getContext("2d");
const imgEl = document.getElementById("status-image");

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

function fingerExtended(landmarks, tipIndex, pipIndex, wristIndex = 0, threshold = 0.06) {
  const tip = landmarks[tipIndex];
  const pip = landmarks[pipIndex];
  const wrist = landmarks[wristIndex];
  const dTip = dist2D(tip, wrist);
  const dPip = dist2D(pip, wrist);
  return dTip - dPip > threshold;
}

function isPeace(landmarks) {
  const indexExt = fingerExtended(landmarks, 8, 6);
  const middleExt = fingerExtended(landmarks, 12, 10);
  const ringExt = fingerExtended(landmarks, 16, 14);
  const pinkyExt = fingerExtended(landmarks, 20, 18);
  const closeFingers = dist2D(landmarks[8], landmarks[12]) < 0.08;
  return indexExt && middleExt && !ringExt && !pinkyExt && closeFingers;
}

function updateImage(peace) {
  imgEl.src = peace ? "./hamster-1.jpg" : "./hamster-0.jpg";
}

const hands = new Hands({
  locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
});

hands.setOptions({
  maxNumHands: 1,
  modelComplexity: 1,
  minDetectionConfidence: 0.6,
  minTrackingConfidence: 0.6,
});

hands.onResults((results) => {
  setCanvasSize();
  canvasCtx.save();
  canvasCtx.clearRect(0, 0, canvasEl.width, canvasEl.height);
  canvasCtx.drawImage(results.image, 0, 0, canvasEl.width, canvasEl.height);
  if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
    for (const landmarks of results.multiHandLandmarks) {
      drawConnectors(canvasCtx, landmarks, HAND_CONNECTIONS, { color: "#00FF00", lineWidth: 3 });
      drawLandmarks(canvasCtx, landmarks, { color: "#FF0000", lineWidth: 1, radius: 2 });
      const peace = isPeace(landmarks);
      updateImage(peace);
    }
  } else {
    updateImage(false);
  }
  canvasCtx.restore();
});

async function start() {
  const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
  videoEl.srcObject = stream;
  await new Promise((resolve) => (videoEl.onloadedmetadata = resolve));
  videoEl.play();
  setCanvasSize();
  const camera = new Camera(videoEl, {
    onFrame: async () => {
      await hands.send({ image: videoEl });
    },
    width: videoEl.videoWidth || 640,
    height: videoEl.videoHeight || 480,
  });
  camera.start();
}

start();

