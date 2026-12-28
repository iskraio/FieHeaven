// Small helpers that any FieHeaven page can use.
// Load this after layout.js:
//   <script src="js/layout.js"></script>
//   <script src="js/helpers.js"></script>


// Makes text safe to put inside HTML. Use it for anything a person typed
// (names, titles, messages). Without it, someone could type HTML or a <script>
// as their name, and it would run on other people's screens.
function escapeHtml(text) {
  const safe = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(text).replace(/[&<>"']/g, character => safe[character]);
}

// "2027-03-12T00:00:00Z" → "12 Mar 2027"
function formatDate(date) {
  return new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

// A date in the form a date box (<input type="date">) uses: "2027-03-12"
function toDateInput(date) {
  return new Date(date).toLocaleDateString("en-CA");
}

// 1850 → "GHS 1,850"
function formatMoney(amount) {
  return "GHS " + amount.toLocaleString("en-US");
}

// "+233241234567" → "024 123 4567", the way people in Ghana write numbers.
// The spaces are "non-breaking" ( ), so a number never splits over two lines.
function formatPhone(phone) {
  const local = "0" + phone.slice(4);
  return [local.slice(0, 3), local.slice(3, 6), local.slice(6)].join(" ");
}

// How long ago something happened: "5 min ago", "3 h ago", "Yesterday" ...
function timeAgo(date) {
  const minutes = Math.round((Date.now() - new Date(date)) / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;

  const days = Math.round(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  return formatDate(date);
}

// Time until a deadline (given in milliseconds): "18 h 20 min left"
function timeLeft(deadline) {
  const minutes = Math.max(0, Math.floor((deadline - Date.now()) / 60000));
  const hours = Math.floor(minutes / 60);
  return hours > 0 ? `${hours} h ${minutes % 60} min left` : `${minutes} min left`;
}

// A short message that pops up at the bottom of the screen, then fades away.
// Screen readers read it out too (role="status").
function showMessage(text) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    document.body.append(toast);
  }
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(showMessage.timer);
  showMessage.timer = setTimeout(() => toast.classList.remove("show"), 4000);
}

// Goes to another page and shows a message there, e.g. "Saved your changes".
// The message waits in sessionStorage until the next page opens.
function goToPageWithMessage(url, text) {
  try { sessionStorage.setItem("fieheaven-message", text); } catch (error) {}
  location.href = url;
}

// If the page before left a message, show it now
try {
  const waiting = sessionStorage.getItem("fieheaven-message");
  if (waiting) {
    sessionStorage.removeItem("fieheaven-message");
    showMessage(waiting);
  }
} catch (error) {}
