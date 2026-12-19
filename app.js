const maps = [
  {
    id: "wow-001",
    title: "Flick Shot Factory",
    category: "Aim",
    type: "Aim trainer",
    difficulty: 1,
    players: "1–4 players",
    duration: "5–10 min",
    code: "WOF-284-731",
    description: "Warm up your crosshair with quick target switches, moving dummies, and short rounds built for repeat runs.",
    art: "art-range",
    image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=960&q=80",
    imageAlt: "Colorful esports arena lights",
    label: "QUICK WARM-UP",
  },
  {
    id: "wow-002",
    title: "Last Stop: Rivertown",
    category: "Squad",
    type: "Urban combat",
    difficulty: 3,
    players: "2–4 players",
    duration: "10–15 min",
    code: "WOR-619-208",
    description: "Practice close-quarters pushes and building clears in a compact riverside town made for team coordination.",
    art: "art-city",
    image: "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=960&q=80",
    imageAlt: "Dense city buildings at dusk",
    label: "SQUAD FAVORITE",
  },
  {
    id: "wow-003",
    title: "Recoil Rhythm",
    category: "Aim",
    type: "Recoil control",
    difficulty: 2,
    players: "1–2 players",
    duration: "5–10 min",
    code: "WOR-152-446",
    description: "Settle into your sprays with distance lanes, weapon drills, and moving targets at different ranges.",
    art: "art-hills",
    image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=960&q=80",
    imageAlt: "Wide open mountain terrain",
    label: "AIM & REFLEX",
  },
  {
    id: "wow-004",
    title: "Night Shift: Warehouse",
    category: "Movement",
    type: "Movement course",
    difficulty: 2,
    players: "1–4 players",
    duration: "8–12 min",
    code: "WON-903-517",
    description: "Read the dark, move between cover, and keep your momentum through a warehouse obstacle course.",
    art: "art-night",
    image: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=960&q=80",
    imageAlt: "Dark mountain landscape under a night sky",
    label: "MOVEMENT DRILL",
  },
  {
    id: "wow-005",
    title: "Dustline Rally",
    category: "Vehicles",
    type: "Vehicle course",
    difficulty: 2,
    players: "1–4 players",
    duration: "6–10 min",
    code: "WOV-375-664",
    description: "Take the turns, hit the ramps, and get comfortable handling vehicles across a dusty open course.",
    art: "art-track",
    image: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=960&q=80",
    imageAlt: "Rolling desert dunes",
    label: "VEHICLE DRILL",
  },
  {
    id: "wow-006",
    title: "Hilltop Holdout",
    category: "Squad",
    type: "Team tactics",
    difficulty: 3,
    players: "2–4 players",
    duration: "12–18 min",
    code: "WOS-821-390",
    description: "Work together to hold a small compound, rotate between positions, and defend against a coordinated push.",
    art: "art-squad",
    image: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=960&q=80",
    imageAlt: "Forest canopy and woodland terrain",
    label: "TEAM TACTICS",
  },
];

const grid = document.querySelector("#map-grid");
const searchInput = document.querySelector("#map-search");
const emptyState = document.querySelector("#empty-state");
const modal = document.querySelector("#map-modal");
const toast = document.querySelector("#toast");
const USERS_KEY = "dropzone-demo-users";
const SUBMISSIONS_KEY = "dropzone-demo-submissions";
const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
const submissions = JSON.parse(localStorage.getItem(SUBMISSIONS_KEY) || "[]");
let currentUserId = localStorage.getItem("dropzone-current-user");
let currentUser = users.find((user) => user.id === currentUserId) || null;
let activeCategory = "All";
let savedOnly = false;
let savedMaps = new Set(currentUser ? JSON.parse(localStorage.getItem(`dropzone-saved-${currentUser.id}`) || "[]") : []);
let authMode = "login";
let pendingActivationId = null;
let pendingSaveId = null;
let shareAfterLogin = false;
let toastTimeout;

if (currentUserId && !currentUser) {
  localStorage.removeItem("dropzone-current-user");
  currentUserId = null;
}

function persistUsers() {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function setCurrentUser(user) {
  currentUser = user;
  currentUserId = user ? user.id : null;
  if (user) {
    localStorage.setItem("dropzone-current-user", user.id);
    savedMaps = new Set(JSON.parse(localStorage.getItem(`dropzone-saved-${user.id}`) || "[]"));
    document.querySelector("#account-label").textContent = user.displayName;
    document.querySelector("#account-button").setAttribute("aria-label", `Account: ${user.displayName}`);
    document.querySelector(".avatar").textContent = user.displayName.slice(0, 1).toUpperCase();
  } else {
    localStorage.removeItem("dropzone-current-user");
    savedMaps = new Set();
    document.querySelector("#account-label").textContent = "Sign in";
    document.querySelector("#account-button").setAttribute("aria-label", "Sign in or create an account");
    document.querySelector(".avatar").textContent = "G";
  }
  document.querySelector("#saved-nav").classList.remove("active");
  savedOnly = false;
  renderMaps();
}

function showAuth() {
  document.querySelectorAll(".modal-backdrop").forEach((backdrop) => { backdrop.hidden = true; });
  modal.hidden = true;
  const authModal = document.querySelector("#auth-modal");
  authModal.hidden = false;
  setAuthMode("login");
  document.querySelector("#auth-email").focus();
}

function setAuthMode(mode) {
  authMode = mode;
  document.querySelectorAll("[data-auth-mode]").forEach((button) => button.classList.toggle("active", button.dataset.authMode === mode));
  document.querySelector("#display-name-field").hidden = mode !== "signup";
  document.querySelector("#auth-form").hidden = false;
  document.querySelector("#auth-switch").hidden = false;
  document.querySelector("#activation-step").hidden = true;
  document.querySelector("#auth-error").hidden = true;
  document.querySelector("#auth-title").textContent = mode === "signup" ? "Join the drop." : "Welcome back.";
  document.querySelector("#auth-intro").textContent = mode === "signup"
    ? "Create a local demo account to save maps and share your community picks."
    : "Sign in to save maps and share your community picks.";
  document.querySelector("#auth-submit").innerHTML = `${mode === "signup" ? "Create account" : "Log in"} <span>→</span>`;
}

function showActivation(user) {
  pendingActivationId = user.id;
  document.querySelector("#auth-form").hidden = true;
  document.querySelector("#auth-switch").hidden = true;
  document.querySelector("#activation-step").hidden = false;
  document.querySelector("#auth-error").hidden = true;
  document.querySelector("#auth-title").textContent = "Activate your account.";
  document.querySelector("#auth-intro").textContent = "Your account has been created.";
  document.querySelector("#activation-name").textContent = user.displayName;
}

async function hashPassword(password, salt) {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error("Secure password hashing isn't available in this browser. Open the demo in a modern browser.");
  }
  const key = await window.crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await window.crypto.subtle.deriveBits({
    name: "PBKDF2",
    salt: new TextEncoder().encode(salt),
    iterations: 120000,
    hash: "SHA-256",
  }, key, 256);
  return Array.from(new Uint8Array(bits), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function randomSalt() {
  const bytes = new Uint8Array(16);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function renderMaps() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = maps.filter((map) => {
    const matchesCategory = activeCategory === "All" || map.category === activeCategory;
    const matchesSearch = `${map.title} ${map.category} ${map.type} ${map.description}`.toLowerCase().includes(query);
    return matchesCategory && matchesSearch && (!savedOnly || savedMaps.has(map.id));
  });

  grid.innerHTML = filtered.map((map) => `
    <article class="map-card">
      <div class="card-art ${map.art}">
        <img src="${map.image}" alt="${map.imageAlt}" loading="lazy" decoding="async" />
        <span class="art-tag">${map.label}</span>
        <span class="art-number">DZ / ${map.id.slice(-3).toUpperCase()}</span>
        <button class="save-button ${savedMaps.has(map.id) ? "saved" : ""}" data-save="${map.id}" aria-label="${savedMaps.has(map.id) ? "Remove" : "Save"} ${map.title}" aria-pressed="${savedMaps.has(map.id)}">${savedMaps.has(map.id) ? "♥" : "♡"}</button>
      </div>
      <div class="card-body">
        <div class="card-meta"><span>${map.type}</span><span class="difficulty" aria-label="Difficulty ${map.difficulty} of 3">${[1, 2, 3].map((level) => `<i class="${level <= map.difficulty ? "on" : ""}"></i>`).join("")}</span></div>
        <h3>${map.title}</h3>
        <p>${map.description}</p>
        <div class="card-bottom"><span class="map-code">${map.code}</span><button class="view-map" data-view="${map.id}">View map <span>↗</span></button></div>
      </div>
    </article>
  `).join("");

  emptyState.hidden = filtered.length > 0;
  grid.hidden = filtered.length === 0;
  document.querySelector("#map-total").textContent = String(filtered.length).padStart(2, "0");
  document.querySelector("#results-label").textContent = savedOnly
    ? "YOUR SAVED MAPS"
    : activeCategory === "All" ? "SHOWING ALL MAPS" : `SHOWING ${activeCategory.toUpperCase()} MAPS`;
  document.querySelector("#clear-filters").hidden = !query && activeCategory === "All" && !savedOnly;
  document.querySelector("#saved-count").textContent = savedMaps.size;
}

function setCategory(category) {
  activeCategory = category;
  savedOnly = false;
  document.querySelectorAll("[data-category]").forEach((button) => {
    button.classList.toggle("active", button.dataset.category === category);
  });
  document.querySelector("#saved-nav").classList.remove("active");
  renderMaps();
}

function toggleSaved(id) {
  if (savedMaps.has(id)) savedMaps.delete(id);
  else savedMaps.add(id);
  localStorage.setItem(`dropzone-saved-${currentUser.id}`, JSON.stringify([...savedMaps]));
  renderMaps();
}

function openMap(id) {
  const map = maps.find((entry) => entry.id === id);
  if (!map) return;
  const modalArt = document.querySelector("#modal-art");
  modalArt.className = `modal-art ${map.art}`;
  modalArt.innerHTML = `<img src="${map.image}" alt="${map.imageAlt}" />`;
  document.querySelector("#modal-kicker").textContent = `${map.category} / ${map.type}`;
  document.querySelector("#modal-title").textContent = map.title;
  document.querySelector("#modal-description").textContent = map.description;
  document.querySelector("#modal-meta").innerHTML = `<span>${map.players}</span><span>${map.duration}</span><span>Difficulty ${map.difficulty} / 3</span>`;
  document.querySelector("#modal-code").textContent = map.code;
  modal.hidden = false;
  document.querySelector("#modal-close").focus();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("show"), 2200);
}

document.querySelectorAll("[data-category]").forEach((button) => {
  button.addEventListener("click", () => setCategory(button.dataset.category));
});

grid.addEventListener("click", (event) => {
  const saveButton = event.target.closest("[data-save]");
  const viewButton = event.target.closest("[data-view]");
  if (saveButton) {
    if (!currentUser) {
      pendingSaveId = saveButton.dataset.save;
      showAuth();
    } else {
      toggleSaved(saveButton.dataset.save);
    }
  }
  if (viewButton) openMap(viewButton.dataset.view);
});

searchInput.addEventListener("input", renderMaps);
document.querySelector("#clear-filters").addEventListener("click", clearFilters);
document.querySelector("#empty-clear").addEventListener("click", clearFilters);

function clearFilters() {
  searchInput.value = "";
  setCategory("All");
}

document.querySelector("#saved-nav").addEventListener("click", () => {
  if (!currentUser) {
    showAuth();
    return;
  }
  savedOnly = !savedOnly;
  activeCategory = "All";
  document.querySelectorAll("[data-category]").forEach((button) => button.classList.toggle("active", button.dataset.category === "All"));
  document.querySelector("#saved-nav").classList.toggle("active", savedOnly);
  renderMaps();
});

document.querySelector("#modal-close").addEventListener("click", () => { modal.hidden = true; });
modal.addEventListener("click", (event) => { if (event.target === modal) modal.hidden = true; });
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    document.querySelectorAll(".modal-backdrop").forEach((backdrop) => { backdrop.hidden = true; });
    pendingSaveId = null;
    shareAfterLogin = false;
  }
  if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    searchInput.focus();
  }
});

document.querySelector("#account-button").addEventListener("click", () => {
  if (!currentUser) {
    showAuth();
    return;
  }
  document.querySelectorAll(".modal-backdrop").forEach((backdrop) => { backdrop.hidden = true; });
  const ownSubmissions = submissions.filter((submission) => submission.userId === currentUser.id);
  document.querySelector("#profile-email").textContent = `${currentUser.displayName} · ${currentUser.email}`;
  document.querySelector("#profile-saved").textContent = savedMaps.size;
  document.querySelector("#profile-submissions").textContent = ownSubmissions.filter((submission) => submission.status === "Pending review").length;
  const list = document.querySelector("#submission-list");
  list.replaceChildren();
  if (ownSubmissions.length === 0) {
    const empty = document.createElement("p");
    empty.className = "form-intro";
    empty.textContent = "No map submissions yet. Share a helpful practice map to get started.";
    list.append(empty);
  } else {
    ownSubmissions.slice().reverse().forEach((submission) => {
      const item = document.createElement("div");
      item.className = "submission-item";
      const details = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = submission.title;
      const meta = document.createElement("span");
      meta.textContent = `${submission.category} · ${submission.code}`;
      const status = document.createElement("span");
      status.className = "submission-status";
      status.textContent = submission.status;
      details.append(title, meta);
      item.append(details, status);
      list.append(item);
    });
  }
  document.querySelector("#profile-modal").hidden = false;
});

document.querySelector("#logout-button").addEventListener("click", () => {
  setCurrentUser(null);
  document.querySelector("#profile-modal").hidden = true;
  showToast("Logged out");
});

document.querySelectorAll("[data-auth-mode]").forEach((button) => {
  button.addEventListener("click", () => setAuthMode(button.dataset.authMode));
});

document.querySelector("#auth-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const error = document.querySelector("#auth-error");
  error.hidden = true;
  const email = document.querySelector("#auth-email").value.trim().toLowerCase();
  const password = document.querySelector("#auth-password").value;
  try {
    if (authMode === "signup") {
      const displayName = document.querySelector("#display-name").value.trim();
      if (users.some((user) => user.email === email)) {
        throw new Error("An account with this email already exists. Log in instead.");
      }
      const salt = randomSalt();
      const user = {
        id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        email,
        displayName,
        salt,
        passwordHash: await hashPassword(password, salt),
        activated: false,
      };
      users.push(user);
      persistUsers();
      showActivation(user);
      return;
    }
    const user = users.find((entry) => entry.email === email);
    if (!user || await hashPassword(password, user.salt) !== user.passwordHash) {
      throw new Error("Email or password doesn't match a local demo account.");
    }
    if (!user.activated) {
      showActivation(user);
      return;
    }
    setCurrentUser(user);
    document.querySelector("#auth-modal").hidden = true;
    finishLogin();
  } catch (authError) {
    error.textContent = authError.message;
    error.hidden = false;
  }
});

function finishLogin() {
  if (pendingSaveId) {
    if (!savedMaps.has(pendingSaveId)) savedMaps.add(pendingSaveId);
    localStorage.setItem(`dropzone-saved-${currentUser.id}`, JSON.stringify([...savedMaps]));
    pendingSaveId = null;
  }
  renderMaps();
  if (shareAfterLogin) {
    shareAfterLogin = false;
    document.querySelector("#share-modal").hidden = false;
    return;
  }
  showToast(`Welcome, ${currentUser.displayName}`);
}

document.querySelector("#activate-account").addEventListener("click", () => {
  const user = users.find((entry) => entry.id === pendingActivationId);
  if (!user) {
    document.querySelector("#auth-error").textContent = "This activation request has expired. Please create your account again.";
    document.querySelector("#auth-error").hidden = false;
    return;
  }
  user.activated = true;
  persistUsers();
  pendingActivationId = null;
  setCurrentUser(user);
  document.querySelector("#auth-modal").hidden = true;
  finishLogin();
});

document.querySelector("#share-map-button").addEventListener("click", () => {
  if (!currentUser) {
    shareAfterLogin = true;
    showAuth();
    return;
  }
  document.querySelectorAll(".modal-backdrop").forEach((backdrop) => { backdrop.hidden = true; });
  document.querySelector("#share-modal").hidden = false;
});

document.querySelector("#share-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!currentUser) {
    shareAfterLogin = true;
    showAuth();
    return;
  }
  const form = event.currentTarget;
  const formData = new FormData(form);
  const submission = {
    id: `submission-${Date.now()}`,
    userId: currentUser.id,
    title: formData.get("title").trim(),
    code: formData.get("code").trim().toUpperCase(),
    category: formData.get("category"),
    description: formData.get("description").trim(),
    status: "Pending review",
    createdAt: new Date().toISOString(),
  };
  submissions.push(submission);
  localStorage.setItem(SUBMISSIONS_KEY, JSON.stringify(submissions));
  form.reset();
  document.querySelector("#share-modal").hidden = true;
  showToast("Map submitted for review");
});

document.querySelectorAll("[data-close-modal]").forEach((button) => {
  button.addEventListener("click", () => {
    const backdrop = button.closest(".modal-backdrop");
    backdrop.hidden = true;
    if (backdrop.id === "auth-modal") {
      pendingSaveId = null;
      shareAfterLogin = false;
    }
  });
});
document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
  backdrop.addEventListener("click", (event) => {
    if (event.target !== backdrop) return;
    backdrop.hidden = true;
    if (backdrop.id === "auth-modal") {
      pendingSaveId = null;
      shareAfterLogin = false;
    }
  });
});

document.querySelector("#copy-code").addEventListener("click", async () => {
  const code = document.querySelector("#modal-code").textContent;
  try {
    await navigator.clipboard.writeText(code);
    showToast("Map code copied");
  } catch {
    showToast(`Map code: ${code}`);
  }
});

if (currentUser) setCurrentUser(currentUser);
else renderMaps();
