/* =========================================================
   1. HIỆU ỨNG NỐT NHẠC BAY & TƯƠNG TÁC CHUỘT / CẢM ỨNG
========================================================= */
const canvas = document.getElementById("music-canvas");
const ctx = canvas.getContext("2d");

let width, height;
const symbols = ["♪", "♫", "♩", "♬", "♭"];
const colors = ["#38bdf8", "#818cf8", "#f43f5e", "#a855f7", "#2dd4bf"];
let notes = [];

const pointer = {
  x: null,
  y: null,
  radius: 130,
};

function resizeCanvas() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

window.addEventListener("mousemove", (e) => {
  pointer.x = e.clientX;
  pointer.y = e.clientY;
});

window.addEventListener("mouseleave", () => {
  pointer.x = null;
  pointer.y = null;
});

window.addEventListener(
  "touchmove",
  (e) => {
    if (e.touches.length > 0) {
      pointer.x = e.touches[0].clientX;
      pointer.y = e.touches[0].clientY;
    }
  },
  { passive: true },
);

window.addEventListener("touchend", () => {
  pointer.x = null;
  pointer.y = null;
});

function spawnBurst(x, y, amount = 6) {
  for (let i = 0; i < amount; i++) {
    notes.push(new MusicNote(x, y, true));
  }
  if (notes.length > 85) {
    notes.splice(0, notes.length - 85);
  }
}

window.addEventListener("click", (e) => spawnBurst(e.clientX, e.clientY, 6));
window.addEventListener(
  "touchstart",
  (e) => {
    if (e.touches.length > 0) {
      spawnBurst(e.touches[0].clientX, e.touches[0].clientY, 6);
    }
  },
  { passive: true },
);

class MusicNote {
  constructor(x, y, isBurst = false) {
    this.x = x !== undefined ? x : Math.random() * width;
    this.y = y !== undefined ? y : Math.random() * height;
    this.z = Math.random() * 0.9 + 0.4;
    this.size = (Math.random() * 14 + 14) * this.z;
    this.symbol = symbols[Math.floor(Math.random() * symbols.length)];
    this.color = colors[Math.floor(Math.random() * colors.length)];

    if (isBurst) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 3.8 + 1.5;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed - 1.2;
      this.alpha = 1;
      this.isBurst = true;
    } else {
      this.vx = (Math.random() - 0.5) * 1.1 * this.z;
      this.vy = -(Math.random() * 0.7 + 0.35) * this.z;
      this.alpha = Math.random() * 0.45 + 0.25;
      this.isBurst = false;
    }

    this.angle = Math.random() * Math.PI * 2;
    this.spin = (Math.random() - 0.5) * 0.03;
    this.wobble = Math.random() * Math.PI * 2;
  }

  update() {
    this.wobble += 0.03;
    this.angle += this.spin;

    this.x += this.vx + Math.sin(this.wobble) * 0.35;
    this.y += this.vy;

    if (pointer.x !== null && pointer.y !== null) {
      const dx = this.x - pointer.x;
      const dy = this.y - pointer.y;
      const dist = Math.hypot(dx, dy);

      if (dist < pointer.radius && dist > 0) {
        const force = (pointer.radius - dist) / pointer.radius;
        this.x += (dx / dist) * force * 4.5;
        this.y += (dy / dist) * force * 4.5;
        this.angle += force * 0.12;
      }
    }

    if (this.isBurst) {
      this.alpha -= 0.015;
      this.vy += 0.03;
    } else {
      if (this.y < -30) {
        this.y = height + 30;
        this.x = Math.random() * width;
      }
      if (this.x < -30) this.x = width + 30;
      if (this.x > width + 30) this.x = -30;
    }
  }

  draw() {
    if (this.alpha <= 0) return;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    ctx.scale(Math.cos(this.wobble * 0.8), 1);
    ctx.globalAlpha = this.alpha;
    ctx.font = `${Math.round(this.size)}px Inter, sans-serif`;
    ctx.fillStyle = this.color;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 10 * this.z;
    ctx.fillText(this.symbol, 0, 0);
    ctx.restore();
  }
}

function initNotes() {
  notes = [];
  const count = width < 500 ? 22 : 38;
  for (let i = 0; i < count; i++) {
    notes.push(new MusicNote());
  }
}

function animate() {
  ctx.clearRect(0, 0, width, height);
  for (let i = notes.length - 1; i >= 0; i--) {
    notes[i].update();
    notes[i].draw();
    if (notes[i].isBurst && notes[i].alpha <= 0) {
      notes.splice(i, 1);
    }
  }
  requestAnimationFrame(animate);
}

initNotes();
animate();

/* =========================================================
   2. HIỆU ỨNG NGHIÊNG 3D CHO CÁC NÚT MẠNG XÃ HỘI
========================================================= */
const cards = document.querySelectorAll(".tilt-card");

cards.forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -10;
    const rotateY = ((x - centerX) / centerX) * 10;

    card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
  });

  card.addEventListener("mouseleave", () => {
    card.style.transform =
      "perspective(800px) rotateX(0deg) rotateY(0deg) scale(1)";
  });

  card.addEventListener(
    "touchstart",
    (e) => {
      const rect = card.getBoundingClientRect();
      const touch = e.touches[0];
      const x = touch.clientX - rect.left;
      const centerX = rect.width / 2;
      const rotateY = ((x - centerX) / centerX) * 8;
      card.style.transform = `perspective(800px) rotateY(${rotateY}deg) scale(0.98)`;
    },
    { passive: true },
  );

  card.addEventListener("touchend", () => {
    card.style.transform =
      "perspective(800px) rotateX(0deg) rotateY(0deg) scale(1)";
  });
});

/* =========================================================
/* =========================================================
3. XỬ LÝ NHẬP NHẠC YÊU THÍCH & NỐT NHẠC LỚN BẬT LÊN
========================================================= */
const GOOGLE_FORM_ACTION_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSeO6ORwTBDReRP1Vsdx5KAzeA9N9mV3M80niAT3UIv6VqQI4Q/formResponse";
const GOOGLE_FORM_ENTRY_NAME = "entry.373740018";

const musicForm = document.getElementById("music-form");
const songInput = document.getElementById("song-input");
const songTagsContainer = document.getElementById("song-tags");
const musicFeedback = document.getElementById("music-feedback");
const submitBtn = musicForm.querySelector(".music-submit-btn");
const STORAGE_KEY = "w_favorite_songs_v1";

const bigNoteSymbols = ["♪", "♫", "♬"];
const bigNoteColors = ["#f472b6", "#38bdf8", "#c084fc", "#fb7185"];

let favoriteSongs = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

function saveSongs() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(favoriteSongs));
}

function submitToGoogleForm(songName) {
  const isActionConfigured =
    GOOGLE_FORM_ACTION_URL.includes("/formResponse") &&
    !GOOGLE_FORM_ACTION_URL.includes("YOUR_FORM_ID");
  const isEntryConfigured =
    /^entry\.\d+$/.test(GOOGLE_FORM_ENTRY_NAME) &&
    !GOOGLE_FORM_ENTRY_NAME.includes("YOUR_ENTRY_ID");

  if (!isActionConfigured || !isEntryConfigured) {
    return Promise.resolve(false);
  }

  const formData = new URLSearchParams();
  formData.append(GOOGLE_FORM_ENTRY_NAME, songName);

  return fetch(GOOGLE_FORM_ACTION_URL, {
    method: "POST",
    mode: "no-cors",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
    },
    body: formData.toString(),
  })
    .then(() => true)
    .catch(() => false);
}

function spawnBigNoteFromSubmit() {
  const btnRect = submitBtn.getBoundingClientRect();
  const centerX = btnRect.left + btnRect.width / 2;
  const centerY = btnRect.top + btnRect.height / 2;

  const noteEl = document.createElement("span");
  noteEl.className = "big-pop-note";
  noteEl.textContent =
    bigNoteSymbols[Math.floor(Math.random() * bigNoteSymbols.length)];

  const color = bigNoteColors[Math.floor(Math.random() * bigNoteColors.length)];
  noteEl.style.color = color;
  noteEl.style.textShadow = `0 0 18px ${color}, 0 0 38px rgba(139, 92, 246, 0.7)`;
  noteEl.style.left = `${centerX}px`;
  noteEl.style.top = `${centerY}px`;

  document.body.appendChild(noteEl);

  submitBtn.style.transform = "scale(0.92)";
  setTimeout(() => {
    submitBtn.style.transform = "";
  }, 150);

  spawnBurst(centerX, centerY, 12);

  noteEl.addEventListener("animationend", () => {
    noteEl.remove();
  });
}

function renderSongs() {
  songTagsContainer.innerHTML = "";
  favoriteSongs.forEach((song, index) => {
    const tag = document.createElement("span");
    tag.className = "song-tag";

    const icon = document.createElement("i");
    icon.className = "fa-solid fa-compact-disc";

    const text = document.createElement("span");
    text.textContent = song;

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.title = "Xóa";
    removeBtn.innerHTML = "&times;";
    removeBtn.addEventListener("click", () => {
      favoriteSongs.splice(index, 1);
      saveSongs();
      renderSongs();
    });

    tag.appendChild(icon);
    tag.appendChild(text);
    tag.appendChild(removeBtn);
    songTagsContainer.appendChild(tag);
  });
}

musicForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const songName = songInput.value.trim();

  if (!songName) {
    musicFeedback.textContent = "Bạn hãy nhập tên bài hát trước nhé!";
    songInput.focus();
    return;
  }

  favoriteSongs = favoriteSongs.filter(
    (item) => item.toLowerCase() !== songName.toLowerCase(),
  );
  favoriteSongs.unshift(songName);
  if (favoriteSongs.length > 12) {
    favoriteSongs.pop();
  }

  saveSongs();
  renderSongs();
  songInput.value = "";
  spawnBigNoteFromSubmit();

  submitBtn.disabled = true;
  musicFeedback.textContent = `Đang gửi "${songName}"...`;

  const sent = await submitToGoogleForm(songName);
  submitBtn.disabled = false;

  if (sent) {
    musicFeedback.textContent = `Đã ghi nhận "${songName}"`;
  } else {
    musicFeedback.textContent = `Đã lưu cục bộ "${songName}" (chưa cấu hình hoặc không gửi được tới Google Form).`;
  }
});

renderSongs();
