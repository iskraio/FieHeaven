// Only for the Saved homes page (saved.html).
// Load it after homes.js, and before effects.js.

const savedGrid = document.getElementById("saved-homes");
const undo = document.getElementById("undo");


function showSaved() {
  // The newest saved home comes first
  const saved = [...user.savedIds].reverse()
    .map(id => homes.find(home => home.id === id))
    .filter(Boolean);
  const showCards = user.isLoggedIn && saved.length > 0;

  savedGrid.innerHTML = showCards ? saved.map(homeCard).join("") : "";
  document.getElementById("nothing-saved").hidden = !user.isLoggedIn || saved.length > 0;
  document.getElementById("log-in-first").hidden = user.isLoggedIn;
  document.getElementById("keep-browsing").hidden = !showCards;
  document.getElementById("saved-intro").textContent = showCards
    ? `${count(saved.length, "home")} you're thinking about.`
    : "";
}


// ---------- Removing a home, and undoing it ----------

let idsBefore = user.savedIds;
let undoTimer;

// homes.js has already changed user.savedIds when this runs
document.addEventListener("click", event => {
  const button = event.target.closest(".save-button");
  if (!button || !user.isLoggedIn) return;

  const home = homes.find(home => home.id === Number(button.dataset.id));
  button.closest(".home-card").classList.add("leaving");
  setTimeout(showSaved, 250);        // after the card has faded out

  document.getElementById("undo-text").textContent = `${home.title} removed`;
  undo.classList.add("show");
  clearTimeout(undoTimer);
  undoTimer = setTimeout(hideUndo, 6000);
});

function hideUndo() {
  undo.classList.remove("show");
  idsBefore = user.savedIds;
}

// Brings back everything removed since the message appeared
document.getElementById("undo-button").addEventListener("click", () => {
  saveUser({ savedIds: idsBefore });
  hideUndo();
  showSaved();
});

showSaved();
