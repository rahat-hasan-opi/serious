const yesBtn = document.getElementById("btn-yes");
const noBtn = document.getElementById("btn-no");
const card = document.getElementById("card");
const successCard = document.getElementById("success-card");
const againBtn = document.getElementById("btn-again");
const confettiCanvas = document.getElementById("confetti");

let isCelebrating = false;

function swapToSuccess() {
  card.hidden = true;
  successCard.hidden = false;
  startConfetti();
}

function resetView() {
  successCard.hidden = true;
  card.hidden = false;
  stopConfetti();
}

yesBtn.addEventListener("click", swapToSuccess);
againBtn.addEventListener("click", resetView);

// --- Sneaky "No" button ----------------------------------------------------

function moveNoButton() {
  const containerRect = card.getBoundingClientRect();
  const btnRect = noBtn.getBoundingClientRect();

  const padding = 20;
  const maxLeft = containerRect.width - btnRect.width - padding;
  const maxTop = containerRect.height - btnRect.height - padding - 40; // keep above hint

  const left = padding + Math.random() * Math.max(40, maxLeft);
  const top = padding + Math.random() * Math.max(20, maxTop);

  noBtn.style.position = "relative";
  noBtn.style.transition = "transform 0.18s ease-out";
  noBtn.style.transform = `translate(${left - (btnRect.left - containerRect.left)}px, ${
    top - (btnRect.top - containerRect.top)
  }px)`;

  noBtn.classList.add("no-moving");
  setTimeout(() => {
    noBtn.classList.remove("no-moving");
  }, 250);
}

["mouseover", "mousedown", "touchstart", "click"].forEach((eventName) => {
  noBtn.addEventListener(eventName, (event) => {
    event.preventDefault();
    // On any attempt to touch/click "No", make it jump and briefly disappear
    noBtn.classList.add("no-hidden");
    moveNoButton();
    setTimeout(() => {
      noBtn.classList.remove("no-hidden");
    }, 350);
  });
});

// --- Tiny confetti (simpler than the original) -----------------------------

let confettiCtx;
let confettiPieces = [];
let confettiFrame;

function resizeCanvas() {
  const ratio = window.devicePixelRatio || 1;
  confettiCanvas.width = window.innerWidth * ratio;
  confettiCanvas.height = window.innerHeight * ratio;
  if (confettiCtx) {
    confettiCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
}

function createConfettiPiece() {
  const colors = ["#ff4d6d", "#ff758f", "#ffb3c1", "#ffd6ff", "#e0aaff"];
  return {
    x: Math.random() * window.innerWidth,
    y: -20,
    size: Math.random() * 8 + 4,
    speedY: Math.random() * 2 + 1.5,
    speedX: Math.random() * 1.2 - 0.6,
    color: colors[Math.floor(Math.random() * colors.length)],
    rotation: Math.random() * 360,
  };
}

function startConfetti() {
  if (isCelebrating) return;
  isCelebrating = true;

  confettiCtx = confettiCanvas.getContext("2d");
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  confettiPieces = Array.from({ length: 140 }, () => createConfettiPiece());

  function drawFrame() {
    confettiCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    confettiPieces.forEach((piece, index) => {
      piece.y += piece.speedY;
      piece.x += piece.speedX;
      piece.rotation += 2;

      confettiCtx.save();
      confettiCtx.translate(piece.x, piece.y);
      confettiCtx.rotate((piece.rotation * Math.PI) / 180);
      confettiCtx.fillStyle = piece.color;
      confettiCtx.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size);
      confettiCtx.restore();

      if (piece.y - piece.size > window.innerHeight) {
        confettiPieces[index] = createConfettiPiece();
      }
    });

    confettiFrame = requestAnimationFrame(drawFrame);
  }

  drawFrame();
}

function stopConfetti() {
  if (!isCelebrating) return;
  isCelebrating = false;
  cancelAnimationFrame(confettiFrame);
  window.removeEventListener("resize", resizeCanvas);
  if (confettiCtx) {
    confettiCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}

