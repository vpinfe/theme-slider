// Slider - a neon card that slides up for each table, over that table's backglass.
//
// This file does four things, in this order: read the options, draw the backglass, draw
// the card, and hand every message to core. Input, audio, preloading, layout, the loading
// indicator, attract mode and the backglass and score view pages are core's.

const vpin = new VPinFECore();
window.vpin = vpin;                  // core and its overlays look for this name
window.receiveEvent = receiveEvent;  // core delivers every message through this one

const stage = document.querySelector(".stage");

async function start() {
  vpin.init();
  await vpin.ready;                  // the tables, the options and the layout are in

  // Input. Core moves the selection, pages it and opens the menu and the collection
  // picker. Select is the one action it leaves to a theme.
  vpin.registerInputHandler((action) => {
    if (action === "select") vpin.launchTable(vpin.getCurrentTableIndex());
  });

  draw({ reason: "enter" });
  document.body.dataset.ready = "true";
}

// --- 1. Options ---------------------------------------------------------------------
// options.json declares them and carries their defaults; core merges in what the person
// chose.

function option(key, fallback) {
  const value = vpin.themeConfig ? vpin.themeConfig[key] : undefined;
  return value === undefined ? fallback : value;
}

// --- 2. The backglass ---------------------------------------------------------------
// Two pictures stacked. The new table's backglass is loaded into the one at the back,
// then faded in over the other.

const backdrops = Array.from(document.querySelectorAll(".backdrop"));
let frontBackdrop = 0;

function drawBackdrop(url) {
  const previous = backdrops[frontBackdrop];
  const next = backdrops[1 - frontBackdrop];
  next.onload = null;                // a slow picture for a table no longer selected must not fade in

  if (!url) {
    previous.classList.remove("on");
    return;
  }

  if (previous.getAttribute("src") === url) {
    previous.classList.add("on");
    return;
  }
  next.onload = () => {
    next.classList.add("on");
    previous.classList.remove("on");
    frontBackdrop = 1 - frontBackdrop;
  };
  next.src = url;
}

// --- 3. The card --------------------------------------------------------------------
// Everything about the selected table is on its entry. A collection in the picker is a
// row with a name, a count and pictures.

const cardEl = document.getElementById("card");
const previewEl = document.getElementById("preview");
const collectionArtEl = document.getElementById("collection-art");
const nameEl = document.getElementById("name");
const authorsEl = document.getElementById("authors");
const metaEl = document.getElementById("meta");
const featuresEl = document.getElementById("features");
const emptyEl = document.getElementById("empty");

const TYPES = { EM: "Electro Mechanical", SS: "Solid State", PM: "Pure Mechanical" };

function typeName(type) {
  return TYPES[type] ? vpin.t(`theme.type.${type.toLowerCase()}`, TYPES[type]) : type;
}

function drawSelection(list) {
  const empty = list.length === 0;
  emptyEl.hidden = !empty;
  emptyEl.textContent = vpin.t("frontend.theme.no_tables_found", "No tables found");
  cardEl.hidden = empty;
  if (empty) {
    drawBackdrop("");
    return;
  }

  const picking = list.kind === "collection";
  stage.dataset.view = picking ? "collections" : "tables";
  if (picking) drawCollection(list.current);
  else drawTable(list.current, list.cursor);
}

function drawTable(entry, index) {
  const { game, table, assets } = entry;
  nameEl.textContent = game.name;

  authorsEl.textContent = table.authors.join(", ");
  authorsEl.hidden = table.authors.length === 0;
  metaEl.textContent = [game.year, game.manufacturer, typeName(game.type)]
    .filter(Boolean).join(" / ");

  collectionArtEl.hidden = true;
  drawPreview(entry, index);
  drawBackdrop(entry.media.includes("backglass") ? vpin.getImageURL(index, "backglass") : "");

  document.getElementById("features-heading").textContent =
    vpin.t("frontend.theme.detected_features", "Detected Features");
  drawLights([
    ["Nfozzy", table.detects.nfozzy],
    ["Fleep", table.detects.fleep],
    ["SSF", table.detects.ssf],
    ["FastFlips", table.detects.fastflips],
    ["LUT", table.detects.lut],
    ["Scorbit", table.detects.scorbit],
    ["FlexDMD", table.detects.flex],
    ["AltSound", assets.alt_sound],
    ["AltColor", assets.alt_color],
    ["PuP-Pack", assets.pup_pack],
  ]);
}

function drawCollection(row) {
  previewEl.replaceChildren();       // a hidden video keeps playing
  nameEl.textContent = row.label;
  const count = row.table_count;
  metaEl.textContent = Number.isFinite(count)
    ? vpin.t("theme.tables", { one: "{count} Table", other: "{count} Tables" }, { count })
    : "";

  const art = row.image_url || (row.game_wheel_urls || [])[0] || "";
  collectionArtEl.hidden = !art;
  if (art) collectionArtEl.src = art;
  drawBackdrop("");
}

function drawPreview(entry, index) {
  const video = option("playfieldVideo", false) && entry.media.includes("playfield_video");
  // getImageURL has no FSS fallback: a table with only an FSS picture would get the
  // placeholder.
  const still = ["playfield", "playfield_fss"].find((kind) => entry.media.includes(kind));
  if (!video && !still) {
    previewEl.replaceChildren();
    return;
  }

  const node = document.createElement(video ? "video" : "img");
  node.className = "art-media";
  node.src = video ? vpin.getVideoURL(index, "playfield") : vpin.getImageURL(index, still);
  if (video) Object.assign(node, { autoplay: true, loop: true, muted: true, playsInline: true });
  else node.alt = "";

  previewEl.replaceChildren(node);
  turnUpright(node);
}

// The box is tall, so a wide picture is turned a quarter. The playfield rotation setting
// wins when it is a number, 0 included; "auto" is not one.
function turnUpright(node) {
  const measure = () => {
    const stated = Number(vpin.playfieldMediaRotation);
    const wide = (node.naturalWidth || node.videoWidth) > (node.naturalHeight || node.videoHeight);
    const turn = Number.isFinite(stated) ? stated : wide ? 90 : 0;
    node.dataset.turned = String(turn % 180 !== 0);
    node.style.setProperty("--slider-turn", `${turn}deg`);
  };
  node.addEventListener("load", measure, { once: true });
  node.addEventListener("loadedmetadata", measure, { once: true });
}

function drawLights(lights) {
  featuresEl.replaceChildren(...lights.map(([label, on]) => {
    const light = document.createElement("li");
    light.textContent = label;
    light.classList.toggle("on", Boolean(on));
    return light;
  }));
}

function slideUp() {
  cardEl.getAnimations().forEach((animation) => animation.cancel());
  cardEl.animate(
    [
      { transform: "translateY(100%) scale(1.05)", opacity: 0 },
      { transform: "scale(1.05)", opacity: 1 },
    ],
    { duration: 500, easing: "ease" },
  );
}

// --- 4. Messages --------------------------------------------------------------------
// Core needs to see every message first: it keeps the selection, the audio and the
// loading indicator in step with them. After that the theme draws.

async function receiveEvent(message) {
  await vpin.handleEvent(message);

  if (message.type === "TableIndexUpdate") {
    draw(message);
  } else if (message.type === "TableDataChange") {
    draw({ reason: "enter" });
  }
}

function draw(message) {
  drawSelection(vpin.activeList());
  if (message.reason === "step" || message.reason === "page") slideUp();
}

// Last, so every const above is set before start() reads it.
start();
