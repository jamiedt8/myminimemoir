const menuToggle = document.querySelector(".menu-toggle");
const mainNavigation = document.querySelector(".main-navigation");
const siteHeader = document.querySelector(".site-header");

// Keep the header visible while an in-page navigation link is carrying the visitor
// to a section. Normal manual scrolling still controls the hide/reveal behaviour.
let navigationClickInProgress = false;
let navigationClickTimer;

// Mobile navigation opens and closes from the menu button.
if (menuToggle && mainNavigation) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Open navigation" : "Close navigation",
    );
    mainNavigation.classList.toggle("is-open", !isOpen);
  });

  mainNavigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navigationClickInProgress = true;
      window.clearTimeout(navigationClickTimer);
      // Fallback for browsers without scrollend, or when the target is already visible.
      navigationClickTimer = window.setTimeout(() => {
        navigationClickInProgress = false;
      }, 3000);
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
      mainNavigation.classList.remove("is-open");
    });
  });
}

window.addEventListener("scrollend", () => {
  if (navigationClickInProgress) {
    navigationClickInProgress = false;
    window.clearTimeout(navigationClickTimer);
  }
});

// Compact the header on scroll. It takes a deliberate scroll down to hide it,
// and a shorter scroll up to bring it back. Resizing the window never counts
// as a scroll gesture, which prevents the header flickering at breakpoints.
let previousScrollY = window.scrollY;
let accumulatedScroll = 0;
let lastScrollDirection = 0;
let scrollDirectionTick = false;
let ignoreScrollUntil = 0;

function updateHeaderOnScroll() {
  const currentScrollY = window.scrollY;
  const delta = currentScrollY - previousScrollY;
  const mobileMenuOpen = menuToggle?.getAttribute("aria-expanded") === "true";
  const now = Date.now();

  if (siteHeader) {
    siteHeader.classList.toggle("is-scrolled", currentScrollY > 35);

    if (
      now < ignoreScrollUntil ||
      navigationClickInProgress ||
      mobileMenuOpen ||
      currentScrollY < 90
    ) {
      accumulatedScroll = 0;
      lastScrollDirection = 0;
      siteHeader.classList.remove("header-hidden");
    } else if (Math.abs(delta) >= 2) {
      const direction = Math.sign(delta);
      if (direction !== lastScrollDirection) accumulatedScroll = 0;
      accumulatedScroll += Math.abs(delta);
      lastScrollDirection = direction;

      // Require a meaningful movement before hiding; reveal a little sooner
      // when scrolling up so the navigation is easy to get back to.
      if (direction > 0 && accumulatedScroll >= 120) {
        siteHeader.classList.add("header-hidden");
        accumulatedScroll = 0;
      } else if (direction < 0 && accumulatedScroll >= 35) {
        siteHeader.classList.remove("header-hidden");
        accumulatedScroll = 0;
      }
    }
  }

  previousScrollY = currentScrollY;
  scrollDirectionTick = false;
}

window.addEventListener(
  "scroll",
  () => {
    if (!scrollDirectionTick) {
      window.requestAnimationFrame(updateHeaderOnScroll);
      scrollDirectionTick = true;
    }
  },
  { passive: true },
);

// Browser resizing can alter the page's scroll position. Ignore those synthetic
// scroll changes briefly and reset the direction tracker to avoid flicker.
let resizeResetTimer;
window.addEventListener(
  "resize",
  () => {
    ignoreScrollUntil = Date.now() + 500;
    previousScrollY = window.scrollY;
    accumulatedScroll = 0;
    lastScrollDirection = 0;
    siteHeader?.classList.remove("header-hidden");
    window.clearTimeout(resizeResetTimer);
    resizeResetTimer = window.setTimeout(() => {
      previousScrollY = window.scrollY;
      accumulatedScroll = 0;
      lastScrollDirection = 0;
    }, 520);
  },
  { passive: true },
);

updateHeaderOnScroll();

// Update the copyright year automatically.
const yearElement = document.querySelector("#current-year");
if (yearElement) yearElement.textContent = new Date().getFullYear();

// Keep the footer's Back to top control working even when smooth anchor scrolling is unavailable.
const backToTopLink = document.querySelector(".back-to-top");
if (backToTopLink) {
  backToTopLink.addEventListener("click", (event) => {
    event.preventDefault();
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  });
}
