const API_BASE = "http://localhost:5000/api";

const leadForm = document.getElementById("lead-form");
const leadList = document.getElementById("lead-list");
const statusMsg = document.getElementById("status-msg");
const refreshBtn = document.getElementById("refresh-btn");
const adminKeyInput = document.getElementById("admin-key");

function getAuthHeaders() {
  const headers = { "Content-Type": "application/json" };
  const adminKey = adminKeyInput.value.trim();
  if (adminKey) {
    headers["x-admin-key"] = adminKey;
  }
  return headers;
}

function showMessage(message) {
  statusMsg.textContent = message;
}

function formatDate(dateStr) {
  if (!dateStr) {
    return "No follow-up date";
  }
  return new Date(dateStr).toLocaleDateString();
}

async function fetchLeads() {
  try {
    const response = await fetch(`${API_BASE}/leads`);
    if (!response.ok) throw new Error();

    const leads = await response.json();
    renderLeads(leads);
    showMessage(`Loaded ${leads.length} lead(s).`);
  } catch (error) {
    showMessage("Unable to load leads. Is backend running?");
  }
}

function renderLeads(leads) {
  if (!leads.length) {
    leadList.innerHTML = "<p>No leads yet. Add your first lead above.</p>";
    return;
  }

  leadList.innerHTML = leads
    .map(
      (lead) => `
        <article class="lead-item">
          <div class="lead-top">
            <div>
              <strong>${lead.name}</strong><br />
              <small>${lead.email} | Source: ${lead.source}</small>
            </div>
            <span class="badge ${lead.status}">${lead.status}</span>
          </div>

          <div class="lead-actions">
            <select data-status-id="${lead._id}">
              <option value="new" ${lead.status === "new" ? "selected" : ""}>new</option>
              <option value="contacted" ${lead.status === "contacted" ? "selected" : ""}>contacted</option>
              <option value="converted" ${lead.status === "converted" ? "selected" : ""}>converted</option>
            </select>
            <input data-note-id="${lead._id}" type="text" placeholder="Add a note..." />
            <input data-date-id="${lead._id}" type="date" />
            <button data-add-note-id="${lead._id}">Add Note</button>
          </div>

          <div class="notes">
            <strong>Notes:</strong>
            ${
              lead.notes?.length
                ? lead.notes
                    .map(
                      (note) => `
                        <div class="note-item">
                          ${note.text}<br />
                          <small>Follow-up: ${formatDate(note.followUpDate)}</small>
                        </div>
                      `
                    )
                    .join("")
                : "<p>No notes yet.</p>"
            }
          </div>
        </article>
      `
    )
    .join("");

  bindLeadActions();
}

function bindLeadActions() {
  document.querySelectorAll("[data-status-id]").forEach((select) => {
    select.addEventListener("change", async (event) => {
      const id = event.target.getAttribute("data-status-id");
      const status = event.target.value;
      await updateStatus(id, status);
    });
  });

  document.querySelectorAll("[data-add-note-id]").forEach((button) => {
    button.addEventListener("click", async () => {
      const id = button.getAttribute("data-add-note-id");
      const noteInput = document.querySelector(`[data-note-id="${id}"]`);
      const dateInput = document.querySelector(`[data-date-id="${id}"]`);

      await addNote(id, noteInput.value, dateInput.value);
      noteInput.value = "";
      dateInput.value = "";
    });
  });
}

async function updateStatus(id, status) {
  try {
    const response = await fetch(`${API_BASE}/leads/${id}/status`, {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify({ status }),
    });
    if (!response.ok) throw new Error();

    showMessage("Lead status updated.");
    fetchLeads();
  } catch (error) {
    showMessage("Failed to update status.");
  }
}

async function addNote(id, text, followUpDate) {
  if (!text.trim()) {
    showMessage("Please enter note text.");
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/leads/${id}/notes`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ text, followUpDate: followUpDate || null }),
    });
    if (!response.ok) throw new Error();

    showMessage("Note added.");
    fetchLeads();
  } catch (error) {
    showMessage("Failed to add note.");
  }
}

leadForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const source = document.getElementById("source").value.trim();

  try {
    const response = await fetch(`${API_BASE}/leads`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ name, email, source }),
    });
    if (!response.ok) throw new Error();

    leadForm.reset();
    showMessage("Lead created.");
    fetchLeads();
  } catch (error) {
    showMessage("Failed to create lead.");
  }
});

refreshBtn.addEventListener("click", fetchLeads);
fetchLeads();
