// Only for the Subscription page (subscribe.html).
// Load it after layout.js, and before effects.js.

const planDays = 30;
const oneDay = 24 * 60 * 60 * 1000;     // in milliseconds

const payForm = document.getElementById("pay-form");
const numberBox = document.getElementById("momo-number");
const numberError = document.getElementById("number-error");

// Property Details sends the home in the address (subscribe.html?home=2),
// so that we can bring the person back to it afterwards
const homeId = Number(new URLSearchParams(location.search).get("home"));


// ---------- What to show ----------

function readableDate(date) {
  return new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

// Shows one of the cards on the right side and hides the others
function showCard(id) {
  document.querySelectorAll(".pay-card").forEach(card => card.hidden = card.id !== id);
}

function showPlan() {
  const endsAt = user.subscriptionExpiresAt;
  const hasEnded = user.isLoggedIn && endsAt && !isSubscribed();

  document.getElementById("ended").hidden = !hasEnded;
  if (hasEnded) document.getElementById("ended-date").textContent = readableDate(endsAt);

  if (!user.isLoggedIn) return showCard("sign-up-first");
  if (!isSubscribed()) return showCard("pay-form");

  const daysLeft = Math.ceil((new Date(endsAt) - new Date()) / oneDay);
  const daysText = `${daysLeft} ${daysLeft === 1 ? "day" : "days"} left`;
  document.getElementById("active-until").textContent = readableDate(endsAt);
  document.getElementById("days").setAttribute("aria-label", daysText);
  document.getElementById("days-text").textContent = `${daysText}. We'll remind you three days before it ends.`;
  document.getElementById("days-bar").style.width = `${Math.min(daysLeft / planDays, 1) * 100}%`;

  if (homeId) {
    const next = document.getElementById("next-step");
    next.href = `property.html?id=${homeId}`;
    next.textContent = "Back to the home you were viewing";
  }
  showCard("active-plan");
}


// ---------- The phone number ----------

// People write their number in different ways: 0201234567, 020 123 4567 or
// +233 20 123 4567. This gives +233201234567 for all of them, or null if it
// isn't a Ghanaian mobile number.
function tidyPhone(text) {
  const digits = text.replace(/[\s()-]/g, "").replace(/^(\+233|00233|233|0)/, "");
  return /^[25]\d{8}$/.test(digits) ? `+233${digits}` : null;
}

function showNumberError(message) {
  numberError.textContent = message;
  numberBox.setAttribute("aria-invalid", message !== "");
}

numberBox.addEventListener("input", () => showNumberError(""));

payForm.addEventListener("change", () => {
  document.getElementById("network-name").textContent = payForm.network.value;
});


// ---------- Paying ----------

let payment;

payForm.addEventListener("submit", event => {
  event.preventDefault();

  const phone = tidyPhone(numberBox.value);
  if (!phone) {
    showNumberError("Enter a Ghanaian mobile number, for example 020 000 0000.");
    numberBox.focus();
    return;
  }

  document.getElementById("waiting-number").textContent = phone;
  showCard("waiting");

  // No money moves yet. This only pretends that the person approved after a few
  // seconds. Later the back end sends the real prompt, and tells us when it's paid.
  payment = setTimeout(finishPayment, 3500);
});

function finishPayment() {
  const endsAt = new Date(Date.now() + planDays * oneDay);
  saveUser({ subscriptionExpiresAt: endsAt.toISOString() });
  document.getElementById("active-title").textContent = "You're in! Everything is unlocked";
  showPlan();
}

document.getElementById("cancel-payment").addEventListener("click", () => {
  clearTimeout(payment);
  showCard("pay-form");
});


// ---------- Start ----------

numberBox.value = user.isLoggedIn ? user.phone.replace("+233", "0") : "";
showPlan();
