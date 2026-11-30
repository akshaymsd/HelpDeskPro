
document.addEventListener("DOMContentLoaded", async () => {
    const user = getUser();

    if (!getToken() || !user || user.role !== "Admin") {
        location.href = "index.html";
        return;
    }

    document.getElementById("welcome").textContent =
        `Signed in as ${user.name}`;

    let all = [];
    let technicianOptions = [];
    let allUsers = [];

    // Pagination
    const ticketsPerPage = 10;
    let currentPage = 1;

    // Styles
    const style = document.createElement("style");

    style.textContent = `
        .hd-modal-overlay {
            position: fixed;
            inset: 0;
            background: rgba(15, 23, 42, .55);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            z-index: 9999;
        }

        .hd-modal {
            background: #fff;
            width: 100%;
            max-width: 420px;
            border-radius: 16px;
            padding: 26px;
            box-shadow: 0 20px 60px rgba(0,0,0,.2);
        }

        .hd-modal h2 {
            margin: 0 0 8px;
            color: #172554;
            font-size: 21px;
        }

        .hd-modal p {
            color: #64748b;
            margin-bottom: 22px;
            font-size: 14px;
        }

        .hd-modal select {
            width: 100%;
            padding: 13px;
            border: 1px solid #cbd5e1;
            border-radius: 9px;
            font-size: 14px;
            background: white;
        }

        .hd-modal-actions {
            display: flex;
            justify-content: flex-end;
            gap: 10px;
            margin-top: 24px;
        }

        .hd-modal-actions button {
            padding: 11px 18px;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            font-weight: 600;
        }

        .hd-cancel {
            background: #f1f5f9;
            color: #475569;
        }

        .hd-confirm {
            background: #2563eb;
            color: white;
        }

        .hd-confirm:disabled {
            opacity: .6;
            cursor: not-allowed;
        }

        .hd-toast {
            position: fixed;
            top: 25px;
            right: 25px;
            padding: 15px 20px;
            border-radius: 10px;
            color: white;
            font-size: 14px;
            font-weight: 600;
            z-index: 10001;
            box-shadow: 0 8px 25px rgba(0,0,0,.15);
        }

        .hd-toast.success {
            background: #15803d;
        }

        .hd-toast.error {
            background: #dc2626;
        }

        .hd-role {
            padding: 6px 11px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 700;
            background: #dbeafe;
            color: #1d4ed8;
        }

        .hd-role.technician {
            background: #dcfce7;
            color: #15803d;
        }

        /* Manage Users Action Buttons */
        .hd-user-btn {
            border: 1px solid #bfdbfe;
            padding: 9px 14px;
            border-radius: 7px;
            background: #2563eb;
            color: #ffffff;
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
            transition: .2s ease;
        }

        /* Make Technician - Blue */
        .hd-user-btn:not(.employee):hover {
            background: #1d4ed8;
            transform: translateY(-1px);
        }

        /* Make Employee - Orange */
        .hd-user-btn.employee {
            background: #f97316;
            color: #ffffff;
            border-color: #ea580c;
        }

        .hd-user-btn.employee:hover {
            background: #c2410c;
            transform: translateY(-1px);
        }

        .hd-user-btn:disabled {
            opacity: .6;
            cursor: not-allowed;
            transform: none;
        }

        /* Ticket Pagination */
        .ticket-pagination {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 15px;
            flex-wrap: wrap;
            padding: 20px 0 5px;
        }

        .pagination-info {
            color: #64748b;
            font-size: 13px;
        }

        .pagination-buttons {
            display: flex;
            align-items: center;
            gap: 7px;
            flex-wrap: wrap;
        }

        .pagination-buttons button {
            min-width: 36px;
            height: 36px;
            padding: 0 10px;
            border: 1px solid #dbe3ef;
            border-radius: 8px;
            background: white;
            color: #334155;
            font-size: 13px;
            font-weight: 600;
            cursor: pointer;
        }

        .pagination-buttons button.active {
            background: #2563eb;
            border-color: #2563eb;
            color: white;
        }

        .pagination-buttons button:disabled {
            opacity: .4;
            cursor: not-allowed;
        }

        .pagination-buttons button:not(:disabled):hover {
            border-color: #2563eb;
            color: #2563eb;
        }

        .pagination-buttons button.active:hover {
            color: white;
        }

        @media (max-width: 600px) {
            .ticket-pagination {
                flex-direction: column;
                align-items: flex-start;
            }
        }
    `;

    document.head.appendChild(style);

    // Toast notification
    function showToast(message, type = "success") {
        document.querySelector(".hd-toast")?.remove();

        const toast = document.createElement("div");
        toast.className = `hd-toast ${type}`;
        toast.textContent = message;

        document.body.appendChild(toast);

        setTimeout(() => toast.remove(), 3000);
    }

    function closeAssignModal() {
        document.querySelector(".hd-modal-overlay")?.remove();
    }

    // Load dashboard data
    async function load() {
        const rows = document.getElementById("ticketRows");

        rows.innerHTML =
            `<tr><td colspan="7">Loading tickets...</td></tr>`;

        try {
            const tickets = await api("/tickets");
            all = tickets.data || [];
            render();

        } catch (error) {
            rows.innerHTML =
                `<tr><td colspan="7">${escapeHtml(error.message)}</td></tr>`;

            document.getElementById("ticketPagination").innerHTML = "";
        }

        try {
            const response = await api("/tickets/stats");
            const s = response.data;

            document.getElementById("stats").innerHTML = [
                ["Total tickets", s.totalTickets ?? 0],
                ["Open", s.openTickets ?? 0],
                ["In progress", s.inProgressTickets ?? 0],
                ["Resolved", s.resolvedTickets ?? 0],
                ["Critical", s.criticalTickets ?? 0],
                ["Unassigned", s.unassignedTickets ?? 0]
            ].map(item => `
                <div class="stat">
                    <small>${item[0]}</small>
                    <strong>${item[1]}</strong>
                </div>
            `).join("");

        } catch (error) {
            console.log("Statistics unavailable:", error.message);
        }

        try {
            const response = await api("/tickets/technicians");
            technicianOptions = response.data || [];

        } catch (error) {
            console.log("Technician list unavailable:", error.message);
        }

        await loadUsers();
    }

    // Get filtered and sorted tickets
    function getFilteredTickets() {
        const query = document.getElementById("search")
            .value.trim().toLowerCase();

        const status = document.getElementById("statusFilter").value;
        const priority = document.getElementById("priorityFilter").value;

        const sortOrder =
            document.getElementById("sortOrder")?.value || "newest";

        const filtered = all.filter(ticket =>
            (!status || ticket.status === status) &&
            (!priority || ticket.priority === priority) &&
            `${ticket.employee_name || ""} ${ticket.issue || ""} ${ticket.id}`
                .toLowerCase()
                .includes(query)
        );

        return filtered.sort((a, b) => {
            const dateA = new Date(
                a.created_at || a.createdAt || a.created_on || 0
            ).getTime();

            const dateB = new Date(
                b.created_at || b.createdAt || b.created_on || 0
            ).getTime();

            const validDateA = Number.isFinite(dateA) ? dateA : 0;
            const validDateB = Number.isFinite(dateB) ? dateB : 0;

            let difference = validDateA - validDateB;

            if (difference === 0) {
                difference = Number(a.id) - Number(b.id);
            }

            return sortOrder === "oldest"
                ? difference
                : -difference;
        });
    }

    // Render tickets with pagination
    function render() {
        const filtered = getFilteredTickets();

        const totalTickets = filtered.length;
        const totalPages = Math.ceil(totalTickets / ticketsPerPage);

        if (totalPages === 0) {
            currentPage = 1;
        } else if (currentPage > totalPages) {
            currentPage = totalPages;
        }

        const startIndex = (currentPage - 1) * ticketsPerPage;
        const endIndex = Math.min(
            startIndex + ticketsPerPage,
            totalTickets
        );

        const pageTickets = filtered.slice(startIndex, endIndex);

        document.getElementById("ticketRows").innerHTML =
            pageTickets.map(ticket => {

                const priorityClass = String(ticket.priority || "")
                    .replace(/[^a-zA-Z0-9_-]/g, "");

                const statusClass = String(ticket.status || "")
                    .trim()
                    .replace(/\s+/g, ".");

                return `
                    <tr>
                        <td>#${ticket.id}</td>
                        <td>${escapeHtml(ticket.employee_name || "Unknown")}</td>
                        <td>${escapeHtml(ticket.issue || "")}</td>
                        <td>
                            <span class="pill ${priorityClass}">
                                ${escapeHtml(ticket.priority)}
                            </span>
                        </td>
                        <td>
                            <span class="pill ${statusClass}">
                                ${escapeHtml(ticket.status)}
                            </span>
                        </td>
                        <td>${escapeHtml(ticket.technician_name || "Unassigned")}</td>
                        <td>
                            <div class="actions">
                                <button class="small-btn"
                                    onclick="assignTicket(${Number(ticket.id)})">
                                    Assign
                                </button>

                                <button class="small-btn"
                                    onclick="openTicket(${Number(ticket.id)})">
                                    View
                                </button>

                                <button class="small-btn danger"
                                    onclick="deleteTicket(${Number(ticket.id)})">
                                    Delete
                                </button>
                            </div>
                        </td>
                    </tr>
                `;
            }).join("") ||
            `<tr><td colspan="7">No matching tickets</td></tr>`;

        renderPagination(totalTickets, totalPages, startIndex, endIndex);
    }

    // Render pagination controls
    function renderPagination(total, totalPages, start, end) {
        const container = document.getElementById("ticketPagination");

        if (!container) return;

        if (total === 0) {
            container.innerHTML = `
                <div class="pagination-info">
                    No tickets to display
                </div>
            `;
            return;
        }

        let pageButtons = "";

        pageButtons += `
            <button
                onclick="changeTicketPage(${currentPage - 1})"
                ${currentPage === 1 ? "disabled" : ""}>
                Previous
            </button>
        `;

        for (let page = 1; page <= totalPages; page++) {
            pageButtons += `
                <button
                    class="${page === currentPage ? "active" : ""}"
                    onclick="changeTicketPage(${page})">
                    ${page}
                </button>
            `;
        }

        pageButtons += `
            <button
                onclick="changeTicketPage(${currentPage + 1})"
                ${currentPage === totalPages ? "disabled" : ""}>
                Next
            </button>
        `;

        container.innerHTML = `
            <div class="pagination-info">
                Showing ${start + 1}–${end} of ${total} tickets
            </div>
            <div class="pagination-buttons">
                ${pageButtons}
            </div>
        `;
    }

    // Change ticket page
    window.changeTicketPage = page => {
        const filtered = getFilteredTickets();
        const totalPages = Math.ceil(filtered.length / ticketsPerPage);

        if (page < 1 || page > totalPages) return;

        currentPage = page;
        render();
    };

    // Load users
    async function loadUsers() {
        const rows = document.getElementById("userRows");

        if (!rows) return;

        rows.innerHTML =
            `<tr><td colspan="5">Loading users...</td></tr>`;

        try {
            const response = await api("/users");
            allUsers = response.users || response.data || [];
            renderUsers();

        } catch (error) {
            rows.innerHTML = `
                <tr>
                    <td colspan="5">
                        ${escapeHtml(error.message)}
                    </td>
                </tr>
            `;
        }
    }

    // Render users
    function renderUsers() {
        const rows = document.getElementById("userRows");

        if (!rows) return;

        rows.innerHTML = allUsers.map(item => {
            const isTechnician = item.role === "Technician";

            return `
                <tr>
                    <td>#${Number(item.id)}</td>
                    <td>${escapeHtml(item.name)}</td>
                    <td>${escapeHtml(item.email)}</td>
                    <td>
                        <span class="hd-role ${isTechnician ? "technician" : ""}">
                            ${escapeHtml(item.role)}
                        </span>
                    </td>
                    <td>
                        ${
                            item.role === "Admin"
                                ? `<span>Administrator</span>`
                                : `
                                    <button
                                        class="hd-user-btn ${isTechnician ? "employee" : ""}"
                                        onclick="changeUserRole(${Number(item.id)}, '${isTechnician ? "Employee" : "Technician"}')">
                                        ${isTechnician ? "Make Employee" : "Make Technician"}
                                    </button>
                                `
                        }
                    </td>
                </tr>
            `;
        }).join("") || `
            <tr>
                <td colspan="5">No users found</td>
            </tr>
        `;
    }

    // Change user role
    window.changeUserRole = async (id, role) => {
        const userItem = allUsers.find(
            item => Number(item.id) === Number(id)
        );

        if (!userItem) return;

        const isTechnician = role === "Technician";

        const overlay = document.createElement("div");
        overlay.className = "hd-modal-overlay";

        overlay.innerHTML = `
            <div class="hd-modal">
                <div style="
                    width: 48px;
                    height: 48px;
                    border-radius: 12px;
                    background: #eff6ff;
                    color: #2563eb;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 23px;
                    margin-bottom: 18px;
                ">
                    ${isTechnician ? "♙" : "↩"}
                </div>

                <h2>Change User Role</h2>

                <p>
                    Are you sure you want to change
                    <strong>${escapeHtml(userItem.name)}</strong>'s role to
                    <strong>${role}</strong>?
                </p>

                <div class="hd-modal-actions">
                    <button class="hd-cancel" id="roleCancel">
                        Cancel
                    </button>
                    <button class="hd-confirm" id="roleConfirm">
                        Confirm Change
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(overlay);

        const closeModal = () => overlay.remove();

        overlay.addEventListener("click", event => {
            if (event.target === overlay) closeModal();
        });

        document.getElementById("roleCancel").onclick = closeModal;

        document.getElementById("roleConfirm").onclick = async () => {
            const button = document.getElementById("roleConfirm");

            button.disabled = true;
            button.textContent = "Updating...";

            try {
                await api(`/users/${id}/role`, {
                    method: "PUT",
                    body: JSON.stringify({ role })
                });

                closeModal();
                showToast(`${userItem.name} is now ${role}`);

                await loadUsers();

                const response = await api("/tickets/technicians");
                technicianOptions = response.data || [];

            } catch (error) {
                button.disabled = false;
                button.textContent = "Confirm Change";

                showToast(
                    error.message || "Role update failed",
                    "error"
                );
            }
        };
    };

    // Assign technician modal
    window.assignTicket = async id => {
        if (!technicianOptions.length) {
            showToast("No technician accounts available.", "error");
            return;
        }

        const options = technicianOptions.map(t => `
            <option value="${Number(t.id)}">
                ${escapeHtml(t.name)}
            </option>
        `).join("");

        const overlay = document.createElement("div");
        overlay.className = "hd-modal-overlay";

        overlay.innerHTML = `
            <div class="hd-modal">
                <h2>Assign Technician</h2>
                <p>Select a technician for ticket #${Number(id)}.</p>

                <select id="hdTechnician">
                    <option value="">Choose a technician</option>
                    ${options}
                </select>

                <div class="hd-modal-actions">
                    <button class="hd-cancel" id="hdCancel">
                        Cancel
                    </button>
                    <button class="hd-confirm" id="hdConfirm">
                        Assign Ticket
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(overlay);

        overlay.addEventListener("click", event => {
            if (event.target === overlay) closeAssignModal();
        });

        document.getElementById("hdCancel").onclick = closeAssignModal;

        document.getElementById("hdConfirm").onclick = async () => {
            const select = document.getElementById("hdTechnician");
            const technicianId = Number(select.value);
            const button = document.getElementById("hdConfirm");

            if (!technicianId) {
                showToast("Please select a technician.", "error");
                return;
            }

            button.disabled = true;
            button.textContent = "Assigning...";

            try {
                await api(`/tickets/${id}/assign`, {
                    method: "PUT",
                    body: JSON.stringify({ technicianId })
                });

                closeAssignModal();
                showToast("Technician assigned successfully!");
                await load();

            } catch (error) {
                button.disabled = false;
                button.textContent = "Assign Ticket";

                showToast(
                    error.message || "Assignment failed.",
                    "error"
                );
            }
        };
    };

    // Delete ticket
    window.deleteTicket = async id => {
        if (!confirm(`Delete ticket #${id}?`)) return;

        try {
            await api(`/tickets/${id}`, {
                method: "DELETE"
            });

            showToast("Ticket deleted successfully!");
            await load();

        } catch (error) {
            showToast(error.message, "error");
        }
    };

    // Open ticket details
    window.openTicket = id => {
        location.href = `ticket-details.html?id=${id}`;
    };

    // Search and filter event listeners
    document.getElementById("search").addEventListener("input", () => {
        currentPage = 1;
        render();
    });

    document.getElementById("statusFilter").addEventListener("change", () => {
        currentPage = 1;
        render();
    });

    document.getElementById("priorityFilter").addEventListener("change", () => {
        currentPage = 1;
        render();
    });

    // Sort event listener
    document.getElementById("sortOrder").addEventListener("change", () => {
        currentPage = 1;
        render();
    });

    // Initial dashboard load
    await load();
});

// Escape HTML
function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[character]));
}
