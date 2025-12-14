const playlist = [
  {
    title: '多远都要在一起',
    artist: 'G.E.M. 邓紫棋',
    src: 'music/song1.mp3',
    cover: 'https://images.unsplash.com/photo-1520454974745-0f4ac6348fcc?auto=format&fit=crop&w=600&q=80',
    snippet: '爱要紧紧守护，总会有小幸运相遇',
  },
  {
    title: '水星记',
    artist: '郭顶',
    src: 'music/song2.mp3',
    cover: 'https://images.unsplash.com/photo-1501612780327-45045538702b?auto=format&fit=crop&w=600&q=80',
    snippet: '像水星记那样孤独却又发光',
  },
];

const audio = document.getElementById('audio');
const progress = document.getElementById('progress');
const currentTimeEl = document.getElementById('currentTime');
const durationEl = document.getElementById('duration');
const playBtn = document.getElementById('play');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const loopBtn = document.getElementById('loop');
const volumeSlider = document.getElementById('volume');
const vinyl = document.getElementById('vinyl');
const tonearm = document.getElementById('tonearm');
const albumCover = document.getElementById('albumCover');
const trackTitle = document.getElementById('trackTitle');
const artist = document.getElementById('artist');
const snippet = document.getElementById('snippet');
const toggleArmBtn = document.getElementById('toggleArm');

let currentIndex = 0;
let isDragging = false;

function loadTrack(index) {
  const track = playlist[index];
  if (!track) return;
  audio.src = track.src;
  albumCover.style.backgroundImage = `url(${track.cover})`;
  trackTitle.textContent = track.title;
  artist.textContent = track.artist;
  snippet.textContent = track.snippet || '享受旋律的流动';
  document.title = `${track.title} · Janplayer`;
  pause();
}

function play() {
  audio
    .play()
    .then(() => {
      playBtn.innerHTML = '&#10074;&#10074;';
      vinyl.classList.add('playing');
      tonearm.classList.add('active');
    })
    .catch((err) => {
      console.warn('播放失败，请确认音频文件路径是否正确', err);
    });
}

function pause() {
  audio.pause();
  playBtn.innerHTML = '&#9654;';
  vinyl.classList.remove('playing');
  tonearm.classList.remove('active');
}

function togglePlay() {
  if (audio.paused) {
    play();
  } else {
    pause();
  }
}

function formatTime(time) {
  if (!Number.isFinite(time)) return '00:00';
  const minutes = Math.floor(time / 60)
    .toString()
    .padStart(2, '0');
  const seconds = Math.floor(time % 60)
    .toString()
    .padStart(2, '0');
  return `${minutes}:${seconds}`;
}

function updateProgress() {
  const { currentTime, duration } = audio;
  if (!isDragging && duration) {
    progress.value = (currentTime / duration) * 100;
  }
  currentTimeEl.textContent = formatTime(currentTime);
  durationEl.textContent = formatTime(duration);
}

function setProgress(value) {
  const clamped = Math.min(Math.max(value, 0), 100);
  progress.value = clamped;
  audio.currentTime = (clamped / 100) * (audio.duration || 0);
}

function changeTrack(direction) {
  currentIndex = (currentIndex + direction + playlist.length) % playlist.length;
  loadTrack(currentIndex);
  play();
}

function toggleLoop() {
  audio.loop = !audio.loop;
  loopBtn.classList.toggle('active', audio.loop);
}

function setVolume(value) {
  audio.volume = value;
}

audio.addEventListener('timeupdate', updateProgress);
audio.addEventListener('loadedmetadata', updateProgress);
audio.addEventListener('ended', () => changeTrack(1));

progress.addEventListener('input', (e) => {
  isDragging = true;
  const value = Number(e.target.value);
  currentTimeEl.textContent = formatTime((value / 100) * (audio.duration || 0));
});

progress.addEventListener('change', (e) => {
  isDragging = false;
  setProgress(Number(e.target.value));
});

playBtn.addEventListener('click', togglePlay);
prevBtn.addEventListener('click', () => changeTrack(-1));
nextBtn.addEventListener('click', () => changeTrack(1));
loopBtn.addEventListener('click', toggleLoop);
volumeSlider.addEventListener('input', (e) => setVolume(Number(e.target.value)));

toggleArmBtn.addEventListener('click', () => {
  tonearm.classList.toggle('active');
});

// 键盘辅助控制
window.addEventListener('keydown', (event) => {
  if (event.code === 'Space') {
    event.preventDefault();
    togglePlay();
  }
  if (event.code === 'ArrowRight') {
    changeTrack(1);
  }
  if (event.code === 'ArrowLeft') {
    changeTrack(-1);
  }
});

loadTrack(currentIndex);
