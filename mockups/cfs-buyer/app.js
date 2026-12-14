const BAG_PRICE = 15;

const DISTRIBUTORS = [
  {
    id: "christ-church",
    name: "Christ Church (Parish) Church",
    shortName: "Christ Church",
    area: "Downtown Fredericton",
    address: "245 Westmorland St, Fredericton, NB E3B 3L9",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=245+Westmorland+St+Fredericton+NB",
    payments: ["Interac e-Transfer", "Cash Deposit"],
    interacEmail: "foodsmart@christchurchfredericton.ca",
    cashNote: "Drop off exact cash ($15/bag) at the Parish Office Tuesday–Thursday, 9:00 AM – 3:00 PM.",
    deadline: "Thursday, December 31, 2026 (Last Thursday of the month)",
    pickupDate: "Thursday, January 7, 2027",
    pickupSlots: ["1:00 PM – 2:30 PM", "2:30 PM – 4:00 PM", "4:00 PM – 5:30 PM"],
    maxBags: 2
  },
  {
    id: "mcaf",
    name: "MCAF (Multicultural Association of Fredericton)",
    shortName: "MCAF",
    area: "Victoria Health Centre",
    address: "28 Saunders St, Fredericton, NB E3B 1N1",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=28+Saunders+St+Fredericton+NB",
    payments: ["Interac e-Transfer"],
    interacEmail: "cfs.orders@mcaf.nb.ca",
    cashNote: "",
    deadline: "Thursday, December 31, 2026 (Last Thursday of the month)",
    pickupDate: "Thursday, January 7, 2027",
    pickupSlots: ["12:30 PM – 2:00 PM", "2:00 PM – 4:00 PM"],
    maxBags: 2
  },
  {
    id: "greener-village",
    name: "Greener Village Community Food Centre",
    shortName: "Greener Village",
    area: "Northside Fredericton",
    address: "686 Riverside Dr, Fredericton, NB E3A 8C2",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=686+Riverside+Dr+Fredericton+NB",
    payments: ["Interac e-Transfer", "Cash Deposit"],
    interacEmail: "orders@greenervillage.org",
    cashNote: "Pay in person at the Greener Village reception desk before the order deadline.",
    deadline: "Thursday, December 31, 2026 (Last Thursday of the month)",
    pickupDate: "Thursday, January 7, 2027",
    pickupSlots: ["1:30 PM – 3:00 PM", "3:00 PM – 4:30 PM", "4:30 PM – 6:00 PM"],
    maxBags: 2
  },
  {
    id: "nashwaaksis-united",
    name: "Nashwaaksis United Church",
    shortName: "Nashwaaksis United",
    area: "Northside / Main St",
    address: "46 Main St, Fredericton, NB E3A 1C1",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=46+Main+St+Fredericton+NB",
    payments: ["Cash Deposit", "Interac e-Transfer"],
    interacEmail: "cfs@nashwaaksisunited.ca",
    cashNote: "Place cash in an envelope with your name at the church office Mon–Thu, 9:00 AM – 12:00 PM.",
    deadline: "Thursday, December 31, 2026 (Last Thursday of the month)",
    pickupDate: "Thursday, January 7, 2027",
    pickupSlots: ["2:00 PM – 3:30 PM", "3:30 PM – 5:00 PM"],
    maxBags: 2
  }
];

const state = {
  step: 1,
  search: "",
  bagCounts: Object.fromEntries(DISTRIBUTORS.map((d) => [d.id, 1])),
  selectedDistributorId: null,
  selectedPayment: null,
  confirmedOrder: null
};

function getSelectedDistributor() {
  return DISTRIBUTORS.find((d) => d.id === state.selectedDistributorId) || null;
}

function updateStepper() {
  for (let i = 1; i <= 3; i++) {
    const el = document.getElementById(`step-ind-${i}`);
    el.classList.remove("active", "done");
    if (i < state.step) el.classList.add("done");
    if (i === state.step) el.classList.add("active");
  }
  document.getElementById("screen-1").classList.toggle("hidden", state.step !== 1);
  document.getElementById("screen-2").classList.toggle("hidden", state.step !== 2);
  document.getElementById("screen-3").classList.toggle("hidden", state.step !== 3);
}

function renderDistributors() {
  const q = state.search.trim().toLowerCase();
  const list = DISTRIBUTORS.filter((d) => {
    if (!q) return true;
    return (
      d.name.toLowerCase().includes(q) ||
      d.shortName.toLowerCase().includes(q) ||
      d.area.toLowerCase().includes(q) ||
      d.address.toLowerCase().includes(q)
    );
  });

  const grid = document.getElementById("distributor-grid");
  const empty = document.getElementById("empty-search");

  if (list.length === 0) {
    grid.innerHTML = "";
    empty.classList.remove("hidden");
    return;
  }

  empty.classList.add("hidden");
  grid.innerHTML = list
    .map((d) => {
      const bags = state.bagCounts[d.id] || 1;
      const payBadges = d.payments
        .map((p) => `<span class="badge ${p.includes("Cash") ? "cash" : ""}">${p}</span>`)
        .join("");
      const slotPills = d.pickupSlots.map((s) => `<span class="slot-pill">${s}</span>`).join("");

      return `
        <article class="card">
          <div class="card-header">
            <h2 class="card-title">${d.name}</h2>
            <span class="area-tag">${d.area}</span>
          </div>

          <div class="meta-list">
            <div class="meta-row">
              <span class="meta-label">Location</span>
              <span>${d.address}</span>
              <a class="map-link" href="${d.mapUrl}" target="_blank" rel="noopener">View on Map &#8599;</a>
            </div>

            <div class="meta-row">
              <span class="meta-label">Accepted Payment Methods</span>
              <div class="badges">${payBadges}</div>
            </div>

            <div class="meta-row">
              <span class="meta-label">Order Deadline</span>
              <span>${d.deadline}</span>
            </div>

            <div class="meta-row">
              <span class="meta-label">Pickup Date &amp; Time Slots</span>
              <span><strong>${d.pickupDate}</strong></span>
              <div class="slot-pills">${slotPills}</div>
            </div>
          </div>

          <div class="card-controls">
            <div class="inline-row">
              <label for="bags-${d.id}"><strong>Number of Bags</strong> ($${BAG_PRICE}/bag)</label>
              <select id="bags-${d.id}" class="select-sm" data-bag-select="${d.id}">
                <option value="1" ${bags === 1 ? "selected" : ""}>1 Bag ($${BAG_PRICE}.00)</option>
                <option value="2" ${bags === 2 ? "selected" : ""}>2 Bags ($${BAG_PRICE * 2}.00)</option>
              </select>
            </div>
            <button type="button" class="btn btn-primary" data-select-dist="${d.id}">
              Select ${d.shortName} &amp; Continue
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  grid.querySelectorAll("[data-bag-select]").forEach((sel) => {
    sel.addEventListener("change", (e) => {
      const id = e.target.getAttribute("data-bag-select");
      state.bagCounts[id] = Number(e.target.value);
    });
  });

  grid.querySelectorAll("[data-select-dist]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-select-dist");
      const dist = DISTRIBUTORS.find((d) => d.id === id);
      state.selectedDistributorId = id;
      state.selectedPayment = dist.payments[0];
      state.step = 2;
      renderStep2();
      updateStepper();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}

function renderStep2() {
  const dist = getSelectedDistributor();
  if (!dist) return;
  const bags = state.bagCounts[dist.id] || 1;
  const total = bags * BAG_PRICE;

  document.getElementById("s2-dist-name").textContent = dist.name;
  document.getElementById("s2-dist-address").textContent = dist.address;
  document.getElementById("s2-dist-map").href = dist.mapUrl;
  document.getElementById("s2-bags").textContent = `${bags} ${bags === 1 ? "Bag" : "Bags"}`;
  document.getElementById("s2-total").textContent = `$${total}.00`;
  document.getElementById("s2-pickup-date").textContent = dist.pickupDate;
  document.getElementById("s2-deadline").textContent = dist.deadline;

  // Payment method tabs
  const tabsEl = document.getElementById("payment-tabs");
  tabsEl.innerHTML = dist.payments
    .map(
      (p) => `
      <button type="button" class="pay-tab ${state.selectedPayment === p ? "active" : ""}" data-pay="${p}">
        ${p}
      </button>
    `
    )
    .join("");

  tabsEl.querySelectorAll("[data-pay]").forEach((tab) => {
    tab.addEventListener("click", () => {
      state.selectedPayment = tab.getAttribute("data-pay");
      renderPaymentDetails(dist);
      tabsEl.querySelectorAll("[data-pay]").forEach((t) =>
        t.classList.toggle("active", t.getAttribute("data-pay") === state.selectedPayment)
      );
    });
  });

  // Pickup slot dropdown
  const slotSel = document.getElementById("input-pickup-slot");
  slotSel.innerHTML = dist.pickupSlots.map((s) => `<option value="${s}">${s}</option>`).join("");

  // Default transfer date to today
  const dateInput = document.getElementById("input-transfer-date");
  if (!dateInput.value) {
    dateInput.value = "2026-12-10";
  }

  document.getElementById("form-error").classList.add("hidden");
  renderPaymentDetails(dist);
}

function renderPaymentDetails(dist) {
  const isInterac = state.selectedPayment === "Interac e-Transfer";
  document.getElementById("interac-instructions").classList.toggle("hidden", !isInterac);
  document.getElementById("cash-instructions").classList.toggle("hidden", isInterac);
  document.getElementById("interac-fields").classList.toggle("hidden", !isInterac);

  if (isInterac) {
    document.getElementById("interac-email-text").textContent = dist.interacEmail;
  } else {
    document.getElementById("cash-instructions-text").textContent = dist.cashNote;
  }
}

function renderStep3() {
  const order = state.confirmedOrder;
  if (!order) return;

  document.getElementById("c-order-id").textContent = order.orderId;
  document.getElementById("c-dist").textContent = order.distributorName;
  document.getElementById("c-address").textContent = order.address;
  document.getElementById("c-name").textContent = order.buyerName;
  document.getElementById("c-bags").textContent = `${order.bags} ($${order.total}.00)`;
  document.getElementById("c-payment").textContent =
    order.paymentMethod === "Interac e-Transfer"
      ? `Interac e-Transfer (Ref: ${order.referenceNumber}, Date: ${order.transferDate})`
      : "Cash Deposit";
  document.getElementById("c-pickup-datetime").textContent = `${order.pickupDate} • ${order.pickupSlot}`;

  const subject = encodeURIComponent(
    `Community Food Smart Order Confirmed (${order.orderId}) - Pickup ${order.pickupDate}`
  );
  const bodyText =
    `Hello ${order.buyerName},\n\n` +
    `Your Community Food Smart order (${order.orderId}) with ${order.distributorName} is confirmed!\n\n` +
    `Confirmed Pickup Date: ${order.pickupDate}\n` +
    `Confirmed Pickup Time: ${order.pickupSlot}\n` +
    `Pickup Location: ${order.address}\n` +
    `Number of Bags: ${order.bags} ($${order.total}.00)\n` +
    `Payment: ${order.paymentMethod}${order.referenceNumber ? ` (Ref: ${order.referenceNumber})` : ""}\n\n` +
    `Thank you for supporting Community Food Smart!`;

  const mailtoUrl = `mailto:${encodeURIComponent(order.buyerEmail)}?subject=${subject}&body=${encodeURIComponent(bodyText)}`;
  document.getElementById("c-email-link").href = mailtoUrl;
  document.getElementById("c-email-preview-body").textContent = bodyText;
}

document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("search-distributor");
  searchInput.addEventListener("input", (e) => {
    state.search = e.target.value;
    renderDistributors();
  });

  document.getElementById("back-to-step-1").addEventListener("click", () => {
    state.step = 1;
    updateStepper();
  });

  document.getElementById("copy-interac-btn").addEventListener("click", async () => {
    const email = document.getElementById("interac-email-text").textContent;
    try {
      await navigator.clipboard.writeText(email);
      const btn = document.getElementById("copy-interac-btn");
      btn.textContent = "Copied!";
      setTimeout(() => (btn.textContent = "Copy Email"), 1500);
    } catch {
      // Fallback
    }
  });

  document.getElementById("order-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const dist = getSelectedDistributor();
    if (!dist) return;

    const isInterac = state.selectedPayment === "Interac e-Transfer";
    const refNum = document.getElementById("input-ref-number").value.trim();
    const transferDate = document.getElementById("input-transfer-date").value;
    const buyerName = document.getElementById("input-name").value.trim();
    const buyerEmail = document.getElementById("input-email").value.trim();
    const buyerPhone = document.getElementById("input-phone").value.trim();
    const pickupSlot = document.getElementById("input-pickup-slot").value;
    const errEl = document.getElementById("form-error");

    if (isInterac && (!refNum || !transferDate)) {
      errEl.textContent = "Please enter your Interac Reference Number and Date of Transfer.";
      errEl.classList.remove("hidden");
      return;
    }

    if (!buyerName || !buyerEmail || !buyerPhone || !pickupSlot) {
      errEl.textContent = "Please complete all required contact and pickup time fields.";
      errEl.classList.remove("hidden");
      return;
    }

    errEl.classList.add("hidden");
    const bags = state.bagCounts[dist.id] || 1;

    state.confirmedOrder = {
      orderId: `CFS-${Math.floor(1000 + Math.random() * 9000)}`,
      distributorId: dist.id,
      distributorName: dist.name,
      address: dist.address,
      bags,
      total: bags * BAG_PRICE,
      paymentMethod: state.selectedPayment,
      referenceNumber: isInterac ? refNum : "",
      transferDate: isInterac ? transferDate : "",
      buyerName,
      buyerEmail,
      buyerPhone,
      pickupDate: dist.pickupDate,
      pickupSlot
    };

    state.step = 3;
    renderStep3();
    updateStepper();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  document.getElementById("toggle-email-preview").addEventListener("click", () => {
    document.getElementById("c-email-preview").classList.toggle("hidden");
  });

  document.getElementById("place-another-btn").addEventListener("click", () => {
    document.getElementById("order-form").reset();
    state.step = 1;
    updateStepper();
  });

  renderDistributors();
  updateStepper();
});
