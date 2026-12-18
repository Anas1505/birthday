import { CONFIG } from "./config.js";
import { createAtmosphere, showStage } from "./animations.js";
import { createGarden } from "./flowers.js";
import { createFinaleBouquet } from "./finaleBouquet.js";
import { createMusicPlayer } from "./music.js";
import { createTreats } from "./treats.js";
import { createFoods } from "./foods.js";
import { createCompanions } from "./companions.js";
import { createChinaPostcard } from "./china.js";

const openBtn = document.getElementById("open-button");
const enterBtn = document.getElementById("enter-garden");
const letterBtn = document.getElementById("open-letter");
const letterBtnTreats = document.getElementById("open-letter-treats");
const letterBtnCompanions = document.getElementById("open-letter-companions");
const letterBtnChina = document.getElementById("open-letter-china");
const closeLetter = document.getElementById("close-letter");
const secretBud = document.getElementById("secret-bud");
const closeSecret = document.getElementById("close-secret");
const letterOverlay = document.getElementById("letter-overlay");
const secretBody = document.getElementById("secret-body");
const hint = document.getElementById("garden-hint");

const treatsBtn = document.getElementById("open-treats");
const backGarden = document.getElementById("back-garden");
const tabSweets = document.getElementById("tab-sweets");
const tabFood = document.getElementById("tab-food");
const panelSweets = document.getElementById("panel-sweets");
const panelFood = document.getElementById("panel-food");
const tableCaption = document.getElementById("table-caption");
const treatWhisper = document.getElementById("treat-whisper");

const openCompanionsBtn = document.getElementById("open-companions");
const backTreatsCompanions = document.getElementById("back-treats-companions");
const companionWhisper = document.getElementById("companion-whisper");

const openChinaBtn = document.getElementById("open-china");
const backCompanionsBtn = document.getElementById("back-companions");
const backGardenChina = document.getElementById("back-garden-china");
const chinaHint = document.getElementById("china-hint");

const musicBtn = document.getElementById("music-btn");
const muteBtn = document.getElementById("mute-btn");
const finaleMusicBtn = document.getElementById("finale-music-btn");
const finaleMusicLabel = document.getElementById("finale-music-label");
const gardenCanvas = document.getElementById("garden-canvas");
const finaleCanvas = document.getElementById("finale-canvas");
const finaleCard = document.querySelector(".finale-card");
const openSurpriseModalBtn = document.getElementById("open-surprise-modal");
const surpriseModal = document.getElementById("surprise-modal");
const closeSurpriseX = document.getElementById("close-surprise-x");
const closeSurpriseBtn = document.getElementById("close-surprise-btn");

let activeStage = "stage-open";
let activeTableTab = "sweets";

const atmosphere = createAtmosphere(document.getElementById("atmosphere"));

const garden = createGarden(gardenCanvas, {
  countEl: document.getElementById("flower-count"),
  maxEl: document.getElementById("flower-max")
});

const finale = createFinaleBouquet(finaleCanvas, {
  onBloomComplete() {
    if (finaleCard) finaleCard.classList.add("is-revealed");
  }
});

const music = createMusicPlayer({
  playBtn: musicBtn,
  secondaryPlayBtn: finaleMusicBtn,
  secondaryLabel: finaleMusicLabel,
  muteBtn,
  label: document.getElementById("music-label"),
  playlist: CONFIG.playlist
});

function showWhisper(el, text) {
  if (!el) return;
  el.hidden = false;
  el.textContent = text;
  clearTimeout(el._t);
  el._t = setTimeout(() => {
    el.hidden = true;
  }, 3800);
}

const treats = createTreats({
  cakeCanvas: document.getElementById("cake-canvas"),
  iceCanvas: document.getElementById("ice-canvas"),
  teddyCanvas: document.getElementById("teddy-canvas"),
  onMessage: (text) => showWhisper(treatWhisper, text)
});

const foods = createFoods({
  momosCanvas: document.getElementById("momos-canvas"),
  biryaniCanvas: document.getElementById("biryani-canvas"),
  pastaCanvas: document.getElementById("pasta-canvas"),
  onMessage: (text) => showWhisper(treatWhisper, text)
});

const companions = createCompanions({
  catCanvas: document.getElementById("cat-canvas"),
  shinchanCanvas: document.getElementById("shinchan-canvas"),
  shinchanTriggerBtn: document.getElementById("shinchan-surprise-btn"),
  onMessage: (text) => showWhisper(companionWhisper, text)
});

const china = createChinaPostcard({
  canvas: document.getElementById("china-canvas"),
  onMessage(text) {
    if (!chinaHint) return;
    chinaHint.textContent = text;
    clearTimeout(chinaHint._t);
    chinaHint._t = setTimeout(() => {
      chinaHint.textContent = "Tap the twilight sky to send up a glowing lantern";
    }, 3800);
  }
});

if (secretBody) secretBody.textContent = CONFIG.secretMessage;

function stopInactiveRenderers() {
  garden.pause();
  treats.stop();
  foods.stop();
  companions.stop();
  china.stop();
  finale.stop();
}

function goTo(nextStage) {
  showStage(nextStage, activeStage);
  activeStage = nextStage;
  atmosphere.setPetals(nextStage === "stage-reveal" || nextStage === "stage-finale");
}

function setTableTab(tab) {
  activeTableTab = tab;
  const isSweets = tab === "sweets";
  tabSweets.classList.toggle("is-active", isSweets);
  tabSweets.setAttribute("aria-selected", String(isSweets));
  tabFood.classList.toggle("is-active", !isSweets);
  tabFood.setAttribute("aria-selected", String(!isSweets));

  panelSweets.hidden = !isSweets;
  panelFood.hidden = isSweets;
  treatWhisper.hidden = true;

  tableCaption.textContent = isSweets
    ? "Tap the treats or candle flames — and yes, this cake survived the oven unlike that legendary pizza."
    : "Tap any dish for a bite — momos, saffron biryani, and creamy pink sauce pasta.";

  if (activeStage === "stage-treats") {
    if (isSweets) {
      foods.stop();
      treats.start();
    } else {
      treats.stop();
      foods.start();
    }
  }
}

function openTreatsStage() {
  stopInactiveRenderers();
  goTo("stage-treats");
  setTableTab(activeTableTab);
}

function openLetter(e) {
  if (e) e.stopPropagation();
  letterOverlay.hidden = false;
  const card = letterOverlay.querySelector(".letter");
  if (card) {
    card.scrollTop = 0;
    card.focus({ preventScroll: true });
  }
}

openBtn.addEventListener("click", () => {
  goTo("stage-reveal");
});

enterBtn.addEventListener("click", () => {
  stopInactiveRenderers();
  goTo("stage-garden");
  garden.start();
});

treatsBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  openTreatsStage();
});

tabSweets.addEventListener("click", () => setTableTab("sweets"));
tabFood.addEventListener("click", () => setTableTab("food"));

backGarden.addEventListener("click", () => {
  stopInactiveRenderers();
  goTo("stage-garden");
  garden.resume();
});

openCompanionsBtn.addEventListener("click", () => {
  stopInactiveRenderers();
  goTo("stage-companions");
  companions.start();
});

backTreatsCompanions.addEventListener("click", openTreatsStage);

openChinaBtn.addEventListener("click", () => {
  stopInactiveRenderers();
  goTo("stage-china");
  china.start();
});

backCompanionsBtn.addEventListener("click", () => {
  stopInactiveRenderers();
  goTo("stage-companions");
  companions.start();
});

backGardenChina.addEventListener("click", () => {
  stopInactiveRenderers();
  goTo("stage-garden");
  garden.resume();
});

letterBtn.addEventListener("click", openLetter);
letterBtnTreats.addEventListener("click", openLetter);
letterBtnCompanions.addEventListener("click", openLetter);
letterBtnChina.addEventListener("click", openLetter);

closeLetter.addEventListener("click", () => {
  letterOverlay.hidden = true;
});

function openSurpriseModal() {
  if (!surpriseModal) return;
  surpriseModal.hidden = false;
  finale.setPaused(true);
  requestAnimationFrame(() => {
    surpriseModal.classList.add("is-open");
    const dlg = surpriseModal.querySelector(".surprise-dialog");
    if (dlg) {
      dlg.scrollTop = 0;
      dlg.focus({ preventScroll: true });
    }
  });
}

function closeSurpriseModal() {
  if (!surpriseModal || surpriseModal.hidden) return;
  surpriseModal.classList.remove("is-open");
  surpriseModal.hidden = true;
  if (activeStage === "stage-finale") {
    finale.setPaused(false);
  }
}

secretBud.addEventListener("click", () => {
  letterOverlay.hidden = true;
  stopInactiveRenderers();
  if (finaleCard) finaleCard.classList.remove("is-revealed");
  goTo("stage-finale");
  music.enterFinale({
    src: "assets/music/final-surprise.mp3",
    title: "Final surprise · Playing"
  });
  finale.start();
});

closeSecret.addEventListener("click", () => {
  closeSurpriseModal();
  stopInactiveRenderers();
  music.exitFinale();
  goTo("stage-garden");
  garden.resume();
});

if (openSurpriseModalBtn) {
  openSurpriseModalBtn.addEventListener("click", openSurpriseModal);
}
if (closeSurpriseX) {
  closeSurpriseX.addEventListener("click", closeSurpriseModal);
}
if (closeSurpriseBtn) {
  closeSurpriseBtn.addEventListener("click", closeSurpriseModal);
}
if (surpriseModal) {
  surpriseModal.addEventListener("click", (e) => {
    if (e.target === surpriseModal) closeSurpriseModal();
  });
}

letterOverlay.addEventListener("click", (e) => {
  if (e.target === letterOverlay) letterOverlay.hidden = true;
});

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (surpriseModal && !surpriseModal.hidden) {
    closeSurpriseModal();
    return;
  }
  if (!letterOverlay.hidden) {
    letterOverlay.hidden = true;
  }
});

gardenCanvas.addEventListener("pointerdown", () => {
  if (hint) hint.style.opacity = "0.32";
});
