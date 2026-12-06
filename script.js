/* ============================================================
   Image Carousel
   - Tracks the active slide with currentIndex
   - Moves forward / backward using the modulo operator (%)
   - Auto-plays every AUTOPLAY_DELAY milliseconds
   - Pauses on hover, resumes on mouse leave
   - Resets the timer after any manual navigation
   ============================================================ */

// Grab the elements we need from the page
const slides = document.querySelectorAll(".slide");
const dots = document.querySelectorAll(".dot");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const stage = document.querySelector(".carousel__stage");
const currentSlideText = document.getElementById("currentSlide");
const statusChip = document.getElementById("status");
const statusText = document.getElementById("statusText");
const liveRegion = document.getElementById("liveRegion");

// How long each slide stays visible (milliseconds)
const AUTOPLAY_DELAY = 4000;

let currentIndex = 0; // index of the slide currently on screen
let autoplayId = null; // setInterval id, so we can clear it later
let isPaused = false; // true while the user hovers over the slider

// Turns 1 into "01", 2 into "02", etc.
function padNumber(number) {
  return String(number).padStart(2, "0");
}

/**
 * Show the slide at the given index.
 * The modulo operator keeps the index inside the valid range,
 * which makes navigation circular (last -> first and first -> last).
 */
function showSlide(index) {
  currentIndex = (index + slides.length) % slides.length;

  // Show only the active slide
  slides.forEach(function (slide, i) {
    const isActive = i === currentIndex;
    slide.classList.toggle("is-active", isActive);
    slide.setAttribute("aria-hidden", String(!isActive));
  });

  // Highlight the matching dot
  dots.forEach(function (dot, i) {
    const isActive = i === currentIndex;
    dot.classList.toggle("is-active", isActive);

    if (isActive) {
      dot.setAttribute("aria-current", "true");
    } else {
      dot.removeAttribute("aria-current");
    }
  });

  // Update the "01 / 05" counter
  currentSlideText.textContent = padNumber(currentIndex + 1);

  // Announce the change to screen readers
  const title = slides[currentIndex].querySelector(".slide__title").textContent;
  liveRegion.textContent =
    "Slide " + (currentIndex + 1) + " of " + slides.length + ": " + title;
}

// Start the automatic rotation
function startAutoplay() {
  stopAutoplay(); // never run two timers at once
  autoplayId = setInterval(function () {
    showSlide(currentIndex + 1); // advance, wrapping with modulo
  }, AUTOPLAY_DELAY);
  setStatus(false); // "Auto-playing"
}

// Stop the automatic rotation
function stopAutoplay() {
  if (autoplayId !== null) {
    clearInterval(autoplayId);
    autoplayId = null;
  }
}

// Update the little status chip in the corner
function setStatus(paused) {
  isPaused = paused;
  statusChip.classList.toggle("is-paused", paused);
  statusText.textContent = paused ? "Paused" : "Auto-playing";
}

// Restart the timer after a manual change (unless paused)
function resetAutoplay() {
  if (!isPaused) {
    startAutoplay();
  }
}

// Manual navigation always goes through here
function goToSlide(index) {
  showSlide(index);
  resetAutoplay();
}

// --- Button + dot events ---
prevBtn.addEventListener("click", function () {
  goToSlide(currentIndex - 1);
});

nextBtn.addEventListener("click", function () {
  goToSlide(currentIndex + 1);
});

dots.forEach(function (dot, i) {
  dot.addEventListener("click", function () {
    goToSlide(i);
  });
});

// --- Pause on hover, resume on leave ---
stage.addEventListener("mouseenter", function () {
  stopAutoplay();
  setStatus(true);
});

stage.addEventListener("mouseleave", function () {
  setStatus(false);
  startAutoplay();
});

// --- Keyboard support (left / right arrow keys) ---
document.addEventListener("keydown", function (event) {
  if (event.key === "ArrowLeft") {
    goToSlide(currentIndex - 1);
  } else if (event.key === "ArrowRight") {
    goToSlide(currentIndex + 1);
  }
});

// --- Pause when the browser tab is hidden ---
document.addEventListener("visibilitychange", function () {
  if (document.hidden) {
    stopAutoplay();
  } else if (!isPaused) {
    startAutoplay();
  }
});

// --- Start everything up ---
showSlide(0);
startAutoplay();
