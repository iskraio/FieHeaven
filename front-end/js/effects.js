// FieHeaven animations. Load this after layout.js:
//   <script src="js/layout.js"></script>
//   <script src="js/effects.js"></script>

const motionAllowed = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hasMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;


// ---------- Back to top button ----------

const backToTop = document.createElement("button");
backToTop.type = "button";
backToTop.className = "round-button back-to-top";
backToTop.setAttribute("aria-label", "Back to top");
backToTop.innerHTML = `
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 19V5M6 11l6-6 6 6"/>
  </svg>`;
document.body.append(backToTop);

backToTop.addEventListener("click", () => window.scrollTo({ top: 0 }));


// ---------- Things that change while scrolling ----------

// siteHeader comes from layout.js
function onScroll() {
  siteHeader.classList.toggle("scrolled", window.scrollY > 20);
  backToTop.classList.toggle("show", window.scrollY > 400);
}

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();


// ---------- Scroll reveal: class="reveal" ----------

if (motionAllowed) {
  // The observer tells us when an element comes onto the screen
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const element = entry.target;
      observer.unobserve(element);                 // only play it once

      element.classList.add("revealing");
      element.classList.remove("waiting");
      // Tidy up afterwards, so the reveal doesn't slow down the tilt
      setTimeout(() => element.classList.remove("revealing"), 1000);
    });
  }, { threshold: 0.1 });

  document.querySelectorAll(".reveal").forEach(element => {
    element.classList.add("waiting");
    observer.observe(element);
  });
}


// ---------- Mouse effects ----------

// Says how far the mouse is from the middle of an element.
// x and y go from -0.5 (left or top edge) to 0.5 (right or bottom edge).
function mousePosition(event, element) {
  const box = element.getBoundingClientRect();
  return {
    x: (event.clientX - box.left) / box.width - 0.5,
    y: (event.clientY - box.top) / box.height - 0.5
  };
}

if (motionAllowed && hasMouse) {
  // Tilt: class="tilt"
  const maxTilt = 5; // degrees, at the edge of the card

  document.querySelectorAll(".tilt").forEach(card => {
    card.addEventListener("mousemove", event => {
      const mouse = mousePosition(event, card);
      const turnX = -mouse.y * 2 * maxTilt;
      const turnY = mouse.x * 2 * maxTilt;
      card.style.transform = `perspective(900px) rotateX(${turnX}deg) rotateY(${turnY}deg)`;
    });
    card.addEventListener("mouseleave", () => card.style.transform = "");
  });

  // Magnetic button: class="magnetic"
  const maxPull = 10; // pixels

  document.querySelectorAll(".magnetic").forEach(button => {
    button.addEventListener("mousemove", event => {
      const mouse = mousePosition(event, button);
      button.style.transform = `translate(${mouse.x * 2 * maxPull}px, ${mouse.y * 2 * maxPull}px)`;
    });
    button.addEventListener("mouseleave", () => button.style.transform = "");
  });
}
