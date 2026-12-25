(() => {
const $ = (id) => document.getElementById(id);
const fields = {
 Profile:["name","title","email","phone","github","linkedin","resumeUrl","about","image"],
 Skills:["name","category","level","icon","published"],
 Experience:["title","organization","date","description","image","published"],
 Projects:["title","description","stack","category","image","demo","github","published"],
 Education:["institution","degree","university","year","description","published"],
 Certificates:["name","organization","issueDate","verificationUrl","image","published"],
 Updates:["title","description","url","date","published"],
 Messages:["name","email","subject","message","submittedAt","read"]
};
const names = Object.keys(fields);
let token = sessionStorage.getItem("portfolio-admin-token");
let page = "Dashboard", rows = [], editingId = null, request = 0;
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const label = (f) => f.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
const isTrue = (v) => String(v).toLowerCase() === "true";
const status = (text, error) => { $("adminStatus").textContent = text; $("adminStatus").className = "admin-status" + (error ? " error" : ""); };

$("adminNav").innerHTML = ["Dashboard", ...names].map((n) => `<button data-page="${n}">${n}</button>`).join("");
function drawer(open) { document.body.classList.toggle("drawer", open); $("menuButton").setAttribute("aria-expanded", open); }
function signedIn(yes) { $("loginScreen").hidden = yes; $("adminApp").hidden = !yes; }
function logout() { token = null; request++; sessionStorage.removeItem("portfolio-admin-token"); $("entryDialog").close(); drawer(false); signedIn(false); }

async function list(name) {
 const result = await PortfolioAPI.request("adminList", { collection: name, token }, "GET", { showLoading: true });
 if (result.unauthorized) logout();
 return result;
}

async function show(next = page) {
 page = next; const current = ++request; rows = [];
 $("adminTitle").textContent = page; $("search").value = "";
 $("search").hidden = page === "Dashboard";
 $("addButton").hidden = ["Dashboard", "Messages", "Profile"].includes(page);
 document.querySelectorAll("[data-page]").forEach((b) => b.classList.toggle("active", b.dataset.page === page));
 drawer(false); status("Loading…");
 $("view").innerHTML = '<div class="skeleton"></div><div class="skeleton"></div>';
 const results = await Promise.all((page === "Dashboard" ? names : [page]).map(list));
 if (current !== request || !token) return;
 const failed = results.find((r) => !r.ok);
 if (failed) { $("view").innerHTML = ""; return status(`${failed.message || "Unable to load."} Press Refresh to try again.`, true); }
 if (page === "Dashboard") return dashboard(results.map((r) => r.items || []));
 rows = results[0].items || [];
 if (page === "Profile") $("addButton").hidden = rows.length > 0;
 table();
}

function dashboard(data) {
 const messages = data[names.indexOf("Messages")];
 const unread = messages.filter((m) => !isTrue(m.read)).length;
 status(`${unread} unread message${unread === 1 ? "" : "s"}`);
 const content = names.filter((n) => fields[n].includes("published"));
 $("view").innerHTML = `<div class="stat-grid">${names.filter((n) => n !== "Profile").map((n) =>
   `<button class="stat" data-page="${n}"><span>${n}</span><strong>${data[names.indexOf(n)].length}</strong></button>`).join("")}</div>
 <div class="panels"><section class="panel"><h2>Published content</h2>${content.map((n) => {
   const items = data[names.indexOf(n)], live = items.filter((i) => i.published === "" || isTrue(i.published)).length;
   return `<div class="meter"><span>${n}</span><span>${live} of ${items.length}</span><progress value="${live}" max="${items.length || 1}"></progress></div>`;
 }).join("")}</section>
 <section class="panel"><h2>Latest messages</h2>${messages.slice(-4).reverse().map((m) =>
   `<button class="message" data-page="Messages"><strong>${esc(m.name)}${isTrue(m.read) ? "" : " •"}</strong><span>${esc(m.subject)}</span></button>`).join("") || "<p>No messages yet.</p>"}
 </section></div>`;
}

function table() {
 const query = $("search").value.trim().toLowerCase();
 const shown = rows.filter((r) => !query || fields[page].some((f) => String(r[f] ?? "").toLowerCase().includes(query)));
 const columns = fields[page].slice(0, 4);
 if (fields[page].includes("published")) columns.push("published");
 if (page === "Messages") columns.push("read");
 status(`${shown.length} of ${rows.length} entries`);
 if (!shown.length) { $("view").innerHTML = `<div class="panel empty">${query ? "No entries match your search." : "Nothing here yet. Add your first entry."}</div>`; return; }
 const cell = (r, f) => ["published", "read"].includes(f) ? `<span class="badge ${isTrue(r[f]) ? "on" : ""}">${isTrue(r[f]) ? "Yes" : "No"}</span>` : esc(r[f]);
 $("view").innerHTML = `<table class="admin-table"><thead><tr>${columns.map((f) => `<th>${label(f)}</th>`).join("")}<th>Actions</th></tr></thead><tbody>${shown.map((r) =>
  `<tr>${columns.map((f) => `<td data-label="${label(f)}">${cell(r, f)}</td>`).join("")}<td><div class="table-actions" data-id="${esc(r.id)}">
  <button data-action="view">View</button>${page === "Messages"
   ? (isTrue(r.read) ? "" : '<button data-action="read">Mark read</button>')
   : '<button data-action="edit">Edit</button><button data-action="delete" class="danger">Delete</button>'}</div></td></tr>`).join("")}</tbody></table>`;
}

function openDialog(item, readOnly) {
 editingId = item?.id || null;
 $("dialogTitle").textContent = readOnly ? "View entry" : editingId ? "Edit entry" : "Add entry";
 $("saveButton").hidden = readOnly; $("formError").textContent = "";
 $("dynamicFields").innerHTML = fields[page].map((f) => {
  const value = item?.[f] ?? (f === "published" ? true : ""), off = readOnly ? " disabled" : "";
  const full = ["description", "message", "about", "name", "title"].includes(f) ? ' class="full"' : "";
  let input = `<input name="${f}" value="${esc(value)}"${off}>`;
  if (["description", "message", "about"].includes(f)) input = `<textarea name="${f}"${off}>${esc(value)}</textarea>`;
  if (["published", "read"].includes(f)) input = `<select name="${f}"${off}><option value="true">Yes</option><option value="false"${isTrue(value) ? "" : " selected"}>No</option></select>`;
  return `<label${full}>${label(f)}${input}</label>`;
 }).join("");
 $("entryDialog").showModal();
}

$("loginForm").addEventListener("submit", async (e) => {
 e.preventDefault();
 const button = e.target.querySelector("button"), out = $("loginStatus");
 button.disabled = true; out.className = "admin-status"; out.textContent = "Checking… the first request can take a few seconds.";
 const result = await PortfolioAPI.adminLogin(Object.fromEntries(new FormData(e.target)));
 button.disabled = false;
 if (result.ok && result.token) {
  token = result.token; sessionStorage.setItem("portfolio-admin-token", token);
  e.target.reset(); out.textContent = ""; signedIn(true); show("Dashboard");
 } else { out.textContent = result.message || "Login failed."; out.className = "admin-status error"; }
});

$("entryForm").addEventListener("submit", async (e) => {
 e.preventDefault();
 const data = Object.fromEntries(new FormData(e.target));
 ["published", "read"].forEach((f) => { if (f in data) data[f] = data[f] === "true"; });
 $("saveButton").disabled = true;
 const result = editingId ? await PortfolioAPI.adminUpdate(page, editingId, data, token) : await PortfolioAPI.adminCreate(page, data, token);
 $("saveButton").disabled = false;
 if (result.unauthorized) return logout();
 if (!result.ok) return void ($("formError").textContent = result.message || "Save failed.");
 $("entryDialog").close(); show();
});

document.addEventListener("click", async (e) => {
 const nav = e.target.closest("[data-page]");
 if (nav) return show(nav.dataset.page);
 if (e.target.closest("[data-close]")) return $("entryDialog").close();
 const button = e.target.closest("[data-action]");
 if (!button) return;
 const id = button.parentElement.dataset.id, action = button.dataset.action;
 const item = rows.find((r) => String(r.id) === id);
 if (action === "view" || action === "edit") return openDialog(item, action === "view");
 if (action === "delete" && !confirm("Delete this entry?")) return;
 button.disabled = true;
 const result = action === "delete" ? await PortfolioAPI.adminDelete(page, id, token) : await PortfolioAPI.adminUpdate(page, id, { read: true }, token);
 if (result.unauthorized) return logout();
 if (result.ok) show(); else { button.disabled = false; status(result.message || "Action failed.", true); }
});
$("addButton").addEventListener("click", () => openDialog());
$("refreshButton").addEventListener("click", () => show());
$("logoutButton").addEventListener("click", logout);
$("menuButton").addEventListener("click", () => drawer(!document.body.classList.contains("drawer")));
$("scrim").addEventListener("click", () => drawer(false));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") drawer(false); });
$("search").addEventListener("input", table);
signedIn(Boolean(token));
if (token) show();
})();
