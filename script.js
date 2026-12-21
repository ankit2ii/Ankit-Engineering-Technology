const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const cursorGlow = document.querySelector(".cursor-glow");

if (!reducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  let pointerX = 0;
  let pointerY = 0;
  let pointerFrame = 0;

  window.addEventListener("pointermove", (event) => {
    pointerX = event.clientX;
    pointerY = event.clientY;

    if (pointerFrame) return;
    pointerFrame = window.requestAnimationFrame(() => {
      cursorGlow.style.left = `${pointerX}px`;
      cursorGlow.style.top = `${pointerY}px`;
      pointerFrame = 0;
    });
  });
}

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll(".reveal").forEach((element, index) => {
    element.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
    observer.observe(element);
  });
} else {
  document.querySelectorAll(".reveal").forEach((element) => element.classList.add("visible"));
}

const themeToggle = document.querySelector("#theme-toggle");
const themeMeta = document.querySelector('meta[name="theme-color"]');

function setTheme(theme) {
  const isLight = theme === "light";
  document.documentElement.dataset.theme = theme;
  themeToggle.setAttribute("aria-pressed", String(isLight));
  themeToggle.setAttribute("aria-label", `Switch to ${isLight ? "dark" : "light"} theme`);
  themeMeta.setAttribute("content", isLight ? "#f3f2eb" : "#0b0d0c");
  localStorage.setItem("portfolio-theme", theme);
}

setTheme(localStorage.getItem("portfolio-theme") || "dark");
themeToggle.addEventListener("click", () => {
  setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
});

const clock = document.querySelector("#local-clock");
const localDate = document.querySelector("#local-date");
const timeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});
const dateFormatter = new Intl.DateTimeFormat(undefined, {
  weekday: "short",
  month: "short",
  day: "numeric",
});

function updateClock() {
  const now = new Date();
  clock.dateTime = now.toISOString();
  clock.textContent = timeFormatter.format(now);
  localDate.dateTime = now.toISOString();
  localDate.textContent = dateFormatter.format(now);
}

updateClock();
window.setInterval(updateClock, 1000);

const commands = ["exploring local ai", "building in python", "customising arch", "learning electronics"];
const typingText = document.querySelector("#typing-text");

if (!reducedMotion) {
  let commandIndex = 0;
  let characterIndex = commands[0].length;
  let deleting = false;

  function typeCommand() {
    const current = commands[commandIndex];
    if (deleting) {
      characterIndex--;
    } else if (characterIndex < current.length) {
      characterIndex++;
    } else {
      deleting = true;
      window.setTimeout(typeCommand, 1800);
      return;
    }

    typingText.textContent = current.slice(0, characterIndex);

    if (deleting && characterIndex === 0) {
      deleting = false;
      commandIndex = (commandIndex + 1) % commands.length;
    }

    window.setTimeout(typeCommand, deleting ? 38 : 72);
  }

  window.setTimeout(typeCommand, 1800);
}

const filterButtons = document.querySelectorAll(".filter-chip");
const projectCards = document.querySelectorAll(".project-card");
const projectCount = document.querySelector("#project-count");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    let visibleCount = 0;

    filterButtons.forEach((filterButton) => {
      const selected = filterButton === button;
      filterButton.classList.toggle("is-active", selected);
      filterButton.setAttribute("aria-pressed", String(selected));
    });

    projectCards.forEach((card) => {
      const visible = filter === "all" || card.dataset.category === filter;
      card.hidden = !visible;
      if (visible) visibleCount++;
    });

    projectCount.textContent = `Showing ${visibleCount} ${visibleCount === 1 ? "experiment" : "experiments"}`;
  });
});

if (!reducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  projectCards.forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      card.style.setProperty("--spot-x", `${x * 100}%`);
      card.style.setProperty("--spot-y", `${y * 100}%`);
      card.style.setProperty("--tilt-x", `${(0.5 - y) * 3}deg`);
      card.style.setProperty("--tilt-y", `${(x - 0.5) * 3}deg`);
    });

    card.addEventListener("pointerleave", () => {
      card.style.removeProperty("--tilt-x");
      card.style.removeProperty("--tilt-y");
    });
  });
}

const commandDialog = document.querySelector("#command-dialog");
const commandOpen = document.querySelector("#command-open");
const commandClose = document.querySelector("#command-close");
const commandSearch = document.querySelector("#command-search");
const commandItems = document.querySelectorAll(".command-item");
const commandEmpty = document.querySelector("#command-empty");

function openCommandDialog() {
  if (commandDialog.open) return;
  commandDialog.showModal();
  commandSearch.value = "";
  commandItems.forEach((item) => { item.hidden = false; });
  commandEmpty.hidden = true;
  window.requestAnimationFrame(() => commandSearch.focus());
}

commandOpen.addEventListener("click", openCommandDialog);
commandClose.addEventListener("click", () => commandDialog.close());
commandDialog.addEventListener("click", (event) => {
  if (event.target === commandDialog) commandDialog.close();
});
commandDialog.addEventListener("click", (event) => {
  if (event.target.closest(".command-item")) commandDialog.close();
});
commandSearch.addEventListener("input", () => {
  const query = commandSearch.value.trim().toLowerCase();
  let matchCount = 0;

  commandItems.forEach((item) => {
    const match = item.dataset.command.includes(query);
    item.hidden = !match;
    if (match) matchCount++;
  });

  commandEmpty.hidden = matchCount > 0;
});
document.addEventListener("keydown", (event) => {
  const target = event.target;
  const isTyping = target instanceof HTMLElement
    && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

  if (event.key === "/" && !isTyping && !event.metaKey && !event.ctrlKey && !event.altKey) {
    event.preventDefault();
    openCommandDialog();
  }
});

const copyProfile = document.querySelector("#copy-profile");
const toast = document.querySelector("#toast");
let toastTimeout;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("is-visible"), 2400);
}

copyProfile.addEventListener("click", async () => {
  if (!navigator.clipboard?.writeText) {
    showToast("Clipboard access isn’t available in this browser.");
    return;
  }

  try {
    await navigator.clipboard.writeText("https://github.com/ankit2ii");
    showToast("GitHub profile link copied.");
  } catch {
    showToast("Couldn’t copy the link. Use the GitHub button instead.");
  }
});

const progressBar = document.querySelector("#scroll-progress-bar");
const backToTop = document.querySelector("#back-to-top");

function updateScrollWidgets() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.transform = `scaleX(${scrollable > 0 ? window.scrollY / scrollable : 0})`;
  backToTop.hidden = window.scrollY < 480;
}

window.addEventListener("scroll", updateScrollWidgets, { passive: true });
window.addEventListener("resize", updateScrollWidgets);
updateScrollWidgets();
backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" }));
