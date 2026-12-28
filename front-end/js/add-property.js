// List a property / Edit property page.
//   add-property.html           → list a new home
//   add-property.html?edit=101  → edit home 101 (only its owner can)
// Order of scripts: leaflet.js, layout.js, helpers.js, sample-data.js, this file, effects.js

const form = document.getElementById("property-form");
const blockedBox = document.getElementById("blocked-box");
const formError = document.getElementById("form-error");
const photoGrid = document.getElementById("photo-grid");
const photoInput = document.getElementById("photo-input");
const photoCount = document.getElementById("photo-count");
const latitudeInput = document.getElementById("latitude");
const longitudeInput = document.getElementById("longitude");

// Which home we are editing. null means a new home.
const editId = new URLSearchParams(location.search).has("edit")
  ? Number(new URLSearchParams(location.search).get("edit"))
  : null;

// The photos, in order. Each one is an image address: a sample drawing
// ("images/...") or a photo picked from the computer (a "data:" address).
// The first one is the cover.
let photos = [];

const KUMASI = [6.6745, -1.5716];   // where the map starts for a new home
const PHOTO_SIZE = 1000;            // longest side, in pixels, after shrinking


// ---------- Starting the page ----------

function fillChoices() {
  document.getElementById("property-type").innerHTML =
    `<option value="">Choose…</option>` +
    PROPERTY_TYPES.map(type => `<option>${type}</option>`).join("");
  // areas comes from layout.js
  document.getElementById("area-list").innerHTML = areas.map(area => `<option value="${area}">`).join("");
}

// Hides the form and explains why
function block(html) {
  form.hidden = true;
  blockedBox.hidden = false;
  blockedBox.innerHTML = html;
}

function startPage() {
  fillChoices();
  refreshHeader();

  if (editId === null) {
    // A new home needs an active subscription
    if (!isSubscriptionActive()) {
      block(`
        <p><strong>Your subscription has ended.</strong> You need an active subscription (GHS 20 for 30 days) to list a new home.
        You can still edit the homes you already listed in <a href="my-properties.html">My Properties</a>.</p>
        <button class="button button-main button-small" type="button" id="sample-renew">Renew for GHS 20 (sample, no payment)</button>`);
      document.getElementById("sample-renew").addEventListener("click", () => {
        renewSampleSubscription();
        location.reload();
      });
      return;
    }
    setUpMap(null, null);
    drawPhotos();
    return;
  }

  // Editing: the home must exist and belong to the person logged in
  const property = findProperty(editId);
  if (!property || property.ownerId !== currentUserId) {
    block(`<p><strong>This home can't be edited.</strong> It doesn't exist, or it isn't yours.
      Go back to <a href="my-properties.html">My Properties</a>.</p>`);
    return;
  }

  document.title = "Edit property · FieHeaven";
  document.getElementById("page-title").textContent = "Edit property";
  document.getElementById("page-intro").textContent = property.title;
  document.getElementById("save-button").textContent = "Save changes";

  document.getElementById("title").value = property.title;
  document.getElementById("description").value = property.description || "";
  document.getElementById("property-type").value = property.propertyType;
  document.getElementById("bedrooms").value = property.bedrooms;
  document.getElementById("bathrooms").value = property.bathrooms;
  document.getElementById("price").value = property.price;
  document.getElementById("price-per").value = property.pricePer;
  document.getElementById("area").value = property.area;
  document.getElementById("ghana-post-gps").value = property.ghanaPostGps || "";

  photos = [...property.images];
  drawPhotos();
  setUpMap(property.latitude ?? null, property.longitude ?? null);
}


// ---------- Photos ----------

function drawPhotos() {
  photoGrid.innerHTML = photos.map((src, index) => `
    <li class="photo">
      <img src="${escapeHtml(src)}" alt="Photo ${index + 1}">
      ${index === 0 ? `<span class="tag tag-green photo-cover">Cover</span>` : ""}
      <div class="photo-buttons">
        <button type="button" data-photo="left" data-index="${index}" aria-label="Move photo ${index + 1} earlier" ${index === 0 ? "disabled" : ""}>←</button>
        <button type="button" data-photo="right" data-index="${index}" aria-label="Move photo ${index + 1} later" ${index === photos.length - 1 ? "disabled" : ""}>→</button>
        ${index > 0 ? `<button type="button" data-photo="cover" data-index="${index}">Make cover</button>` : ""}
        <button type="button" data-photo="remove" data-index="${index}" aria-label="Remove photo ${index + 1}">Remove</button>
      </div>
    </li>`).join("");

  const missing = MIN_PHOTOS - photos.length;
  photoCount.textContent = missing > 0
    ? `${photos.length} of at least ${MIN_PHOTOS} photos. Add ${missing} more.`
    : `${photos.length} photos (up to ${MAX_PHOTOS}).`;
  photoCount.classList.toggle("time-left", missing > 0);
}

// Moves a photo from one place in the list to another
function movePhoto(from, to) {
  const [moved] = photos.splice(from, 1);
  photos.splice(to, 0, moved);
}

photoGrid.addEventListener("click", event => {
  const button = event.target.closest("button[data-photo]");
  if (!button) return;
  const index = Number(button.dataset.index);

  switch (button.dataset.photo) {
    case "left":   movePhoto(index, index - 1); break;
    case "right":  movePhoto(index, index + 1); break;
    case "cover":  movePhoto(index, 0); break;
    case "remove": photos.splice(index, 1); break;
  }
  drawPhotos();
});

// Photos from a phone can be several MB. This draws the photo smaller on a
// hidden <canvas> and gives back a JPG, so it fits in the browser's storage.
// (The real back end will receive the files and store them properly.)
function shrinkPhoto(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      const scale = Math.min(1, PHOTO_SIZE / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      const pen = canvas.getContext("2d");
      pen.fillStyle = "#FFFFFF";                      // see-through PNG parts become white
      pen.fillRect(0, 0, canvas.width, canvas.height);
      pen.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.8));
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Could not read " + file.name));
    };
    image.src = url;
  });
}

photoInput.addEventListener("change", async () => {
  const files = [...photoInput.files];
  photoInput.value = "";          // so the same file can be chosen again later

  const wrongType = files.filter(file => !["image/png", "image/jpeg"].includes(file.type));
  const goodFiles = files.filter(file => !wrongType.includes(file));
  const room = MAX_PHOTOS - photos.length;

  for (const file of goodFiles.slice(0, room)) {
    try {
      photos.push(await shrinkPhoto(file));
    } catch (error) {
      showMessage(error.message);
    }
  }
  drawPhotos();

  if (wrongType.length) showMessage(`Only PNG or JPG photos. Skipped: ${wrongType.map(file => file.name).join(", ")}`);
  else if (goodFiles.length > room) showMessage(`You can add up to ${MAX_PHOTOS} photos, so some were skipped.`);
});


// ---------- Map pin ----------

let map = null;
let pin = null;

function setUpMap(latitude, longitude) {
  if (latitude !== null) setNumbers(latitude, longitude);

  // L is Leaflet. If it didn't load (no internet), the number boxes still work.
  if (!window.L) {
    document.getElementById("map").innerHTML =
      `<p class="map-missing">The map could not load. Type the latitude and longitude below instead.</p>`;
    return;
  }

  map = L.map("map").setView(latitude !== null ? [latitude, longitude] : KUMASI, latitude !== null ? 16 : 13);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);

  if (latitude !== null) placePin(latitude, longitude);
  map.on("click", event => {
    placePin(event.latlng.lat, event.latlng.lng);
    setNumbers(event.latlng.lat, event.latlng.lng);
  });
}

function placePin(latitude, longitude) {
  if (!map) return;
  if (!pin) {
    pin = L.marker([latitude, longitude], { draggable: true }).addTo(map);
    pin.on("dragend", () => {
      const where = pin.getLatLng();
      setNumbers(where.lat, where.lng);
    });
  } else {
    pin.setLatLng([latitude, longitude]);
  }
}

// 6 decimal places is about 10 cm, more than enough
function setNumbers(latitude, longitude) {
  latitudeInput.value = latitude.toFixed(6);
  longitudeInput.value = longitude.toFixed(6);
}

// Typing numbers moves the pin too
[latitudeInput, longitudeInput].forEach(input => input.addEventListener("change", () => {
  const latitude = parseFloat(latitudeInput.value);
  const longitude = parseFloat(longitudeInput.value);
  if (Number.isFinite(latitude) && Number.isFinite(longitude) && map) {
    placePin(latitude, longitude);
    map.setView([latitude, longitude]);
  }
}));

document.getElementById("use-location").addEventListener("click", () => {
  if (!navigator.geolocation) return showMessage("This browser can't find your location.");
  navigator.geolocation.getCurrentPosition(
    position => {
      const { latitude, longitude } = position.coords;
      setNumbers(latitude, longitude);
      placePin(latitude, longitude);
      map?.setView([latitude, longitude], 17);
    },
    () => showMessage("Couldn't get your location. Click the map instead.")
  );
});


// ---------- Saving ----------

form.addEventListener("submit", event => {
  event.preventDefault();

  const value = id => document.getElementById(id).value.trim();
  const home = {
    title: value("title"),
    description: value("description"),
    propertyType: value("property-type"),
    bedrooms: Number(value("bedrooms") || NaN),
    bathrooms: Number(value("bathrooms") || NaN),
    price: Number(value("price") || NaN),
    pricePer: value("price-per"),
    area: value("area"),
    ghanaPostGps: value("ghana-post-gps").toUpperCase(),
    latitude: parseFloat(value("latitude")),
    longitude: parseFloat(value("longitude")),
    images: photos
  };

  const result = saveProperty(home, editId);
  if (!result.ok) {
    formError.textContent = result.message;
    return;
  }
  goToPageWithMessage("my-properties.html#homes", result.message);
});

startPage();
