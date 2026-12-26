"use strict";
const archiveCards = Array.from(document.querySelectorAll("[data-project-group]"));
const archiveFilters = Array.from(document.querySelectorAll("[data-archive-filter]"));
const archiveSearch = document.querySelector("#archive-search");
let archiveCategory = "All";
function filterArchive() {
  const query = archiveSearch.value.trim().toLowerCase();
  let count = 0;
  for (const card of archiveCards) {
    const show = (archiveCategory === "All" || card.dataset.projectGroup === archiveCategory) &&
      card.dataset.projectSearch.toLowerCase().includes(query);
    card.hidden = !show;
    if (show) count++;
  }
  document.querySelector("#archive-status").textContent = count + (count === 1 ? " project" : " projects");
  document.querySelector("#archive-empty").hidden = count !== 0;
}
for (const button of archiveFilters) {
  button.addEventListener("click", () => {
    archiveCategory = button.dataset.archiveFilter;
    archiveFilters.forEach(b => b.setAttribute("aria-pressed", String(b === button)));
    filterArchive();
  });
}
archiveSearch.addEventListener("input", filterArchive);

const certGrid = document.querySelector("#cert-grid");
const certStatus = document.querySelector("#cert-status");
const certControls = document.querySelector("#cert-controls");
const certSearch = document.querySelector("#cert-search");
const certCategory = document.querySelector("#cert-category");
const certDialog = document.querySelector("#certificate-dialog");
const certView = document.querySelector("#credential-view");
const certZoom = document.querySelector("#cert-zoom");
let credentials = [], visibleCredentials = [], currentCredential = 0, returnFocus = null;
const images = /\.(png|jpe?g|webp)$/i;
function safeDocument(path) {
  if (typeof path !== "string" || !/^assets\/certificates\/[a-zA-Z0-9_.\/-]+$/.test(path) || path.includes("..")) return null;
  return /\.(pdf|png|jpe?g|webp)$/i.test(path) ? path : null;
}
function safeVerification(value) {
  try { const u = new URL(value); return u.protocol === "https:" ? u.href : null; } catch { return null; }
}
function normalizedCredential(item) {
  if (!item || typeof item.title !== "string" || !item.title.trim() || typeof item.issuingOrganization !== "string" || !item.issuingOrganization.trim()) return null;
  const path = safeDocument(item.documentPath);
  if (!path) return null;
  return {title:item.title, issuer:item.issuingOrganization, date:typeof item.issuedDate === "string" ? item.issuedDate : "", category:typeof item.category === "string" && item.category ? item.category : "Other", path, thumbnail:safeDocument(item.thumbnailPath), verify:safeVerification(item.credentialUrl)};
}
function renderCredentials() {
  const query = certSearch.value.trim().toLowerCase();
  const group = certCategory.value;
  visibleCredentials = credentials.filter(c => (!group || c.category === group) && [c.title,c.issuer,c.category,c.date].join(" ").toLowerCase().includes(query));
  certGrid.replaceChildren();
  certStatus.textContent = credentials.length === 0 ? "Certificate documents will appear here once added." : visibleCredentials.length === 0 ? "No certificates match this search." : visibleCredentials.length + (visibleCredentials.length === 1 ? " certificate" : " certificates");
  visibleCredentials.forEach((c, i) => {
    const button = document.createElement("button");
    button.type = "button"; button.className = "credential-card";
    const thumbnail = c.thumbnail && images.test(c.thumbnail) ? c.thumbnail : images.test(c.path) ? c.path : null;
    if (thumbnail) {
      const img = document.createElement("img"); img.src = thumbnail; img.alt = ""; img.loading = "lazy"; img.className = "credential-thumb"; button.append(img);
    } else {
      const fallback = document.createElement("span"); fallback.className = "credential-placeholder"; fallback.textContent = "PDF"; fallback.setAttribute("aria-hidden","true"); button.append(fallback);
    }
    const title = document.createElement("h3"); title.textContent = c.title;
    const issuer = document.createElement("p"); issuer.textContent = [c.issuer,c.date].filter(Boolean).join(" · ");
    button.append(title,issuer);
    button.addEventListener("click", () => { returnFocus = button; openCredential(i); certDialog.showModal(); });
    certGrid.append(button);
  });
}
function openCredential(index) {
  const c = visibleCredentials[index];
  if (!c) return;
  currentCredential = index;
  document.querySelector("#credential-title").textContent = c.title;
  document.querySelector("#credential-issuer").textContent = c.issuer;
  document.querySelector("#credential-date").textContent = [c.date,c.category].filter(Boolean).join(" · ");
  certView.replaceChildren(); certView.classList.remove("zoomed");
  certZoom.hidden = !images.test(c.path); certZoom.setAttribute("aria-pressed","false"); certZoom.textContent = "Zoom image";
  const element = document.createElement(images.test(c.path) ? "img" : "iframe");
  if (element.tagName === "IMG") element.alt = c.title; else element.title = c.title + " PDF preview";
  element.src = c.path; certView.append(element);
  document.querySelector("#cert-open").href = c.path;
  document.querySelector("#cert-download").href = c.path;
  const verify = document.querySelector("#cert-verify"); verify.hidden = !c.verify;
  if (c.verify) verify.href = c.verify; else verify.removeAttribute("href");
  document.querySelector("#cert-prev").disabled = index === 0;
  document.querySelector("#cert-next").disabled = index === visibleCredentials.length - 1;
}
certSearch.addEventListener("input", renderCredentials);
certCategory.addEventListener("change", renderCredentials);
document.querySelector("#cert-prev").addEventListener("click", () => openCredential(currentCredential-1));
document.querySelector("#cert-next").addEventListener("click", () => openCredential(currentCredential+1));
certZoom.addEventListener("click", () => { const active = certView.classList.toggle("zoomed"); certZoom.setAttribute("aria-pressed",String(active)); certZoom.textContent = active ? "Reset zoom" : "Zoom image"; });
certDialog.addEventListener("close", () => { certView.replaceChildren(); returnFocus?.focus(); returnFocus = null; });
fetch("data/certificates.json").then(response => {
  if (!response.ok) throw new Error("Credential manifest unavailable");
  return response.json();
}).then(items => {
  if (!Array.isArray(items)) throw new Error("Invalid credential manifest");
  credentials = items.map(normalizedCredential).filter(Boolean);
  for (const category of [...new Set(credentials.map(c => c.category))].sort()) {
    const option = document.createElement("option"); option.value = category; option.textContent = category; certCategory.append(option);
  }
  certControls.hidden = !credentials.length;
  renderCredentials();
}).catch(() => { certStatus.textContent = "Certificate gallery could not be loaded. Please try again later."; });
