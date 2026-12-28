// Notifications page.
// Order of scripts: layout.js, helpers.js, sample-data.js, this file, effects.js

const noticeList = document.getElementById("notice-list");
const unreadText = document.getElementById("unread-text");
const markAllButton = document.getElementById("mark-all");
const filterButtons = document.querySelectorAll(".filter button");

let onlyUnread = false;

// The notification types from the README, with a label and a tag colour
const kinds = {
  rental_confirmation_request: { label: "Tenant request",    colour: "gold" },
  rental_confirmed:            { label: "Rental confirmed",  colour: "green" },
  rental_rejected:             { label: "Not confirmed",     colour: "terracotta" },
  rental_timed_out:            { label: "No answer",         colour: "terracotta" },
  rental_expiring_soon:        { label: "Lease ending soon", colour: "gold" },
  subscription_expiring_soon:  { label: "Subscription",      colour: "gold" },
  property_under_review:       { label: "Under review",      colour: "terracotta" },
  report_reviewed:             { label: "Report reviewed",   colour: "green" }
};


// ---------- What you can do with each notification ----------

function outcome(text) {
  return text ? `<p class="caption outcome">${text}</p>` : "";
}

function noticeActions(notice) {
  const rental = notice.rentalId ? findRental(notice.rentalId) : null;
  const n = notice.id;

  switch (notice.type) {
    // Someone added you as their tenant: answer yes or no
    case "rental_confirmation_request":
      if (rental.status === "pending_confirmation") {
        const deadline = answerDeadline(rental);
        return `
          <p class="caption">Answer within <span class="time-left" data-deadline="${deadline}">${timeLeft(deadline)}</span></p>
          <div class="card-actions">
            <button class="button button-main button-small" type="button" data-action="accept" data-id="${rental.id}" data-notice="${n}">Yes, confirm</button>
            <button class="button button-light button-small" type="button" data-action="reject" data-id="${rental.id}" data-notice="${n}">No, not correct</button>
          </div>`;
      }
      if (rental.status === "active" || rental.status === "expired") return outcome("You confirmed this rental.");
      return outcome(rental.cancelReason === "timed_out"
        ? "Time ran out, so this request was cancelled."
        : "You said this rental is not correct.");

    // Your tenant said no or didn't answer: relist, or keep as rented
    case "rental_rejected":
    case "rental_timed_out":
      if (needsOwnerChoice(rental)) {
        return `
          <div class="card-actions">
            <button class="button button-main button-small" type="button" data-action="relist" data-id="${rental.propertyId}" data-notice="${n}">Publish it again</button>
            <button class="button button-light button-small" type="button" data-action="keep" data-id="${rental.id}" data-notice="${n}">Keep as rented</button>
          </div>`;
      }
      if (rental.ownerChoice === "kept") return outcome("You kept this home marked as rented.");
      if (rental.ownerChoice === "relisted") return outcome("You published this home again.");
      return "";

    case "rental_confirmed":
    case "rental_expiring_soon": {
      const section = rental.ownerId === currentUserId ? "renting-out" : "renting";
      return `
        <div class="card-actions">
          <a class="button button-light button-small" href="my-properties.html#${section}" data-action="open" data-notice="${n}">See rental</a>
        </div>`;
    }

    case "subscription_expiring_soon":
      return `
        <div class="card-actions">
          <a class="button button-light button-small" href="subscribe.html" data-action="open" data-notice="${n}">Renew for GHS 20</a>
        </div>`;

    default:
      return "";
  }
}

function noticeItem(notice) {
  const kind = kinds[notice.type] || { label: "Update", colour: "grey" };

  return `
    <li class="card notice ${notice.isRead ? "" : "unread"}">
      <span class="notice-dot" aria-hidden="true"></span>
      <div class="notice-top">
        <span class="tag tag-${kind.colour}">${kind.label}</span>
        ${notice.isRead ? "" : `<button class="link-button" type="button" data-action="read" data-notice="${notice.id}">Mark as read</button>`}
      </div>
      <p>${notice.isRead ? "" : `<span class="visually-hidden">Unread: </span>`}${escapeHtml(notice.message)}</p>
      <p class="caption">${timeAgo(notice.createdAt)}</p>
      ${noticeActions(notice)}
    </li>`;
}


// ---------- Drawing the page ----------

function drawPage() {
  const notices = myNotifications().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const shown = onlyUnread ? notices.filter(notice => !notice.isRead) : notices;
  const unread = unreadCount();

  unreadText.textContent = unread === 0 ? "You're all caught up." : `${unread} unread`;
  markAllButton.disabled = unread === 0;

  noticeList.innerHTML = shown.length
    ? shown.map(noticeItem).join("")
    : `<li class="empty">${onlyUnread ? "No unread notifications." : "No notifications yet."}</li>`;

  refreshHeader();     // updates the number on the bell
}


// ---------- Buttons ----------

noticeList.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const id = Number(button.dataset.id);
  let result;

  switch (button.dataset.action) {
    case "accept":
      result = answerRental(id, true);
      break;
    case "reject":
      if (!confirm("Tell the owner this rental is not correct?")) return;
      result = answerRental(id, false);
      break;
    case "relist":
      result = relistProperty(id);
      break;
    case "keep":
      result = keepAsRented(id);
      break;
    // "read" and "open" (a link to another page) only mark it as read
  }

  // Doing anything with a notification counts as reading it
  markRead(Number(button.dataset.notice));
  if (result) showMessage(result.message);
  drawPage();
});

markAllButton.addEventListener("click", () => {
  markAllRead();
  showMessage("All notifications marked as read.");
  drawPage();
});

// "All" and "Unread" buttons. aria-pressed tells screen readers which is on.
filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    onlyUnread = button.dataset.filter === "unread";
    filterButtons.forEach(other => other.setAttribute("aria-pressed", other === button));
    drawPage();
  });
});

// Keep the "time left" texts up to date
setInterval(() => {
  if (cancelLateRentals()) return drawPage();
  document.querySelectorAll("[data-deadline]").forEach(element => {
    element.textContent = timeLeft(Number(element.dataset.deadline));
  });
}, 30000);

drawPage();
