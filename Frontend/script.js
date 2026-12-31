
const API = "https://cloud-project-campusdrive.onrender.com";

let token = localStorage.getItem("token");

function showSection(section) {
    document.querySelectorAll("main section").forEach(item => {
        item.classList.add("hidden");
    });

    document.getElementById(section).classList.remove("hidden");

    if (section === "files") getFiles();
    if (section === "activity") getActivity();
}

async function uploadFile() {
    const file = document.getElementById("fileInput").files[0];

    if (!file) {
        alert("Please select a file");
        return;
    }

    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${API}/api/files`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData
    });

    const data = await response.json();
    alert(data.message);

    if (response.ok) {
        document.getElementById("fileInput").value = "";
        getStorageUsage();
    }
}

async function getFiles() {
    const response = await fetch(`${API}/api/files`, {
        headers: { Authorization: `Bearer ${token}` }
    });

    const data = await response.json();
    const list = document.getElementById("fileList");

    list.innerHTML = "";

    if (!response.ok) {
        list.innerText = data.message || "Unable to load files";
        return;
    }

    data.files.forEach(file => {
        list.innerHTML += `
            <div class="file-item">
                <h3>${file.name}</h3>
                <p>Size: ${(file.size / 1024).toFixed(2)} KB</p>

                <button onclick="shareFile('${file._id}')">
                    Share
                </button>

                <button onclick="getVersions('${file._id}')">
                    Version History
                </button>

                <button onclick="deleteFile('${file._id}')">
                    Delete
                </button>
            </div>
        `;
    });
}

async function deleteFile(id) {
    if (!confirm("Delete this file and all its versions?")) return;

    const response = await fetch(`${API}/api/files/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
    });

    const data = await response.json();
    alert(data.message);

    if (response.ok) {
        getFiles();
        getStorageUsage();
    }
}

async function shareFile(id) {
    const response = await fetch(`${API}/api/files/${id}/share`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
    });

    const data = await response.json();

    if (response.ok) {
        prompt("Copy your 10-minute share link:", data.shareLink);
    } else {
        alert(data.message);
    }
}

async function getVersions(id) {
    const response = await fetch(`${API}/api/files/${id}/versions`, {
        headers: { Authorization: `Bearer ${token}` }
    });

    const data = await response.json();

    if (!response.ok) {
        alert(data.message);
        return;
    }

    if (!data.versions || data.versions.length === 0) {
        alert("No previous versions found.");
        return;
    }

    let message = "File Versions:\n\n";

    data.versions.forEach(version => {
        message += `Version ${version.version} - ${
            new Date(version.createdAt).toLocaleString()
        }\n`;
    });

    const selected = prompt(
        message + "\nEnter the version ID you want to restore:"
    );

    if (!selected) return;

    const version = data.versions.find(
        item => item._id === selected
    );

    if (!version) {
        alert("Invalid version ID.");
        return;
    }

    if (!confirm(`Restore version ${version.version}?`)) return;

    const restoreResponse = await fetch(
        `${API}/api/files/${version._id}/restore`,
        {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` }
        }
    );

    const restoreData = await restoreResponse.json();
    alert(restoreData.message);

    if (restoreResponse.ok) {
        getFiles();
    }
}

async function getStorageUsage() {
    const tenantId = localStorage.getItem("tenantId");

    if (!tenantId || !token) return;

    const response = await fetch(
        `${API}/api/tenants/${tenantId}/usage`,
        {
            headers: { Authorization: `Bearer ${token}` }
        }
    );

    const data = await response.json();

    if (!response.ok) {
        alert(data.message);
        return;
    }

    document.getElementById("storageText").innerText =
        `${data.usedMB} MB / ${data.limitMB} MB`;

    document.getElementById("storageBar").style.width =
        `${(data.used / data.limit) * 100}%`;
}

async function getActivity() {
    const response = await fetch(`${API}/api/tenants/activity`, {
        headers: { Authorization: `Bearer ${token}` }
    });

    const data = await response.json();
    const list = document.getElementById("activityList");

    list.innerHTML = "";

    if (!response.ok) {
        list.innerText = data.message || "Unable to load activity";
        return;
    }

    data.logs.forEach(log => {
        list.innerHTML += `
            <div class="activity-item">
                <strong>${log.action.toUpperCase()}</strong>
                <p>${log.details}</p>
                <small>${new Date(log.createdAt).toLocaleString()}</small>
            </div>
        `;
    });
}

function logout() {
    localStorage.clear();
    location.reload();
}

async function signup() {
    const response = await fetch(`${API}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name: document.getElementById("signupName").value,
            email: document.getElementById("signupEmail").value,
            password: document.getElementById("signupPassword").value,
            tenantName: document.getElementById("tenantName").value
        })
    });

    const data = await response.json();

    if (!response.ok) {
        alert(data.message);
        return;
    }

    localStorage.setItem("token", data.token);
    localStorage.setItem("tenantId", data.tenant.id);

    token = data.token;

    alert("Account created successfully!");
    openDashboard();
}

async function login() {
    const response = await fetch(`${API}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            email: document.getElementById("loginEmail").value,
            password: document.getElementById("loginPassword").value
        })
    });

    const data = await response.json();

    if (!response.ok) {
        alert(data.message);
        return;
    }

    if (!data.tenant) {
        alert("Please join a club first.");
        return;
    }

    localStorage.setItem("token", data.token);
    localStorage.setItem("tenantId", data.tenant._id);

    token = data.token;

    alert("Login successful!");
    openDashboard();
}

async function joinTenant() {
    const response = await fetch(`${API}/api/tenants/join`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
            inviteCode: document.getElementById("inviteCode").value
        })
    });

    const data = await response.json();
    alert(data.message);

    if (response.ok) {
        location.reload();
    }
}

function openDashboard() {
    document.getElementById("auth").classList.add("hidden");
    document.getElementById("dashboard").classList.remove("hidden");

    getStorageUsage();
}

if (token && localStorage.getItem("tenantId")) {
    openDashboard();
}
