// My Properties & Rentals page.
// Shows the homes you listed, the homes you rent out, and the homes you rent.
// Order of scripts: layout.js, helpers.js, sample-data.js, this file, effects.js

const subscriptionNote = document.getElementById("subscription-note");
const propertyGrid = document.getElementById("property-grid");
const rentingOutList = document.getElementById("renting-out-list");
const rentingList = document.getElementById("renting-list");

const rentDialog = document.getElementById("rent-dialog");
const rentForm = document.getElementById("rent-form");
const rentError = document.getElementById("rent-error");


// ---------- Subscription ----------
// When the subscription has ended, the owner keeps this page ("grace access")
// but can't list new homes. The List a property page explains how to renew.
function drawSubscriptionNote() {
  subscriptionNote.hidden = isSubscriptionActive();
}


// ---------- My homes ----------

function propertyCard(property) {
  const rental = liveRental(property.id);
  const tags = [property.status === "available"
    ? `<span class="tag tag-green">Available</span>`
    : `<span class="tag tag-terracotta">Rented</span>`];
  let note;
  let mainButton = "";

  if (property.status === "available") {
    note = "Shown to people browsing FieHeaven.";
    mainButton = `<button class="button button-small" type="button" data-action="rent" data-id="${property.id}">Mark as rented</button>`;

  } else if (rental && rental.status === "pending_confirmation") {
    tags.push(`<span class="tag tag-gold">Waiting for tenant</span>`);
    note = `${escapeHtml(rental.tenantFullName)} has to confirm · ${countdown(rental)}`;

  } else if (rental) {
    note = `Rented to ${escapeHtml(findUser(rental.tenantId).fullName)} until ${formatDate(rental.expiresAt)}.`;

  } else {
    // Rented, but nobody is confirmed: the tenant said no, didn't answer,
    // or the lease ended. The owner can put it back on FieHeaven.
    note = "Hidden from search. Relist it when the home is free.";
    mainButton = `<button class="button button-main button-small" type="button" data-action="relist" data-id="${property.id}">Relist</button>`;
  }

  // Same layout as the home cards on the home page: tags on the photo,
  // "Area · Type", the title, beds and baths, then the price.
  const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

  return `
    <article class="card home-card reveal">
      <a class="photo-link" href="add-property.html?edit=${property.id}#photos" aria-label="Change the photos of ${escapeHtml(property.title)}">
        <img class="card-photo" src="${escapeHtml(property.images[0])}" alt="">
        <span class="card-tags photo-tags">${tags.join("")}</span>
        <span class="photo-badge">${property.images.length} photos · Change</span>
      </a>
      <div class="card-body">
        <p class="caption home-kind">${escapeHtml(property.area)} · ${escapeHtml(property.propertyType)}</p>
        <h3>${escapeHtml(property.title)}</h3>
        <p class="home-size">${plural(property.bedrooms, "bed")} <span>${plural(property.bathrooms, "bath")}</span></p>
        <p class="price home-price">${formatMoney(property.price)} <span>/ ${escapeHtml(property.pricePer)}</span></p>
        <p class="caption">${note}</p>
        <div class="card-actions">
          <a class="button button-light button-small" href="add-property.html?edit=${property.id}">Edit</a>
          ${mainButton}
        </div>
      </div>
    </article>`;
}

// The "18 h 20 min left" text. data-deadline lets the timer below update it.
function countdown(rental) {
  const deadline = answerDeadline(rental);
  return `<span class="time-left" data-deadline="${deadline}">${timeLeft(deadline)}</span>`;
}


// ---------- Rentals ----------

const statusTags = {
  pending_confirmation: `<span class="tag tag-gold">Waiting for confirmation</span>`,
  active:               `<span class="tag tag-green">Active</span>`,
  expired:              `<span class="tag tag-grey">Ended</span>`,
  [CANCELLED]:          `<span class="tag tag-terracotta">Not confirmed</span>`
};

// Who the other person is, and what you are allowed to see about them.
// Real names and numbers come from the user accounts, and only once the
// tenant has confirmed (an "expired" rental was confirmed earlier).
function otherPerson(rental, asOwner) {
  const confirmed = rental.status === "active" || rental.status === "expired";
  const role = asOwner ? "Tenant" : "Owner";

  if (confirmed) {
    const person = findUser(asOwner ? rental.tenantId : rental.ownerId);
    return `${role}: <strong>${escapeHtml(person.fullName)}</strong> ·
      <a href="tel:${person.phoneNumber}">${formatPhone(person.phoneNumber)}</a>`;
  }
  if (asOwner) {
    // Before confirming, the owner only sees what they typed in themselves
    return `You entered: ${escapeHtml(rental.tenantFullName)} · ${formatPhone(rental.tenantPhone)}`;
  }
  const owner = findUser(rental.ownerId);
  if (rental.status === "pending_confirmation") {
    // The request message already shows the owner's name and number
    return `${role}: <strong>${escapeHtml(owner.fullName)}</strong> · ${formatPhone(owner.phoneNumber)}`;
  }
  return `${role}: ${escapeHtml(owner.fullName)}`;
}

function rentalRow(rental, asOwner) {
  const property = findProperty(rental.propertyId);
  let when;
  let buttons = "";

  if (rental.status === "pending_confirmation") {
    when = asOwner ? `Waiting for their answer · ${countdown(rental)}` : `Please answer · ${countdown(rental)}`;
    if (!asOwner) {
      buttons = `
        <div class="card-actions">
          <button class="button button-main button-small" type="button" data-action="accept" data-id="${rental.id}">Yes, confirm</button>
          <button class="button button-light button-small" type="button" data-action="reject" data-id="${rental.id}">No, not correct</button>
        </div>`;
    }
  } else if (rental.status === CANCELLED) {
    when = rental.cancelReason === "timed_out" ? "No answer within 24 hours." : "The tenant said this was not correct.";
  } else {
    when = `Lease ${rental.status === "active" ? "ends" : "ended"} ${formatDate(rental.expiresAt)}`;
  }

  return `
    <li class="card rental">
      <img src="${escapeHtml(property.images[0])}" alt="">
      <div>
        ${statusTags[rental.status] || ""}
        <h3>${escapeHtml(property.title)}</h3>
        <p>${otherPerson(rental, asOwner)}</p>
        <p class="caption">${when}</p>
      </div>
      ${buttons}
    </li>`;
}

// Waiting first, then active, then the rest. Newest first inside each group.
const statusOrder = { pending_confirmation: 0, active: 1, expired: 2, [CANCELLED]: 3 };

function sortRentals(rentals) {
  return rentals.sort((a, b) =>
    statusOrder[a.status] - statusOrder[b.status] || new Date(b.createdAt) - new Date(a.createdAt));
}

function emptyBox(text) {
  return `<p class="empty">${text}</p>`;
}


// ---------- Drawing the page ----------

function drawPage() {
  drawSubscriptionNote();

  const myHomes = db.properties.filter(property => property.ownerId === currentUserId);
  propertyGrid.innerHTML = myHomes.length
    ? myHomes.map(propertyCard).join("")
    : emptyBox("You have not listed a home yet.");

  const rentingOut = sortRentals(db.rentals.filter(rental => rental.ownerId === currentUserId));
  rentingOutList.innerHTML = rentingOut.length
    ? rentingOut.map(rental => rentalRow(rental, true)).join("")
    : `<li>${emptyBox("When you mark a home as rented, it shows here.")}</li>`;

  const renting = sortRentals(db.rentals.filter(rental => rental.tenantId === currentUserId));
  rentingList.innerHTML = renting.length
    ? renting.map(rental => rentalRow(rental, false)).join("")
    : `<li>${emptyBox("When an owner adds you as a tenant, it shows here.")}</li>`;

  refreshHeader();
}


// ---------- Buttons ----------

document.querySelector("main").addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const id = Number(button.dataset.id);
  let result;

  switch (button.dataset.action) {
    case "rent":
      return openRentDialog(id);
    case "relist":
      result = relistProperty(id);
      break;
    case "accept":
      result = answerRental(id, true);
      break;
    case "reject":
      if (!confirm("Tell the owner this rental is not correct?")) return;
      result = answerRental(id, false);
      break;
  }

  showMessage(result.message);
  drawPage();
});


// ---------- The "Mark as rented" window ----------

let rentingPropertyId = null;

function openRentDialog(propertyId) {
  rentingPropertyId = propertyId;
  rentForm.reset();
  rentError.textContent = "";
  document.getElementById("rent-property").textContent = findProperty(propertyId).title;
  document.getElementById("lease-end").min = toDateInput(daysFromNow(1));   // no dates in the past
  rentDialog.showModal();
}

rentForm.addEventListener("submit", event => {
  event.preventDefault();     // stay on this page

  const result = markAsRented(
    rentingPropertyId,
    document.getElementById("tenant-name").value,
    document.getElementById("tenant-phone").value,
    document.getElementById("lease-end").value
  );

  if (!result.ok) {
    rentError.textContent = result.message;
    return;
  }
  rentDialog.close();
  showMessage(result.message);
  drawPage();
});

document.getElementById("rent-cancel").addEventListener("click", () => rentDialog.close());


// ---------- Countdown ----------
// Every 30 seconds, update the "time left" texts. If a request ran out of
// time, draw the page again so it shows as cancelled.
setInterval(() => {
  if (cancelLateRentals()) return drawPage();
  document.querySelectorAll("[data-deadline]").forEach(element => {
    element.textContent = timeLeft(Number(element.dataset.deadline));
  });
}, 30000);

drawPage();
