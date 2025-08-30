// popup.js

const toggleBtn = document.getElementById("toggle");
const addBtn = document.getElementById("add-endpoint");
const clearBtn = document.getElementById("clear-all");
const endpointsList = document.getElementById("endpoints-list");
const statusBox = document.getElementById("status");
const toggleStaticBtn = document.getElementById("toggle-static");

// Send message to background
function sendMessage(msg) {
  return chrome.runtime.sendMessage(msg);
}

function updateStatus(isActive, endpointsCount, staticEnabled) {
  statusBox.textContent = `Status: ${isActive ? "Active" : "Inactive"}, Dynamic rules: ${endpointsCount}, Static ruleset: ${staticEnabled ? "On" : "Off"}`;
}

// Render endpoints list
function renderEndpoints(endpoints) {
  endpointsList.innerHTML = "";
  endpoints.forEach((ep, idx) => {
    const li = document.createElement("li");
    li.textContent = ep;
    const removeBtn = document.createElement("button");
    removeBtn.textContent = "Remove";
    removeBtn.addEventListener("click", () => {
      sendMessage({ type: "removeEndpoint", index: idx });
      refreshState();
    });
    li.appendChild(removeBtn);
    endpointsList.appendChild(li);
  });
}

// Refresh UI from background state
function refreshState() {
  sendMessage({ type: "getState" }).then((state) => {
    if (!state) return;
    updateStatus(state.isActive, state.endpoints.length, state.staticEnabled);
    renderEndpoints(state.endpoints);
    toggleBtn.textContent = state.isActive
      ? "Stop Listening"
      : "Start Listening";
    toggleStaticBtn.textContent = state.staticEnabled
      ? "Disable Static Rules"
      : "Enable Static Rules";
  });
}

toggleBtn.addEventListener("click", () => {
  sendMessage({ type: "toggleActive" });
  setTimeout(refreshState, 100);
});

addBtn.addEventListener("click", () => {
  const input = document.getElementById("endpoint-input");
  if (input.value.trim() !== "") {
    sendMessage({ type: "addEndpoint", endpoint: input.value.trim() });
    input.value = "";
    setTimeout(refreshState, 100);
  }
});

clearBtn.addEventListener("click", () => {
  sendMessage({ type: "clearEndpoints" });
  setTimeout(refreshState, 100);
});

toggleStaticBtn.addEventListener("click", () => {
  sendMessage({ type: "toggleStaticRules" });
  setTimeout(refreshState, 100);
});

// Initial load
refreshState();
