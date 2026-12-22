// Navigation scroll effect
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 50);
});

// Mobile menu toggle
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
navToggle.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  navToggle.classList.toggle('active');
});
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.classList.remove('active');
  });
});

// Countdown to wedding date: June 14, 2026
const weddingDate = new Date('2027-01-23T16:00:00');
const daysEl = document.getElementById('days');
const hoursEl = document.getElementById('hours');
const minutesEl = document.getElementById('minutes');
const secondsEl = document.getElementById('seconds');

function updateCountdown() {
  const now = new Date();
  const diff = weddingDate - now;
  if (diff <= 0) {
    daysEl.textContent = hoursEl.textContent = minutesEl.textContent = secondsEl.textContent = '0';
    return;
  }
  daysEl.textContent = Math.floor(diff / 86400000);
  hoursEl.textContent = Math.floor((diff % 86400000) / 3600000);
  minutesEl.textContent = Math.floor((diff % 3600000) / 60000);
  secondsEl.textContent = Math.floor((diff % 60000) / 1000);
}
updateCountdown();
setInterval(updateCountdown, 1000);

// ===== Background Music (YouTube) =====
const musicToggle = document.getElementById('musicToggle');
const YT_VIDEO_ID = 'CouR1kpVJSE';
let ytPlayer = null;
let musicPlaying = false;
let ytReady = false;
let pendingPlay = false;

function onYouTubeIframeAPIReady() {
  ytPlayer = new YT.Player('ytMusicPlayer', {
    videoId: YT_VIDEO_ID,
    playerVars: {
      autoplay: 0,
      controls: 0,
      disablekb: 1,
      fs: 0,
      iv_load_policy: 0,
      loop: 1,
      modestbranding: 1,
      playlist: YT_VIDEO_ID,
      rel: 0,
      showinfo: 0
    },
    events: {
      onReady: () => { ytReady = true; if (pendingPlay) { ytPlayer.playVideo(); pendingPlay = false; } },
      onStateChange: (e) => {
        if (e.data === YT.PlayerState.PLAYING) {
          musicPlaying = true;
          musicToggle.classList.add('playing');
          musicToggle.classList.remove('muted');
        } else if (e.data === YT.PlayerState.PAUSED || e.data === YT.PlayerState.ENDED) {
          musicPlaying = false;
          musicToggle.classList.remove('playing');
          musicToggle.classList.add('muted');
        }
      }
    }
  });
}

function startMusic() {
  if (ytReady && ytPlayer) {
    ytPlayer.playVideo();
  } else {
    pendingPlay = true;
  }
}

function stopMusic() {
  if (ytReady && ytPlayer) {
    ytPlayer.pauseVideo();
  }
  musicPlaying = false;
  musicToggle.classList.remove('playing');
  musicToggle.classList.add('muted');
}

musicToggle.addEventListener('click', () => {
  if (musicPlaying) {
    stopMusic();
  } else {
    startMusic();
  }
});

// Browsers block autoplay with sound — start on first interaction
const startOnInteraction = () => {
  startMusic();
  document.removeEventListener('click', startOnInteraction);
  document.removeEventListener('keydown', startOnInteraction);
  document.removeEventListener('touchstart', startOnInteraction);
};
document.addEventListener('click', startOnInteraction);
document.addEventListener('keydown', startOnInteraction);
document.addEventListener('touchstart', startOnInteraction);

// ===== Gallery Lightbox =====
const galleryItems = document.querySelectorAll('.gallery-item img');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxClose = document.getElementById('lightboxClose');
const lightboxPrev = document.getElementById('lightboxPrev');
const lightboxNext = document.getElementById('lightboxNext');
let currentIndex = 0;

function openLightbox(index) {
  currentIndex = index;
  lightboxImg.src = galleryItems[index].src;
  lightboxImg.alt = galleryItems[index].alt;
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

function showPrev() {
  currentIndex = (currentIndex - 1 + galleryItems.length) % galleryItems.length;
  lightboxImg.src = galleryItems[currentIndex].src;
  lightboxImg.alt = galleryItems[currentIndex].alt;
}

function showNext() {
  currentIndex = (currentIndex + 1) % galleryItems.length;
  lightboxImg.src = galleryItems[currentIndex].src;
  lightboxImg.alt = galleryItems[currentIndex].alt;
}

galleryItems.forEach((img, i) => {
  img.parentElement.addEventListener('click', () => openLightbox(i));
});
lightboxClose.addEventListener('click', closeLightbox);
lightboxPrev.addEventListener('click', showPrev);
lightboxNext.addEventListener('click', showNext);
lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', (e) => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') showPrev();
  if (e.key === 'ArrowRight') showNext();
});

// ===== Carousel =====
const carousel = document.getElementById('carousel');
const carouselTrack = document.getElementById('carouselTrack');
const carouselPrev = document.getElementById('carouselPrev');
const carouselNext = document.getElementById('carouselNext');
const carouselDots = document.getElementById('carouselDots');
const slides = carouselTrack.querySelectorAll('.carousel-slide');
const slideCount = slides.length;
let currentSlide = 0;
let autoPlayTimer = null;
const AUTO_PLAY_MS = 5000;

// Build dots
slides.forEach((_, i) => {
  const dot = document.createElement('button');
  dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
  dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
  dot.addEventListener('click', () => goToSlide(i));
  carouselDots.appendChild(dot);
});
const dots = carouselDots.querySelectorAll('.carousel-dot');

function goToSlide(index) {
  currentSlide = (index + slideCount) % slideCount;
  carouselTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
  dots.forEach((d, i) => d.classList.toggle('active', i === currentSlide));
  restartAutoPlay();
}

function nextSlide() { goToSlide(currentSlide + 1); }
function prevSlide() { goToSlide(currentSlide - 1); }

function startAutoPlay() {
  autoPlayTimer = setInterval(nextSlide, AUTO_PLAY_MS);
}
function stopAutoPlay() { clearInterval(autoPlayTimer); }
function restartAutoPlay() { stopAutoPlay(); startAutoPlay(); }

carouselPrev.addEventListener('click', prevSlide);
carouselNext.addEventListener('click', nextSlide);

// Pause autoplay on hover
carousel.addEventListener('mouseenter', stopAutoPlay);
carousel.addEventListener('mouseleave', startAutoPlay);

// Touch swipe
let touchStartX = 0;
carousel.addEventListener('touchstart', (e) => {
  touchStartX = e.touches[0].clientX;
}, { passive: true });
carousel.addEventListener('touchend', (e) => {
  const diff = touchStartX - e.changedTouches[0].clientX;
  if (Math.abs(diff) > 50) {
    diff > 0 ? nextSlide() : prevSlide();
  }
}, { passive: true });

startAutoPlay();

// ===== Trifold Invitation =====
const intro = document.getElementById('intro');
const trifold = document.getElementById('trifold');
const guestNameInput = document.getElementById('guestName');
const guestNameDisplay = document.getElementById('guestNameDisplay');
const openBtn = document.getElementById('openBtn');
const enterBtn = document.getElementById('enterBtn');

function formatName(raw) {
  return raw.trim().toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
}

function openTrifold() {
  const name = formatName(guestNameInput.value);
  guestNameDisplay.textContent = name ? `Dear ${name},` : 'Dear Guest,';
  trifold.classList.add('open');
  guestNameInput.disabled = true;
  openBtn.disabled = true;
}

function dismissIntro() {
  intro.classList.add('hidden');
  document.body.style.overflow = '';
}

openBtn.addEventListener('click', openTrifold);
guestNameInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') openTrifold();
});
enterBtn.addEventListener('click', dismissIntro);
document.body.style.overflow = 'hidden';

// ===== RSVP Form =====
const rsvpForm = document.getElementById('rsvpForm');
const rsvpSuccess = document.getElementById('rsvpSuccess');
if (rsvpForm) {
  rsvpForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(rsvpForm);
    console.log('RSVP submitted:', Object.fromEntries(data));
    rsvpForm.hidden = true;
    rsvpSuccess.hidden = false;
  });
}

// ===== Guestbook Form =====
const guestbookForm = document.getElementById('guestbookForm');
const guestbookSuccess = document.getElementById('guestbookSuccess');
if (guestbookForm) {
  guestbookForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = new FormData(guestbookForm);
    console.log('Blessing submitted:', Object.fromEntries(data));
    guestbookForm.hidden = true;
    guestbookSuccess.hidden = false;
  });
}
