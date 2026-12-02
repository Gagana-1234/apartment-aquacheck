const residents = [
  { name: "Priya Sharma", flat: "B-204", type: "Owner", phone: "+91 98765 43210", status: "Occupied", email: "priya.sharma@email.com" },
  { name: "Rahul Verma", flat: "A-102", type: "Tenant", phone: "+91 98201 76543", status: "Occupied", email: "rahul.verma@email.com" },
  { name: "Ananya Iyer", flat: "C-110", type: "Owner", phone: "+91 99876 12345", status: "Occupied", email: "ananya.iyer@email.com" },
  { name: "Vikram Patel", flat: "D-305", type: "Tenant", phone: "+91 98111 22233", status: "Occupied", email: "vikram.patel@email.com" },
  { name: "Meera Nair", flat: "A-408", type: "Owner", phone: "+91 98989 45678", status: "Vacant", email: "meera.nair@email.com" },
];

const visitors = [
  { name: "Amit Joshi", purpose: "Guest", flat: "A-102", time: "10:42 AM", approval: "Approved", status: "Checked in" },
  { name: "Swiggy Delivery", purpose: "Delivery", flat: "B-204", time: "10:28 AM", approval: "Approved", status: "Checked in" },
  { name: "Karan Malhotra", purpose: "Guest", flat: "C-110", time: "09:56 AM", approval: "Approved", status: "Checked out" },
  { name: "BlueDart Courier", purpose: "Delivery", flat: "D-305", time: "09:32 AM", approval: "Pending", status: "Awaiting approval" },
];

const securityAlerts = [
  { title: "Unauthorized Entry Attempt", detail: "North gate · 10:34 AM", level: "critical", label: "Critical" },
  { title: "Fire Alarm Test Scheduled", detail: "Tomorrow · 11:00 AM", level: "warning", label: "Scheduled" },
  { title: "CCTV Camera Offline", detail: "Parking level B2 · 9:18 AM", level: "warning", label: "Action needed" },
  { title: "Emergency Exit Inspection Due", detail: "Block C · May 22", level: "info", label: "Upcoming" },
];

const blockDetails = {
  A: { flats: 60, occupied: 56, vacant: 4, residents: 102, tickets: 3, collection: "₹2,80,000" },
  B: { flats: 70, occupied: 65, vacant: 5, residents: 124, tickets: 4, collection: "₹3,25,000" },
  C: { flats: 50, occupied: 47, vacant: 3, residents: 89, tickets: 2, collection: "₹2,35,000" },
  D: { flats: 70, occupied: 64, vacant: 6, residents: 117, tickets: 3, collection: "₹3,10,000" },
};

const byId = (id) => document.getElementById(id);
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[char]));

function initials(name) {
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

function renderResidents(query = "") {
  const rows = byId("resident-rows");
  const normalized = query.trim().toLowerCase();
  const matches = residents.filter((resident) =>
    [resident.name, resident.flat, resident.type, resident.phone, resident.status]
      .some((value) => value.toLowerCase().includes(normalized))
  );
  rows.innerHTML = matches.map((resident) => {
    const index = residents.indexOf(resident);
    const statusClass = resident.status === "Vacant" ? "vacant" : "";
    return `<tr>
      <td><span class="resident-name"><span class="resident-avatar">${escapeHTML(initials(resident.name))}</span><span><strong>${escapeHTML(resident.name)}</strong><small>${escapeHTML(resident.email)}</small></span></span></td>
      <td data-label="Flat number" class="flat-number">${escapeHTML(resident.flat)}</td>
      <td data-label="Resident type"><span class="resident-type">${escapeHTML(resident.type)}</span></td>
      <td data-label="Contact number">${escapeHTML(resident.phone)}</td>
      <td data-label="Occupancy"><span class="occupancy-tag ${statusClass}">${escapeHTML(resident.status)}</span></td>
      <td data-label="Actions"><span class="row-actions"><button class="row-action edit-resident" data-index="${index}" aria-label="Edit ${escapeHTML(resident.name)}"><svg><use href="#i-settings"/></svg></button><button class="row-action delete delete-resident" data-index="${index}" aria-label="Delete ${escapeHTML(resident.name)}"><svg><use href="#i-close"/></svg></button></span></td>
    </tr>`;
  }).join("");
  byId("resident-count").textContent = normalized
    ? `Showing ${matches.length} matching residents`
    : `Showing ${residents.length} of 232 residents`;
}

function renderVisitors() {
  byId("visitor-rows").innerHTML = visitors.map((visitor, index) => {
    const checkedOut = visitor.status === "Checked out";
    const awaitingApproval = visitor.approval === "Pending";
    return `<tr>
      <td><span class="visitor-name"><span class="visitor-avatar">${escapeHTML(initials(visitor.name))}</span>${escapeHTML(visitor.name)}</span></td>
      <td>${escapeHTML(visitor.purpose)}</td><td>${escapeHTML(visitor.flat)}</td><td>${escapeHTML(visitor.time)}</td>
      <td><span class="approval-state ${awaitingApproval ? "approval-pending" : ""}">${escapeHTML(visitor.approval)}</span></td>
      <td><span class="visitor-state ${checkedOut ? "checked-out" : awaitingApproval ? "awaiting" : ""}">${escapeHTML(visitor.status)}</span></td>
      <td><button class="visitor-action visitor-action-button" data-index="${index}" data-action="${awaitingApproval ? "approve" : "checkout"}" ${checkedOut ? "disabled" : ""}>${checkedOut ? "Done" : awaitingApproval ? "Approve" : "Check out"}</button></td>
    </tr>`;
  }).join("");
}

function renderAlerts() {
  byId("security-alerts").innerHTML = securityAlerts.map((alert) =>
    `<article class="alert-row"><span class="alert-indicator ${alert.level}"></span><div class="alert-copy"><strong>${escapeHTML(alert.title)}</strong><small>${escapeHTML(alert.detail)}</small></div><span class="alert-label ${alert.level}">${escapeHTML(alert.label)}</span></article>`
  ).join("");
}

function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  byId("toast-region").appendChild(toast);
  window.setTimeout(() => toast.remove(), 3200);
}

function openModal(title, subtitle, body, submitLabel, onSubmit) {
  const backdrop = byId("modal-backdrop");
  const content = byId("modal-content");
  content.innerHTML = `<h2 id="modal-title">${escapeHTML(title)}</h2><p class="modal-subtitle">${escapeHTML(subtitle)}</p>${body}<div class="modal-actions"><button type="button" class="button button-outline" id="cancel-modal">Cancel</button><button type="button" class="button button-primary" id="modal-submit">${escapeHTML(submitLabel)}</button></div>`;
  backdrop.hidden = false;
  const form = byId("modal-form");
  byId("modal-submit").addEventListener("click", () => {
    if (form) {
      if (form.reportValidity()) onSubmit(new FormData(form));
    } else {
      onSubmit(new FormData());
    }
  });
  if (form) {
    form.addEventListener("submit", (event) => event.preventDefault());
    form.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && event.target.tagName !== "SELECT") {
        event.preventDefault();
        byId("modal-submit").click();
      }
    });
  }
  const cancel = byId("cancel-modal");
  if (cancel) cancel.addEventListener("click", closeModal);
  const firstInput = content.querySelector("input, select");
  if (firstInput) firstInput.focus();
}

function closeModal() {
  byId("modal-backdrop").hidden = true;
}

function residentForm(resident = {}) {
  return `<form id="modal-form" class="form-grid">
    <label class="form-field">Resident name<input name="name" required maxlength="60" value="${escapeHTML(resident.name || "")}" placeholder="Full name"/></label>
    <label class="form-field">Flat number<input name="flat" required maxlength="12" value="${escapeHTML(resident.flat || "")}" placeholder="A-101"/></label>
    <label class="form-field">Resident type<select name="type"><option ${resident.type === "Owner" ? "selected" : ""}>Owner</option><option ${resident.type === "Tenant" ? "selected" : ""}>Tenant</option></select></label>
    <label class="form-field">Occupancy status<select name="status"><option ${resident.status !== "Vacant" ? "selected" : ""}>Occupied</option><option ${resident.status === "Vacant" ? "selected" : ""}>Vacant</option></select></label>
    <label class="form-field full">Contact number<input name="phone" required maxlength="20" value="${escapeHTML(resident.phone || "")}" placeholder="+91 98765 43210"/></label>
    <label class="form-field full">Email address<input name="email" type="email" required maxlength="80" value="${escapeHTML(resident.email || "")}" placeholder="resident@email.com"/></label>
  </form>`;
}

function addResident() {
  openModal("Add resident", "Add a new resident to the community directory.", residentForm(), "Add resident", (formData) => {
    residents.unshift(Object.fromEntries(formData.entries()));
    renderResidents(byId("resident-search").value);
    closeModal();
    showToast("Resident added to the community directory.");
  });
}

function editResident(index) {
  const resident = residents[index];
  if (!resident) return;
  openModal("Edit resident", "Update the resident's community details.", residentForm(resident), "Save changes", (formData) => {
    residents[index] = Object.fromEntries(formData.entries());
    renderResidents(byId("resident-search").value);
    closeModal();
    showToast("Resident details updated.");
  });
}

function createTicket() {
  const form = `<form id="modal-form" class="form-grid">
    <label class="form-field full">Issue title<input name="title" required maxlength="70" placeholder="e.g. Common area lighting"/></label>
    <label class="form-field">Apartment / location<input name="location" required maxlength="30" placeholder="Block A · Flat 101"/></label>
    <label class="form-field">Priority<select name="priority"><option>Low</option><option selected>Medium</option><option>High</option></select></label>
    <label class="form-field full">Assign technician<select name="technician"><option>Unassigned</option><option>Rakesh Kumar</option><option>Mohan Electric</option><option>Facilities Team</option></select></label>
  </form>`;
  openModal("Create maintenance ticket", "Describe the issue and assign it to your maintenance team.", form, "Create ticket", (data) => {
    const title = escapeHTML(data.get("title"));
    const location = escapeHTML(data.get("location"));
    const priority = String(data.get("priority")).toLowerCase();
    const technician = escapeHTML(data.get("technician"));
    const row = document.createElement("article");
    row.className = "ticket-row";
    row.innerHTML = `<span class="ticket-symbol ticket-blue"><svg><use href="#i-wrench"/></svg></span><div class="ticket-copy"><strong>${title} <small>• ${location}</small></strong><span>Assigned to ${technician}</span></div><span class="priority-pill ${priority}">${priority[0].toUpperCase() + priority.slice(1)}</span><span class="status-pill pending">Pending</span>`;
    byId("ticket-list").prepend(row);
    closeModal();
    showToast("Maintenance ticket created.");
  });
}

function visitorCheckin() {
  const form = `<form id="modal-form" class="form-grid">
    <label class="form-field full">Visitor name<input name="name" required maxlength="60" placeholder="Full name or delivery service"/></label>
    <label class="form-field">Purpose<select name="purpose"><option>Guest</option><option>Delivery</option><option>Service</option></select></label>
    <label class="form-field">Visiting flat<input name="flat" required maxlength="12" placeholder="A-101"/></label>
    <label class="form-field full">Approval status<select name="approval"><option>Approved</option><option>Pending</option></select></label>
  </form>`;
  openModal("Visitor check-in", "Register a visitor or delivery at the community gate.", form, "Check in visitor", (data) => {
    const approval = data.get("approval");
    visitors.unshift({ name: data.get("name"), purpose: data.get("purpose"), flat: data.get("flat"), time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), approval, status: approval === "Pending" ? "Awaiting approval" : "Checked in" });
    renderVisitors();
    closeModal();
    showToast("Visitor checked in successfully.");
  });
}

function showBlockDetails(block) {
  const stats = blockDetails[block];
  openModal(`Block ${block} overview`, `${stats.flats} apartments · Serenity Heights`, `<div class="block-detail-grid">
    <div class="detail-stat"><span>Total apartments</span><strong>${stats.flats}</strong></div>
    <div class="detail-stat"><span>Occupied units</span><strong>${stats.occupied}</strong></div>
    <div class="detail-stat"><span>Vacant units</span><strong>${stats.vacant}</strong></div>
    <div class="detail-stat"><span>Active residents</span><strong>${stats.residents}</strong></div>
    <div class="detail-stat"><span>Open tickets</span><strong>${stats.tickets}</strong></div>
    <div class="detail-stat"><span>Monthly collection</span><strong style="font-size:15px">${stats.collection}</strong></div>
  </div><div class="modal-note">Occupancy is ${Math.round(stats.occupied / stats.flats * 100)}%. Contact the community office for apartment-level availability.</div>`, "Done", closeModal);
}

const chartData = {
  occupancy: { label: "Occupancy rate", summary: "92.8%", values: [88, 89, 90, 91, 91, 92.8], color: "#5487f2", type: "line" },
  maintenance: { label: "Maintenance tickets", summary: "48 resolved", values: [34, 41, 38, 45, 43, 48], color: "#f0ac48", type: "bar" },
  utilities: { label: "Utility consumption", summary: "78%", values: [86, 82, 84, 79, 81, 78], color: "#35bc95", type: "line" },
};
const revenueConfig = { label: "Revenue collection", values: [8.4, 9.2, 8.8, 10.1, 11.5, 12.5], color: "#4b82ed", type: "bar" };
let analyticsChart;
let revenueChart;

function makeChart(id, config) {
  const canvas = byId(id);
  if (!canvas || !window.Chart) return null;
  const context = canvas.getContext("2d");
  const isLight = document.body.classList.contains("light-theme");
  const axisColor = isLight ? "#718096" : "#8291a5";
  const gridColor = isLight ? "rgba(44,63,89,.10)" : "rgba(148,163,184,.08)";
  const gradient = context.createLinearGradient(0, 0, 0, canvas.height || 180);
  gradient.addColorStop(0, config.color + "44");
  gradient.addColorStop(1, config.color + "00");
  return new Chart(context, {
    type: config.type,
    data: {
      labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
      datasets: [{
        label: config.label,
        data: config.values,
        borderColor: config.color,
        backgroundColor: config.type === "bar" ? config.color + "99" : gradient,
        borderWidth: 2,
        pointRadius: config.type === "bar" ? 0 : 3,
        pointHoverRadius: 5,
        pointBackgroundColor: config.color,
        pointBorderWidth: 0,
        tension: .38,
        fill: config.type === "line",
        borderRadius: config.type === "bar" ? 5 : 0,
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { intersect: false, mode: "index" },
      plugins: {
        legend: { display: false },
        tooltip: { backgroundColor: isLight ? "#ffffff" : "#111b2b", titleColor: isLight ? "#26364b" : "#dce6f4", bodyColor: isLight ? "#526174" : "#b9c6d7", padding: 10, displayColors: false },
      },
      scales: {
        x: { grid: { display: false }, border: { display: false }, ticks: { color: axisColor, font: { size: 9 } } },
        y: { min: config.label === "Occupancy rate" || config.label === "Utility consumption" ? 50 : 0, max: config.label === "Occupancy rate" || config.label === "Utility consumption" ? 100 : undefined, grid: { color: gridColor }, border: { display: false }, ticks: { color: axisColor, font: { size: 8 }, maxTicksLimit: 5 } },
      },
    },
  });
}

function updateAnalytics(name) {
  const config = chartData[name];
  byId("analytics-legend-label").textContent = config.label;
  byId("analytics-summary").textContent = config.summary;
  document.querySelectorAll(".analytics-tab").forEach((tab) => tab.classList.toggle("active", tab.dataset.chart === name));
  if (!window.Chart) return;
  if (analyticsChart) analyticsChart.destroy();
  analyticsChart = makeChart("analytics-chart", config);
}

function updateChartsForTheme() {
  const activeTab = document.querySelector(".analytics-tab.active");
  updateAnalytics(activeTab ? activeTab.dataset.chart : "occupancy");
  if (revenueChart) revenueChart.destroy();
  revenueChart = makeChart("revenue-chart", revenueConfig);
  if (revenueChart) revenueChart.data.datasets[0].label = "Revenue (₹ lakh)";
}

function exportSummary() {
  const summary = [
    "AquaCheck Community Summary",
    "Community: Serenity Heights",
    "Total Apartments: 250",
    "Occupied Units: 232",
    "Open Maintenance Tickets: 12",
    "Security Alerts: 3",
    "Monthly Maintenance Collection: INR 12,50,000",
    "Utility Consumption: 78%",
  ].join("\n");
  const blob = new Blob([summary], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "aquacheck-community-summary.txt";
  link.click();
  URL.revokeObjectURL(url);
  showToast("Community summary exported.");
}

function downloadReceipt() {
  const receipt = ["AquaCheck — Maintenance Collection Receipt", "Serenity Heights Community", "Period: May 2025", "Amount collected: ₹12,50,000", "Collection rate: 91%", "Thank you."].join("\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([receipt], { type: "text/plain;charset=utf-8" }));
  link.download = "aquacheck-collection-receipt.txt";
  link.click();
  URL.revokeObjectURL(link.href);
  showToast("Receipt downloaded.");
}

function init() {
  const date = new Date();
  byId("today-date").textContent = date.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  renderResidents();
  renderVisitors();
  renderAlerts();

  byId("resident-search").addEventListener("input", (event) => renderResidents(event.target.value));
  byId("add-resident").addEventListener("click", addResident);
  byId("resident-rows").addEventListener("click", (event) => {
    const edit = event.target.closest(".edit-resident");
    const remove = event.target.closest(".delete-resident");
    if (edit) editResident(Number(edit.dataset.index));
    if (remove) {
      const index = Number(remove.dataset.index);
      if (residents[index] && window.confirm(`Remove ${residents[index].name} from the resident directory?`)) {
        const [deleted] = residents.splice(index, 1);
        renderResidents(byId("resident-search").value);
        showToast(`${deleted.name} removed from the directory.`);
      }
    }
  });
  document.querySelectorAll(".block-card").forEach((button) => button.addEventListener("click", () => showBlockDetails(button.dataset.block)));
  byId("create-ticket").addEventListener("click", createTicket);
  byId("visitor-checkin").addEventListener("click", visitorCheckin);
  byId("visitor-rows").addEventListener("click", (event) => {
    const button = event.target.closest(".visitor-action-button");
    if (!button || button.disabled) return;
    const visitor = visitors[Number(button.dataset.index)];
    if (button.dataset.action === "approve") {
      visitor.approval = "Approved";
      visitor.status = "Checked in";
      showToast("Visitor approved and checked in.");
    } else {
      visitor.status = "Checked out";
      showToast("Visitor checked out.");
    }
    renderVisitors();
  });
  byId("delivery-toggle").addEventListener("click", () => {
    const deliveries = visitors.filter((visitor) => visitor.purpose === "Delivery");
    showToast(`${deliveries.length} delivery visits today · ${deliveries.filter((visitor) => visitor.status === "Checked in").length} still on premises.`);
  });
  byId("due-button").addEventListener("click", () => showToast("18 residents have outstanding maintenance dues."));
  byId("export-summary").addEventListener("click", exportSummary);
  byId("download-receipt").addEventListener("click", downloadReceipt);
  byId("support-button").addEventListener("click", () => showToast("Community support: support@aquacheck.example · +91 80 4567 8900"));
  byId("parking-manage").addEventListener("click", () => showToast("Parking management is up to date. 34 spaces are currently available."));

  byId("theme-toggle").addEventListener("click", () => {
    document.body.classList.toggle("light-theme");
    const isLight = document.body.classList.contains("light-theme");
    byId("theme-toggle").setAttribute("aria-label", isLight ? "Toggle dark theme" : "Toggle light theme");
    byId("theme-toggle").querySelector("use").setAttribute("href", isLight ? "#i-moon" : "#i-sun");
    updateChartsForTheme();
  });
  byId("notification-button").addEventListener("click", (event) => {
    event.stopPropagation();
    byId("notification-popover").classList.toggle("is-open");
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".notification-wrap")) byId("notification-popover").classList.remove("is-open");
  });

  const sidebar = byId("sidebar");
  const scrim = byId("mobile-scrim");
  const closeSidebar = () => {
    sidebar.classList.remove("is-open");
    scrim.classList.remove("is-visible");
  };
  byId("menu-button").addEventListener("click", () => {
    sidebar.classList.add("is-open");
    scrim.classList.add("is-visible");
  });
  scrim.addEventListener("click", closeSidebar);
  sidebar.querySelectorAll(".nav-link").forEach((link) => link.addEventListener("click", () => {
    sidebar.querySelectorAll(".nav-link").forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
    closeSidebar();
  }));
  document.querySelectorAll(".analytics-tab").forEach((tab) => tab.addEventListener("click", () => updateAnalytics(tab.dataset.chart)));

  const globalSearch = byId("global-search");
  globalSearch.addEventListener("input", () => {
    const query = globalSearch.value.trim();
    if (query) {
      byId("resident-search").value = query;
      renderResidents(query);
      byId("residents").scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      byId("resident-search").value = "";
      renderResidents();
    }
  });
  document.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      globalSearch.focus();
    }
    if (event.key === "Escape") {
      closeModal();
      closeSidebar();
      byId("notification-popover").classList.remove("is-open");
    }
  });
  byId("modal-close").addEventListener("click", closeModal);
  byId("modal-backdrop").addEventListener("click", (event) => {
    if (event.target === byId("modal-backdrop")) closeModal();
  });
  updateAnalytics("occupancy");
  revenueChart = makeChart("revenue-chart", revenueConfig);
  if (revenueChart) revenueChart.data.datasets[0].label = "Revenue (₹ lakh)";
}

init();
