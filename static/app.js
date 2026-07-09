const coordsEl = document.getElementById("coords");
const navStatusEl = document.getElementById("nav-status");
const compassEl = document.getElementById("compass");

const coordInput = document.getElementById("coord-input");
const coordGoBtn = document.getElementById("coord-go");
const coordClearBtn = document.getElementById("coord-clear");

const playerEl = document.getElementById("player");
const facingArrowEl = document.getElementById("facing-arrow");

const viewport = document.getElementById("viewport");
const mapWrap = document.getElementById("map-wrap");
const mapImg = document.getElementById("map");

const gridEl = document.getElementById("grid");
const markersEl = document.getElementById("markers");
const routeLayerEl = document.getElementById("route-layer");
const searchPointEl = document.getElementById("search-point");

const categoryFormTitleEl = document.getElementById("category-form-title");
const categoryNameInput = document.getElementById("category-name");
const categoryShapeInput = document.getElementById("category-shape");
const categoryColorInput = document.getElementById("category-color");
const categoryHexInput = document.getElementById("category-hex");
const categorySizeInput = document.getElementById("category-size");
const categoryFontSizeInput = document.getElementById("category-font-size");
const randomColorBtn = document.getElementById("random-color-btn");
const addCategoryBtn = document.getElementById("add-category-btn");
const saveCategoryBtn = document.getElementById("save-category-btn");
const cancelCategoryEditBtn = document.getElementById("cancel-category-edit-btn");
const categoryListEl = document.getElementById("category-list");

const mapContextMenuEl = document.getElementById("map-context-menu");
const markerContextMenuEl = document.getElementById("marker-context-menu");
const markerCategorySubmenuEl = document.getElementById("marker-category-submenu");

const markerModalEl = document.getElementById("marker-modal");
const markerModalNameInput = document.getElementById("marker-modal-name");
const markerModalCategorySelect = document.getElementById("marker-modal-category");
const markerModalColorInput = document.getElementById("marker-modal-color");
const markerModalHexInput = document.getElementById("marker-modal-hex");
const markerModalIconGrid = document.getElementById("marker-modal-icon-grid");
const markerModalPreview = document.getElementById("marker-modal-preview");
const markerModalSaveBtn = document.getElementById("marker-modal-save");
const markerModalCancelBtn = document.getElementById("marker-modal-cancel");

const mapCtxMarkerBtn = document.getElementById("map-ctx-marker");
const mapCtxCopyBtn = document.getElementById("map-ctx-copy");
const mapCtxSearchBtn = document.getElementById("map-ctx-search");

const markerCtxNavBtn = document.getElementById("marker-ctx-nav");
const markerCtxHideBtn = document.getElementById("marker-ctx-hide");
const markerCtxRenameBtn = document.getElementById("marker-ctx-rename");
const markerCtxDeleteBtn = document.getElementById("marker-ctx-delete");

const zoomInBtn = document.getElementById("zoom-in");
const zoomOutBtn = document.getElementById("zoom-out");
const resetBtn = document.getElementById("reset-view");
const fullscreenBtn = document.getElementById("fullscreen-btn");

const followCheckbox = document.getElementById("follow-player");
const showMarkerPanelCheckbox = document.getElementById("show-marker-panel");
const showCompassCheckbox = document.getElementById("show-compass");
const showFacingCheckbox = document.getElementById("show-facing");

const markerPanelEl = document.getElementById("marker-panel");

const MAP_LEFT_X = 619125.585938;
const MAP_RIGHT_X = -904744.189453;
const MAP_TOP_Y = 619181.334485;
const MAP_BOTTOM_Y = -904706.982426;

const SECTOR_ROWS = ["D", "C", "B", "A", "Z"];
const SECTOR_COLS = ["4", "3", "2", "1", "0"];

const DEFAULT_CATEGORIES = [
  {
    id: "general",
    name: "General",
    color: "#00e5ff",
    shape: "circle",
    size: 16,
    fontSize: 13,
    visible: true,
    open: true
  }
];

let scale = 1;
let offsetX = 0;
let offsetY = 0;

let dragging = false;
let dragStartX = 0;
let dragStartY = 0;

let followPlayer = true;

let currentPlayerPos = null;
let targetPlayerPos = null;

let facingAngle = 0;
let activeDestinationIndex = null;

let lastMapContextPoint = null;
let activeMarkerIndex = null;

let poiIconLibrary = [];
let pendingMarkerPoint = null;
let selectedMarkerIconId = "pin";
let editingCategoryId = null;

let categories = loadCategories();
let markers = loadMarkers();

let poiTypesLoaded = false;


const DEFAULT_POI_ICONS = [
  { id: "pin", name: "Pin", glyph: "⌖" },
  { id: "house", name: "House", glyph: "⌂" },
  { id: "flag", name: "Flag", glyph: "⚑" },
  { id: "anchor", name: "Anchor", glyph: "⚓" },
  { id: "boat", name: "Boat", glyph: "⛴" },
  { id: "fish", name: "Fish", glyph: "◖" },
  { id: "water", name: "Water", glyph: "◖" },
  { id: "waves", name: "Waves", glyph: "≋" },
  { id: "skull", name: "Skull", glyph: "☠" },
  { id: "medical", name: "Medical", glyph: "✚" },
  { id: "wrench", name: "Wrench", glyph: "🔧" },
  { id: "hammer", name: "Hammer", glyph: "🔨" },
  { id: "tools", name: "Tools", glyph: "⚒" },
  { id: "car", name: "Car", glyph: "▰" },
  { id: "fuel", name: "Fuel", glyph: "⛽" },
  { id: "shop", name: "Shop", glyph: "▦" },
  { id: "box", name: "Box", glyph: "▣" },
  { id: "book", name: "Book", glyph: "▤" },
  { id: "phone", name: "Phone", glyph: "☎" },
  { id: "mail", name: "Mail", glyph: "✉" },
  { id: "lock", name: "Lock", glyph: "🔒" },
  { id: "key", name: "Key", glyph: "⚿" },
  { id: "radiation", name: "Radiation", glyph: "☢" },
  { id: "danger", name: "Danger", glyph: "!" },
  { id: "tower", name: "Tower", glyph: "⌁" },
  { id: "camp", name: "Camp", glyph: "▲" },
  { id: "cave", name: "Cave", glyph: "△" },
  { id: "outpost", name: "Outpost", glyph: "⬟" },
  { id: "shield", name: "Shield", glyph: "⬟" },
  { id: "star", name: "Star", glyph: "★" },
  { id: "dot", name: "Dot", glyph: "●" }
];

const ICON_NAME_OVERRIDES = {
  bunker: "Bunker",
  hatch: "Hatch",
  secret: "Secret",
  bricks: "Bricks",
  cement: "Cement",
  gravel: "Gravel",
  logs: "Logs",
  planks: "Planks",
  weapon: "Weapon",
  quest: "Quest Board",
  saloon: "Saloon",
  village: "Village",
  atm: "ATM",
  ship: "Ship",
  tool: "Tool",
  locker: "Locker",
  tank: "Tank",
  toolbox: "Toolbox",
  dock: "Dock",
  plane: "Plane",
  helicopter: "Helicopter"
};

function titleCaseIconName(value) {
  return String(value || "icon")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, letter => letter.toUpperCase());
}

function getPoiIcon(iconId) {
  return (
    poiIconLibrary.find(icon => icon.id === iconId) ||
    DEFAULT_POI_ICONS.find(icon => icon.id === iconId) ||
    DEFAULT_POI_ICONS[0]
  );
}

function poiIconToShape() {
  return "poi";
}

async function loadPoiIconLibrary() {
  const byId = new Map();

  DEFAULT_POI_ICONS.forEach(icon => {
    byId.set(icon.id, { ...icon });
  });

  try {
    const response = await fetch("/static/data/poi-types.json");

    if (response.ok) {
      const data = await response.json();

      if (data.groups && Array.isArray(data.groups)) {
        data.groups.forEach(group => {
          group.types.forEach(type => {
            const iconId = type.icon || type.id;

            if (!byId.has(iconId)) {
              byId.set(iconId, {
                id: iconId,
                name: ICON_NAME_OVERRIDES[iconId] || titleCaseIconName(iconId),
                glyph: getGlyphForIcon(iconId)
              });
            }
          });
        });
      }
    }
  } catch (error) {
    console.warn("Failed to load POI icon library:", error);
  }

  poiIconLibrary = [...byId.values()].sort((a, b) => a.name.localeCompare(b.name));
}

function getGlyphForIcon(iconId) {
  const known = DEFAULT_POI_ICONS.find(icon => icon.id === iconId);
  if (known) return known.glyph;

  const glyphMap = {
    bunker: "⌂",
    hatch: "▣",
    secret: "◆",
    bricks: "▦",
    cement: "▧",
    gravel: "◌",
    logs: "▰",
    planks: "▤",
    weapon: "⚔",
    quest: "?",
    saloon: "⚱",
    village: "⌂",
    atm: "$",
    ship: "⛴",
    tool: "⚒",
    locker: "▣",
    tank: "▰",
    toolbox: "▣",
    dock: "⚓",
    plane: "✈",
    helicopter: "✣"
  };

  return glyphMap[iconId] || "●";
}

async function loadPoiTypesIntoCategories() {
  if (poiTypesLoaded) return;

  try {
    const response = await fetch("/static/data/poi-types.json");

    if (!response.ok) {
      console.warn("POI types file not found.");
      return;
    }

    const data = await response.json();

    if (!data.groups || !Array.isArray(data.groups)) {
      console.warn("Invalid POI types file.");
      return;
    }

    let addedAny = false;

    data.groups.forEach(group => {
      group.types.forEach(type => {
        const categoryId = `poi_${type.id}`;

        const alreadyExists = categories.some(
          category => category.id === categoryId
        );

        if (alreadyExists) return;

        categories.push({
          id: categoryId,
          name: type.name,
          color: type.color || "#00e5ff",
          shape: poiIconToShape(type.icon),
          size: 18,
          fontSize: 13,
          visible: true,
          open: group.open === true
        });

        addedAny = true;
      });
    });

    if (addedAny) {
      saveCategories();
    }

    poiTypesLoaded = true;
  } catch (error) {
    console.warn("Failed to load POI types:", error);
  }
}

function loadCategories() {
  const saved = JSON.parse(localStorage.getItem("scumMarkerCategories") || "null");

  if (!saved || !Array.isArray(saved) || saved.length === 0) {
    localStorage.setItem("scumMarkerCategories", JSON.stringify(DEFAULT_CATEGORIES));
    return structuredClone(DEFAULT_CATEGORIES);
  }

  return saved.map(category => ({
    id: category.id,
    name: category.name || "Category",
    color: category.color || "#00e5ff",
    shape: category.shape || "circle",
    size: Number(category.size || 16),
    fontSize: Number(category.fontSize || 13),
    visible: category.visible !== false,
    open: category.open !== false
  }));
}

function loadMarkers() {
  const saved = JSON.parse(localStorage.getItem("scumMarkers") || "[]");

  return saved
    .filter(marker => Number.isFinite(Number(marker.px)) && Number.isFinite(Number(marker.py)))
    .map(marker => ({
      name: marker.name || "Marker",
      px: Number(marker.px),
      py: Number(marker.py),
      x: marker.x ?? null,
      y: marker.y ?? null,
      categoryId: marker.categoryId || "general",
      iconId: marker.iconId || marker.icon || "pin",
      icon: marker.icon || marker.iconId || "pin",
      color: marker.color || null,
      size: Number(marker.size || 34),
      visible: marker.visible !== false
    }));
}

function saveCategories() {
  localStorage.setItem("scumMarkerCategories", JSON.stringify(categories));
}

function saveMarkers() {
  localStorage.setItem("scumMarkers", JSON.stringify(markers));
}

function getCategory(categoryId) {
  return (
    categories.find(category => category.id === categoryId) ||
    categories[0] ||
    DEFAULT_CATEGORIES[0]
  );
}

function makeId(name) {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") +
    "-" +
    Date.now()
  );
}

function isValidHex(value) {
  return /^#[0-9a-fA-F]{6}$/.test(value);
}

function randomHexColor() {
  return (
    "#" +
    Math.floor(Math.random() * 0xffffff)
      .toString(16)
      .padStart(6, "0")
  );
}

function worldToPercent(x, y) {
  return {
    px: ((MAP_LEFT_X - x) / (MAP_LEFT_X - MAP_RIGHT_X)) * 100,
    py: ((MAP_TOP_Y - y) / (MAP_TOP_Y - MAP_BOTTOM_Y)) * 100
  };
}

function percentToWorld(px, py) {
  return {
    x: MAP_LEFT_X - (px / 100) * (MAP_LEFT_X - MAP_RIGHT_X),
    y: MAP_TOP_Y - (py / 100) * (MAP_TOP_Y - MAP_BOTTOM_Y)
  };
}

function angleToCompass(angleDeg) {
  const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const normalized = ((angleDeg % 360) + 360) % 360;
  const index = Math.round(normalized / 45) % 8;

  return directions[index];
}

function updateCompass() {
  compassEl.textContent = angleToCompass(facingAngle);
}

function getPlayerScreenCenter() {
  const rect = playerEl.getBoundingClientRect();

  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2
  };
}

function centerFollowOnActualMarker() {
  if (!currentPlayerPos) return;

  const marker = getPlayerScreenCenter();

  offsetX += window.innerWidth / 2 - marker.x;
  offsetY += window.innerHeight / 2 - marker.y;

  applyTransform(false);
}

function updateMarkerScale() {
  const markerScale = 1 / scale;

  playerEl.style.transform = `scale(${markerScale})`;

  document.querySelectorAll(".custom-marker").forEach(marker => {
    marker.style.transform = `translate(-50%, -50%) scale(${markerScale})`;
  });

  document.querySelectorAll(".search-circle").forEach(circle => {
    circle.style.transform = `translate(-50%, -50%) scale(${markerScale})`;
  });
}

function updateFacingArrow() {
  if (!showFacingCheckbox.checked) {
    facingArrowEl.style.display = "none";
    return;
  }

  facingArrowEl.style.display = "block";
  facingArrowEl.style.transform = `rotate(${facingAngle}deg)`;
}

function applyTransform(shouldCenter = true) {
  mapWrap.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${scale})`;

  updateMarkerScale();
  updateFacingArrow();

  if (followPlayer && shouldCenter && currentPlayerPos) {
    requestAnimationFrame(centerFollowOnActualMarker);
  }
}

function renderPlayer() {
  if (!currentPlayerPos) return;

  playerEl.style.left = `${currentPlayerPos.px}%`;
  playerEl.style.top = `${currentPlayerPos.py}%`;

  renderRoute();
  updateFacingArrow();
  updateCompass();

  if (followPlayer) {
    requestAnimationFrame(centerFollowOnActualMarker);
  }
}

function interpolatePlayer() {
  if (currentPlayerPos && targetPlayerPos) {
    currentPlayerPos.px += (targetPlayerPos.px - currentPlayerPos.px) * 0.15;
    currentPlayerPos.py += (targetPlayerPos.py - currentPlayerPos.py) * 0.15;

    renderPlayer();
  }

  requestAnimationFrame(interpolatePlayer);
}

function updatePlayer(data) {
  coordsEl.textContent =
    ` ${data.name} | X:${data.x} Y:${data.y} Z:${data.z}` +
    (data.inVehicle ? ` | Vehicle: ${data.vehicleClass}` : "");

  if (data.hasClipboardRotation && data.yaw !== null) {
    facingAngle = data.yaw;
  }

  const { px, py } = worldToPercent(data.x, data.y);

  targetPlayerPos = { px, py };

  if (!currentPlayerPos) {
    currentPlayerPos = { px, py };
    renderPlayer();
  }
}

function createGrid() {
  gridEl.innerHTML = "";

  const rowCount = SECTOR_ROWS.length;
  const colCount = SECTOR_COLS.length;

  for (let x = 0; x <= colCount; x++) {
    const line = document.createElement("div");
    line.className = "grid-line vertical";
    line.style.left = `${(x / colCount) * 100}%`;
    gridEl.appendChild(line);
  }

  for (let y = 0; y <= rowCount; y++) {
    const line = document.createElement("div");
    line.className = "grid-line horizontal";
    line.style.top = `${(y / rowCount) * 100}%`;
    gridEl.appendChild(line);
  }

  for (let row = 0; row < rowCount; row++) {
    for (let col = 0; col < colCount; col++) {
      const label = document.createElement("div");
      label.className = "grid-label";
      label.textContent = `${SECTOR_ROWS[row]}${SECTOR_COLS[col]}`;
      label.style.left = `calc(${(col / colCount) * 100}% + 12px)`;
      label.style.top = `calc(${(row / rowCount) * 100}% + 12px)`;
      gridEl.appendChild(label);
    }
  }
}

function renderRoute() {
  routeLayerEl.innerHTML = "";

  if (
    activeDestinationIndex === null ||
    !currentPlayerPos ||
    !markers[activeDestinationIndex] ||
    markers[activeDestinationIndex].visible === false
  ) {
    navStatusEl.textContent = "No destination";
    return;
  }

  const destination = markers[activeDestinationIndex];
  const destinationCategory = getCategory(destination.categoryId);

  if (destinationCategory.visible === false) {
    navStatusEl.textContent = "No destination";
    return;
  }

  const x1 = currentPlayerPos.px;
  const y1 = currentPlayerPos.py;
  const x2 = destination.px;
  const y2 = destination.py;

  const dx = x2 - x1;
  const dy = y2 - y1;

  const length = Math.sqrt(dx * dx + dy * dy);
  const angle = Math.atan2(dy, dx) * 180 / Math.PI;

  const routeLine = document.createElement("div");
  routeLine.className = "route-line";
  routeLine.style.left = `${x1}%`;
  routeLine.style.top = `${y1}%`;
  routeLine.style.width = `${length}%`;
  routeLine.style.transform = `rotate(${angle}deg)`;

  routeLayerEl.appendChild(routeLine);
  navStatusEl.textContent = `Destination: ${destination.name}`;
}

function renderCategoryPreview(category) {
  const preview = document.createElement("div");

  preview.className = `category-preview custom-marker marker-shape-${category.shape}`;
  preview.style.setProperty("--marker-color", category.color);
  preview.style.setProperty("--marker-size", "16px");
  preview.style.position = "relative";
  preview.style.left = "auto";
  preview.style.top = "auto";
  preview.style.transform = "none";

  return preview;
}

function renderCategories() {
  categoryListEl.innerHTML = "";

  categories.forEach(category => {
    const categoryMarkers = markers
      .map((marker, index) => ({ marker, index }))
      .filter(entry => entry.marker.categoryId === category.id);

    const block = document.createElement("div");
    block.className = "category-block";

    if (category.open !== false) {
      block.classList.add("open");
    }

    const header = document.createElement("div");
    header.className = "category-header";

    const arrowButton = document.createElement("button");
    arrowButton.className = "category-toggle-arrow";
    arrowButton.textContent = category.open !== false ? "▾" : "▸";

    arrowButton.onclick = () => {
      category.open = category.open === false;
      saveCategories();
      renderCategories();
    };

    const visibleCheckbox = document.createElement("input");
    visibleCheckbox.className = "category-visible-check";
    visibleCheckbox.type = "checkbox";
    visibleCheckbox.checked = category.visible !== false;

    visibleCheckbox.onchange = () => {
      category.visible = visibleCheckbox.checked;
      saveCategories();
      renderCategories();
      renderMarkers();
      renderRoute();
    };

    const preview = renderCategoryPreview(category);

    const title = document.createElement("div");
    title.className = "category-title";
    title.textContent = category.name;

    const count = document.createElement("div");
    count.className = "category-count";
    count.textContent = `${categoryMarkers.length}`;

    const editButton = document.createElement("button");
    editButton.textContent = "Edit";

    editButton.onclick = () => {
  editingCategoryId = category.id;

  categoryFormTitleEl.textContent = "Edit Category";

  categoryNameInput.value = category.name;
  categoryShapeInput.value = category.shape;
  categoryColorInput.value = category.color;
  categoryHexInput.value = category.color;
  categorySizeInput.value = category.size;
  categoryFontSizeInput.value = category.fontSize;

  addCategoryBtn.style.display = "none";
  saveCategoryBtn.style.display = "inline-block";
  cancelCategoryEditBtn.style.display = "inline-block";
};

const deleteButton = document.createElement("button");
deleteButton.textContent = "Delete";
deleteButton.className = "danger-button";

deleteButton.onclick = () => {
  const categoryMarkers = markers.filter(
    marker => marker.categoryId === category.id
  );

  if (categoryMarkers.length > 0) {
    alert(
      `Cannot delete "${category.name}" because it still has ${categoryMarkers.length} marker(s).\n\nMove or delete those markers first.`
    );
    return;
  }

  if (categories.length <= 1) {
    alert("You must keep at least one category.");
    return;
  }

  const confirmed = confirm(`Delete category "${category.name}"?`);

  if (!confirmed) return;

  categories = categories.filter(item => item.id !== category.id);

  saveCategories();
  renderCategories();
  renderMarkers();
  renderRoute();
};

    header.appendChild(arrowButton);
    header.appendChild(visibleCheckbox);
    header.appendChild(preview);
    header.appendChild(title);
    header.appendChild(count);
    header.appendChild(editButton);
	header.appendChild(deleteButton);

    const markerList = document.createElement("div");
    markerList.className = "category-marker-list";

    categoryMarkers.forEach(({ marker, index }) => {
      const row = document.createElement("div");
      row.className = "category-marker-row";

      const markerVisible = document.createElement("input");
      markerVisible.type = "checkbox";
      markerVisible.checked = marker.visible !== false;

      markerVisible.onchange = () => {
        marker.visible = markerVisible.checked;
        saveMarkers();
        renderMarkers();
        renderRoute();
      };

      const name = document.createElement("div");
      name.className = "category-marker-name";
      name.textContent = marker.name;

      const showButton = document.createElement("button");
      showButton.textContent = "Go";

      showButton.onclick = () => {
        followPlayer = false;
        followCheckbox.checked = false;

        scale = Math.max(scale, 2);
        centerOnPercent(marker.px, marker.py);
      };

      row.appendChild(markerVisible);
      row.appendChild(name);
      row.appendChild(showButton);

      markerList.appendChild(row);
    });

    block.appendChild(header);
    block.appendChild(markerList);

    categoryListEl.appendChild(block);
  });
}


function refreshMarkerModalCategories() {
  markerModalCategorySelect.innerHTML = "";

  categories.forEach(category => {
    const option = document.createElement("option");
    option.value = category.id;
    option.textContent = category.name;
    markerModalCategorySelect.appendChild(option);
  });
}

function renderMarkerIconGrid() {
  markerModalIconGrid.innerHTML = "";

  poiIconLibrary.forEach(icon => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "marker-icon-choice";
    button.title = icon.name;
    button.dataset.iconId = icon.id;

    if (icon.id === selectedMarkerIconId) {
      button.classList.add("selected");
    }

    const glyph = document.createElement("span");
    glyph.className = "marker-icon-choice-glyph";
    glyph.textContent = icon.glyph;

    const label = document.createElement("span");
    label.className = "marker-icon-choice-label";
    label.textContent = icon.name;

    button.appendChild(glyph);
    button.appendChild(label);

    button.onclick = () => {
      selectedMarkerIconId = icon.id;
      renderMarkerIconGrid();
      updateMarkerModalPreview();
    };

    markerModalIconGrid.appendChild(button);
  });
}

function markerSvgMarkup(iconId, color) {
  const icon = getPoiIcon(iconId);

  return `
    <svg class="poi-marker-svg" viewBox="0 0 64 128" aria-hidden="true">
      <path
        class="poi-marker-fill"
        d="M32 2
           C26 26 25 42 13 58
           L3 64
           L13 70
           C25 86 26 102 32 126
           C38 102 39 86 51 70
           L61 64
           L51 58
           C39 42 38 26 32 2 Z"
        fill="${color}"
        stroke="#ffffff"
        stroke-width="4"
        stroke-linejoin="round"
      />
      <text
        x="32"
        y="70"
        text-anchor="middle"
        dominant-baseline="middle"
        fill="#ffffff"
        font-size="26"
        font-weight="800"
        font-family="Arial, Helvetica, sans-serif">${icon.glyph}</text>
    </svg>
  `;
}

function updateMarkerModalPreview() {
  const color = isValidHex(markerModalHexInput.value)
    ? markerModalHexInput.value
    : markerModalColorInput.value;

  markerModalPreview.innerHTML = markerSvgMarkup(selectedMarkerIconId, color);
}

function openCreateMarkerModal(point) {
  pendingMarkerPoint = point;
  selectedMarkerIconId = poiIconLibrary[0]?.id || "pin";

  refreshMarkerModalCategories();

  markerModalNameInput.value = "";
  markerModalCategorySelect.value = categories[0]?.id || "general";
  markerModalColorInput.value = "#00e5ff";
  markerModalHexInput.value = "#00e5ff";

  renderMarkerIconGrid();
  updateMarkerModalPreview();

  markerModalEl.classList.add("open");
  markerModalNameInput.focus();
}

function closeMarkerModal() {
  markerModalEl.classList.remove("open");
  pendingMarkerPoint = null;
}

function createMarkerFromModal() {
  if (!pendingMarkerPoint) return;

  const name = markerModalNameInput.value.trim();

  if (!name) {
    alert("Marker name is required.");
    markerModalNameInput.focus();
    return;
  }

  const color = markerModalHexInput.value.trim();

  if (!isValidHex(color)) {
    alert("Use a valid hex color like #00e5ff.");
    markerModalHexInput.focus();
    return;
  }

  const categoryId = markerModalCategorySelect.value || categories[0]?.id || "general";

  markers.push({
    name,
    px: pendingMarkerPoint.px,
    py: pendingMarkerPoint.py,
    x: pendingMarkerPoint.x,
    y: pendingMarkerPoint.y,
    categoryId,
    iconId: selectedMarkerIconId,
    icon: selectedMarkerIconId,
    color,
    size: 34,
    visible: true
  });

  saveMarkers();
  renderCategories();
  renderMarkers();
  closeMarkerModal();
}

markerModalColorInput.oninput = () => {
  markerModalHexInput.value = markerModalColorInput.value;
  updateMarkerModalPreview();
};

markerModalHexInput.oninput = () => {
  if (isValidHex(markerModalHexInput.value)) {
    markerModalColorInput.value = markerModalHexInput.value;
    updateMarkerModalPreview();
  }
};

markerModalSaveBtn.onclick = createMarkerFromModal;
markerModalCancelBtn.onclick = closeMarkerModal;

markerModalEl.addEventListener("click", event => {
  if (event.target === markerModalEl) {
    closeMarkerModal();
  }
});

markerModalEl.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeMarkerModal();
  }

  if (event.key === "Enter" && event.target !== markerModalIconGrid) {
    createMarkerFromModal();
  }
});

function createMarkerAt(point) {
  openCreateMarkerModal(point);
}


function renderMarkers() {
  markersEl.innerHTML = "";

  markers.forEach((marker, index) => {
    const category = getCategory(marker.categoryId);
    const isVisible = marker.visible !== false && category.visible !== false;
    const color = marker.color || category.color || "#00e5ff";
    const iconId = marker.iconId || marker.icon || "pin";
    const size = Number(marker.size || Math.max(Number(category.size || 18), 34));

    const el = document.createElement("div");

    el.className = "custom-marker poi-marker";

    if (!isVisible) {
      el.classList.add("hidden-marker");
    }

    if (index === activeDestinationIndex) {
      el.classList.add("active-destination");
    }

    el.dataset.label = marker.name;
    el.style.left = `${marker.px}%`;
    el.style.top = `${marker.py}%`;
    el.style.setProperty("--marker-color", color);
    el.style.setProperty("--marker-size", `${size}px`);
    el.style.setProperty("--marker-font-size", `${category.fontSize || 13}px`);
    el.innerHTML = markerSvgMarkup(iconId, color);

    el.addEventListener("click", event => {
      event.stopPropagation();
    });

    el.addEventListener("contextmenu", event => {
      event.preventDefault();
      event.stopPropagation();

      activeMarkerIndex = index;
      showMarkerContextMenu(event, index);
    });

    markersEl.appendChild(el);
  });

  updateMarkerScale();
}

function setDestination(index) {
  activeDestinationIndex = index;
  renderMarkers();
  renderRoute();
}

function clearDestination() {
  activeDestinationIndex = null;
  renderMarkers();
  renderRoute();
}

function showSearchPoint(px, py) {
  searchPointEl.innerHTML = "";

  const circle = document.createElement("div");
  circle.className = "search-circle";
  circle.style.left = `${px}%`;
  circle.style.top = `${py}%`;

  searchPointEl.appendChild(circle);
  updateMarkerScale();
}

function parseCoords(text) {
  const nums = text.match(/-?\d+(?:\.\d+)?/g);

  if (!nums || nums.length < 2) {
    return null;
  }

  return {
    x: Number(nums[0]),
    y: Number(nums[1]),
    z: nums[2] ? Number(nums[2]) : 0
  };
}

function centerOnPercent(px, py) {
  const rect = mapImg.getBoundingClientRect();

  const targetX = rect.left + (px / 100) * rect.width;
  const targetY = rect.top + (py / 100) * rect.height;

  offsetX += window.innerWidth / 2 - targetX;
  offsetY += window.innerHeight / 2 - targetY;

  applyTransform(false);
}

function goToCoords() {
  const parsed = parseCoords(coordInput.value);

  if (!parsed) {
    alert("Enter coordinates like: -108983 -295905 21201");
    return;
  }

  const { px, py } = worldToPercent(parsed.x, parsed.y);

  showSearchPoint(px, py);

  followPlayer = false;
  followCheckbox.checked = false;

  scale = Math.max(scale, 2);

  centerOnPercent(px, py);
}

function getClickedMapPoint(event) {
  const rect = mapImg.getBoundingClientRect();

  const px = ((event.clientX - rect.left) / rect.width) * 100;
  const py = ((event.clientY - rect.top) / rect.height) * 100;

  const world = percentToWorld(px, py);

  return {
    px,
    py,
    x: Math.round(world.x),
    y: Math.round(world.y)
  };
}

function hideContextMenus() {
  mapContextMenuEl.style.display = "none";
  markerContextMenuEl.style.display = "none";
}

function showMapContextMenu(event) {
  lastMapContextPoint = getClickedMapPoint(event);

  mapContextMenuEl.style.left = `${event.clientX}px`;
  mapContextMenuEl.style.top = `${event.clientY}px`;
  mapContextMenuEl.style.display = "flex";

  markerContextMenuEl.style.display = "none";
}

function showMarkerContextMenu(event, markerIndex) {
  const marker = markers[markerIndex];

  markerCtxNavBtn.textContent =
    activeDestinationIndex === markerIndex ? "Stop Navigation" : "Navigate";

  markerCtxHideBtn.textContent =
    marker.visible === false ? "Show Marker" : "Hide Marker";

  renderMarkerCategorySubmenu(markerIndex);

  markerContextMenuEl.style.left = `${event.clientX}px`;
  markerContextMenuEl.style.top = `${event.clientY}px`;
  markerContextMenuEl.style.display = "flex";

  mapContextMenuEl.style.display = "none";
}

function renderMarkerCategorySubmenu(markerIndex) {
  markerCategorySubmenuEl.innerHTML = "";

  categories.forEach(category => {
    const button = document.createElement("button");

    const isCurrent = markers[markerIndex].categoryId === category.id;

    button.textContent = isCurrent ? `✓ ${category.name}` : category.name;

    button.onclick = event => {
      event.stopPropagation();

      markers[markerIndex].categoryId = category.id;
      markers[markerIndex].visible = true;

      saveMarkers();
      renderCategories();
      renderMarkers();
      renderRoute();
      hideContextMenus();
    };

    markerCategorySubmenuEl.appendChild(button);
  });
}

categoryColorInput.oninput = () => {
  categoryHexInput.value = categoryColorInput.value;
};

categoryHexInput.oninput = () => {
  if (isValidHex(categoryHexInput.value)) {
    categoryColorInput.value = categoryHexInput.value;
  }
};

randomColorBtn.onclick = () => {
  const color = randomHexColor();

  categoryColorInput.value = color;
  categoryHexInput.value = color;
};

addCategoryBtn.onclick = () => {
  const name = categoryNameInput.value.trim();
  const color = categoryHexInput.value.trim();
  const shape = categoryShapeInput.value;
  const size = Number(categorySizeInput.value);
  const fontSize = Number(categoryFontSizeInput.value);

  if (!name) {
    alert("Category name is required.");
    return;
  }

  if (!isValidHex(color)) {
    alert("Color must be a hex value like #ffcf00.");
    return;
  }

  if (!size || size < 8 || size > 48) {
    alert("Marker size must be between 8 and 48.");
    return;
  }

  if (!fontSize || fontSize < 8 || fontSize > 32) {
    alert("Font size must be between 8 and 32.");
    return;
  }

  categories.push({
    id: makeId(name),
    name,
    color,
    shape,
    size,
    fontSize,
    visible: true,
    open: true
  });

  saveCategories();
  renderCategories();
  renderMarkers();

  resetCategoryForm();
};

function resetCategoryForm() {
  editingCategoryId = null;

  categoryFormTitleEl.textContent = "Create Category";

  categoryNameInput.value = "";
  categoryShapeInput.value = "circle";
  categoryColorInput.value = "#00e5ff";
  categoryHexInput.value = "#00e5ff";
  categorySizeInput.value = "16";
  categoryFontSizeInput.value = "13";

  addCategoryBtn.style.display = "inline-block";
  saveCategoryBtn.style.display = "none";
  cancelCategoryEditBtn.style.display = "none";
}

saveCategoryBtn.onclick = () => {
  if (!editingCategoryId) return;

  const category = categories.find(item => item.id === editingCategoryId);

  if (!category) {
    resetCategoryForm();
    return;
  }

  const name = categoryNameInput.value.trim();
  const color = categoryHexInput.value.trim();
  const shape = categoryShapeInput.value;
  const size = Number(categorySizeInput.value);
  const fontSize = Number(categoryFontSizeInput.value);

  if (!name) {
    alert("Category name is required.");
    return;
  }

  if (!isValidHex(color)) {
    alert("Color must be a hex value like #ffcf00.");
    return;
  }

  if (!size || size < 8 || size > 48) {
    alert("Marker size must be between 8 and 48.");
    return;
  }

  if (!fontSize || fontSize < 8 || fontSize > 32) {
    alert("Font size must be between 8 and 32.");
    return;
  }

  category.name = name;
  category.color = color;
  category.shape = shape;
  category.size = size;
  category.fontSize = fontSize;

  saveCategories();
  renderCategories();
  renderMarkers();
  renderRoute();
  resetCategoryForm();
};

cancelCategoryEditBtn.onclick = () => {
  resetCategoryForm();
};

coordGoBtn.onclick = goToCoords;

coordClearBtn.onclick = () => {
  coordInput.value = "";
  searchPointEl.innerHTML = "";
};

coordInput.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    goToCoords();
  }
});

mapCtxMarkerBtn.onclick = () => {
  if (!lastMapContextPoint) return;

  createMarkerAt(lastMapContextPoint);
  hideContextMenus();
};

mapCtxCopyBtn.onclick = async () => {
  if (!lastMapContextPoint) return;

  const text = `${lastMapContextPoint.x} ${lastMapContextPoint.y} 0`;

  try {
    await navigator.clipboard.writeText(text);
  } catch {
    prompt("Copy coords:", text);
  }

  hideContextMenus();
};

mapCtxSearchBtn.onclick = () => {
  if (!lastMapContextPoint) return;

  showSearchPoint(lastMapContextPoint.px, lastMapContextPoint.py);
  hideContextMenus();
};

markerCtxNavBtn.onclick = () => {
  if (activeMarkerIndex === null || !markers[activeMarkerIndex]) return;

  if (activeDestinationIndex === activeMarkerIndex) {
    clearDestination();
  } else {
    setDestination(activeMarkerIndex);
  }

  hideContextMenus();
};

markerCtxHideBtn.onclick = () => {
  if (activeMarkerIndex === null || !markers[activeMarkerIndex]) return;

  markers[activeMarkerIndex].visible =
    markers[activeMarkerIndex].visible === false;

  saveMarkers();
  renderCategories();
  renderMarkers();
  renderRoute();
  hideContextMenus();
};

markerCtxRenameBtn.onclick = () => {
  if (activeMarkerIndex === null || !markers[activeMarkerIndex]) return;

  const newName = prompt("Marker name:", markers[activeMarkerIndex].name);

  if (!newName) return;

  markers[activeMarkerIndex].name = newName.trim();

  saveMarkers();
  renderCategories();
  renderMarkers();
  renderRoute();
  hideContextMenus();
};

markerCtxDeleteBtn.onclick = () => {
  if (activeMarkerIndex === null || !markers[activeMarkerIndex]) return;

  const confirmed = confirm(`Delete marker "${markers[activeMarkerIndex].name}"?`);

  if (!confirmed) return;

  markers.splice(activeMarkerIndex, 1);

  if (activeDestinationIndex === activeMarkerIndex) {
    activeDestinationIndex = null;
  } else if (
    activeDestinationIndex !== null &&
    activeDestinationIndex > activeMarkerIndex
  ) {
    activeDestinationIndex -= 1;
  }

  activeMarkerIndex = null;

  saveMarkers();
  renderCategories();
  renderMarkers();
  renderRoute();
  hideContextMenus();
};

viewport.addEventListener("contextmenu", event => {
  event.preventDefault();
  showMapContextMenu(event);
});

window.addEventListener("click", event => {
  if (
    !mapContextMenuEl.contains(event.target) &&
    !markerContextMenuEl.contains(event.target)
  ) {
    hideContextMenus();
  }
});

followCheckbox.addEventListener("change", () => {
  followPlayer = followCheckbox.checked;

  if (followPlayer) {
    requestAnimationFrame(centerFollowOnActualMarker);
  }
});

showMarkerPanelCheckbox.addEventListener("change", () => {
  markerPanelEl.style.display =
    showMarkerPanelCheckbox.checked ? "block" : "none";
});

showCompassCheckbox.addEventListener("change", () => {
  compassEl.style.display =
    showCompassCheckbox.checked ? "block" : "none";
});

showFacingCheckbox.addEventListener("change", () => {
  updateFacingArrow();
});

zoomInBtn.onclick = () => {
  scale *= 1.2;
  scale = Math.max(0.5, Math.min(scale, 8));
  applyTransform(true);
};

zoomOutBtn.onclick = () => {
  scale /= 1.2;
  scale = Math.max(0.5, Math.min(scale, 8));
  applyTransform(true);
};

resetBtn.onclick = () => {
  scale = 1;
  offsetX = 0;
  offsetY = 0;
  applyTransform(true);
};

fullscreenBtn.onclick = () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen();
  } else {
    document.exitFullscreen();
  }
};

viewport.addEventListener("mousedown", event => {
  if (event.button !== 0) return;

  dragging = true;
  viewport.classList.add("dragging");

  dragStartX = event.clientX - offsetX;
  dragStartY = event.clientY - offsetY;

  followPlayer = false;
  followCheckbox.checked = false;
});

window.addEventListener("mouseup", () => {
  dragging = false;
  viewport.classList.remove("dragging");
});

window.addEventListener("mousemove", event => {
  if (!dragging) return;

  offsetX = event.clientX - dragStartX;
  offsetY = event.clientY - dragStartY;

  applyTransform(false);
});

viewport.addEventListener("wheel", event => {
  event.preventDefault();

  scale *= event.deltaY < 0 ? 1.1 : 0.9;
  scale = Math.max(0.5, Math.min(scale, 8));

  applyTransform(true);
});

window.addEventListener("resize", () => {
  applyTransform(true);
});

const ws = new WebSocket(`ws://${location.host}/ws`);

ws.onmessage = event => {
  updatePlayer(JSON.parse(event.data));
};

ws.onopen = () => {
  ws.send("hello");
};

ws.onclose = () => {
  coordsEl.textContent = "Disconnected";
};

async function initializeMap() {
  await loadPoiIconLibrary();

  createGrid();
  renderCategories();
  renderMarkers();
  applyTransform(true);
}

mapImg.onload = initializeMap;

if (mapImg.complete) {
  initializeMap();
}

interpolatePlayer();