// Only for the Browse page (browse.html).
// Load it after homes.js and map.js, and before effects.js.

const filters = document.getElementById("filters");
const results = document.getElementById("results");
const areaMap = document.getElementById("area-map");


// ---------- Fill the page ----------

document.getElementById("area-choices").innerHTML = ["", ...areas].map(area => `
  <label>
    <input type="radio" name="area" value="${area}">
    <span>${area || "All areas"}</span>
  </label>`).join("");

filters.type.innerHTML += homeTypes.map(type => `<option>${type}</option>`).join("");

// Only the middle of the map, where the areas are
const browseView = { x: 140, y: 0, width: 600, height: 560 };
areaMap.innerHTML = mapDrawing(browseView) + areas.map(area => `
  <button class="area-spot" type="button" data-area="${area}" style="${mapPosition(areaPlaces[area], browseView)}">
    <b></b><span>${area}</span>
  </button>`).join("");

// Every card is made once. After that we only hide, show and reorder them.
results.innerHTML = homes.map(homeCard).join("");
const cards = new Map(homes.map((home, index) => [home.id, results.children[index]]));


// ---------- Filters ----------

function getFilters() {
  return Object.fromEntries(new FormData(filters));
}

// Ticks the pill of one area, or "All areas" if there is no such area
function chooseArea(area) {
  const pills = [...filters.elements.area];
  const pill = pills.find(pill => pill.value === area) || pills[0];
  pill.checked = true;
}

// Puts choices into the form. Anything not mentioned goes back to "any".
function setFilters(choices) {
  chooseArea(choices.area);
  for (const name of ["type", "price", "beds", "sort"]) {
    const box = filters.elements[name];
    box.value = choices[name] || "";
    if (box.selectedIndex === -1) box.value = "";    // that choice doesn't exist
  }
}

const sorters = {
  cheapest: (a, b) => a.rent - b.rent,
  dearest: (a, b) => b.rent - a.rent,
  biggest: (a, b) => b.size - a.size
};

function showHomes() {
  const chosen = getFilters();
  const found = findHomes(chosen);
  if (chosen.sort) found.sort(sorters[chosen.sort]);

  cards.forEach(card => card.hidden = true);
  found.forEach(home => {
    const card = cards.get(home.id);
    card.hidden = false;
    results.append(card);            // moves the card to the end, so they end up in order
  });

  const place = chosen.area ? ` in ${chosen.area}` : "";
  document.getElementById("results-count").textContent = `${count(found.length, "home")}${place}`;
  document.getElementById("no-results").hidden = found.length > 0;

  const isFiltered = Boolean(chosen.area || chosen.type || chosen.price || chosen.beds);
  document.getElementById("clear-filters").hidden = !isFiltered;

  showCountsOnMap(chosen);
  rememberInAddress(chosen);
}

// Each number on the map ignores the chosen area, but follows the other filters
function showCountsOnMap(chosen) {
  areaMap.querySelectorAll(".area-spot").forEach(spot => {
    const area = spot.dataset.area;
    const number = findHomes({ ...chosen, area }).length;
    spot.querySelector("b").textContent = number;
    spot.classList.toggle("empty", number === 0);
    spot.setAttribute("aria-pressed", area === chosen.area);
    spot.setAttribute("aria-label", `${area}, ${count(number, "home")}`);
  });
}

// Keeps the choices in the page's address, so that the Back button and
// a copied link bring back the same search
function rememberInAddress(chosen) {
  const inUse = Object.entries(chosen).filter(([, value]) => value);
  const query = new URLSearchParams(inUse).toString();
  try {
    history.replaceState(null, "", query ? `?${query}` : location.pathname);
  } catch {
    // Some previews don't allow this. The filters still work.
  }
}

function clearFilters() {
  setFilters({ sort: filters.sort.value });
  showHomes();
}

filters.addEventListener("change", showHomes);
filters.addEventListener("submit", event => event.preventDefault());
document.getElementById("clear-filters").addEventListener("click", clearFilters);
document.getElementById("clear-filters-too").addEventListener("click", clearFilters);


// ---------- Map ----------

// Clicking an area chooses it. Clicking it again goes back to all areas.
areaMap.addEventListener("click", event => {
  const spot = event.target.closest(".area-spot");
  if (!spot) return;
  const area = spot.dataset.area;
  chooseArea(getFilters().area === area ? "" : area);
  showHomes();
});

// Pointing at a home makes its area grow on the map
cards.forEach((card, id) => {
  const area = homes.find(home => home.id === id).area;
  const spot = areaMap.querySelector(`[data-area="${area}"]`);
  card.addEventListener("mouseenter", () => spot.classList.add("pointed-at"));
  card.addEventListener("mouseleave", () => spot.classList.remove("pointed-at"));
});


// ---------- Start ----------

// Home sends the search in the address, e.g. browse.html?area=Kotei&type=House
setFilters(Object.fromEntries(new URLSearchParams(location.search)));
showHomes();
