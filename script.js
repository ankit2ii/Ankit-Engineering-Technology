const cursorGlow = document.querySelector(".cursor-glow");

window.addEventListener("pointermove", (event) => {
  cursorGlow.animate(
    { left: `${event.clientX}px`, top: `${event.clientY}px` },
    { duration: 700, fill: "forwards" }
  );
});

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

const commands = ["exploring local ai", "building in python", "customising arch", "learning electronics"];
const typingText = document.querySelector("#typing-text");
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
