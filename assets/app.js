const state = {
  plants: [],
  query: "",
  group: "All crops",
  selectedId: null,
};

const elements = {
  search: document.querySelector("#plant-search"),
  filters: Array.from(document.querySelectorAll(".filters button")),
  count: document.querySelector("#result-count"),
  list: document.querySelector("#record-list"),
  detail: document.querySelector("#record-detail"),
};

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatNumber(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return "—";
  return Number(value).toLocaleString(undefined, { maximumFractionDigits: 3 });
}

function groupLabel(group) {
  const labels = {
    "Fruit crop": "Fruit",
    "Tree crop": "Tree crop",
    "Root and tuber crop": "Root & tuber",
    "Herb and spice crop": "Herb & spice",
  };
  return labels[group] ?? group;
}

function iconClass(group) {
  if (group === "Root and tuber crop") return "root-and-tuber";
  if (group === "Herb and spice crop") return "herb-and-spice";
  if (group === "Tree crop") return "tree-crop";
  return "fruit";
}

function visiblePlants() {
  const needle = state.query.trim().toLowerCase();
  return state.plants.filter((plant) => {
    const groupMatch = state.group === "All crops" || plant.crop_group === state.group;
    const text = [
      plant.common_name,
      plant.local_name,
      plant.scientific_name,
      plant.plant_family,
      plant.crop_group,
    ]
      .join(" ")
      .toLowerCase();
    return groupMatch && (!needle || text.includes(needle));
  });
}

function renderList() {
  const plants = visiblePlants();
  elements.count.textContent = `${plants.length} result${plants.length === 1 ? "" : "s"}`;

  if (!plants.length) {
    elements.list.innerHTML = `
      <div class="empty-state">
        <strong>No matching crop yet.</strong>
        <span>Try a broader term or another crop group.</span>
      </div>`;
    return;
  }

  elements.list.innerHTML = plants
    .map(
      (plant) => `
      <button
        class="record-card ${state.selectedId === plant.plant_id ? "selected" : ""}"
        data-plant-id="${escapeHtml(plant.plant_id)}"
        type="button"
      >
        <div class="crop-icon ${iconClass(plant.crop_group)}">
          <span>${escapeHtml(plant.common_name.slice(0, 1))}</span>
        </div>
        <div class="record-main">
          <span class="record-title">${escapeHtml(plant.common_name)}</span>
          <em>${escapeHtml(plant.scientific_name)}</em>
          <small>${escapeHtml(plant.local_name)} · ${escapeHtml(plant.preparation_state)}</small>
        </div>
        <div class="record-meta">
          <span class="quality ${plant.quality_flag.toLowerCase()}">${escapeHtml(plant.quality_flag)}</span>
          <strong>${formatNumber(plant.energy_kcal)} <small>kcal</small></strong>
        </div>
      </button>`,
    )
    .join("");

  elements.list.querySelectorAll(".record-card").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedId = button.dataset.plantId;
      renderList();
      renderDetail();
    });
  });
}

function nutrient(label, value, unit) {
  const missing = value === null || value === undefined;
  return `
    <div class="nutrient">
      <span>${escapeHtml(label)}</span>
      <strong>${formatNumber(value)}</strong>
      <small>${missing ? "not reported" : escapeHtml(unit)}</small>
    </div>`;
}

function renderDetail() {
  const plant = state.plants.find((item) => item.plant_id === state.selectedId) ?? state.plants[0];
  if (!plant) return;
  state.selectedId = plant.plant_id;
  const status = plant.quality_flag.toLowerCase();
  const completeness = `${Math.round(plant.completeness_pct * 1000) / 10}%`;

  elements.detail.setAttribute("aria-label", `${plant.common_name} record details`);
  elements.detail.innerHTML = `
    <div class="detail-top">
      <div>
        <span class="mini-label">Selected record</span>
        <h3>${escapeHtml(plant.common_name)}</h3>
        <em>${escapeHtml(plant.scientific_name)}</em>
      </div>
      <span class="quality quality-large ${status}">${escapeHtml(plant.quality_flag)}</span>
    </div>
    <dl class="metadata">
      <div><dt>Kiona ID</dt><dd>${escapeHtml(plant.plant_id)}</dd></div>
      <div><dt>FDC ID</dt><dd>${escapeHtml(plant.fdc_id)}</dd></div>
      <div><dt>Food form</dt><dd>${escapeHtml(plant.preparation_state)}</dd></div>
      <div><dt>Crop group</dt><dd>${escapeHtml(groupLabel(plant.crop_group))}</dd></div>
      <div><dt>Local name</dt><dd>${escapeHtml(plant.local_name)}</dd></div>
      <div><dt>Completeness</dt><dd>${escapeHtml(completeness)}</dd></div>
    </dl>
    <div class="detail-rule"></div>
    <p class="detail-label">Per 100 g edible portion</p>
    <div class="nutrient-grid">
      ${nutrient("Energy", plant.energy_kcal, "kcal")}
      ${nutrient("Fiber", plant.fiber_g, "g")}
      ${nutrient("Potassium", plant.potassium_mg, "mg")}
      ${nutrient("Vitamin C", plant.vitamin_c_mg, "mg")}
      ${nutrient("Magnesium", plant.magnesium_mg, "mg")}
      ${nutrient("Iron", plant.iron_mg, "mg")}
    </div>
    <div class="context-note">
      <span>Why it matters to Kiona</span>
      <p>${escapeHtml(plant.kiona_relevance)}</p>
    </div>
    <div class="review-note ${status}">
      <span>${plant.quality_flag === "Review" ? "Review flag" : "Quality note"}</span>
      <p>${escapeHtml(plant.mapping_note)}</p>
    </div>
    <a class="source-link" href="${escapeHtml(plant.source_url)}" target="_blank" rel="noreferrer">
      Open the USDA source record <span>↗</span>
    </a>`;
}

function render() {
  renderList();
  renderDetail();
}

elements.search.addEventListener("input", (event) => {
  state.query = event.target.value;
  renderList();
});

elements.filters.forEach((button) => {
  button.addEventListener("click", () => {
    state.group = button.dataset.group;
    elements.filters.forEach((item) => item.classList.toggle("active", item === button));
    renderList();
  });
});

fetch("./data/plants.json")
  .then((response) => {
    if (!response.ok) throw new Error(`Plant data returned ${response.status}`);
    return response.json();
  })
  .then((plants) => {
    state.plants = plants;
    state.selectedId = plants[0]?.plant_id ?? null;
    render();
  })
  .catch((error) => {
    console.error(error);
    elements.count.textContent = "Data unavailable";
    elements.list.innerHTML = `
      <div class="empty-state">
        <strong>The plant records could not load.</strong>
        <span>Please refresh the page or open the JSON data directly.</span>
      </div>`;
    elements.detail.innerHTML = `
      <div class="empty-state">
        <strong>Source file</strong>
        <a class="text-link" href="./data/plants.json">Open plants.json</a>
      </div>`;
  });
