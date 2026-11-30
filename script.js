const teamList = document.querySelector("#team-list");
const availableCount = document.querySelector("#available-count");
const statusMessage = document.querySelector("#status-message");

function showMessage(message, error = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("error", error);
}

async function loadTeam() {
  try {
    const response = await fetch("/api/team");
    if (!response.ok) throw new Error("Unable to load team members.");
    renderTeam(await response.json());
  } catch (error) {
    teamList.innerHTML = '<div class="loading">Could not load team. Please refresh.</div>';
    showMessage(error.message, true);
  }
}

function renderTeam(members) {
  availableCount.textContent = `${members.filter(m => Boolean(m.available)).length} available`;
  teamList.replaceChildren();
  members.forEach(member => {
    const row = document.createElement("div");
    row.className = "member-row";

    const name = document.createElement("div");
    name.className = "member-name";
    name.textContent = member.name;

    const role = document.createElement("div");
    role.className = "member-role";
    role.textContent = member.role;

    const statusCell = document.createElement("div");
    statusCell.className = "status-cell";

    const isAvailable = Boolean(member.available);
    const pill = document.createElement("span");
    pill.className = `status-pill ${isAvailable ? "available" : "busy"}`;
    pill.textContent = isAvailable ? "AVAILABLE" : "BUSY";

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "toggle";
    toggle.setAttribute("role", "switch");
    toggle.setAttribute("aria-checked", String(isAvailable));
    toggle.setAttribute("aria-label", `Set ${member.name} ${isAvailable ? "busy" : "available"}`);
    toggle.title = `Change ${member.name}'s availability`;
    toggle.addEventListener("click", () => updateAvailability(member.id, !isAvailable, toggle));

    statusCell.append(pill, toggle);
    row.append(name, role, statusCell);
    teamList.append(row);
  });
}

async function updateAvailability(id, available, toggle) {
  toggle.disabled = true;
  showMessage("");
  try {
    const response = await fetch(`/api/team/${id}/availability`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ available })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Could not update availability.");
    showMessage(`${result.name} is now ${result.available ? "available" : "busy"}.`);
    await loadTeam();
  } catch (error) {
    showMessage(error.message, true);
    toggle.disabled = false;
  }
}

loadTeam();
