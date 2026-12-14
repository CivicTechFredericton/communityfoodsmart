const SAMPLE_ORDERS = [
  // Christ Church
  {
    id: "CFS-1041",
    distributorId: "christ-church",
    name: "Sarah MacDonald",
    phone: "(506) 555-0114",
    interacRef: "C1A9823410",
    transferDate: "2026-12-03",
    bags: 2,
    pickupSlot: "1:00 PM – 2:30 PM",
    paymentStatus: "Paid",
    pickupStatus: "Yet to pickup"
  },
  {
    id: "CFS-1042",
    distributorId: "christ-church",
    name: "David Arsenault",
    phone: "(506) 555-0188",
    interacRef: "C1A9824902",
    transferDate: "2026-12-05",
    bags: 1,
    pickupSlot: "2:30 PM – 4:00 PM",
    paymentStatus: "Paid",
    pickupStatus: "Yet to pickup"
  },
  {
    id: "CFS-1043",
    distributorId: "christ-church",
    name: "Priya Nair",
    phone: "(506) 555-0139",
    interacRef: "C1A9826115",
    transferDate: "2026-12-07",
    bags: 2,
    pickupSlot: "4:00 PM – 5:30 PM",
    paymentStatus: "Paid",
    pickupStatus: "Not picked up"
  },
  {
    id: "CFS-1044",
    distributorId: "christ-church",
    name: "Claire Gallant",
    phone: "(506) 555-0172",
    interacRef: "C1A9827804",
    transferDate: "2026-12-08",
    bags: 1,
    pickupSlot: "1:00 PM – 2:30 PM",
    paymentStatus: "Paid",
    pickupStatus: "Yet to pickup"
  },
  {
    id: "CFS-1045",
    distributorId: "christ-church",
    name: "Marcus LeBlanc",
    phone: "(506) 555-0195",
    interacRef: "C1A9829033",
    transferDate: "2026-12-09",
    bags: 2,
    pickupSlot: "2:30 PM – 4:00 PM",
    paymentStatus: "Paid",
    pickupStatus: "Not picked up"
  },

  // MCAF
  {
    id: "CFS-2011",
    distributorId: "mcaf",
    name: "Amina Hassan",
    phone: "(506) 555-0210",
    interacRef: "M4B7731201",
    transferDate: "2026-12-04",
    bags: 2,
    pickupSlot: "12:30 PM – 2:00 PM",
    paymentStatus: "Paid",
    pickupStatus: "Yet to pickup"
  },
  {
    id: "CFS-2012",
    distributorId: "mcaf",
    name: "Carlos Mendoza",
    phone: "(506) 555-0244",
    interacRef: "M4B7732840",
    transferDate: "2026-12-06",
    bags: 1,
    pickupSlot: "2:00 PM – 4:00 PM",
    paymentStatus: "Paid",
    pickupStatus: "Not picked up"
  },
  {
    id: "CFS-2013",
    distributorId: "mcaf",
    name: "Linh Nguyen",
    phone: "(506) 555-0269",
    interacRef: "M4B7734192",
    transferDate: "2026-12-09",
    bags: 2,
    pickupSlot: "12:30 PM – 2:00 PM",
    paymentStatus: "Paid",
    pickupStatus: "Yet to pickup"
  },

  // Greener Village
  {
    id: "CFS-3021",
    distributorId: "greener-village",
    name: "Heather O'Brien",
    phone: "(506) 555-0318",
    interacRef: "G9K5510293",
    transferDate: "2026-12-05",
    bags: 1,
    pickupSlot: "1:30 PM – 3:00 PM",
    paymentStatus: "Paid",
    pickupStatus: "Yet to pickup"
  },
  {
    id: "CFS-3022",
    distributorId: "greener-village",
    name: "Trevor Comeau",
    phone: "(506) 555-0347",
    interacRef: "G9K5511884",
    transferDate: "2026-12-08",
    bags: 2,
    pickupSlot: "3:00 PM – 4:30 PM",
    paymentStatus: "Paid",
    pickupStatus: "Not picked up"
  }
];

const DISTRIBUTOR_NAMES = {
  "christ-church": "Christ Church (Parish) Church",
  mcaf: "MCAF (Multicultural Association of Fredericton)",
  "greener-village": "Greener Village Community Food Centre"
};

const state = {
  screen: "orders", // "orders" | "pickup"
  distributorId: "christ-church",
  ordersClosed: false,
  orders: structuredClone(SAMPLE_ORDERS),
  pickupSearch: "",
  pickupStatusFilter: "ALL"
};

function currentOrders() {
  return state.orders.filter((o) => o.distributorId === state.distributorId);
}

function downloadCsv(filename, headers, rows) {
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function renderScreen() {
  document.getElementById("screen-orders").classList.toggle("hidden", state.screen !== "orders");
  document.getElementById("screen-pickup").classList.toggle("hidden", state.screen !== "pickup");
  document.getElementById("tab-orders").classList.toggle("active", state.screen === "orders");
  document.getElementById("tab-pickup").classList.toggle("active", state.screen === "pickup");

  const distName = DISTRIBUTOR_NAMES[state.distributorId];
  document.getElementById("active-dist-label").textContent = distName;

  if (state.screen === "orders") {
    renderIncomingOrders();
  } else {
    renderPickupStatus();
  }
}

function renderIncomingOrders() {
  const list = currentOrders();
  const totalBags = list.reduce((sum, o) => sum + o.bags, 0);

  document.getElementById("stat-total-orders").textContent = list.length;
  document.getElementById("stat-total-bags").textContent = totalBags;
  document.getElementById("stat-total-amount").textContent = `$${totalBags * 15}.00`;
  document.getElementById("stat-cycle-status").textContent = state.ordersClosed ? "Closed" : "Open";

  const closeBanner = document.getElementById("close-banner");
  const openMsg = document.getElementById("open-cycle-controls");
  const closedMsg = document.getElementById("closed-cycle-controls");
  closeBanner.classList.toggle("closed", state.ordersClosed);
  openMsg.classList.toggle("hidden", state.ordersClosed);
  closedMsg.classList.toggle("hidden", !state.ordersClosed);

  const tbody = document.getElementById("orders-tbody");
  tbody.innerHTML = list
    .map(
      (o) => `
      <tr>
        <td><strong>${o.name}</strong></td>
        <td><code>${o.interacRef}</code></td>
        <td>${o.transferDate}</td>
        <td><strong>${o.bags}</strong> (${o.bags === 1 ? "Bag" : "Bags"})</td>
        <td>${o.pickupSlot}</td>
      </tr>
    `
    )
    .join("");
}

function getFilteredPickupOrders() {
  const q = state.pickupSearch.trim().toLowerCase();
  return currentOrders().filter((o) => {
    const matchesQuery =
      !q || o.name.toLowerCase().includes(q) || o.phone.toLowerCase().includes(q);
    const matchesStatus =
      state.pickupStatusFilter === "ALL" || o.pickupStatus === state.pickupStatusFilter;
    return matchesQuery && matchesStatus;
  });
}

function badgeClassForPickup(status) {
  if (status === "Yet to pickup") return "yet";
  if (status === "Not picked up") return "not-picked";
  return "picked";
}

function renderPickupStatus() {
  const all = currentOrders();
  const yetCount = all.filter((o) => o.pickupStatus === "Yet to pickup").length;
  const notPickedCount = all.filter((o) => o.pickupStatus === "Not picked up").length;
  const pickedCount = all.filter((o) => o.pickupStatus === "Picked up").length;

  document.getElementById("p-stat-yet").textContent = yetCount;
  document.getElementById("p-stat-not").textContent = notPickedCount;
  document.getElementById("p-stat-picked").textContent = pickedCount;

  const filtered = getFilteredPickupOrders();
  const tbody = document.getElementById("pickup-tbody");

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color: var(--muted);">No orders match the current filter.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered
    .map(
      (o) => `
      <tr>
        <td><strong>${o.name}</strong></td>
        <td>${o.phone}</td>
        <td>${o.bags}</td>
        <td>${o.pickupSlot}</td>
        <td><span class="badge paid">${o.paymentStatus}</span></td>
        <td>
          <select class="status-select no-print" data-pickup-id="${o.id}" aria-label="Pickup status for ${o.name}">
            <option value="Yet to pickup" ${o.pickupStatus === "Yet to pickup" ? "selected" : ""}>Yet to pickup</option>
            <option value="Not picked up" ${o.pickupStatus === "Not picked up" ? "selected" : ""}>Not picked up</option>
            <option value="Picked up" ${o.pickupStatus === "Picked up" ? "selected" : ""}>Picked up</option>
          </select>
          <span class="badge ${badgeClassForPickup(o.pickupStatus)} print-only">${o.pickupStatus}</span>
        </td>
      </tr>
    `
    )
    .join("");

  tbody.querySelectorAll("[data-pickup-id]").forEach((sel) => {
    sel.addEventListener("change", (e) => {
      const id = e.target.getAttribute("data-pickup-id");
      const order = state.orders.find((o) => o.id === id);
      if (order) {
        order.pickupStatus = e.target.value;
        renderPickupStatus();
      }
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("tab-orders").addEventListener("click", () => {
    state.screen = "orders";
    renderScreen();
  });

  document.getElementById("tab-pickup").addEventListener("click", () => {
    state.screen = "pickup";
    renderScreen();
  });

  document.getElementById("dist-select").addEventListener("change", (e) => {
    state.distributorId = e.target.value;
    renderScreen();
  });

  document.getElementById("close-order-now-link").addEventListener("click", () => {
    state.ordersClosed = true;
    renderIncomingOrders();
  });

  document.getElementById("reopen-order-link").addEventListener("click", () => {
    state.ordersClosed = false;
    renderIncomingOrders();
  });

  document.getElementById("print-orders-btn").addEventListener("click", () => {
    window.print();
  });

  document.getElementById("export-orders-csv").addEventListener("click", () => {
    const list = currentOrders();
    downloadCsv(
      `${state.distributorId}-incoming-orders.csv`,
      ["Name", "Interac Reference Number", "Transfer Date", "Number of Bags", "Pickup Time Slot"],
      list.map((o) => [o.name, o.interacRef, o.transferDate, o.bags, o.pickupSlot])
    );
  });

  document.getElementById("pickup-search").addEventListener("input", (e) => {
    state.pickupSearch = e.target.value;
    renderPickupStatus();
  });

  document.getElementById("pickup-filter").addEventListener("change", (e) => {
    state.pickupStatusFilter = e.target.value;
    renderPickupStatus();
  });

  document.getElementById("print-pickup-btn").addEventListener("click", () => {
    window.print();
  });

  document.getElementById("export-pickup-csv").addEventListener("click", () => {
    const list = getFilteredPickupOrders();
    downloadCsv(
      `${state.distributorId}-pickup-status.csv`,
      ["Name", "Phone Number", "Number of Bags", "Pickup Slot", "Payment Status", "Pickup Status"],
      list.map((o) => [o.name, o.phone, o.bags, o.pickupSlot, o.paymentStatus, o.pickupStatus])
    );
  });

  renderScreen();
});
