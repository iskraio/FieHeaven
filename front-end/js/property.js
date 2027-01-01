// Only for the Property Details page (property.html).
// Load it after homes.js, home-details.js and map.js, and before effects.js.

const page = document.getElementById("property");
const home = getHome(new URLSearchParams(location.search).get("id"));

const isMine = home && user.isLoggedIn && home.owner === user.name;
const canSeeContact = isMine || isSubscribed();

const lockIcon = `
  <svg class="lock-icon" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">
    <path d="M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3"/>
  </svg>`;


// ---------- The parts of the page ----------

function topPart() {
  const report = `<button class="button button-light" type="button" id="report-button">⚑ Report listing</button>`;
  const edit = `<a class="button" href="add-property.html?edit=${home.ownerPageId}">Edit this listing</a>`;

  return `
    <a class="back-link" href="browse.html">← All homes</a>
    <div class="property-top">
      <div>
        <h1>${safeText(home.title)}</h1>
        <p>${home.area}, Kumasi · ${home.type} · ${home.status}</p>
      </div>
      <div class="property-buttons">
        <button class="button button-light save-toggle" type="button" data-id="${home.id}" aria-pressed="${isSaved(home.id)}">
          <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>
          </svg>
          <span>${isSaved(home.id) ? "Saved" : "Save"}</span>
        </button>
        ${isMine ? edit : report}
      </div>
    </div>`;
}

function gallery() {
  const photos = home.photos.slice(0, 5).map((photo, index) => `
    <button type="button" data-photo="${index}" aria-label="Open photo: ${photo.label}">
      <img src="${photo.src}" alt="">
      <span>${photo.label}</span>
      ${index === 0 ? `<span class="photo-count">1 / ${home.photos.length}</span>` : ""}
    </button>`).join("");

  return `<div class="gallery">${photos}</div>`;
}

function mapPart() {
  // Without a subscription the map is centred on the area, not on the home,
  // so the picture gives nothing away.
  const middle = canSeeContact ? home : areaPlaces[home.area];
  const view = mapAround(middle, 400, 200);

  if (!canSeeContact) {
    return `
      <section class="card reveal">
        <h2>Neighbourhood and location</h2>
        <p>This is roughly the area. Subscribe to see the exact pin and Ghana Post GPS code.</p>
        <div class="map locked">
          ${mapDrawing(view)}
          <div class="lock-box">
            <div>
              ${lockIcon}
              <h3>Exact pin locked</h3>
              <p>Subscribe to see exactly where this home is before you spend money on transport.</p>
              <a class="button" href="subscribe.html?home=${home.id}">Unlock the location</a>
            </div>
          </div>
        </div>
      </section>`;
  }

  return `
    <section class="card reveal">
      <h2>Neighbourhood and location</h2>
      <p>${safeText(home.landmark)}, ${home.area}.</p>
      <div class="map unlocked">
        ${mapDrawing(view)}
        ${areaLabels(view)}
        <svg class="map-pin" style="${mapPosition(home, view)}" viewBox="0 0 38 46" role="img" aria-label="The home is here">
          <path d="M19 46C8 32 2 26 2 17a17 17 0 0 1 34 0c0 9-6 15-17 29z" fill="currentColor"/>
          <circle cx="19" cy="17" r="7" fill="#fff"/>
        </svg>
      </div>
      <p class="caption place-facts">A sketch map, not to scale. Use the Ghana Post GPS code to find the door.</p>
    </section>`;
}

function overview() {
  const groups = Object.entries(featureGroups).map(([group, names]) => {
    const here = names.filter(name => home.features.includes(name));
    if (here.length === 0) return "";
    return `
      <div>
        <h3>${group}</h3>
        <ul>${here.map(name => `<li>${name}</li>`).join("")}</ul>
      </div>`;
  }).join("");

  return `
    <section class="card reveal">
      <h2>Overview</h2>
      <p>Key facts about this home.</p>
      <dl class="facts">
        <div><dt>Bedrooms</dt><dd>${count(home.beds, "bed")}</dd></div>
        <div><dt>Bathrooms</dt><dd>${count(home.baths, "bath")}</dd></div>
        <div><dt>Size</dt><dd>${home.size.toLocaleString()} sq ft</dd></div>
        <div><dt>Type</dt><dd>${home.type}</dd></div>
      </dl>
      <dl class="small-facts">
        <div><dt>Parking and compound</dt><dd>${home.parking}</dd></div>
        <div><dt>Pets</dt><dd>${home.pets}</dd></div>
      </dl>
      <p>${safeText(home.description)}</p>
    </section>
    <section class="card reveal">
      <h2>Features</h2>
      <div class="features">${groups}</div>
    </section>`;
}

function contactBox() {
  if (!canSeeContact) {
    return `
      <div class="contact">
        <p class="blurred" aria-hidden="true">+233 •• ••• ••••<br>GPS ••-•••-••••</p>
        <h3>Owner contact locked</h3>
        <p>Subscribe to see the owner's phone, WhatsApp, exact pin and GPS code.</p>
        <a class="button button-main magnetic" href="subscribe.html?home=${home.id}">Subscribe · GHS 20 / 30 days</a>
      </div>`;
  }

  const message = encodeURIComponent(`Hello ${home.owner}, I saw "${home.title}" on FieHeaven. Is it still available?`);
  return `
    <div class="contact unlocked">
      <div class="contact-line">
        <div><span>Phone</span><strong>${readablePhone(home.phone)}</strong></div>
        <button class="copy-button" type="button" data-copy="${home.phone}">Copy</button>
      </div>
      <div class="contact-line">
        <div><span>Ghana Post GPS</span><strong>${safeText(home.gps)}</strong></div>
        <button class="copy-button" type="button" data-copy="${safeText(home.gps)}">Copy</button>
      </div>
      <a class="button button-main" href="tel:${home.phone}">Call the owner</a>
      <a class="button button-light" href="https://wa.me/${home.phone.slice(1)}?text=${message}" target="_blank" rel="noopener">Message on WhatsApp</a>
    </div>`;
}

function ownerCard() {
  const statusColour = home.status === "Available" ? "tag-green" : "tag-terracotta";
  return `
    <aside class="owner-card card">
      <div class="owner-top">
        <span class="tag tag-green">${isMine ? "Your listing" : "Direct owner contact"}</span>
        <span class="caption">No agent fees</span>
      </div>
      <div class="owner">
        <b aria-hidden="true">${safeText(home.owner[0])}</b>
        <div>
          <h2>${safeText(home.owner)}</h2>
          <p>✓ Verified phone number</p>
        </div>
      </div>
      ${contactBox()}
      <dl class="price-list">
        <div><dt>Rent per month</dt><dd class="rent">GHS ${home.rent.toLocaleString()}</dd></div>
        <div><dt>Status</dt><dd><span class="tag ${statusColour}">${home.status}</span></dd></div>
        <div><dt>Payment</dt><dd>Directly to the owner, in person</dd></div>
      </dl>
    </aside>`;
}

if (home) {
  document.title = `${home.title} · FieHeaven`;
  page.innerHTML = `
    ${topPart()}
    ${gallery()}
    <div class="property-layout">
      <div class="property-main">${mapPart()}${overview()}</div>
      ${ownerCard()}
    </div>`;
} else {
  page.innerHTML = `
    <div class="not-found card">
      <h1>We can't find that home</h1>
      <p>It may have been taken down, or the link may be wrong.</p>
      <a class="button button-main" href="browse.html">Browse homes</a>
    </div>`;
}


// ---------- Save and copy ----------

// homes.js does the saving. This only changes the word on the button.
document.addEventListener("click", event => {
  const save = event.target.closest(".save-toggle");
  if (save && user.isLoggedIn) {
    save.querySelector("span").textContent = isSaved(home.id) ? "Saved" : "Save";
  }

  const copy = event.target.closest(".copy-button");
  if (copy) copyText(copy);
});

async function copyText(button) {
  try {
    await navigator.clipboard.writeText(button.dataset.copy);
    button.textContent = "Copied";
  } catch {
    button.textContent = "Can't copy";
  }
  setTimeout(() => button.textContent = "Copy", 1800);
}


// ---------- Big photos ----------

const viewer = document.getElementById("viewer");
let photoNumber = 0;

function showPhoto(number) {
  const total = home.photos.length;
  photoNumber = (number + total) % total;      // after the last photo comes the first
  const photo = home.photos[photoNumber];
  document.getElementById("viewer-photo").src = photo.src;
  document.getElementById("viewer-photo").alt = photo.label;
  document.getElementById("viewer-caption").textContent = `${photo.label} · ${photoNumber + 1} of ${total}`;
}

page.addEventListener("click", event => {
  const button = event.target.closest("[data-photo]");
  if (!button) return;
  showPhoto(Number(button.dataset.photo));
  viewer.showModal();
});

viewer.addEventListener("click", event => {
  if (event.target.closest(".viewer-back")) showPhoto(photoNumber - 1);
  else if (event.target.closest(".viewer-next")) showPhoto(photoNumber + 1);
  else if (event.target.closest(".viewer-close") || event.target === viewer) viewer.close();
});

viewer.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft") showPhoto(photoNumber - 1);
  if (event.key === "ArrowRight") showPhoto(photoNumber + 1);
});


// ---------- Report form ----------

const report = document.getElementById("report");
const reportForm = document.getElementById("report-form");
const reportThanks = document.getElementById("report-thanks");

// Only people with an account can report a listing
document.getElementById("report-button")?.addEventListener("click", () => {
  if (!user.isLoggedIn) {
    location.href = "signup.html";
    return;
  }
  reportForm.reset();
  showIfDetailsNeeded();
  reportForm.hidden = false;
  reportThanks.hidden = true;
  report.showModal();
});

// "Something else" says nothing by itself, so then we need a few words
function showIfDetailsNeeded() {
  const isOther = reportForm.reason.value === "other";
  reportForm.details.required = isOther;
  document.getElementById("details-needed").textContent = isOther ? "(needed)" : "(optional)";
}
reportForm.addEventListener("change", showIfDetailsNeeded);

reportForm.addEventListener("submit", event => {
  event.preventDefault();
  // Later: send home.id, reportForm.reason.value and reportForm.details.value to the back end
  document.getElementById("reported-title").textContent = home.title;
  reportForm.hidden = true;
  reportThanks.hidden = false;
});

report.addEventListener("click", event => {
  if (event.target.closest("[data-close]") || event.target === report) report.close();
});
