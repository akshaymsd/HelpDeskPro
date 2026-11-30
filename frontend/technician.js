
document.addEventListener("DOMContentLoaded", async () => {
    const user = getUser();

    if (!getToken() || !user || user.role !== "Technician") {
        location.href = "index.html";
        return;
    }

    document.body.classList.add("technician-page");

    document.getElementById("welcome").textContent =
        `Welcome, ${user.name}`;

    const ticketsElement = document.getElementById("tickets");

    let allTickets = [];

    // Dashboard Design
    const style = document.createElement("style");

    style.textContent = `
        .technician-page {
            background: #f4f7fb;
            font-family: 'Inter', Arial, sans-serif;
        }

        .technician-page .main {
            background: #f4f7fb;
            min-width: 0;
        }

        .technician-page .topbar {
            margin-bottom: 28px;
        }

        .technician-page .panel {
            background: transparent;
            border: none;
            box-shadow: none;
            padding: 0;
            min-width: 0;
        }

        .technician-page .panel > h2 {
            color: #172b4d;
            font-size: 21px;
            font-weight: 800;
            margin-bottom: 20px;
        }

        .technician-page #tickets {
            display: block;
            width: 100%;
            min-width: 0;
        }

        /* Statistics */
        .technician-page .tech-stats {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 18px;
            margin-bottom: 30px;
        }

        .technician-page .tech-stat {
            background: #ffffff;
            border: 1px solid #e8edf5;
            border-radius: 13px;
            padding: 22px;
            display: flex;
            align-items: center;
            gap: 16px;
            box-shadow: 0 3px 12px rgba(30, 50, 80, .035);
        }

        .technician-page .tech-stat-icon {
            width: 48px;
            height: 48px;
            flex-shrink: 0;
            display: flex;
            justify-content: center;
            align-items: center;
            border-radius: 12px;
            font-size: 21px;
            font-weight: 800;
        }

        .technician-page .tech-stat-icon.blue {
            background: #eaf2ff;
            color: #3478d4;
        }

        .technician-page .tech-stat-icon.orange {
            background: #fff3df;
            color: #d88a1d;
        }

        .technician-page .tech-stat-icon.green {
            background: #e5f7ed;
            color: #16804a;
        }

        .technician-page .tech-stat-label {
            color: #8290a5;
            font-size: 12px;
            font-weight: 600;
            margin-bottom: 6px;
        }

        .technician-page .tech-stat-number {
            color: #172b4d;
            font-size: 27px;
            font-weight: 800;
            line-height: 1;
        }

        /* Ticket section */
        .technician-page .tech-ticket-section {
            background: #ffffff;
            border: 1px solid #e8edf5;
            border-radius: 14px;
            overflow: hidden;
            box-shadow: 0 4px 15px rgba(30, 50, 80, .035);
        }

        .technician-page .tech-section-header {
            padding: 22px 24px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 15px;
            border-bottom: 1px solid #edf1f6;
            flex-wrap: wrap;
        }

        .technician-page .tech-section-title {
            color: #172b4d;
            font-size: 17px;
            font-weight: 800;
            margin: 0;
        }

        .technician-page .tech-section-subtitle {
            color: #8a97a9;
            font-size: 12px;
            margin-top: 5px;
        }

        .technician-page .tech-ticket-count {
            background: #eaf2ff;
            color: #3478d4;
            padding: 7px 12px;
            border-radius: 7px;
            font-size: 12px;
            font-weight: 800;
        }

        /* Search and filter */
        .technician-page .tech-toolbar {
            padding: 17px 24px;
            display: flex;
            align-items: center;
            gap: 12px;
            border-bottom: 1px solid #edf1f6;
            flex-wrap: wrap;
        }

        .technician-page .tech-search {
            flex: 1;
            min-width: 180px;
            max-width: 350px;
            height: 39px;
            border: 1px solid #dfe6f0;
            border-radius: 8px;
            padding: 0 13px;
            font-size: 12px;
            outline: none;
            color: #334155;
            background: #ffffff;
        }

        .technician-page .tech-search:focus,
        .technician-page .tech-filter:focus {
            border-color: #3478d4;
            box-shadow: 0 0 0 3px rgba(52, 120, 212, .09);
        }

        .technician-page .tech-filter {
            height: 39px;
            min-width: 140px;
            border: 1px solid #dfe6f0;
            border-radius: 8px;
            padding: 0 12px;
            background: #ffffff;
            color: #475569;
            font-size: 12px;
            outline: none;
        }

        /* Table */
        .technician-page .tech-table-wrap {
            width: 100%;
            overflow-x: auto;
        }

        .technician-page .tech-table {
            width: 100%;
            min-width: 760px;
            border-collapse: collapse;
            text-align: left;
        }

        .technician-page .tech-table thead {
            background: #f8fafd;
        }

        .technician-page .tech-table th {
            padding: 14px 18px;
            color: #8290a5;
            font-size: 11px;
            font-weight: 800;
            text-transform: uppercase;
            letter-spacing: .45px;
            white-space: nowrap;
            border-bottom: 1px solid #edf1f6;
        }

        .technician-page .tech-table td {
            padding: 16px 18px;
            border-bottom: 1px solid #f0f2f6;
            color: #475569;
            font-size: 12px;
            vertical-align: middle;
        }

        .technician-page .tech-table tbody tr {
            transition: background .2s;
        }

        .technician-page .tech-table tbody tr:hover {
            background: #f8fafd;
        }

        .technician-page .tech-table tbody tr:last-child td {
            border-bottom: none;
        }

        .technician-page .tech-ticket-id {
            color: #3478d4;
            font-weight: 800;
            white-space: nowrap;
        }

        .technician-page .tech-issue {
            color: #263b59;
            font-size: 13px;
            font-weight: 700;
            max-width: 260px;
            line-height: 1.5;
            overflow-wrap: anywhere;
        }

        .technician-page .tech-employee {
            color: #475569;
            font-weight: 600;
        }

        .technician-page .tech-badge {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            padding: 6px 10px;
            border-radius: 6px;
            font-size: 10px;
            font-weight: 800;
            white-space: nowrap;
        }

        .technician-page .priority-low {
            background: #e5f7ed;
            color: #16804a;
        }

        .technician-page .priority-medium {
            background: #fff3df;
            color: #a66a00;
        }

        .technician-page .priority-high {
            background: #ffebe5;
            color: #c34c2e;
        }

        .technician-page .priority-critical {
            background: #fee2e2;
            color: #b91c1c;
        }

        .technician-page .status-open {
            background: #eaf2ff;
            color: #2563c7;
        }

        .technician-page .status-in-progress {
            background: #fff3df;
            color: #a66a00;
        }

        .technician-page .status-resolved {
            background: #e5f7ed;
            color: #16804a;
        }

        /* Actions */
        .technician-page .tech-actions {
            display: flex;
            align-items: center;
            gap: 7px;
            white-space: nowrap;
        }

        .technician-page .tech-btn {
            border: none;
            border-radius: 6px;
            padding: 8px 10px;
            font-size: 10px;
            font-weight: 800;
            cursor: pointer;
            transition: .2s;
        }

        .technician-page .tech-btn:hover {
            filter: brightness(.94);
            transform: translateY(-1px);
        }

        .technician-page .tech-btn:disabled {
            opacity: .55;
            cursor: not-allowed;
            transform: none;
        }

        .technician-page .tech-btn-start {
            background: #eaf2ff;
            color: #2563c7;
        }

        .technician-page .tech-btn-resolve {
            background: #e5f7ed;
            color: #16804a;
        }

        .technician-page .tech-btn-view {
            background: #263f69;
            color: #ffffff;
        }

        .technician-page .tech-completed {
            color: #16804a;
            font-size: 11px;
            font-weight: 800;
        }

        .technician-page .tech-empty {
            padding: 45px 20px;
            text-align: center;
            color: #8491a5;
        }

        .technician-page .tech-empty-icon {
            font-size: 32px;
            margin-bottom: 12px;
        }

        .technician-page .tech-empty h3 {
            color: #263b59;
            font-size: 16px;
            margin-bottom: 7px;
        }

        .technician-page .tech-empty p {
            font-size: 12px;
        }

        .technician-page .tech-toast {
            position: fixed;
            right: 24px;
            bottom: 24px;
            z-index: 9999;
            padding: 14px 20px;
            border-radius: 9px;
            background: #183153;
            color: white;
            font-size: 13px;
            box-shadow: 0 5px 20px rgba(0,0,0,.15);
        }

        .technician-page .tech-toast.error {
            background: #b91c1c;
        }

        @media (max-width: 850px) {
            .technician-page .tech-stats {
                grid-template-columns: repeat(2, minmax(0, 1fr));
            }

            .technician-page .tech-stat:last-child {
                grid-column: 1 / -1;
            }
        }

        @media (max-width: 600px) {
            .technician-page .tech-stats {
                grid-template-columns: 1fr;
                gap: 12px;
            }

            .technician-page .tech-stat:last-child {
                grid-column: auto;
            }

            .technician-page .tech-stat {
                padding: 17px;
            }

            .technician-page .tech-section-header,
            .technician-page .tech-toolbar {
                padding: 16px;
            }

            .technician-page .tech-search {
                max-width: none;
                width: 100%;
                flex-basis: 100%;
            }

            .technician-page .tech-filter {
                flex: 1;
            }
        }
    `;

    document.head.appendChild(style);

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char]));
    }

    function priorityClass(priority) {
        const value = String(priority || "").toLowerCase();

        return ["low", "medium", "high", "critical"].includes(value)
            ? `priority-${value}`
            : "priority-medium";
    }

    function statusClass(status) {
        const value = String(status || "").toLowerCase();

        if (value === "in progress") return "status-in-progress";
        if (value === "resolved") return "status-resolved";

        return "status-open";
    }

    function formatDate(value) {
        if (!value) return "—";

        const date = new Date(value);

        return isNaN(date.getTime())
            ? "—"
            : date.toLocaleDateString();
    }

    function showMessage(message, isError = false) {
        document.querySelector(".tech-toast")?.remove();

        const toast = document.createElement("div");
        toast.className = "tech-toast" + (isError ? " error" : "");
        toast.textContent = message;

        document.body.appendChild(toast);

        setTimeout(() => toast.remove(), 3000);
    }

    function renderTable() {
        const search = document.getElementById("techTicketSearch");
        const filter = document.getElementById("techStatusFilter");
        const tableBody = document.getElementById("techTicketRows");
        const empty = document.getElementById("techTableEmpty");

        if (!tableBody || !filter || !search || !empty) return;

        const searchValue = search.value.trim().toLowerCase();
        const statusValue = filter.value;

        const filtered = allTickets.filter(ticket => {
            const matchesSearch =
                String(ticket.id).includes(searchValue) ||
                String(ticket.issue || "").toLowerCase().includes(searchValue) ||
                String(ticket.employee_name || "").toLowerCase().includes(searchValue);

            const matchesStatus =
                !statusValue || ticket.status === statusValue;

            return matchesSearch && matchesStatus;
        });

        tableBody.innerHTML = filtered.map(ticket => {
            const id = Number(ticket.id);
            const status = String(ticket.status || "Open");
            const priority = String(ticket.priority || "Medium");

            const resolved = status.toLowerCase() === "resolved";
            const inProgress = status.toLowerCase() === "in progress";

            return `
                <tr>
                    <td>
                        <span class="tech-ticket-id">#${id}</span>
                    </td>

                    <td>
                        <div class="tech-issue">
                            ${escapeHTML(ticket.issue || "No description")}
                        </div>
                    </td>

                    <td>
                        <span class="tech-employee">
                            ${escapeHTML(ticket.employee_name || "Unknown")}
                        </span>
                    </td>

                    <td>
                        <span class="tech-badge ${priorityClass(priority)}">
                            ${escapeHTML(priority)}
                        </span>
                    </td>

                    <td>
                        <span class="tech-badge ${statusClass(status)}">
                            ${escapeHTML(status)}
                        </span>
                    </td>

                    <td>
                        <div class="tech-actions">
                            ${
                                !inProgress && !resolved
                                ? `
                                    <button class="tech-btn tech-btn-start"
                                        data-action="start" data-id="${id}">
                                        Start
                                    </button>
                                `
                                : ""
                            }

                            ${
                                !resolved
                                ? `
                                    <button class="tech-btn tech-btn-resolve"
                                        data-action="resolve" data-id="${id}">
                                        Resolve
                                    </button>
                                `
                                : `<span class="tech-completed">✓ Done</span>`
                            }

                            <button class="tech-btn tech-btn-view"
                                data-action="view" data-id="${id}">
                                View
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join("");

        empty.style.display = filtered.length ? "none" : "block";
    }

    function renderDashboard() {
        const progressCount = allTickets.filter(
            ticket => String(ticket.status).toLowerCase() === "in progress"
        ).length;

        const resolvedCount = allTickets.filter(
            ticket => String(ticket.status).toLowerCase() === "resolved"
        ).length;

        ticketsElement.innerHTML = `
            <div class="tech-stats">

                <div class="tech-stat">
                    <div class="tech-stat-icon blue">▤</div>
                    <div>
                        <div class="tech-stat-label">Total Assigned</div>
                        <div class="tech-stat-number">${allTickets.length}</div>
                    </div>
                </div>

                <div class="tech-stat">
                    <div class="tech-stat-icon orange">◷</div>
                    <div>
                        <div class="tech-stat-label">In Progress</div>
                        <div class="tech-stat-number">${progressCount}</div>
                    </div>
                </div>

                <div class="tech-stat">
                    <div class="tech-stat-icon green">✓</div>
                    <div>
                        <div class="tech-stat-label">Resolved</div>
                        <div class="tech-stat-number">${resolvedCount}</div>
                    </div>
                </div>

            </div>

            <section class="tech-ticket-section">

                <div class="tech-section-header">
                    <div>
                        <h3 class="tech-section-title">Assigned Tickets</h3>
                        <div class="tech-section-subtitle">
                            Manage and track your assigned support requests
                        </div>
                    </div>

                    <span class="tech-ticket-count">
                        ${allTickets.length} Tickets
                    </span>
                </div>

                <div class="tech-toolbar">
                    <input
                        type="search"
                        id="techTicketSearch"
                        class="tech-search"
                        placeholder="Search by ticket ID, issue or employee..."
                    >

                    <select id="techStatusFilter" class="tech-filter">
                        <option value="">All Statuses</option>
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                    </select>
                </div>

                <div class="tech-table-wrap">
                    <table class="tech-table">
                        <thead>
                            <tr>
                                <th>Ticket ID</th>
                                <th>Issue Description</th>
                                <th>Employee</th>
                                <th>Priority</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody id="techTicketRows"></tbody>
                    </table>
                </div>

                <div class="tech-empty" id="techTableEmpty" style="display:none">
                    <div class="tech-empty-icon">📋</div>
                    <h3>No tickets found</h3>
                    <p>Try changing your search or status filter.</p>
                </div>

            </section>
        `;

        renderTable();
    }

    async function loadTickets() {
        try {
            ticketsElement.innerHTML = `
                <div class="tech-empty">
                    Loading your assigned tickets...
                </div>
            `;

            const response = await api("/tickets/my-tickets");

            allTickets = response.data || [];

            renderDashboard();

        } catch (error) {
            ticketsElement.innerHTML = `
                <div class="tech-empty">
                    <h3>Unable to load tickets</h3>
                    <p>${escapeHTML(error.message)}</p>
                </div>
            `;
        }
    }

    // Search and filter
    ticketsElement.addEventListener("input", event => {
        if (event.target.id === "techTicketSearch") {
            renderTable();
        }
    });

    ticketsElement.addEventListener("change", event => {
        if (event.target.id === "techStatusFilter") {
            renderTable();
        }
    });

    // Ticket action buttons
    ticketsElement.addEventListener("click", async event => {
        const button = event.target.closest("[data-action]");

        if (!button) return;

        const id = Number(button.dataset.id);
        const action = button.dataset.action;

        if (!Number.isSafeInteger(id) || id <= 0) return;

        if (action === "view") {
            location.href = `ticket-details.html?id=${id}`;
            return;
        }

        if (action === "start") {
            await updateStatus(id, "In Progress", button);
        }

        if (action === "resolve") {
            await updateStatus(id, "Resolved", button);
        }
    });

    async function updateStatus(id, status, button) {
        try {
            if (button) {
                button.disabled = true;
                button.textContent = "Updating...";
            }

            await api(`/tickets/${id}`, {
                method: "PUT",
                body: JSON.stringify({ status })
            });

            showMessage("Ticket status updated successfully!");

            await loadTickets();

        } catch (error) {
            showMessage(error.message, true);

            if (button) {
                button.disabled = false;
                button.textContent = status === "Resolved" ? "Resolve" : "Start";
            }
        }
    }

    await loadTickets();
});
