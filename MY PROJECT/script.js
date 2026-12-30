// Sample data. Puthu veedu add panna oru line copy panni maathunga.
// [name, city, area, type, price (lakhs), beds, baths, sqft]
const rows = [
  ["Green View Apartment","Coimbatore","Saravanampatti","Apartment",48,2,2,1050],
  ["Lake Side Flats","Coimbatore","Singanallur","Apartment",42,2,2,980],
  ["Marina Breeze Flat","Chennai","Velachery","Apartment",78,3,2,1320],
  ["OMR Smart Homes","Chennai","Sholinganallur","Apartment",65,2,2,1100],
  ["Temple City Residency","Madurai","Anna Nagar","Apartment",45,2,2,1020],
  ["Vaigai Heights","Madurai","Thirunagar","Apartment",38,2,1,900],
  ["Delta Enclave","Thanjavur","New Bus Stand","Apartment",35,2,2,950],
  ["Sunrise Family Home","Chennai","Tambaram","Independent House",72,3,2,1400],
  ["Classic Town House","Thanjavur","Medical College Road","Independent House",56,2,2,1200],
  ["Kovai Nest","Coimbatore","Vadavalli","Independent House",68,3,2,1500],
  ["Peelamedu House","Coimbatore","Peelamedu","Independent House",85,3,3,1650],
  ["Porur Corner House","Chennai","Porur","Independent House",98,3,3,1550],
  ["Jasmine Illam","Madurai","K. Pudur","Independent House",52,2,2,1150],
  ["Bypass Road Home","Madurai","Bypass Road","Independent House",64,3,2,1350],
  ["Cauvery Illam","Thanjavur","Vallam","Independent House",44,2,2,1100],
  ["Meenakshi Garden Villa","Madurai","KK Nagar","Villa",95,3,3,1800],
  ["Palm Grove Villa","Chennai","ECR","Villa",185,4,4,2600],
  ["Hill View Villa","Coimbatore","Thudiyalur","Villa",120,3,3,2100],
  ["Lotus Villa","Coimbatore","Kalapatti","Villa",135,4,3,2300],
  ["Heritage Green Villa","Thanjavur","Pillaiyarpatti","Villa",88,3,3,1900]
];
const owners = ["Arun Kumar","Priya Raman","Karthik Raj","Divya Balaji","Suresh Babu"];
const properties = rows.map(([name,city,area,type,price,beds,baths,sqft], i) => ({
  id:i+1, name, city, area, type, price, beds, baths, sqft,
  owner: owners[i % owners.length],
  email: `owner${i+1}@example.com`,
  phone: `+91 00000 000${String(i+1).padStart(2,"0")}`
}));

const $ = id => document.getElementById(id);
const money = lakhs => lakhs >= 100 ? `₹${(lakhs/100).toFixed(2)} Crore` : `₹${lakhs} Lakhs`;

// saved (shortlist) veedugal browser-la store aagum
let saved = [];
try { saved = JSON.parse(localStorage.getItem("savedHomes")) || []; } catch (e) {}
let savedOnly = false;
let current = null;
var compare = [];

function showProperties() {
  const text = $("searchInput").value.toLowerCase().trim();
  const city = $("cityFilter").value, type = $("typeFilter").value;
  const budget = Number($("budgetFilter").value), sort = $("sortBy").value;

  const list = properties.filter(p =>
    `${p.name} ${p.area} ${p.city}`.toLowerCase().includes(text) &&
    (city === "all" || p.city === city) &&
    (type === "all" || p.type === type) &&
    p.price <= budget &&
    (!savedOnly || saved.includes(p.id)));
  if (sort) list.sort((a,b) => sort === "low" ? a.price - b.price : b.price - a.price);

  $("resultCount").textContent = `${list.length} ${list.length === 1 ? "property" : "properties"}`;
  $("emptyMessage").hidden = list.length > 0;
  $("savedBtn").textContent = savedOnly ? "Show all homes" : `♥ Saved (${saved.length})`;
  $("propertyGrid").innerHTML = list.map(p => `
    <article class="property-card" onclick="if (!event.target.closest('button')) openDetails(${p.id})">
      <div class="property-art art-${p.type === "Villa" ? 3 : p.type === "Apartment" ? 2 : 4}"><span class="sun"></span></div>
      <div class="card-content">
        <div class="card-top"><span class="tag">${p.type}</span><span class="price">${money(p.price)}</span></div>
        <h3>${p.name}</h3>
        <p class="location">⌖ ${p.area}, ${p.city}</p>
        <div class="card-meta"><span>${p.beds} beds</span><span>${p.baths} baths</span><span>${p.sqft} sq.ft</span></div>
        <div class="card-bottom">
          <button class="save-btn" onclick="toggleSave(${p.id})">${saved.includes(p.id) ? "♥ Saved" : "♡ Save"}</button>
          <button class="save-btn" aria-pressed="${compare.includes(p.id)}" onclick="toggleCompare(${p.id})">${compare.includes(p.id) ? "✓ Comparing" : "+ Compare"}</button>
          <button class="details-btn" onclick="openDetails(${p.id})">View details</button>
        </div>
      </div>
    </article>`).join("");
}

function toggleSave(id) {
  saved = saved.includes(id) ? saved.filter(x => x !== id) : [...saved, id];
  try { localStorage.setItem("savedHomes", JSON.stringify(saved)); } catch (e) {}
  showProperties();
  toast(saved.includes(id) ? "Saved to your shortlist" : "Removed from shortlist");
}

function openDetails(id) {
  current = properties.find(p => p.id === id);
  $("modalTitle").textContent = current.name;
  $("modalLocation").textContent = `${current.area}, ${current.city} · ${money(current.price)}`;
  $("modalDescription").textContent = `${current.beds}-bedroom ${current.type.toLowerCase()} in ${current.area}, ${current.sqft} sq.ft.`;
  $("modalOwner").textContent = current.owner;
  $("modalEmail").textContent = current.email;
  $("modalEmail").href = `mailto:${current.email}`;
  $("modalPhone").textContent = current.phone;
  $("buyDetails").hidden = true;
  document.querySelector(".modal").classList.remove("bought");
  // photos details view open pannumbodhu mattum load aagum
  showPhoto(0);
  updateEmi();
  lastScroll = window.scrollY;
  document.querySelector("main").hidden = true;
  $("modalBackdrop").hidden = false;
  window.scrollTo({ top: 0, behavior: "instant" });
}

let lastScroll = 0;
function closeDetails() {
  if ($("modalBackdrop").hidden) return;
  $("modalBackdrop").hidden = true;
  document.querySelector("main").hidden = false;
  window.scrollTo({ top: lastScroll, behavior: "instant" });
}

["searchInput","cityFilter","typeFilter","budgetFilter","sortBy"].forEach(id => $(id).addEventListener("input", showProperties));
$("savedBtn").addEventListener("click", () => { savedOnly = !savedOnly; showProperties(); });
$("buyBtn").addEventListener("click", () => {
  if (!$("buyerForm").reportValidity()) return;
  const buyer = { name: $("buyerName").value.trim(), phone: $("buyerPhone").value.trim(), email: $("buyerEmail").value.trim() };
  $("boughtName").textContent = buyer.name;
  $("boughtPhone").textContent = buyer.phone;
  $("boughtEmail").textContent = buyer.email;
  $("bookingId").textContent = `DEMO-${String(current.id).padStart(4, "0")}`;
  $("buyDetails").hidden = false;
  $("boughtHouse").textContent = `${current.name}, ${current.area}, ${current.city} · ${money(current.price)}`;
  $("boughtOwner").textContent = `${current.owner} · ${current.phone} · ${current.email}`;
  document.querySelector(".modal").classList.add("bought");
  addOrder(current.id, buyer);
  window.scrollTo({ top: 0, behavior: "instant" });
});
$("closeModal").addEventListener("click", closeDetails);
document.querySelectorAll(".topbar a").forEach(a => a.addEventListener("click", closeDetails));
document.addEventListener("keydown", e => { if (e.key === "Escape") closeDetails(); });
showProperties();

// ---- Photos (sample). Unga own photos irundha "images/hall.jpg" madhiri path podunga ----
const pic = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1000&q=75`;
const outside = {
  "Apartment": ["1545324418-cc1a3fa10c00","1460317442991-0ec209397118"],
  "Independent House": ["1570129477492-45c003edd2be","1564013799919-ab600027ffc6"],
  "Villa": ["1613490493576-7fde63acd811","1512917774080-9991f1c4c750"]
};
const inside = [["Living room","1600210492486-724fe5c67fb0","1586023492125-27b2c045efd7"],["Kitchen","1556909114-f6e7ad7d3136","1556911220-bff31c812dba"],["Bedroom","1505693416388-ac5ce068fe85","1540518614846-7eded433c457"]];
let photos = [], photoIndex = 0;

function showPhoto(i) {
  const n = current.id % 2;
  photos = [["Outside", outside[current.type][n]], ...inside.map(r => [r[0], r[n + 1]])];
  photoIndex = (i + photos.length) % photos.length;
  const [label, id] = photos[photoIndex];
  $("photoLabel").textContent = `${label} · ${photoIndex + 1}/${photos.length}`;
  $("mainPhoto").alt = `${label}, sample photo`;
  $("mainPhoto").onerror = () => $("photoLabel").textContent = `${label} photo load aagala (internet check pannunga)`;
  $("mainPhoto").src = pic(id);
  $("thumbs").innerHTML = photos.map((ph, k) => `<button class="${k === photoIndex ? "on" : ""}" onclick="showPhoto(${k})"><img src="${pic(ph[1])}" alt="${ph[0]}"></button>`).join("");
}
$("prevPhoto").onclick = () => showPhoto(photoIndex - 1);
$("nextPhoto").onclick = () => showPhoto(photoIndex + 1);
document.addEventListener("keydown", e => {
  if ($("modalBackdrop").hidden || e.target.tagName === "INPUT") return;
  if (e.key === "ArrowLeft") showPhoto(photoIndex - 1);
  if (e.key === "ArrowRight") showPhoto(photoIndex + 1);
});

// ---- EMI ----
function updateEmi() {
  if (!current) return;
  const down = +$("down").value, rate = +$("rate").value, years = +$("years").value;
  const loan = current.price * 100000 * (1 - down / 100), r = rate / 1200, m = years * 12;
  const emi = loan * r / (1 - Math.pow(1 + r, -m));
  $("downOut").textContent = `${down}%`;
  $("rateOut").textContent = `${rate}%`;
  $("yearsOut").textContent = `${years} years`;
  $("emiOut").textContent = `₹${Math.round(emi).toLocaleString("en-IN")} / month`;
}
["down","rate","years"].forEach(id => $(id).addEventListener("input", updateEmi));

// ---- City chips ----
function drawChips() {
  $("cityChips").innerHTML = ["all","Coimbatore","Chennai","Madurai","Thanjavur"].map(c =>
    `<button aria-pressed="${$("cityFilter").value === c}" onclick="pickCity('${c}')">${c === "all" ? "All cities" : c} <small>${properties.filter(p => c === "all" || p.city === c).length}</small></button>`).join("");
}
function pickCity(c) { $("cityFilter").value = c; drawChips(); showProperties(); }

// ---- Compare (max 3) ----
function toggleCompare(id) {
  if (compare.includes(id)) compare = compare.filter(x => x !== id);
  else if (compare.length === 3) return toast("3 veedu dhaan compare panna mudiyum");
  else compare.push(id);
  $("compareBar").hidden = !compare.length;
  $("compareText").textContent = `${compare.length} selected`;
  $("compareOpen").disabled = compare.length < 2;
  showProperties();
}
$("compareClear").onclick = () => { compare = []; $("compareBar").hidden = true; showProperties(); };
$("compareOpen").onclick = () => {
  const list = compare.map(id => properties[id - 1]);
  const row = (label, fn) => `<tr><th>${label}</th>${list.map(p => `<td>${fn(p)}</td>`).join("")}</tr>`;
  $("compareTable").innerHTML = `<table>${row("Home", p => p.name)}${row("Area", p => `${p.area}, ${p.city}`)}${row("Price", p => money(p.price))}${row("Beds / baths", p => `${p.beds} / ${p.baths}`)}${row("Size", p => `${p.sqft} sq.ft`)}${row("Per sq.ft", p => `₹${Math.round(p.price * 100000 / p.sqft).toLocaleString("en-IN")}`)}</table>`;
  $("compareBox").showModal();
};

let toastTimer;
function toast(msg) {
  $("toast").textContent = msg;
  $("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2000);
}
drawChips();

// ---- Vaangunavanga details (browser-la save aagum) ----
let orders = [];
try { orders = JSON.parse(localStorage.getItem("boughtHomes")) || []; } catch (e) {}

// type panna text HTML-a run aagama irukka
function safe(t) { return String(t || "-").replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`); }
$("buyerForm").addEventListener("submit", e => e.preventDefault());

function showOrders() {
  $("ordersBtn").textContent = `Details (${orders.length})`;
  $("ordersList").innerHTML = orders.map(o => {
    const p = properties[o.id - 1];
    return `<div class="order">
      <p><strong>${p.name}</strong>, ${p.area}, ${p.city} · ${money(p.price)}</p>
      <p>Booking ID: DEMO-${String(p.id).padStart(4, "0")}</p>
      <p>Buyer: ${safe(o.name)}</p>
      <p>Email: ${safe(o.email)}</p>
      <p>Phone: ${safe(o.phone)}</p>
    </div>`;
  }).join("") || "<p>Innum yaarum veedu vaangala.</p>";
}

function addOrder(id, buyer) {
  orders = [...orders.filter(o => o.id !== id), { id, ...buyer }];
  try { localStorage.setItem("boughtHomes", JSON.stringify(orders)); } catch (e) {}
  showOrders();
}

$("ordersBtn").addEventListener("click", () => $("ordersBox").showModal());
showOrders();

// ---- Color theme: click panna adutha color ----
const themes = ["gold","blue","green","purple"];
let theme = "gold";
try { theme = localStorage.getItem("theme") || "gold"; } catch (e) {}
if (!themes.includes(theme)) theme = "gold";
function setTheme(name) {
  theme = name;
  document.body.classList.remove(...themes);
  document.body.classList.add(name);
  $("themeBtn").textContent = "🎨";
  $("themeBtn").setAttribute("aria-label", `Change color (now ${name})`);
  try { localStorage.setItem("theme", name); } catch (e) {}
}
setTheme(theme);
$("themeBtn").addEventListener("click", () => setTheme(themes[(themes.indexOf(theme) + 1) % themes.length]));

// ---- Chinna veedu: image thaanaave maarum ----
const houses = Object.entries(outside).flatMap(([type, ids]) => ids.map(id => ({ type, id })));
let houseIndex = 0;
function showHouse() {
  const h = houses[houseIndex];
  $("houseImg").src = pic(h.id);
  $("houseImg").alt = `${h.type}, sample photo`;
  $("houseName").textContent = h.type;
}
showHouse();
setInterval(() => { houseIndex = (houseIndex + 1) % houses.length; showHouse(); }, 3000);

// ---- Cursor animation: mouse pinnadi star trail (mouse irukkura device-la mattum) ----
if (matchMedia("(pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  // oru star create panni, animation mudinjadhum remove pannum
  const spark = (x, y, dx, dy, size) => {
    const s = document.createElement("span");
    s.className = "spark";
    s.textContent = "✦";
    s.style.cssText = `left:${x}px; top:${y}px; font-size:${size}px; --dx:${dx}px; --dy:${dy}px`;
    s.onanimationend = () => s.remove();
    // dialog open-a irundha adhukkulla podanum, illana pinnadi marainjidum
    (document.querySelector("dialog[open]") || document.body).append(s);
  };
  let last = 0;
  document.addEventListener("pointermove", e => {
    if (e.timeStamp - last < 40) return;
    last = e.timeStamp;
    spark(e.clientX, e.clientY, Math.random() * 30 - 15, 20 + Math.random() * 20, 10 + Math.random() * 10);
  });
  // click panna stars vedikkum
  document.addEventListener("pointerdown", e => {
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4;
      spark(e.clientX, e.clientY, Math.cos(a) * 45, Math.sin(a) * 45, 16);
    }
  });
}

// ---- Logout ----
$("logoutBtn").addEventListener("click", () => {
  try { sessionStorage.removeItem("user"); } catch (e) {}
  location.href = "login.html";
});
