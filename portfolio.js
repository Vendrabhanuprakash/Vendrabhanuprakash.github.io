const signal = document.querySelector(".signal");
const signalNote = signal.querySelector("[data-focus-note]");
const focusButtons = [...signal.querySelectorAll("[data-signal]")];
const focusNotes = {
  python: "Building with Python",
  web: "Developing with Django",
  ml: "Exploring machine learning",
};

for (const button of focusButtons) {
  button.addEventListener("click", () => {
    const focus = button.dataset.signal;
    signal.dataset.focus = focus;
    signalNote.textContent = focusNotes[focus];
    signal.dispatchEvent(new CustomEvent("signalchange", { detail: focus }));
    for (const item of focusButtons) {
      item.setAttribute("aria-pressed", String(item === button));
    }
  });
}

const filters = [...document.querySelectorAll("[data-filter]")];
const cards = [...document.querySelectorAll("[data-category]")];
const filterStatus = document.querySelector("#filter-status");

for (const filter of filters) {
  filter.addEventListener("click", () => {
    const category = filter.dataset.filter;
    let visibleCount = 0;

    for (const item of filters) {
      item.setAttribute("aria-pressed", String(item === filter));
    }

    for (const card of cards) {
      const visible = category === "all" || card.dataset.category === category;
      card.hidden = !visible;
      visibleCount += Number(visible);
    }

    filterStatus.textContent = `Showing ${visibleCount} ${visibleCount === 1 ? "project" : "projects"}.`;
  });
}

const wiredDialogs = new Set();
for (const opener of document.querySelectorAll("[data-dialog]")) {
  const dialog = document.getElementById(opener.dataset.dialog);
  opener.addEventListener("click", () => dialog.showModal());

  if (wiredDialogs.has(dialog)) continue;
  wiredDialogs.add(dialog);
  // A click starting and ending on the backdrop dismisses the panel.
  let startedOnBackdrop = false;
  dialog.addEventListener("pointerdown", (event) => {
    startedOnBackdrop = event.target === dialog;
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog && startedOnBackdrop) dialog.close();
  });
}

const tabs = [...document.querySelectorAll('[role="tab"]')];

function selectTab(activeTab) {
  for (const tab of tabs) {
    const selected = tab === activeTab;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.getElementById(tab.getAttribute("aria-controls")).hidden = !selected;
  }
}

for (const [index, tab] of tabs.entries()) {
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", (event) => {
    const targets = {
      ArrowUp: (index + tabs.length - 1) % tabs.length,
      ArrowDown: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    const nextTab = tabs[targets[event.key]];
    if (!nextTab) return;

    event.preventDefault();
    selectTab(nextTab);
    nextTab.focus();
  });
}

const email = document.querySelector("#email-link").getAttribute("href").slice("mailto:".length);
const copyFeedback = document.querySelector("#copy-feedback");

document.querySelector("#copy-email").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(email);
    copyFeedback.textContent = "Email copied.";
  } catch {
    copyFeedback.textContent = email;
  }
});

const canvas = document.querySelector("#classifier");
const context = canvas.getContext("2d");
const plot = canvas.closest(".plot");
const neighbors = document.querySelector("#neighbors");
const prediction = document.querySelector("#prediction");
const defaultPoint = { x: 0.52, y: 0.50 };
let point = defaultPoint;

// Two groups of synthetic training samples in normalized plot coordinates.
const trainingGroups = [
  { name: "Violet", ink: "#4d30b9", tint: "#ebe3fc", points: [
    [0.14, 0.24], [0.20, 0.45], [0.23, 0.31], [0.29, 0.62], [0.31, 0.40],
    [0.33, 0.21], [0.37, 0.49], [0.42, 0.33], [0.53, 0.34], [0.48, 0.56],
  ] },
  { name: "Green", ink: "#1c644e", tint: "#d9eee2", points: [
    [0.54, 0.66], [0.57, 0.46], [0.58, 0.78], [0.65, 0.62], [0.69, 0.52],
    [0.71, 0.73], [0.74, 0.36], [0.79, 0.57], [0.83, 0.79], [0.87, 0.49],
  ] },
];

const samples = trainingGroups.flatMap((group, label) =>
  group.points.map(([x, y]) => ({ x, y, label }))
);

function classify({ x, y }, count) {
  const nearest = samples
    .map((sample) => ({ ...sample, distance: (sample.x - x) ** 2 + (sample.y - y) ** 2 }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, count);
  const greenVotes = nearest.filter((sample) => sample.label === 1).length;
  const label = Number(greenVotes > count / 2);
  return { label, nearest, votes: label === 1 ? greenVotes : count - greenVotes };
}

function drawClassifier() {
  const { width, height } = canvas;
  const count = Number(neighbors.value);
  const result = classify(point, count);

  prediction.textContent = `${trainingGroups[result.label].name} · ${result.votes} of ${count} neighbors`;
  if (!context) return;

  const step = 15;

  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const region = classify({ x: (x + step / 2) / width, y: (y + step / 2) / height }, count);
      context.fillStyle = trainingGroups[region.label].tint;
      context.fillRect(x, y, step, step);
    }
  }

  context.strokeStyle = "#24212a29";
  context.lineWidth = 1;
  context.beginPath();
  for (let x = 45; x < width; x += 45) {
    context.moveTo(x + 0.5, 0);
    context.lineTo(x + 0.5, height);
  }
  for (let y = 45; y < height; y += 45) {
    context.moveTo(0, y + 0.5);
    context.lineTo(width, y + 0.5);
  }
  context.stroke();

  context.strokeStyle = "#26212f99";
  context.lineWidth = 2;
  context.setLineDash([6, 5]);
  context.beginPath();
  for (const sample of result.nearest) {
    context.moveTo(point.x * width, point.y * height);
    context.lineTo(sample.x * width, sample.y * height);
  }
  context.stroke();
  context.setLineDash([]);

  for (const sample of samples) {
    const x = sample.x * width;
    const y = sample.y * height;
    context.fillStyle = trainingGroups[sample.label].ink;
    if (sample.label === 0) {
      context.beginPath();
      context.arc(x, y, 8, 0, 2 * Math.PI);
      context.fill();
    } else {
      context.fillRect(x - 7, y - 7, 14, 14);
    }
  }

  context.beginPath();
  context.arc(point.x * width, point.y * height, 13, 0, 2 * Math.PI);
  context.fillStyle = "#fff";
  context.fill();
  context.lineWidth = 4;
  context.strokeStyle = "#24212a";
  context.stroke();
}

function movePoint(x, y) {
  point = {
    x: Math.min(0.98, Math.max(0.02, x)),
    y: Math.min(0.96, Math.max(0.04, y)),
  };
  drawClassifier();
}

plot.addEventListener("click", (event) => {
  if (event.detail === 0) return;
  const bounds = canvas.getBoundingClientRect();
  movePoint((event.clientX - bounds.left) / bounds.width, (event.clientY - bounds.top) / bounds.height);
});

plot.addEventListener("keydown", (event) => {
  const moves = {
    ArrowLeft: [-0.04, 0],
    ArrowRight: [0.04, 0],
    ArrowUp: [0, -0.04],
    ArrowDown: [0, 0.04],
  };
  const move = moves[event.key];
  if (!move) return;

  event.preventDefault();
  movePoint(point.x + move[0], point.y + move[1]);
});

neighbors.addEventListener("change", drawClassifier);
document.querySelector("#reset-demo").addEventListener("click", () => {
  point = defaultPoint;
  neighbors.value = "3";
  drawClassifier();
});

drawClassifier();

if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const reveal = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("motion-in");
      reveal.unobserve(entry.target);
    }
  }, { threshold: 0.1 });

  for (const item of document.querySelectorAll(".project-card, .toolkit-console, .about-copy, .resume, .contact")) {
    reveal.observe(item);
  }
}
