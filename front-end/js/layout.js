// FieHeaven navigation bar and footer.
// They are written once here, so a change in this file shows on every page.
//
// Each page needs:
//   <body data-page="browse">                             the page's name, to highlight its link
//   <header class="site-header" id="site-header"></header>   where the navigation bar goes
//   <footer class="site-footer" id="site-footer"></footer>   where the footer goes
//   <script src="js/layout.js"></script>                  just before </body>


// Sample values. Later these will come from the back end.
const user = {
  isLoggedIn: false,
  name: "Ama Serwaa",
  phone: "+233241234567",
  subscriptionExpiresAt: null,     // a date, or null if they never subscribed
  savedIds: [2, 5],                // the ids of their saved homes
  unreadNotifications: 3,
  ...rememberedUser()
};

user.isSubscribed = isSubscribed();

// Until there is a back end, the browser remembers what changed, so that
// someone who logs in on one page is still logged in on the next.
function rememberedUser() {
  try {
    return JSON.parse(localStorage.getItem("fieheaven-user"));
  } catch {
    return {};
  }
}

// Changes the user and redraws the bar, e.g. saveUser({ isLoggedIn: true })
function saveUser(changes) {
  Object.assign(user, changes);
  user.isSubscribed = isSubscribed();
  try {
    localStorage.setItem("fieheaven-user", JSON.stringify(user));
  } catch {
    // The browser doesn't allow storage. Everything still works on this page.
  }
  drawHeader();
  drawFooter();
}

function isSubscribed() {
  return user.isLoggedIn && new Date(user.subscriptionExpiresAt) > new Date();
}

const areas = ["Ayeduase", "Kotei", "Bomso", "Boadi", "Kentinkrono"];

const siteHeader = document.getElementById("site-header");
const siteFooter = document.getElementById("site-footer");


// ---------- Small helpers ----------

// Makes a link. If it leads to the page we are on, it is marked so the CSS can colour it.
function navLink(page, url, text) {
  const current = page === document.body.dataset.page ? 'aria-current="page"' : "";
  return `<a href="${url}" ${current}>${text}</a>`;
}

// A small number badge. Shows nothing when the number is 0.
function countBadge(number) {
  return number > 0 ? `<span class="count">${number}</span>` : "";
}

const arrowIcon = `
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
    <path d="M2 4l4 4 4-4"/>
  </svg>`;


// ---------- Navigation bar ----------

// Left side: the same for everyone
function mainLinks() {
  const areaLinks = areas
    .map(area => `<a href="browse.html?area=${area}">${area}</a>`)
    .join("");

  return `
    <div class="nav-links">
      <div class="has-dropdown browse-menu">
        ${navLink("browse", "browse.html", "Browse homes")}
        <button class="dropdown-button" type="button" aria-label="Browse by area" aria-expanded="false">
          ${arrowIcon}
        </button>
        <div class="dropdown">${areaLinks}</div>
      </div>
      ${navLink("add-property", "add-property.html", "List a property")}
    </div>`;
}

// Right side for visitors
function loggedOutLinks() {
  return `
    <div class="nav-account">
      ${navLink("subscribe", "subscribe.html", "Subscribe")}
      ${navLink("login", "signup.html#login", "Log in")}
      <a class="button sign-up" href="signup.html">Sign up</a>
    </div>`;
}

// Right side for people with an account. The bell is separate, so that it
// stays visible on small screens when the other links are inside the menu.
function loggedInLinks() {
  const plan = user.isSubscribed
    ? `<span class="tag tag-green">FieHeaven Pro</span>`
    : `<span class="tag tag-terracotta">Free plan</span>`;

  return `
    <div class="nav-account">
      <span class="saved-link">
        ${navLink("saved", "saved.html", `
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>
          </svg>
          Saved ${countBadge(user.savedIds.length)}`)}
      </span>
      <div class="has-dropdown profile-menu">
        <button class="dropdown-button profile-button" type="button" aria-label="Your account" aria-expanded="false">
          <span class="profile-letter">${user.name[0]}</span>
          ${arrowIcon}
        </button>
        <div class="dropdown">
          <div class="profile-info">
            <strong>${user.name}</strong>
            ${plan}
          </div>
          ${navLink("my-properties", "my-properties.html", "My Properties &amp; Rentals")}
          ${navLink("subscribe", "subscribe.html", "Subscription")}
          <a class="log-out" href="index.html">Log out</a>
        </div>
      </div>
    </div>`;
}

function bell() {
  return `
    <a class="round-button bell" href="notifications.html"
       aria-label="Notifications, ${user.unreadNotifications} unread">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">
        <path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 7H4c0-1 2-2 2-7zM10 20h4"/>
      </svg>
      ${countBadge(user.unreadNotifications)}
    </a>`;
}

function drawHeader() {
  siteHeader.innerHTML = `
    <div class="container nav-bar">
      <a class="logo" href="index.html" aria-label="FieHeaven home">FieHeaven<span>.</span></a>

      <nav class="nav-menu" id="nav-menu" aria-label="Main">
        ${mainLinks()}
        ${user.isLoggedIn ? loggedInLinks() : loggedOutLinks()}
      </nav>

      ${user.isLoggedIn ? bell() : ""}

      <button class="round-button menu-button" type="button"
              aria-label="Menu" aria-expanded="false" aria-controls="nav-menu">
        <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16"/>
        </svg>
      </button>
    </div>`;
}


// ---------- Footer ----------

function drawFooter() {
  const accountLinks = user.isLoggedIn
    ? `<a href="my-properties.html">My Properties &amp; Rentals</a>`
    : `<a href="signup.html">Create account</a>`;

  siteFooter.innerHTML = `
    <div class="container">
      <div class="footer-top">
        <div class="footer-brand">
          <a class="logo" href="index.html" aria-label="FieHeaven home">FieHeaven<span>.</span></a>
          <p>Good spaces. New beginnings across Kumasi &amp; Ghana.</p>
        </div>
        <nav class="footer-links" aria-label="Footer">
          <a href="browse.html">Browse homes</a>
          <a href="add-property.html">List a property</a>
          <a href="subscribe.html">GHS 20/month plan</a>
          ${accountLinks}
        </nav>
      </div>
      <div class="footer-bottom">
        <p>&copy; ${new Date().getFullYear()} FieHeaven Ghana. All rights reserved.</p>
        <p>Rent is always paid directly to the owner, never through FieHeaven.</p>
      </div>
    </div>`;
}

drawHeader();
drawFooter();


// ---------- Opening and closing the menus ----------

// Opens or closes one menu, and tells screen readers about it
function setOpen(menu, button, isOpen) {
  menu.classList.toggle("open", isOpen);
  button.setAttribute("aria-expanded", isOpen);
}

// Closes every dropdown, except the one given (if any)
function closeDropdowns(except) {
  siteHeader.querySelectorAll(".has-dropdown").forEach(menu => {
    if (menu !== except) setOpen(menu, menu.querySelector(".dropdown-button"), false);
  });
}

document.addEventListener("click", event => {
  if (event.target.closest(".log-out")) saveUser({ isLoggedIn: false });

  const menuButton = event.target.closest(".menu-button");
  const dropdownButton = event.target.closest(".dropdown-button");

  // A click anywhere else on the page closes the dropdowns
  closeDropdowns(event.target.closest(".has-dropdown"));

  if (menuButton) {
    const navMenu = document.getElementById("nav-menu");
    setOpen(navMenu, menuButton, !navMenu.classList.contains("open"));
  }
  if (dropdownButton) {
    const menu = dropdownButton.parentElement;
    setOpen(menu, dropdownButton, !menu.classList.contains("open"));
  }
});

// The Escape key closes everything
document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  closeDropdowns();
  setOpen(document.getElementById("nav-menu"), siteHeader.querySelector(".menu-button"), false);
});
