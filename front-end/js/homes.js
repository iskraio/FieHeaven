// The sample homes, and the card that shows one home.
// Home, Browse and Saved homes all use this file, so a home looks the same everywhere.
// Load it after layout.js.


// Sample values. Later these will come from the back end.
// "rent" is in GHS for one month.
const homes = [
  { id: 1, title: "The Ayeduase Executive Court", area: "Ayeduase", type: "Apartment",
    beds: 2, baths: 2, size: 980, rent: 1850, status: "Available", photo: "images/living-room.jpg" },
  { id: 2, title: "Kotei Serene 3-Bedroom House", area: "Kotei", type: "House",
    beds: 3, baths: 2, size: 1450, rent: 2500, status: "Available", photo: "images/modern-house.jpg" },
  { id: 3, title: "Bomso Cozy Self-Contained", area: "Bomso", type: "Self-contained",
    beds: 1, baths: 1, size: 560, rent: 1200, status: "Available", photo: "images/self-contained.jpg" },
  { id: 4, title: "Kentinkrono Olive Residence", area: "Kentinkrono", type: "Apartment",
    beds: 2, baths: 1, size: 870, rent: 1650, status: "Rented", photo: "images/bright-apartment.jpg" },
  { id: 5, title: "Boadi Garden House", area: "Boadi", type: "House",
    beds: 3, baths: 3, size: 1600, rent: 3500, status: "Available", photo: "images/garden-house.jpg" },
  { id: 6, title: "Ayeduase Sunrise Studio", area: "Ayeduase", type: "Self-contained",
    beds: 1, baths: 1, size: 480, rent: 1000, status: "Available", photo: "images/studio.jpg" },
  { id: 7, title: "Kentinkrono Palm House", area: "Kentinkrono", type: "House",
    beds: 4, baths: 3, size: 1900, rent: 4500, status: "Available", photo: "images/palm-house.jpg" },
  { id: 8, title: "Boadi Hillside Apartment", area: "Boadi", type: "Apartment",
    beds: 2, baths: 2, size: 920, rent: 2200, status: "Available", photo: "images/blue-apartment.jpg" },
  { id: 9, title: "Bomso Gate Apartment", area: "Bomso", type: "Apartment",
    beds: 1, baths: 1, size: 610, rent: 1500, status: "Available", photo: "images/plant-studio.jpg" }
];

const homeTypes = ["Apartment", "House", "Self-contained"];

// The ids of the homes this person has saved
const savedIds = new Set([2, 5]);


// Finds the available homes that match a search.
// An empty area or type means "any". price looks like "1000-2000", or "" for any price.
// beds is the fewest bedrooms wanted.
function findHomes({ area, type, price, beds }) {
  const [lowest, highest] = price ? price.split("-").map(Number) : [0, Infinity];

  return homes.filter(home =>
    home.status === "Available" &&
    (!area || home.area === area) &&
    (!type || home.type === type) &&
    home.beds >= Number(beds || 0) &&
    home.rent >= lowest && home.rent <= highest
  );
}

// 1 bed, 2 beds
function count(number, word) {
  return `${number} ${word}${number === 1 ? "" : "s"}`;
}

function homeCard(home) {
  const isSaved = user.isLoggedIn && savedIds.has(home.id);
  const tagColour = home.status === "Available" ? "tag-green" : "tag-terracotta";

  return `
    <article class="card home-card tilt reveal">
      <div class="home-photo">
        <img class="card-photo" src="${home.photo}" alt="">
        <span class="tag ${tagColour}">${home.status}</span>
        <button class="round-button save-button" type="button" data-id="${home.id}"
                aria-label="Save ${home.title}" aria-pressed="${isSaved}">
          <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>
          </svg>
        </button>
      </div>
      <div class="card-body">
        <p class="caption">${home.area} · ${home.type}</p>
        <h3><a href="property.html?id=${home.id}">${home.title}</a></h3>
        <p class="home-facts">
          <span>${count(home.beds, "bed")}</span>
          <span>${count(home.baths, "bath")}</span>
          <span>${home.size.toLocaleString()} sq ft</span>
        </p>
        <p class="home-price">
          <span><strong>GHS ${home.rent.toLocaleString()}</strong> / month</span>
          <span class="home-arrow" aria-hidden="true">→</span>
        </p>
      </div>
    </article>`;
}


// The heart button. Visitors need an account first, so they go to Sign up.
document.addEventListener("click", event => {
  const button = event.target.closest(".save-button");
  if (!button) return;

  if (!user.isLoggedIn) {
    location.href = "signup.html";
    return;
  }

  const id = Number(button.dataset.id);
  const isSaved = !savedIds.has(id);
  if (isSaved) savedIds.add(id);
  else savedIds.delete(id);

  button.setAttribute("aria-pressed", isSaved);
  user.savedHomes = savedIds.size;
  drawHeader();                      // updates the number beside "Saved"
});
