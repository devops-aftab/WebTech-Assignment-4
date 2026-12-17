/*
 * Quick Bite Restaurant - ordering logic
 * Web Technologies, Assignment #4
 *
 * Uses the MENU and BILL_RULES objects from menu-data.js.
 * Nothing is hard-coded: the menu, the live subtotal and the modal are all
 * generated from the data and the customer's choices with DOM manipulation.
 */

/* ---------- references to page elements ---------- */
const customerForm   = document.getElementById("customerForm");
const nameInput      = document.getElementById("customerName");
const contactInput   = document.getElementById("contactNumber");
const orderTypeInput = document.getElementById("orderType");
const startMsg       = document.getElementById("startMsg");

const menuSection    = document.getElementById("menuSection");
const menuHint       = document.getElementById("menuHint");
const menuContainer  = document.getElementById("menuContainer");
const mealInput      = document.getElementById("mealCount");
const qtyError       = document.getElementById("qtyError");
const liveSubtotal   = document.getElementById("liveSubtotal");
const perMealText    = document.getElementById("perMeal");
const menuError      = document.getElementById("menuError");
const placeOrderBtn  = document.getElementById("placeOrderBtn");
const resetBtn       = document.getElementById("resetBtn");

const modal          = document.getElementById("orderModal");
const modalBody      = document.getElementById("modalBody");
const modalFooter    = document.getElementById("modalFooter");
const modifyBtn      = document.getElementById("modifyOrderBtn");
const confirmBtn     = document.getElementById("confirmOrderBtn");
const closeModalBtn  = document.getElementById("closeModalBtn");

let orderStarted = false;   // becomes true after a valid Start Order
let currentOrder = null;    // the order shown in the modal

/* ---------- helpers ---------- */
function formatRs(amount) {
  return "Rs. " + amount.toLocaleString("en-US");
}

function formatNumber(amount) {
  return amount.toLocaleString("en-US");
}

function showError(input, errorElement, message) {
  errorElement.textContent = message;
  if (input) {
    input.classList.toggle("invalid", message !== "");
    input.setAttribute("aria-invalid", message !== "" ? "true" : "false");
  }
}

/* =====================================================================
   Part A - customer information and validation
   ===================================================================== */
function validateCustomer() {
  const name = nameInput.value.trim();
  const contact = contactInput.value.trim();
  const orderType = orderTypeInput.value;
  let valid = true;

  // Name: required, at least 3 characters, letters/spaces/.'- only
  if (name === "") {
    showError(nameInput, document.getElementById("nameError"), "Customer name is required.");
    valid = false;
  } else if (name.length < 3) {
    showError(nameInput, document.getElementById("nameError"), "Name must have at least 3 characters.");
    valid = false;
  } else if (!/^[A-Za-z][A-Za-z .'-]*$/.test(name)) {
    showError(nameInput, document.getElementById("nameError"), "Use letters and spaces only.");
    valid = false;
  } else {
    showError(nameInput, document.getElementById("nameError"), "");
  }

  // Contact: Pakistani mobile number, 03XX-XXXXXXX or 03XXXXXXXXX
  if (contact === "") {
    showError(contactInput, document.getElementById("contactError"), "Contact number is required.");
    valid = false;
  } else if (!/^03\d{2}-?\d{7}$/.test(contact)) {
    showError(contactInput, document.getElementById("contactError"), "Enter a valid number, e.g. 0300-1234567.");
    valid = false;
  } else {
    showError(contactInput, document.getElementById("contactError"), "");
  }

  // Order type: one of the three options must be chosen
  if (orderType === "") {
    showError(orderTypeInput, document.getElementById("orderTypeError"), "Please select an order type.");
    valid = false;
  } else {
    showError(orderTypeInput, document.getElementById("orderTypeError"), "");
  }

  if (!valid) {
    return null;
  }
  // store the contact in one consistent format: 0300-1234567
  const digits = contact.replace("-", "");
  return {
    name: name,
    contact: digits.slice(0, 4) + "-" + digits.slice(4),
    orderType: orderType
  };
}

function startOrder(event) {
  event.preventDefault();                       // stay on the page
  const customer = validateCustomer();
  if (customer === null) {
    startMsg.textContent = "";
    const firstInvalid = customerForm.querySelector(".invalid");
    if (firstInvalid) firstInvalid.focus();
    return;
  }
  orderStarted = true;
  menuSection.classList.remove("locked");
  menuSection.querySelectorAll("input, button").forEach(el => (el.disabled = false));
  menuHint.textContent = "Choose one option in each category. Pick \"None\" to skip a category.";
  startMsg.textContent = `Welcome, ${customer.name}! Your ${customer.orderType} order has started.`;
  document.getElementById("startOrderBtn").textContent = "Update Details";
  menuSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* =====================================================================
   Part B - menu generated from the MENU array (radio buttons)
   ===================================================================== */
function renderMenu() {
  menuContainer.innerHTML = "";
  for (const item of MENU) {
    const fieldset = document.createElement("fieldset");
    fieldset.className = "menu-card";

    const legend = document.createElement("legend");
    legend.textContent = `${item.icon} ${item.category}`;
    fieldset.appendChild(legend);

    item.options.forEach((option, index) => {
      const id = `${item.id}-${index}`;

      const label = document.createElement("label");
      label.className = "option";
      label.htmlFor = id;

      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = item.id;                    // same name = only one choice per category
      radio.id = id;
      radio.value = index;
      radio.checked = option.name === "None";  // "None" selected by default
      radio.disabled = true;                   // unlocked by Start Order

      const text = document.createElement("span");
      text.className = "option-name";
      text.textContent = option.name;

      const price = document.createElement("span");
      price.className = "option-price";
      price.textContent = option.price > 0 ? formatRs(option.price) : "—";

      label.append(radio, text, price);
      fieldset.appendChild(label);
    });

    menuContainer.appendChild(fieldset);
  }
}

/* returns the chosen option of every category: [{category, name, price}, ...] */
function getSelections() {
  const selections = [];
  for (const item of MENU) {
    const checked = document.querySelector(`input[name="${item.id}"]:checked`);
    const option = item.options[Number(checked.value)];
    selections.push({ category: item.category, name: option.name, price: option.price });
  }
  return selections;
}

/* returns a whole number from 1 to 10, or null when the input is invalid */
function getMealCount() {
  const raw = mealInput.value.trim();
  const meals = Number(raw);
  if (raw === "" || !Number.isInteger(meals) || meals < BILL_RULES.minMeals || meals > BILL_RULES.maxMeals) {
    showError(mealInput, qtyError, `Enter a whole number from ${BILL_RULES.minMeals} to ${BILL_RULES.maxMeals}.`);
    return null;
  }
  showError(mealInput, qtyError, "");
  return meals;
}

/* =====================================================================
   Part C - bill calculation
   ===================================================================== */
function calculatePerMeal(selections) {
  let total = 0;
  for (const s of selections) {          // loop over the chosen items
    total += s.price;
  }
  return total;
}

function getDiscountRate(subtotal) {
  for (const slab of BILL_RULES.discountSlabs) {   // highest slab first
    if (subtotal >= slab.min) {
      return slab.rate;
    }
  }
  return 0;
}

function calculateBill(selections, meals, orderType) {
  const perMeal = calculatePerMeal(selections);
  const subtotal = perMeal * meals;                       // Subtotal = items x meals
  const discountRate = getDiscountRate(subtotal);
  const discount = Math.round(subtotal * discountRate);
  const delivery = BILL_RULES.deliveryCharges[orderType] || 0;
  const finalBill = subtotal - discount + delivery;       // Final = Subtotal - Discount + Delivery
  return { perMeal, subtotal, discountRate, discount, delivery, finalBill };
}

function updateLiveSubtotal() {
  menuError.textContent = "";
  const meals = getMealCount();
  const perMeal = calculatePerMeal(getSelections());
  perMealText.textContent = `${formatRs(perMeal)} per meal`;
  if (meals === null) {
    liveSubtotal.textContent = "—";
    return;
  }
  liveSubtotal.textContent = formatRs(perMeal * meals);
  liveSubtotal.classList.remove("pulse");
  void liveSubtotal.offsetWidth;          // restart the small highlight animation
  liveSubtotal.classList.add("pulse");
}

function changeMeals(step) {
  const current = Number(mealInput.value) || BILL_RULES.minMeals;
  const next = Math.min(BILL_RULES.maxMeals, Math.max(BILL_RULES.minMeals, Math.round(current) + step));
  mealInput.value = next;
  updateLiveSubtotal();
}

function placeOrder() {
  menuError.textContent = "";
  if (!orderStarted) {
    menuError.textContent = "Please complete your details and press Start Order first.";
    return;
  }
  const customer = validateCustomer();          // details may have been edited
  if (customer === null) {
    menuError.textContent = "Please correct the customer information above.";
    document.getElementById("customerSection").scrollIntoView({ behavior: "smooth" });
    return;
  }
  const meals = getMealCount();
  if (meals === null) {
    mealInput.focus();
    return;
  }
  const selections = getSelections();
  const chosen = selections.filter(s => s.name !== "None");
  if (chosen.length === 0) {                     // None in every category
    menuError.textContent = "Please select at least one item. You chose \"None\" in every category.";
    return;
  }
  currentOrder = { customer, meals, items: chosen, bill: calculateBill(selections, meals, customer.orderType) };
  openModal(currentOrder);
}

function resetMenu() {
  for (const item of MENU) {
    const noneIndex = item.options.findIndex(o => o.name === "None");
    document.getElementById(`${item.id}-${noneIndex}`).checked = true;
  }
  mealInput.value = BILL_RULES.minMeals;
  menuError.textContent = "";
  updateLiveSubtotal();
}

/* =====================================================================
   Part D - order review modal (built dynamically)
   ===================================================================== */
function makeRow(cells, className) {
  const tr = document.createElement("tr");
  if (className) tr.className = className;
  cells.forEach(value => {
    const td = document.createElement("td");
    td.textContent = value;
    tr.appendChild(td);
  });
  return tr;
}

function infoLine(label, value) {
  const p = document.createElement("p");
  const strong = document.createElement("strong");
  strong.textContent = label + ": ";
  p.append(strong, document.createTextNode(value));   // textContent: no HTML injection
  return p;
}

function openModal(order) {
  const { customer, meals, items, bill } = order;
  modalBody.innerHTML = "";

  const info = document.createElement("div");
  info.className = "order-info";
  info.append(
    infoLine("Customer", customer.name),
    infoLine("Contact", customer.contact),
    infoLine("Order Type", customer.orderType),
    infoLine("Meals", String(meals))
  );
  modalBody.appendChild(info);

  const wrapper = document.createElement("div");
  wrapper.className = "table-wrap";
  const table = document.createElement("table");
  table.className = "summary-table";

  const thead = document.createElement("thead");
  const headRow = document.createElement("tr");
  ["#", "Category", "Selected Item", "Unit Price", "Total Price"].forEach(h => {
    const th = document.createElement("th");
    th.textContent = h;
    headRow.appendChild(th);
  });
  thead.appendChild(headRow);

  const tbody = document.createElement("tbody");
  items.forEach((item, i) => {
    tbody.appendChild(makeRow([i + 1, item.category, item.name,
      formatNumber(item.price), formatNumber(item.price * meals)]));
  });

  const tfoot = document.createElement("tfoot");
  const discountLabel = bill.discountRate > 0
    ? `Discount (${Math.round(bill.discountRate * 100)}%)` : "Discount (none)";
  tfoot.append(
    makeRow(["", "", "Subtotal", "", formatNumber(bill.subtotal)]),
    makeRow(["", "", discountLabel, "", bill.discount > 0 ? "−" + formatNumber(bill.discount) : "0"]),
    makeRow(["", "", "Delivery Charges", "", formatNumber(bill.delivery)]),
    makeRow(["", "", "Final Payable Amount", "", formatRs(bill.finalBill)], "grand-total")
  );

  table.append(thead, tbody, tfoot);
  wrapper.appendChild(table);
  modalBody.appendChild(wrapper);

  modifyBtn.hidden = false;
  confirmBtn.hidden = false;
  confirmBtn.textContent = "Confirm Order";
  confirmBtn.dataset.state = "";               // a fresh order can be confirmed
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  confirmBtn.focus();
}

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}

/* Modify Order: close the modal, all selections are kept */
function modifyOrder() {
  closeModal();
  menuSection.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* after a confirmed order: close the modal and start again with an empty menu */
function startNewOrder() {
  confirmBtn.dataset.state = "";
  closeModal();
  resetMenu();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ×, Escape or a click outside: return to the order, or start anew if it was confirmed */
function dismissModal() {
  if (confirmBtn.dataset.state === "done") {
    startNewOrder();
  } else {
    modifyOrder();
  }
}

/* Confirm Order: show a confirmation message inside the modal */
function confirmOrder() {
  if (confirmBtn.dataset.state === "done") {    // button now reads "Start New Order"
    startNewOrder();
    return;
  }
  const { customer, bill } = currentOrder;
  const orderNo = "QB-" + String(Date.now()).slice(-6);
  const waitTime = customer.orderType === "Home Delivery" ? "40-45 minutes"
                 : customer.orderType === "Takeaway" ? "20 minutes" : "15-20 minutes";

  modalBody.innerHTML = "";
  const box = document.createElement("div");
  box.className = "confirmation";
  const icon = document.createElement("div");
  icon.className = "tick";
  icon.textContent = "✓";
  const heading = document.createElement("h3");
  heading.textContent = `Thank you, ${customer.name}! Your order has been confirmed.`;
  const details = document.createElement("p");
  details.textContent = `Order No: ${orderNo}  |  Amount payable: ${formatRs(bill.finalBill)}  |  ` +
                        `${customer.orderType}, ready in about ${waitTime}.`;
  box.append(icon, heading, details);
  modalBody.appendChild(box);

  modifyBtn.hidden = true;
  confirmBtn.textContent = "Start New Order";
  confirmBtn.dataset.state = "done";
}

/* =====================================================================
   Events
   ===================================================================== */
customerForm.addEventListener("submit", startOrder);
menuContainer.addEventListener("change", updateLiveSubtotal);   // any radio (event delegation)
mealInput.addEventListener("input", updateLiveSubtotal);
document.getElementById("qtyMinus").addEventListener("click", () => changeMeals(-1));
document.getElementById("qtyPlus").addEventListener("click", () => changeMeals(1));
placeOrderBtn.addEventListener("click", placeOrder);
resetBtn.addEventListener("click", resetMenu);
modifyBtn.addEventListener("click", modifyOrder);
confirmBtn.addEventListener("click", confirmOrder);
closeModalBtn.addEventListener("click", dismissModal);
modal.addEventListener("click", e => { if (e.target === modal) dismissModal(); });  // click outside
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && modal.classList.contains("open")) dismissModal();
});

// clear a field's error as soon as the user corrects it
[nameInput, contactInput, orderTypeInput].forEach(input => {
  input.addEventListener("input", () => {
    if (input.classList.contains("invalid")) validateCustomer();
  });
});

/* ---------- initial page state ---------- */
renderMenu();
menuSection.querySelectorAll("input, button").forEach(el => (el.disabled = true));
updateLiveSubtotal();
