const music = document.querySelector("#music");
let soundtrackStarted = !wedding.music;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

if (wedding.music) {
  music.src = wedding.music;
  const offset = Math.max(0, Number(wedding.musicStartSeconds) || 0);

  function seekToStart() {
    music.currentTime = Number.isFinite(music.duration) && offset >= music.duration ? 0 : offset;
  }
  function playSoundtrack() {
    music.play().catch(() => {});
  }
  function clearPlaybackFallback() {
    document.removeEventListener("click", playSoundtrack, true);
    document.removeEventListener("keydown", playSoundtrack, true);
  }

  // Set the initial position before playback and use it again on every loop.
  seekToStart();
  music.addEventListener("loadedmetadata", seekToStart, { once: true });
  music.addEventListener("ended", () => {
    seekToStart();
    playSoundtrack();
  });
  music.addEventListener("playing", () => {
    soundtrackStarted = true;
    clearPlaybackFallback();
  }, { once: true });
  document.addEventListener("click", playSoundtrack, true);
  document.addEventListener("keydown", playSoundtrack, true);
  if (wedding.autoplayMusic) playSoundtrack();
}

const gallery = document.querySelector("#gallery");
const photoGrid = document.querySelector("#photos");
const lightbox = document.querySelector("#lightbox");
const largePhoto = document.querySelector("#large-photo");
const previous = document.querySelector("#previous-photo");
const next = document.querySelector("#next-photo");
let photoIndex = 0;
let touchStart = 0;

function showPhoto(index) {
  photoIndex = (index + wedding.photos.length) % wedding.photos.length;
  const photo = wedding.photos[photoIndex];
  largePhoto.src = photo.src;
  largePhoto.alt = photo.alt;
  document.querySelector("#photo-count").textContent = `${photoIndex + 1} of ${wedding.photos.length}`;
}
wedding.photos.forEach((photo, index) => {
  const thumbnail = document.createElement("button");
  thumbnail.type = "button";
  thumbnail.setAttribute("aria-label", `View photo ${index + 1}: ${photo.alt}`);
  const image = new Image();
  image.src = photo.src;
  image.alt = photo.alt;
  image.loading = "lazy";
  thumbnail.append(image);
  thumbnail.addEventListener("click", () => {
    showPhoto(index);
    lightbox.showModal();
  });
  photoGrid.append(thumbnail);
});
gallery.hidden = wedding.photos.length === 0;
previous.hidden = next.hidden = wedding.photos.length < 2;
previous.addEventListener("click", () => showPhoto(photoIndex - 1));
next.addEventListener("click", () => showPhoto(photoIndex + 1));
document.querySelector("#close-photo").addEventListener("click", () => lightbox.close());
lightbox.addEventListener("click", event => {
  if (event.target === lightbox) lightbox.close();
});
lightbox.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft") showPhoto(photoIndex - 1);
  if (event.key === "ArrowRight") showPhoto(photoIndex + 1);
});
largePhoto.addEventListener("touchstart", event => { touchStart = event.changedTouches[0].clientX; }, { passive: true });
largePhoto.addEventListener("touchend", event => {
  const movement = event.changedTouches[0].clientX - touchStart;
  if (Math.abs(movement) > 45) showPhoto(photoIndex + (movement < 0 ? 1 : -1));
}, { passive: true });

const storyFrame = document.querySelector("#story-embed iframe");
const mapFrame = document.querySelector("#map-embed");
if (wedding.storyEmbed) {
  storyFrame.src = wedding.storyEmbed;
  storyFrame.parentElement.hidden = false;
}
if (wedding.mapEmbed) {
  mapFrame.src = wedding.mapEmbed;
  mapFrame.hidden = false;
}

const shareUrl = new URL(location.href);
shareUrl.hash = "";
shareUrl.searchParams.delete("to");
const shareStatus = document.querySelector("#share-status");
const shareField = document.querySelector("#share-url");
if (shareUrl.protocol === "file:") {
  document.querySelector("#share-whatsapp").hidden = true;
  document.querySelector("#copy-link").hidden = true;
  shareStatus.textContent = "Open the hosted invitation to share its link.";
} else {
  externalLink(document.querySelector("#share-whatsapp"), `https://wa.me/?text=${encodeURIComponent(`You're invited to the wedding of ${names}!\n${shareUrl.href}`)}`);
  document.querySelector("#copy-link").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(shareUrl.href);
      shareStatus.textContent = "Invitation link copied.";
    } catch {
      shareField.value = shareUrl.href;
      shareField.hidden = false;
      shareField.select();
      shareStatus.textContent = "Copy the invitation link from the field below.";
    }
  });
}

function calendarDate(value) {
  return value.toISOString().replace(/[-:]|\.\d{3}/g, "");
}
function calendarText(value) {
  return value.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n")
    .replace(/,/g, "\\,").replace(/;/g, "\\;");
}
const allDayStart = new Date(`${wedding.calendarDay}T00:00:00Z`);
const hasCalendarDay = Number.isFinite(allDayStart.getTime());
const directions = new URL("https://www.google.com/maps/dir/");
directions.searchParams.set("api", "1");
const venueLocation = [wedding.venue, wedding.address].filter(Boolean).join(", ");
directions.searchParams.set("destination", venueLocation);
externalLink(document.querySelector("#closing-directions"), directions.href);

function downloadWeddingCalendar() {
  const start = hasDate ? date : allDayStart;
  const end = new Date(start.getTime() + (hasDate ? wedding.durationMinutes * 60000 : 86400000));
  const dateLines = hasDate ? [
    `DTSTART:${calendarDate(start)}`, `DTEND:${calendarDate(end)}`
  ] : [
    `DTSTART;VALUE=DATE:${calendarDate(start).slice(0, 8)}`,
    `DTEND;VALUE=DATE:${calendarDate(end).slice(0, 8)}`
  ];
  const rows = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedding Invitation//EN",
    "BEGIN:VEVENT", `UID:${start.getTime()}-${encodeURIComponent(names)}@wedding-invitation.local`,
    `DTSTAMP:${calendarDate(new Date())}`, ...dateLines,
    `SUMMARY:${calendarText(`${names} Wedding`)}`,
    `LOCATION:${calendarText(venueLocation)}`,
    `URL:${wedding.map || directions.href}`,
    "END:VEVENT", "END:VCALENDAR", ""
  ];
  const url = URL.createObjectURL(new Blob([rows.join("\r\n")], { type: "text/calendar;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "shruti-jayesh-wedding.ics";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

for (const id of ["calendar", "closing-calendar"]) {
  const button = document.getElementById(id);
  button.hidden = !hasDate && !hasCalendarDay;
  button.addEventListener("click", downloadWeddingCalendar);
}
