(() => {
  const loginScreen = document.getElementById("loginScreen");
  const loginForm = document.getElementById("loginForm");
  const loginStatus = document.getElementById("loginStatus");
  const adminApp = document.getElementById("adminApp");
  const nav = document.getElementById("adminNav");
  const tableHead = document.getElementById("tableHead");
  const tableBody = document.getElementById("tableBody");
  const adminTitle = document.getElementById("adminTitle");
  const adminStatus = document.getElementById("adminStatus");
  const addButton = document.getElementById("addButton");
  const dialog = document.getElementById("entryDialog");
  const entryForm = document.getElementById("entryForm");
  const dynamicFields = document.getElementById("dynamicFields");
  let token = sessionStorage.getItem("portfolio-admin-token");
  let collection = "Profile";
  let editingId = null;
  let currentRows = [];
  let viewingEntry = false;

  const fields = {
    Profile: ["name","title","email","phone","github","linkedin","resumeUrl","about","image"],
    Skills: ["name","category","level","icon","published"],
    Experience: ["title","organization","date","description","image","published"],
    Projects: ["title","description","stack","category","image","demo","github","published"],
    Education: ["institution","degree","university","year","description","published"],
    Certificates: ["name","organization","issueDate","verificationUrl","image","published"],
    Updates: ["title","description","url","date","published"],
    Messages: ["name","email","subject","message","submittedAt","read"]
  };

  function setLoginState(isLoggedIn) {
    loginScreen.hidden = isLoggedIn;
    adminApp.hidden = !isLoggedIn;
  }
  setLoginState(Boolean(token));

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submitButton = loginForm.querySelector('button[type="submit"]');
    if (submitButton.disabled) return;

    const data = new FormData(loginForm);
    submitButton.disabled = true;
    loginStatus.className = "admin-status";
    loginStatus.textContent = "Checking credentials... Apps Script may take a few seconds on its first request.";
    try {
      const result = await PortfolioAPI.adminLogin({
        username: data.get("username"),
        password: data.get("password")
      });
      if (result.ok && result.token) {
        token = result.token;
        sessionStorage.setItem("portfolio-admin-token", token);
        loginStatus.textContent = "";
        setLoginState(true);
        loadCollection();
      } else {
        loginStatus.textContent = result.notConfigured ? "Google Apps Script URL is not configured." : (result.message || "Login failed.");
        loginStatus.className = "admin-status error";
      }
    } catch (error) {
      loginStatus.textContent = "Sign-in failed unexpectedly. Please try again.";
      loginStatus.className = "admin-status error";
    } finally {
      submitButton.disabled = false;
    }
  });

  document.getElementById("logoutButton").addEventListener("click", () => {
    token = null; sessionStorage.removeItem("portfolio-admin-token"); setLoginState(false);
  });

  nav.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-collection]");
    if (!button) return;
    nav.querySelectorAll("button").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    collection = button.dataset.collection;
    adminTitle.textContent = collection;
    addButton.hidden = collection === "Messages";
    loadCollection();
  });

  async function loadCollection() {
    adminStatus.textContent = "Loading...";
    const result = await PortfolioAPI.adminList(collection, token);
    if (!result.ok) {
      adminStatus.textContent = result.message || "Unable to load entries.";
      adminStatus.className = "admin-status error";
      if (result.unauthorized) document.getElementById("logoutButton").click();
      return;
    }
    const rows = Array.isArray(result.items) ? result.items : [];
    currentRows = rows;
    adminStatus.textContent = `${rows.length} entry(ies)`;
    adminStatus.className = "admin-status";
    const visibleFields = fields[collection].slice(0, 5);
    tableHead.innerHTML = visibleFields.map((field) => `<th>${field}</th>`).join("") + "<th>Actions</th>";
    tableBody.innerHTML = rows.length ? rows.map((row) => `
      <tr>${visibleFields.map((field) => `<td>${escapeHtml(row[field] ?? "")}</td>`).join("")}
      <td><div class="table-actions"><button type="button" data-action="view" data-id="${escapeHtml(row.id ?? "")}">View</button><button type="button" data-action="edit" data-id="${escapeHtml(row.id ?? "")}">Edit</button>
      ${collection !== "Messages" ? `<button type="button" data-action="delete" data-id="${escapeHtml(row.id ?? "")}">Delete</button>` : ""}</div></td></tr>`).join("") :
      `<tr><td colspan="${visibleFields.length + 1}">No entries found.</td></tr>`;
  }

  function escapeHtml(value) {
    const element = document.createElement("div");
    element.textContent = value ?? "";
    return element.innerHTML;
  }

  function openDialog(item = null, readOnly = false) {
    viewingEntry = readOnly;
    editingId = readOnly ? null : (item?.id || null);
    document.getElementById("dialogTitle").textContent = readOnly ? "View entry" : (editingId ? "Edit entry" : "Add entry");
    const submitButton = entryForm.querySelector('button[type="submit"]');
    const cancelButton = document.getElementById("dialogCancel");
    submitButton.hidden = readOnly;
    cancelButton.textContent = readOnly ? "Close" : "Cancel";
    dynamicFields.innerHTML = fields[collection].map((field) => {
      const label = field.replace(/([A-Z])/g, " $1").replace(/^./, (value) => value.toUpperCase());
      const value = item?.[field] ?? "";
      const multiline = ["description","message","about"].includes(field);
      const booleanField = ["published","read"].includes(field);
      if (booleanField) {
        return `<label class="full">${label}<select name="${field}"${readOnly ? " disabled" : ""}><option value="true"${String(value) === "true" || value === true ? " selected" : ""}>True</option><option value="false"${String(value) === "false" || value === false ? " selected" : ""}>False</option></select></label>`;
      }
      if (multiline) return `<label class="full">${label}<textarea name="${field}"${readOnly ? " disabled" : ""}>${escapeHtml(value)}</textarea></label>`;
      return `<label${field === "name" || field === "title" ? ' class="full"' : ""}>${label}<input name="${field}" value="${escapeHtml(value)}"${readOnly ? " disabled" : ""}></label>`;
    }).join("");
    dialog.showModal();
  }

  addButton.addEventListener("click", () => openDialog());
  document.getElementById("dialogClose").addEventListener("click", () => dialog.close());
  document.getElementById("dialogCancel").addEventListener("click", () => dialog.close());

  entryForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (viewingEntry) return;
    const data = Object.fromEntries(new FormData(entryForm).entries());
    ["published","read"].forEach((field) => { if (field in data) data[field] = data[field] === "true"; });
    const result = editingId
      ? await PortfolioAPI.adminUpdate(collection, editingId, data, token)
      : await PortfolioAPI.adminCreate(collection, data, token);
    if (result.ok) { dialog.close(); loadCollection(); }
    else { adminStatus.textContent = result.message || "Save failed."; adminStatus.className = "admin-status error"; }
  });

  tableBody.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const id = button.dataset.id;
    if (button.dataset.action === "delete") {
      if (!confirm("Delete this entry?")) return;
      const result = await PortfolioAPI.adminDelete(collection, id, token);
      if (result.ok) loadCollection();
      else { adminStatus.textContent = result.message || "Delete failed."; adminStatus.className = "admin-status error"; }
    } else {
      const item = currentRows.find((row) => String(row.id) === String(id));
      if (item) openDialog(item, button.dataset.action === "view");
    }
  });

  if (token) loadCollection();
})();
