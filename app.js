const wedding = window.wedding;
const date = new Date(wedding.date);
const hasDate = Boolean(wedding.date) && Number.isFinite(date.getTime());
const names = `${wedding.first} & ${wedding.second}`;
const fields = {
  ...wedding,
  names,
  initials: `${Array.from(wedding.first)[0]} · ${Array.from(wedding.second)[0]}`,
  storyNames: `${wedding.first} aur ${wedding.second}`,
  displayDate: hasDate ? new Intl.DateTimeFormat("en-IN", {
    day: "numeric", month: "long", year: "numeric", timeZone: wedding.timeZone
  }).format(date) : wedding.dateLabel || "Wedding date to be announced"
};

document.title = `${names} | Wedding Invitation`;
document.querySelectorAll("[data-fill]").forEach(element => {
  element.textContent = fields[element.dataset.fill];
});

document.querySelectorAll("[data-wedding-logo]").forEach(logo => {
  logo.hidden = !wedding.logo;
  if (wedding.logo) logo.src = wedding.logo;
});

const openingLogo = document.querySelector("[data-opening-logo]");
const openingLogoSrc = wedding.openingLogo || wedding.logo;
openingLogo.hidden = !openingLogoSrc;
if (openingLogoSrc && openingLogo.getAttribute("src") !== openingLogoSrc) {
  openingLogo.src = openingLogoSrc;
}

const guest = new URLSearchParams(location.search).get("to")?.trim().slice(0, 100);
if (guest) {
  document.querySelector("#name").value = guest;
}

function externalLink(element, url) {
  element.href = url;
  element.target = "_blank";
  element.rel = "noopener noreferrer";
}

externalLink(document.querySelector("#venue-map"), wedding.map);
if (wedding.storyVideo) {
  const video = document.querySelector("#story-video");
  externalLink(video, wedding.storyVideo);
  video.hidden = false;
}

const eventTemplate = document.querySelector("#event-template");
const schedule = document.querySelector("#schedule");
for (const event of wedding.events) {
  const card = eventTemplate.content.cloneNode(true);
  card.querySelector("h3").textContent = event.name;
  card.querySelector(".event-date").textContent = event.date;
  card.querySelector(".event-time").textContent = event.time;
  card.querySelector(".event-note").textContent = event.note;
  externalLink(card.querySelector("a"), event.map || wedding.map);
  schedule.append(card);
}

const countdownTarget = hasDate ? date : new Date(`${wedding.calendarDay}T00:00:00+05:30`);
const hasCountdown = Number.isFinite(countdownTarget.getTime());
const clock = document.querySelector("#clock");
const ended = document.querySelector("#countdown-ended");
const units = { days: 86400, hours: 3600, minutes: 60, seconds: 1 };
function updateCountdown() {
  let remaining = Math.ceil((countdownTarget.getTime() - Date.now()) / 1000);
  if (remaining <= 0) {
    clock.hidden = true;
    ended.hidden = false;
    return false;
  }
  for (const [unit, seconds] of Object.entries(units)) {
    document.getElementById(unit).textContent = String(Math.floor(remaining / seconds)).padStart(2, "0");
    remaining %= seconds;
  }
  return true;
}
document.querySelector(".countdown").hidden = !hasCountdown;
if (hasCountdown && updateCountdown()) {
  const ticker = setInterval(() => {
    if (!updateCountdown()) clearInterval(ticker);
  }, 1000);
}

const form = document.querySelector("#rsvp-form");
const rsvpStatus = document.querySelector("#rsvp-status");
const rsvpLink = document.querySelector("#rsvp-link");
const whatsapp = /^[1-9]\d{6,14}$/.test(wedding.whatsapp) ? wedding.whatsapp : "";
if (whatsapp) {
  document.querySelector("#rsvp-submit").textContent = "Continue to WhatsApp";
  document.querySelector("#rsvp-mode").textContent = "Send your response in WhatsApp to complete your RSVP.";
} else {
  document.querySelector("#rsvp-mode").textContent = "This demo previews your response. Sending is disabled.";
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const nameField = form.elements.namedItem("name");
  const name = nameField.value.trim();
  if (!name) {
    nameField.setCustomValidity("Please enter your name.");
    nameField.reportValidity();
    return;
  }
  const data = new FormData(form);
  const note = data.get("message").trim();
  const lines = [`Wedding RSVP for ${names}`, name, data.get("attendance")];
  if (note) lines.push(note);
  const response = lines.join("\n");
  if (!whatsapp) {
    rsvpStatus.textContent = response;
    return;
  }
  externalLink(rsvpLink, `https://wa.me/${whatsapp}?text=${encodeURIComponent(response)}`);
  rsvpLink.hidden = false;
  rsvpStatus.textContent = "Your response is ready. Tap Send in WhatsApp.";
  rsvpLink.click();
});
form.addEventListener("input", () => {
  form.elements.namedItem("name").setCustomValidity("");
  rsvpStatus.textContent = "";
  rsvpLink.hidden = true;
});
