const kahani = document.querySelector("#kahani");
const stage = document.querySelector(".kahani-stage");
const cityLayer = document.querySelector(".kahani-city");
const frameLayer = document.querySelector(".kahani-frames");
const storySteps = document.querySelector("#kahani-scenes");
const storyBackground = new URL(wedding.storyBackground, document.baseURI);
cityLayer.style.backgroundImage = `url(${JSON.stringify(storyBackground.href)})`;
kahani.classList.toggle("no-scenes", !wedding.storyScenes.length);
const storyStartTarget = wedding.storyScenes.length ? "#scene-1" : "#closing-page";
document.querySelector(".kahani-start").href = storyStartTarget;
document.querySelector(".kahani-arrow").href = storyStartTarget;

const frames = wedding.storyScenes.map(({ src, caption }, index) => {
  const art = new Image();
  art.src = src;
  art.alt = "";
  art.decoding = "async";
  art.decode?.().catch(() => {});
  frameLayer.append(art);

  const step = document.createElement("section");
  step.className = "kahani-step kahani-scene";
  step.id = `scene-${index + 1}`;
  const still = new Image();
  still.className = "kahani-still";
  still.src = src;
  still.alt = caption;
  step.append(still);
  storySteps.append(step);
  return { art };
});

const details = document.querySelector("#invitation");
details.hidden = !wedding.showWeddingDetails;
document.querySelector("#invitation-link").hidden = details.hidden;
document.querySelector("#site-footer").hidden = details.hidden;
if (!wedding.map) document.querySelector("#venue-map").hidden = true;

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const narrowStage = matchMedia("(max-width: 650px)");
let pendingFrame = 0;

function drawStory(scrollPosition) {
  pendingFrame = 0;
  if (reduceMotion.matches) return;
  const height = stage.offsetHeight || 1;
  const distance = scrollPosition ?? -kahani.getBoundingClientRect().top;
  const progress = clamp(distance / height, 0, frames.length + 1);
  const smooth = (start, end) => {
    const t = clamp((progress - start) / (end - start), 0, 1);
    return t * t * (3 - 2 * t);
  };

  // The street moves while the bike is in motion and holds during pickup.
  const street = smooth(0.3, 2.55) * 4 + smooth(3.12, 5.2) * 6.5 + smooth(5.2, 6) * 1.5;
  cityLayer.style.transform = `translate3d(${-street}%, ${street * 0.22}%, 0) scale(1.27)`;

  const approach = smooth(0.35, 2.68);
  const pickup = smooth(2.7, 3.12);
  const ride = smooth(3.12, 5.0);
  const departure = smooth(5.0, 6.0);
  const roadBob = Math.sin(progress * 26) * 0.55;
  const speed = Math.sin(ride * Math.PI) * roadBob;
  const narrow = narrowStage.matches;
  const poses = [
    { visible: progress > 0.18 && progress < 2.7, x: -92 + (narrow ? 76 : 75) * approach, y: roadBob * (1 - approach), scale: narrow ? 0.82 : 0.86, angle: 0 },
    { visible: progress >= 0.72 && progress < 2.7, x: 0, y: 1, scale: narrow ? 0.84 : 0.72, angle: 0 },
    { visible: progress >= 2.7 && progress < 3.12, x: -4 + 4 * pickup, y: 0, scale: 0.83 + 0.015 * pickup, angle: -1.3 * Math.sin(pickup * Math.PI) },
    { visible: progress >= 3.12 && progress < 5, x: 2 + ride * (narrow ? 4 : 12), y: speed, scale: 0.85, angle: 0.7 * Math.sin(ride * Math.PI) },
    { visible: progress >= 5, x: (narrow ? 4 : 11) * (1 - departure), y: -departure * (narrow ? 9 : 16), scale: 0.74 - departure * (narrow ? 0.1 : 0.24), angle: 0 }
  ];

  frames.forEach(({ art }, index) => {
    const pose = poses[index];
    if (!pose) return;
    art.style.visibility = pose.visible ? "visible" : "hidden";
    if (!pose.visible) return;
    art.style.transform = `translate3d(${pose.x}%, ${pose.y}%, 0) rotate(${pose.angle}deg) scale(${pose.scale})`;
  });
}
function scheduleStory() {
  if (!pendingFrame) pendingFrame = requestAnimationFrame(() => drawStory());
}
window.addEventListener("scroll", () => {
  if (!autoFrame) scheduleStory();
}, { passive: true });
window.addEventListener("resize", scheduleStory);
window.addEventListener("pageshow", scheduleStory);
reduceMotion.addEventListener("change", scheduleStory);
drawStory();

const desktopStop = matchMedia("(min-width: 1024px) and (min-aspect-ratio: 1/1)");
const ganpati = document.querySelector(".closing-ganpati");
const closingPage = document.querySelector("#closing-page");
const closingDetails = document.querySelector("#closing-details");
const closingMore = document.querySelector("#closing-more");
const calendarScene = document.querySelector(".calendar-scene");
const celebratingCouple = document.querySelector(".calendar-celebration");
const closingContent = document.querySelector(".closing-content");
const scrollControl = document.querySelector("#story-scroll-control");
const startLinks = document.querySelectorAll(".kahani-start, .kahani-arrow");
let autoFrame = 0;
let autoDelay = 0;
let previousTime = 0;
let targetScroll = 0;
let autoLimit = 0;
let waitingForSoundtrack = false;
let scrollHasStarted = false;

function scrollLimit() {
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const creamTop = window.scrollY + closingPage.getBoundingClientRect().top;
  const calendar = calendarScene.getBoundingClientRect();
  const sceneBottom = calendar.top + Math.max(calendar.height, celebratingCouple.offsetTop + celebratingCouple.offsetHeight);
  const fitCouple = window.scrollY + sceneBottom + 28 - window.innerHeight;
  if (desktopStop.matches) {
    const topClearance = Math.max(10, window.innerHeight * .012);
    const ganpatiTop = window.scrollY + ganpati.getBoundingClientRect().top;
    return clamp(ganpatiTop - topClearance, 0, maxScroll);
  }
  return clamp(Math.max(creamTop, fitCouple), 0, maxScroll);
}
function pauseAutoScroll() {
  window.clearTimeout(autoDelay);
  cancelAnimationFrame(autoFrame);
  autoDelay = autoFrame = previousTime = 0;
  waitingForSoundtrack = false;
  scrollControl.textContent = "Resume scrolling";
}
function advanceScroll(time) {
  const elapsed = previousTime ? Math.min(time - previousTime, 50) : 0;
  previousTime = time;
  const limit = autoLimit;
  const speed = limit / 12000;
  targetScroll = Math.min(limit, targetScroll + elapsed * speed);
  window.scrollTo({ top: targetScroll, behavior: "instant" });
  drawStory(targetScroll);
  if (targetScroll >= limit) {
    scrollHasStarted = false;
    pauseAutoScroll();
    scrollControl.hidden = true;
    syncMoreDetails();
    return;
  }
  autoFrame = requestAnimationFrame(advanceScroll);
}
function startAutoScroll() {
  if (reduceMotion.matches || autoFrame) return;
  window.clearTimeout(autoDelay);
  autoDelay = 0;
  targetScroll = window.scrollY;
  autoLimit = scrollLimit();
  if (targetScroll >= autoLimit) return;
  if (!soundtrackStarted) {
    waitingForSoundtrack = true;
    scrollControl.textContent = "Pause scrolling";
    return;
  }
  waitingForSoundtrack = false;
  scrollHasStarted = true;
  scrollControl.hidden = false;
  scrollControl.textContent = "Pause scrolling";
  autoFrame = requestAnimationFrame(advanceScroll);
}
function prepareAutoScroll() {
  pauseAutoScroll();
  scrollHasStarted = false;
  scrollControl.hidden = true;
  if (!reduceMotion.matches && !location.hash && window.scrollY < 2) {
    scrollControl.textContent = "Pause scrolling";
    autoDelay = window.setTimeout(startAutoScroll, 2400);
  }
}
scrollControl.addEventListener("click", () => {
  if (autoFrame || autoDelay || waitingForSoundtrack) pauseAutoScroll();
  else startAutoScroll();
});
startLinks.forEach(link => link.addEventListener("click", event => {
  if (reduceMotion.matches) return;
  event.preventDefault();
  startAutoScroll();
}));
window.addEventListener("wheel", pauseAutoScroll, { passive: true });
window.addEventListener("touchmove", pauseAutoScroll, { passive: true });
window.addEventListener("keydown", event => {
  if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) pauseAutoScroll();
});
document.querySelector(".kahani-skip").addEventListener("click", pauseAutoScroll);
reduceMotion.addEventListener("change", prepareAutoScroll);
music.addEventListener("playing", () => {
  if (waitingForSoundtrack) startAutoScroll();
});
prepareAutoScroll();

function syncMoreDetails() {
  const cream = closingPage.getBoundingClientRect();
  closingMore.hidden = cream.top > 8 || closingDetails.getBoundingClientRect().top < window.innerHeight * .75;
  if (!autoFrame) scrollControl.hidden = reduceMotion.matches || !scrollHasStarted || cream.top <= 8;
}
window.addEventListener("scroll", () => {
  if (!autoFrame) syncMoreDetails();
}, { passive: true });
window.addEventListener("resize", () => {
  if (autoFrame) autoLimit = scrollLimit();
});
window.addEventListener("resize", syncMoreDetails);
closingMore.addEventListener("click", pauseAutoScroll);
syncMoreDetails();

if ("IntersectionObserver" in window) {
  const closingObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        closingPage.classList.add("is-in-view");
        closingObserver.disconnect();
      }
    });
  }, { threshold: 0.25 });
  closingObserver.observe(closingContent);
  calendarScene.classList.add("animation-ready");
  const calendarObserver = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      calendarScene.classList.add("is-in-view");
      calendarObserver.disconnect();
    }
  }, { threshold: 0.65 });
  calendarObserver.observe(calendarScene);
}

if ("IntersectionObserver" in window) {
  const flightArea = document.querySelector(".closing-decor");
  const birds = [...flightArea.querySelectorAll(".closing-birds")];
  const flights = new Map();
  let flightAreaVisible = false;
  const between = (low, high) => low + Math.random() * (high - low);

  function flyBird(bird) {
    if (!flightAreaVisible || reduceMotion.matches || flights.has(bird)) return;
    const { width, height } = flightArea.getBoundingClientRect();
    const span = bird.offsetWidth;
    if (!width || !height || !span) return;
    const eastbound = Math.random() < .5;
    const direction = eastbound ? 1 : -1;
    const start = eastbound ? -span : width + span;
    const end = eastbound ? width : -2 * span;
    const initialHeight = between(.08, .83) * height;
    const finalHeight = between(.07, .84) * height;
    const drift = between(-.12, .12) * height;
    const transform = (x, y, tilt) =>
      `translate3d(${x}px, ${y}px, 0) scaleX(${direction}) rotate(${tilt}deg)`;
    const flight = bird.animate([
      { transform: transform(start, initialHeight, -5), opacity: .82 },
      { transform: transform(start + (end - start) * .47, (initialHeight + finalHeight) / 2 + drift, 6), opacity: .82 },
      { transform: transform(end, finalHeight, -5), opacity: .82 }
    ], { duration: between(4100, 8700), delay: between(150, 3100), easing: "linear" });
    flights.set(bird, flight);
    flight.onfinish = () => {
      flights.delete(bird);
      flyBird(bird);
    };
  }
  function syncFlights() {
    if (flightAreaVisible && !reduceMotion.matches) {
      birds.forEach(flyBird);
    } else {
      flights.forEach(flight => flight.cancel());
      flights.clear();
    }
  }
  const birdsObserver = new IntersectionObserver(([entry]) => {
    flightAreaVisible = entry.isIntersecting;
    syncFlights();
  });
  birdsObserver.observe(flightArea);
  reduceMotion.addEventListener("change", syncFlights);
}
