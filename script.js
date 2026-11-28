const pages = ["login","countdown","wish","cake","memories","final"];
const music = document.getElementById("siteMusic");
const musicToggle = document.getElementById("musicToggle");
const musicHint = document.getElementById("musicHint");
let timer = null;
function showPage(id) {
  // Keep every other section fully hidden (not merely visually inactive).
  pages.forEach(p => {
    const section = document.getElementById(p);
    const isCurrent = p === id;
    section.hidden = !isCurrent;
    section.classList.toggle("active", isCurrent);
    section.setAttribute("aria-hidden", String(!isCurrent));
  });
  window.scrollTo({top:0, behavior:"smooth"});
  if (id === "wish") startMusic();
}
async function startMusic() {
  musicToggle.hidden = false;
  try {
    await music.play();
    musicHint.hidden = true;
    musicToggle.innerHTML = "♫ <span>Pause</span>";
  } catch (e) {
    // Mobile browsers may require a direct tap before audio playback.
    musicHint.hidden = false;
  }
}
musicToggle.addEventListener("click", async () => {
  if (music.paused) {
    try { await music.play(); musicHint.hidden = true; musicToggle.innerHTML = "♫ <span>Pause</span>"; }
    catch(e) { musicHint.hidden = false; }
  } else {
    music.pause(); musicToggle.innerHTML = "♫ <span>Play</span>";
  }
});
musicHint.addEventListener("click", startMusic);

document.getElementById("loginForm").addEventListener("submit", e => {
  e.preventDefault();
  const name = document.getElementById("guestName").value.trim().toLowerCase();
  const password = document.getElementById("guestPassword").value;
  const error = document.getElementById("loginError");
  if (name === LOGIN_CONFIG.allowedName.toLowerCase() && password === LOGIN_CONFIG.password) {
    error.textContent = "";
    showPage("countdown");
    runCountdown();
  } else {
    error.textContent = "Wrong name or password! The surprise is still waiting. Try again 😄";
  }
});
function speakCountdownNumber(n) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const words = {10:"Ten",9:"Nine",8:"Eight",7:"Seven",6:"Six",5:"Five",4:"Four",3:"Three",2:"Two",1:"One"};
  const utterance = new SpeechSynthesisUtterance(words[n] || String(n));
  utterance.lang = "en-US";
  utterance.rate = 0.82;
  utterance.pitch = 1.0;
  utterance.volume = 1;
  window.speechSynthesis.speak(utterance);
}
function runCountdown() {
  clearInterval(timer);
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  let n = 10;
  const number = document.getElementById("countNumber");
  number.textContent = n;
  speakCountdownNumber(n);
  timer = setInterval(() => {
    n--;
    if (n > 0) speakCountdownNumber(n);
    number.textContent = n;
    number.classList.remove("pulse"); void number.offsetWidth; number.classList.add("pulse");
    if (n <= 0) {
      clearInterval(timer);
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      document.getElementById("countdownNext").hidden = false;
    }
  }, 1000);
}
document.getElementById("countdownNext").addEventListener("click", () => showPage("wish"));
document.querySelectorAll("[data-next]").forEach(btn => btn.addEventListener("click", () => showPage(btn.dataset.next)));
document.getElementById("replay").addEventListener("click", () => {
  clearInterval(timer); music.pause(); music.currentTime = 0;
  document.getElementById("guestName").value = "";
  document.getElementById("guestPassword").value = "";
  document.getElementById("countdownNext").hidden = true;
  document.getElementById("countNumber").textContent = "10";
  musicToggle.hidden = true; musicHint.hidden = true;
  showPage("login");
});
