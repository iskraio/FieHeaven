// FieHeaven sample data for the owner pages (My Properties & Rentals, Notifications).
//
// There is no back end yet, so this file pretends to be one. It:
//   - holds made-up users, properties, rentals and notifications
//   - has the actions the pages need (mark as rented, accept, relist ...)
//   - remembers changes in this browser (localStorage), so a change made on
//     one page also shows on the other.
//
// When the back end is ready, each action here becomes a request to it
// (for example with fetch), and the SERVER does the checks. The checks in this
// file only make the demo behave like the real thing. They are not security,
// because anyone can change JavaScript in their own browser.
//
// Order of scripts on a page:
//   layout.js, helpers.js, sample-data.js, the page's own file, effects.js


// TEAM: the README does not say which status a rejected or timed-out rental
// gets in the database. "cancelled" is a placeholder until you decide.
const CANCELLED = "cancelled";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const ANSWER_TIME = 24 * HOUR;      // the tenant has 24 hours to confirm

// The person who is logged in for this demo (Ama Serwaa)
const currentUserId = 1;

// Sample photos (see images/homes/CREDITS.md). The first one is the cover.
const homePhotos = (...names) => names.map(name => `images/homes/${name}.jpg`);


// ---------- The starting data ----------

function hoursAgo(hours)  { return new Date(Date.now() - hours * HOUR).toISOString(); }
function daysFromNow(days) { return new Date(Date.now() + days * DAY).toISOString(); }

// Field names follow the tables in the README. Real records have more fields
// (description, ghanaPostGps, latitude, longitude ...); these pages don't need them.
function startingData() {
  return {
    users: [
      // Ama's subscription ended 2 days ago, so she has "grace access".
      // Change -2 to a positive number to see the page with an active subscription.
      { id: 1, fullName: "Ama Serwaa",   phoneNumber: "+233241234567", subscriptionExpiresAt: daysFromNow(-2) },
      { id: 2, fullName: "Kwame Mensah", phoneNumber: "+233201112223" },
      { id: 3, fullName: "Efua Owusu",   phoneNumber: "+233555667788" },
      { id: 4, fullName: "Yaw Boateng",  phoneNumber: "+233277889900" },
      { id: 5, fullName: "Akosua Darko", phoneNumber: "+233244556677" }
    ],

    // TEAM: "pricePer" is a sample field. The README says rent can be monthly
    // or yearly but doesn't say how that is stored.
    properties: [
      // Ama's homes
      { id: 101, ownerId: 1, title: "The Ayeduase Executive Court", area: "Ayeduase",    propertyType: "Apartment", bedrooms: 2, bathrooms: 2, price: 1850, pricePer: "month", status: "available", images: homePhotos("living-1", "bedroom-2", "dining-1", "living-3"),
        description: "Tiled 2-bedroom flat with a fitted kitchen, water tank and prepaid meter. 10 minutes' walk to KNUST.", ghanaPostGps: "AK-039-5028", latitude: 6.6713, longitude: -1.5596 },
      { id: 102, ownerId: 1, title: "Kentinkrono Olive Residence",  area: "Kentinkrono", propertyType: "Apartment", bedrooms: 2, bathrooms: 1, price: 1650, pricePer: "month", status: "rented",    images: homePhotos("living-2", "bedroom-3", "living-3", "dining-1"),
        description: "Quiet apartment with a balcony, borehole water and parking for one car.", ghanaPostGps: "AK-412-7731", latitude: 6.6930, longitude: -1.5500 },
      { id: 103, ownerId: 1, title: "Kotei Serene 3-Bedroom House", area: "Kotei",       propertyType: "House",     bedrooms: 3, bathrooms: 2, price: 2500, pricePer: "month", status: "rented",    images: homePhotos("living-3", "bedroom-4", "dining-1", "living-1"),
        description: "Detached house with a walled compound, garden and three self-contained bedrooms.", ghanaPostGps: "AK-208-1146", latitude: 6.6650, longitude: -1.5470 },
      { id: 104, ownerId: 1, title: "Bomso Cozy Self-Contained",    area: "Bomso",       propertyType: "Self-contained", bedrooms: 1, bathrooms: 1, price: 1200, pricePer: "month", status: "rented",    images: homePhotos("bedroom-3", "living-2", "bedroom-2", "dining-1"),
        description: "Bright single room with its own bathroom and kitchenette. No pets.", ghanaPostGps: "AK-115-6620", latitude: 6.6820, longitude: -1.5770 },
      // Homes other people own, where Ama is the tenant
      { id: 301, ownerId: 2, title: "Boadi Garden Hostel",          area: "Boadi",       propertyType: "Hostel",    bedrooms: 1, bathrooms: 1, price: 700,  pricePer: "month", status: "rented",    images: homePhotos("bedroom-4", "living-1", "bedroom-2", "dining-1") },
      { id: 302, ownerId: 3, title: "Ayeduase Palm Flat",           area: "Ayeduase",    propertyType: "Apartment", bedrooms: 1, bathrooms: 1, price: 1200, pricePer: "month", status: "rented",    images: homePhotos("dining-1", "living-3", "bedroom-3", "living-2") }
    ],

    rentals: [
      // Ama rents out:
      { id: 201, propertyId: 101, ownerId: 1, tenantId: 5, tenantFullName: "Akosua Darko", tenantPhone: "+233244556677", status: "expired",              createdAt: daysFromNow(-400), expiresAt: daysFromNow(-35) },
      { id: 202, propertyId: 102, ownerId: 1, tenantId: 2, tenantFullName: "Kwame Mensah", tenantPhone: "+233201112223", status: "active",               createdAt: daysFromNow(-120), expiresAt: daysFromNow(245) },
      { id: 203, propertyId: 103, ownerId: 1, tenantId: 3, tenantFullName: "Efua Owusu",   tenantPhone: "+233555667788", status: "pending_confirmation", createdAt: hoursAgo(5),       expiresAt: daysFromNow(365) },
      { id: 204, propertyId: 104, ownerId: 1, tenantId: 4, tenantFullName: "Yaw Boateng",  tenantPhone: "+233277889900", status: CANCELLED, cancelReason: "rejected", createdAt: hoursAgo(30), expiresAt: daysFromNow(180) },
      // Ama is the tenant:
      { id: 205, propertyId: 301, ownerId: 2, tenantId: 1, tenantFullName: "Ama Serwaa",   tenantPhone: "+233241234567", status: "active",               createdAt: daysFromNow(-359), expiresAt: daysFromNow(6) },
      { id: 206, propertyId: 302, ownerId: 3, tenantId: 1, tenantFullName: "Ama Serwaa",   tenantPhone: "+233241234567", status: "pending_confirmation", createdAt: hoursAgo(2),       expiresAt: daysFromNow(365) }
    ],

    notifications: [
      { id: 1, userId: 1, type: "rental_confirmation_request", rentalId: 206, propertyId: 302, isRead: false, createdAt: hoursAgo(2),
        message: "Efua Owusu (+233555667788) added you as a tenant for Ayeduase Palm Flat. Is this correct?" },
      { id: 2, userId: 1, type: "rental_rejected", rentalId: 204, propertyId: 104, isRead: false, createdAt: hoursAgo(26),
        message: "Yaw Boateng said the rental of Bomso Cozy Self-Contained is not correct. Do you want to publish it again?" },
      { id: 3, userId: 1, type: "rental_expiring_soon", rentalId: 205, propertyId: 301, isRead: false, createdAt: hoursAgo(10),
        message: `Your lease for Boadi Garden Hostel ends on ${formatDate(daysFromNow(6))}.` },
      { id: 4, userId: 1, type: "subscription_expiring_soon", rentalId: null, propertyId: null, isRead: true, createdAt: hoursAgo(5 * 24),
        message: "Your FieHeaven subscription ends in 3 days. Renew to keep browsing and listing homes." },
      { id: 5, userId: 1, type: "rental_confirmed", rentalId: 202, propertyId: 102, isRead: true, createdAt: daysFromNow(-120),
        message: "Kwame Mensah confirmed the rental of Kentinkrono Olive Residence." }
    ]
  };
}


// ---------- Saving in the browser ----------

// Change the number when the starting data changes, so browsers load the new version
const STORAGE_KEY = "fieheaven-sample-data-v5";

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (error) {
    // Private windows can block storage. The demo still works, it just forgets.
  }
  return startingData();
}

// Gives back false only when the browser is out of space (photos are big).
// If storage is blocked completely, the demo carries on and just forgets.
function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (error) {
    if (error.name === "QuotaExceededError") return false;
  }
  return true;
}

function resetSampleData() {
  try { localStorage.removeItem(STORAGE_KEY); } catch (error) {}
  location.reload();
}

const db = loadData();


// ---------- Looking things up ----------

function findUser(id)     { return db.users.find(user => user.id === id); }
function findProperty(id) { return db.properties.find(property => property.id === id); }
function findRental(id)   { return db.rentals.find(rental => rental.id === id); }

function nextId(list) {
  return Math.max(0, ...list.map(item => item.id)) + 1;
}

// Active subscription = the time now is before subscriptionExpiresAt
function isSubscriptionActive() {
  return Date.now() < new Date(findUser(currentUserId).subscriptionExpiresAt).getTime();
}

// When the tenant's 24 hours run out, in milliseconds
function answerDeadline(rental) {
  return new Date(rental.createdAt).getTime() + ANSWER_TIME;
}

// The rental that is waiting or active for a home, if there is one.
// A home can only have one of these at a time.
function liveRental(propertyId) {
  return db.rentals.find(rental =>
    rental.propertyId === propertyId &&
    (rental.status === "pending_confirmation" || rental.status === "active"));
}

// After a tenant says no or doesn't answer, the owner must choose:
// publish the home again, or keep it marked as rented.
function needsOwnerChoice(rental) {
  return rental.ownerId === currentUserId &&
    rental.status === CANCELLED &&
    !rental.ownerChoice &&
    findProperty(rental.propertyId).status === "rented" &&
    !liveRental(rental.propertyId);
}

function myNotifications() {
  return db.notifications.filter(notice => notice.userId === currentUserId);
}

function unreadCount() {
  return myNotifications().filter(notice => !notice.isRead).length;
}

// Turns what someone typed into the +233 form the README asks for.
// "024 123 4567", "+233 24 123 4567" and "233241234567" all become "+233241234567".
// Gives back null when it isn't a Ghana number.
function normalizeGhanaPhone(text) {
  const digits = text.replace(/[\s\-()]/g, "");
  const match = digits.match(/^(?:0|\+?233)(\d{9})$/);
  return match ? "+233" + match[1] : null;
}


// ---------- Actions ----------
// Each one gives back { ok, message } so the page can show what happened.

const fail = message => ({ ok: false, message });
const done = message => ({ ok: true, message });

function addNotification(userId, type, message, rental) {
  db.notifications.push({
    id: nextId(db.notifications),
    userId,
    type,
    message,
    propertyId: rental.propertyId,
    rentalId: rental.id,
    isRead: false,
    createdAt: new Date().toISOString()
  });
}

// The owner records a rental. The tenant then has 24 hours to confirm.
function markAsRented(propertyId, tenantFullName, tenantPhoneText, leaseEndText) {
  const property = findProperty(propertyId);
  const owner = findUser(currentUserId);

  if (!property || property.ownerId !== currentUserId) return fail("You can only do this for your own homes.");
  if (property.status !== "available" || liveRental(propertyId)) return fail("This home is already marked as rented.");

  const name = tenantFullName.trim();
  if (!name) return fail("Enter the tenant's full name.");

  const phone = normalizeGhanaPhone(tenantPhoneText);
  if (!phone) return fail("Enter a Ghana phone number, like 024 123 4567.");
  if (phone === owner.phoneNumber) return fail("That is your own number. Enter the tenant's number.");

  if (!leaseEndText || leaseEndText <= toDateInput(new Date())) return fail("Choose a lease end date after today.");

  // The tenant is found by phone number only, never by name.
  const tenant = db.users.find(user => user.phoneNumber === phone);

  // TEAM: the README doesn't say what happens when no account has this number
  // (question 12). For now the demo stops and explains.
  if (!tenant) return fail("No FieHeaven account uses this number. Check it with the tenant, or ask them to sign up first.");

  const rental = {
    id: nextId(db.rentals),
    propertyId,
    ownerId: currentUserId,
    tenantId: tenant.id,
    tenantFullName: name,
    tenantPhone: phone,
    status: "pending_confirmation",
    createdAt: new Date().toISOString(),
    expiresAt: new Date(leaseEndText + "T00:00:00").toISOString()
  };
  db.rentals.push(rental);
  property.status = "rented";     // hidden from search while waiting

  addNotification(tenant.id, "rental_confirmation_request",
    `${owner.fullName} (${owner.phoneNumber}) added you as a tenant for ${property.title}. Is this correct?`, rental);

  saveData();
  return done(`Sent. ${name} has 24 hours to confirm.`);
}

// The tenant says yes (accepted = true) or no (accepted = false)
function answerRental(rentalId, accepted) {
  const rental = findRental(rentalId);
  if (!rental || rental.tenantId !== currentUserId) return fail("This request is not for you.");

  cancelLateRentals();
  if (rental.status !== "pending_confirmation") return fail("This request has already ended.");

  const property = findProperty(rental.propertyId);
  const tenant = findUser(currentUserId);

  if (accepted) {
    rental.status = "active";
    addNotification(rental.ownerId, "rental_confirmed",
      `${tenant.fullName} confirmed the rental of ${property.title}.`, rental);
  } else {
    rental.status = CANCELLED;
    rental.cancelReason = "rejected";       // sample field, see CANCELLED above
    addNotification(rental.ownerId, "rental_rejected",
      `${rental.tenantFullName} said the rental of ${property.title} is not correct. Do you want to publish it again?`, rental);
  }

  saveData();
  return accepted
    ? done("Confirmed. You can now see the owner's name and number under Homes I rent.")
    : done("Done. The owner has been told.");
}

// The owner puts a home back on FieHeaven
function relistProperty(propertyId) {
  const property = findProperty(propertyId);
  if (!property || property.ownerId !== currentUserId) return fail("You can only do this for your own homes.");
  if (property.status !== "rented" || liveRental(propertyId)) return fail("This home has a tenant or a waiting request, so it can't be relisted.");

  property.status = "available";
  // TEAM: "ownerChoice" is a sample field that remembers the owner's answer.
  db.rentals
    .filter(rental => rental.propertyId === propertyId && rental.status === CANCELLED && !rental.ownerChoice)
    .forEach(rental => rental.ownerChoice = "relisted");

  saveData();
  return done(`Relisted. People can find ${property.title} again.`);
}

// The owner keeps the home marked as rented after a tenant didn't confirm
function keepAsRented(rentalId) {
  const rental = findRental(rentalId);
  if (!rental || !needsOwnerChoice(rental)) return fail("There is nothing to decide for this rental.");

  rental.ownerChoice = "kept";
  saveData();
  return done(`${findProperty(rental.propertyId).title} stays marked as rented.`);
}

function markRead(noticeId) {
  const notice = db.notifications.find(item => item.id === noticeId && item.userId === currentUserId);
  if (notice && !notice.isRead) {
    notice.isRead = true;
    saveData();
  }
}

function markAllRead() {
  myNotifications().forEach(notice => notice.isRead = true);
  saveData();
}

// Cancels requests whose 24 hours have run out, and ends leases that are over.
// In the real site the SERVER must do this (for example every few minutes),
// because nobody may have the page open. Gives back true if anything changed.
function cancelLateRentals() {
  let changed = false;

  db.rentals.forEach(rental => {
    if (rental.status === "pending_confirmation" && Date.now() >= answerDeadline(rental)) {
      rental.status = CANCELLED;
      rental.cancelReason = "timed_out";
      addNotification(rental.ownerId, "rental_timed_out",
        `${rental.tenantFullName} did not answer within 24 hours about ${findProperty(rental.propertyId).title}. Do you want to publish it again?`, rental);
      changed = true;
    }
    if (rental.status === "active" && Date.now() >= new Date(rental.expiresAt).getTime()) {
      rental.status = "expired";
      changed = true;
    }
  });

  if (changed) saveData();
  return changed;
}


// ---------- Listing and editing homes ----------

// TEAM: the README says "self-compound"; the home page uses "Self-contained".
// Both are here until the team picks one.
const PROPERTY_TYPES = ["Studio", "Hostel", "Apartment", "House", "Self-contained", "Self-compound"];
const MIN_PHOTOS = 4;      // from the README
// TEAM: the README sets no maximum. This limit is only so the sample photos
// fit in the browser's storage. Choose a real limit with the back-end team.
const MAX_PHOTOS = 10;

// Checks a home's details against the README's rules.
// Gives back a message about the first problem, or "" when all is well.
function checkPropertyDetails(home) {
  if (home.title.length < 5) return "Give the home a title of at least 5 letters.";
  if (!home.description) return "Describe the home: amenities, utilities and rules.";
  if (!(home.price > 0)) return "Enter the rent in GHS.";
  if (!["month", "year"].includes(home.pricePer)) return "Choose whether the rent is per month or per year.";
  if (!PROPERTY_TYPES.includes(home.propertyType)) return "Choose the type of home.";
  if (!Number.isInteger(home.bedrooms) || home.bedrooms < 0) return "Enter the number of bedrooms.";
  if (!Number.isInteger(home.bathrooms) || home.bathrooms < 0) return "Enter the number of bathrooms.";
  if (!home.area) return "Enter the area, for example Ayeduase.";
  // Ghana Post GPS addresses look like AK-039-5028
  if (!/^[A-Z]{2}-\d{3,4}-\d{3,4}$/.test(home.ghanaPostGps)) return "Enter the Ghana Post GPS address, like AK-039-5028.";
  // The map pin is required. The numbers must be inside Ghana.
  if (!(home.latitude >= 4.5 && home.latitude <= 11.2 && home.longitude >= -3.3 && home.longitude <= 1.3)) {
    return "Put a pin on the map where the home is.";
  }
  if (home.images.length < MIN_PHOTOS) return `Add at least ${MIN_PHOTOS} photos. You have ${home.images.length}.`;
  if (home.images.length > MAX_PHOTOS) return `You can add up to ${MAX_PHOTOS} photos.`;
  // PNG or JPG only (the sample drawings in images/ are allowed too)
  if (!home.images.every(src => /^data:image\/(png|jpeg);/.test(src) || src.startsWith("images/"))) {
    return "Photos must be PNG or JPG.";
  }
  return "";
}

// Adds a new home (propertyId = null) or saves changes to one of your homes.
function saveProperty(home, propertyId) {
  const editing = propertyId !== null;
  const property = editing ? findProperty(propertyId) : null;

  if (editing && (!property || property.ownerId !== currentUserId)) return fail("You can only edit your own homes.");
  // Grace access: editing your homes is always allowed. Listing a NEW one needs a subscription.
  if (!editing && !isSubscriptionActive()) return fail("Your subscription has ended. Renew to list a new home.");

  const problem = checkPropertyDetails(home);
  if (problem) return fail(problem);

  const before = JSON.stringify(db.properties);     // to undo if saving fails
  if (editing) {
    Object.assign(property, home);
  } else {
    db.properties.push({ id: nextId(db.properties), ownerId: currentUserId, status: "available", ...home });
  }

  if (!saveData()) {
    db.properties = JSON.parse(before);
    return fail("The browser has no more space for photos. Remove some photos and try again.");
  }
  return done(editing ? `Saved your changes to ${home.title}.` : `${home.title} is now listed on FieHeaven.`);
}

// SAMPLE ONLY: pretends the user paid GHS 20, so you can test listing a home.
// The real site will do this after a payment (the provider isn't chosen yet).
function renewSampleSubscription() {
  findUser(currentUserId).subscriptionExpiresAt = daysFromNow(30);
  saveData();
}


// ---------- Starting up ----------

// Shows the navigation bar and footer as Ama, with the right plan and unread
// count. user, drawHeader() and drawFooter() come from layout.js.
function refreshHeader() {
  user.isLoggedIn = true;
  user.isSubscribed = isSubscriptionActive();
  user.unreadNotifications = unreadCount();
  drawHeader();
  drawFooter();
}

cancelLateRentals();
saveData();

document.getElementById("reset-data")?.addEventListener("click", resetSampleData);
