
document.addEventListener("DOMContentLoaded", async () => {
    const user = getUser();

    if (!getToken() || !user) {
        location.href = "index.html";
        return;
    }

    const id = new URLSearchParams(location.search).get("id");

    if (!id) {
        location.href = dashboardFor(user.role);
        return;
    }

    const detail = document.getElementById("detail");
    const commentsBox = document.getElementById("comments");
    const activitiesBox = document.getElementById("activities");
    const commentForm = document.getElementById("commentForm");

    document.body.classList.add("ticket-details-page");

    document.getElementById("backLink").href = dashboardFor(user.role);

    // ========================================
    // PAGE DESIGN
    // ========================================

    const style = document.createElement("style");

    style.textContent = `
        .ticket-details-page {
            background: #f4f7fc;
            font-family: 'Inter', sans-serif;
        }

        .ticket-details-page .main {
            background: #f4f7fc;
        }

        .ticket-details-page .panel {
            background: #ffffff;
            border: 1px solid #e8edf5;
            border-radius: 16px;
            padding: 25px;
            margin-bottom: 22px;
            box-shadow: 0 4px 15px rgba(30, 50, 80, .035);
        }

        .ticket-details-page .panel h2 {
            color: #1e293b;
            font-size: 19px;
            font-weight: 800;
            margin-bottom: 20px;
        }

        .ticket-details-page #detail {
            color: #475569;
        }

        /* Ticket Heading */

        .ticket-details-page .ticket-detail-heading {
            border-bottom: 1px solid #edf1f6;
            padding-bottom: 20px;
            margin-bottom: 22px;
        }

        .ticket-details-page .ticket-detail-id {
            display: inline-block;
            color: #3478d4;
            background: #eaf2ff;
            padding: 7px 12px;
            border-radius: 7px;
            font-size: 12px;
            font-weight: 800;
            margin-bottom: 12px;
        }

        .ticket-details-page .ticket-detail-title {
            color: #1e293b;
            font-size: 23px;
            line-height: 1.5;
            font-weight: 800;
            overflow-wrap: anywhere;
            margin: 0;
        }

        .ticket-details-page .ticket-detail-created {
            color: #8491a5;
            font-size: 13px;
            margin-top: 12px;
        }

        /* Ticket Information */

        .ticket-details-page .ticket-stat-grid {
            display: grid;
            grid-template-columns: repeat(4, minmax(0, 1fr));
            gap: 14px;
            margin-bottom: 22px;
        }

        .ticket-details-page .ticket-stat {
            min-width: 0;
            background: #f8fafd;
            border: 1px solid #edf1f6;
            border-radius: 12px;
            padding: 17px;
        }

        .ticket-details-page .ticket-stat small {
            display: block;
            color: #8491a5;
            font-size: 12px;
            margin-bottom: 9px;
        }

        .ticket-details-page .ticket-stat strong {
            display: block;
            color: #263b59;
            font-size: 14px;
            font-weight: 800;
            overflow-wrap: anywhere;
        }

        .ticket-details-page .detail-priority,
        .ticket-details-page .detail-status {
            display: inline-flex;
            align-items: center;
            padding: 6px 10px;
            border-radius: 7px;
            font-size: 11px;
            font-weight: 800;
        }

        .ticket-details-page .priority-low {
            background: #e4f7ed;
            color: #16804a;
        }

        .ticket-details-page .priority-medium {
            background: #fff3d9;
            color: #a66a00;
        }

        .ticket-details-page .priority-high {
            background: #ffebe5;
            color: #c34c2e;
        }

        .ticket-details-page .priority-critical {
            background: #fee2e2;
            color: #b91c1c;
        }

        .ticket-details-page .status-open {
            background: #e8f1ff;
            color: #2563c7;
        }

        .ticket-details-page .status-in-progress {
            background: #fff2dc;
            color: #b77913;
        }

        .ticket-details-page .status-resolved {
            background: #e3f7eb;
            color: #16804a;
        }

        /* Update Status */

        .ticket-details-page .ticket-update-box {
            background: #f8fafd;
            border: 1px solid #edf1f6;
            border-radius: 12px;
            padding: 18px;
            display: flex;
            align-items: end;
            gap: 14px;
            flex-wrap: wrap;
        }

        .ticket-details-page .ticket-update-box > div {
            flex: 1;
            min-width: 180px;
        }

        .ticket-details-page .ticket-update-box label {
            display: block;
            color: #475569;
            font-size: 13px;
            font-weight: 700;
            margin-bottom: 8px;
        }

        .ticket-details-page .ticket-update-box select {
            width: 100%;
            min-height: 42px;
            border: 1px solid #dce4ef;
            border-radius: 8px;
            padding: 9px 12px;
            background: white;
            color: #263b59;
            outline: none;
        }

        .ticket-details-page .ticket-update-box select:focus,
        .ticket-details-page #commentText:focus {
            border-color: #3478d4;
            box-shadow: 0 0 0 3px rgba(52, 120, 212, .10);
        }

        .ticket-details-page .ticket-save-btn {
            min-height: 42px;
            border: none;
            border-radius: 8px;
            background: #3478d4;
            color: white;
            padding: 10px 20px;
            font-weight: 700;
            cursor: pointer;
        }

        .ticket-details-page .ticket-save-btn:hover {
            background: #2563b5;
        }

        .ticket-details-page .ticket-save-btn:disabled {
            opacity: .6;
            cursor: not-allowed;
        }

        /* ========================================
           COMMENTS - ACTIVITY HISTORY STYLE
        ======================================== */

        .ticket-details-page #comments {
            display: flex;
            flex-direction: column;
            align-items: stretch;
            width: 100%;
            gap: 0;
            text-align: left !important;
        }

        .ticket-details-page .comment-card {
            display: grid;
            grid-template-columns: 36px minmax(0, 1fr);
            align-items: start;
            gap: 14px;
            width: 100%;
            box-sizing: border-box;
            padding: 16px 0;
            border-bottom: 1px solid #edf1f6;
            background: transparent;
            text-align: left !important;
        }

        .ticket-details-page .comment-card:last-child {
            border-bottom: none;
        }

        .ticket-details-page .comment-avatar {
            width: 36px;
            height: 36px;
            min-width: 36px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #e8f1ff;
            color: #3478d4;
            font-size: 12px;
            font-weight: 800;
        }

        .ticket-details-page .comment-content {
            display: block !important;
            width: 100%;
            min-width: 0;
            box-sizing: border-box;
            background: #f8fafd;
            border: 1px solid #edf1f6;
            border-radius: 10px;
            padding: 14px 16px;
            text-align: left !important;
        }

        .ticket-details-page .comment-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            gap: 10px;
            width: 100%;
            margin-bottom: 9px;
            text-align: left !important;
        }

        .ticket-details-page .comment-header > div {
            display: block;
            text-align: left !important;
        }

        .ticket-details-page .comment-author {
            display: block;
            color: #263b59;
            font-size: 13px;
            font-weight: 800;
            text-align: left !important;
            margin: 0 0 4px;
        }

        .ticket-details-page .comment-date {
            display: block;
            color: #94a0b2;
            font-size: 11px;
            text-align: left !important;
            margin: 0;
        }

        .ticket-details-page .comment-message {
            display: block;
            width: 100%;
            max-width: none;
            box-sizing: border-box;
            background: transparent;
            border: none;
            border-radius: 0;
            color: #64748b;
            padding: 0;
            margin: 0;
            font-size: 13px;
            line-height: 1.7;
            white-space: pre-wrap;
            overflow-wrap: anywhere;
            text-align: left !important;
        }

        .ticket-details-page .comment-delete {
            flex-shrink: 0;
            border: none;
            background: transparent;
            color: #c34c4c;
            padding: 6px 9px;
            font-size: 11px;
            font-weight: 700;
            cursor: pointer;
            border-radius: 6px;
        }

        .ticket-details-page .comment-delete:hover {
            background: #fff0f0;
        }

        /* Message Composer */

        .ticket-details-page .comment-form-area {
            background: #f8fafd;
            border: 1px solid #e8edf5;
            border-radius: 12px;
            margin-top: 22px;
            padding: 19px;
        }

        .ticket-details-page .comment-form-area label {
            display: block;
            color: #263b59;
            font-size: 13px;
            font-weight: 800;
            margin-bottom: 10px;
        }

        .ticket-details-page #commentText {
            width: 100%;
            min-height: 105px;
            resize: vertical;
            border: 1px solid #dce4ef;
            border-radius: 9px;
            padding: 13px 15px;
            font: inherit;
            font-size: 13px;
            line-height: 1.6;
            color: #334155;
            outline: none;
            box-sizing: border-box;
            background: #ffffff;
        }

        .ticket-details-page #commentText::placeholder {
            color: #a0aabb;
        }

        .ticket-details-page .comment-form-area button[type="submit"] {
            margin-top: 12px;
            border: none;
            border-radius: 8px;
            background: #3478d4;
            color: white;
            padding: 11px 20px;
            font-size: 12px;
            font-weight: 800;
            cursor: pointer;
            transition: .2s;
        }

        .ticket-details-page .comment-form-area button[type="submit"]:hover {
            background: #2563b5;
        }

        .ticket-details-page .comment-form-area button[type="submit"]:disabled {
            opacity: .6;
            cursor: not-allowed;
        }

        /* ========================================
           ACTIVITY TIMELINE
        ======================================== */

        .ticket-details-page .activity-item {
            position: relative;
            padding: 0 0 22px 28px;
            margin-left: 7px;
            border-left: 2px solid #e4ebf5;
        }

        .ticket-details-page .activity-item:last-child {
            border-left-color: transparent;
            padding-bottom: 0;
        }

        .ticket-details-page .activity-dot {
            position: absolute;
            left: -7px;
            top: 2px;
            width: 12px;
            height: 12px;
            border-radius: 50%;
            background: #3478d4;
            border: 2px solid white;
            box-shadow: 0 0 0 2px #dceaff;
        }

        .ticket-details-page .activity-content {
            background: #f8fafd;
            border: 1px solid #edf1f6;
            border-radius: 10px;
            padding: 14px 16px;
        }

        .ticket-details-page .activity-title {
            color: #263b59;
            font-size: 13px;
            font-weight: 800;
            margin-bottom: 7px;
        }

        .ticket-details-page .activity-description {
            color: #64748b;
            font-size: 12px;
            line-height: 1.6;
            margin-bottom: 9px;
            overflow-wrap: anywhere;
        }

        .ticket-details-page .activity-meta {
            color: #94a0b2;
            font-size: 11px;
        }

        /* Empty and Error Messages */

        .ticket-details-page .detail-empty {
            color: #8491a5;
            background: #f8fafd;
            border: 1px dashed #dce4ef;
            border-radius: 10px;
            padding: 24px;
            text-align: center;
            font-size: 13px;
        }

        .ticket-details-page .detail-error {
            color: #b91c1c;
            background: #fff1f1;
            border-radius: 9px;
            padding: 15px;
            font-size: 13px;
        }

        /* Responsive */

        @media (max-width: 900px) {
            .ticket-details-page .ticket-stat-grid {
                grid-template-columns: repeat(2, minmax(0, 1fr));
            }
        }

        @media (max-width: 600px) {
            .ticket-details-page .panel {
                padding: 17px;
            }

            .ticket-details-page .ticket-stat-grid {
                grid-template-columns: 1fr 1fr;
                gap: 9px;
            }

            .ticket-details-page .ticket-stat {
                padding: 12px;
            }

            .ticket-details-page .ticket-detail-title {
                font-size: 19px;
            }

            .ticket-details-page .ticket-update-box {
                align-items: stretch;
            }

            .ticket-details-page .ticket-update-box > div {
                min-width: 100%;
            }

            .ticket-details-page .ticket-save-btn {
                width: 100%;
            }

            .ticket-details-page .comment-card {
                grid-template-columns: 32px minmax(0, 1fr);
                gap: 10px;
            }

            .ticket-details-page .comment-avatar {
                width: 32px;
                height: 32px;
                min-width: 32px;
                font-size: 11px;
            }

            .ticket-details-page .comment-content {
                padding: 12px;
            }

            .ticket-details-page .comment-form-area {
                padding: 13px;
            }
        }
    `;

    document.head.appendChild(style);

    // ========================================
    // HELPER FUNCTIONS
    // ========================================

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char]));
    }

    function formatDate(value) {
        if (!value) return "Not available";

        const date = new Date(value);

        return isNaN(date.getTime())
            ? "Not available"
            : date.toLocaleString();
    }

    function getInitials(name) {
        return String(name || "Unknown")
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(part => part.charAt(0).toUpperCase())
            .join("") || "?";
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

    // ========================================
    // LOAD TICKET DETAILS
    // ========================================

    async function loadTicket() {
        try {
            const response = await api(`/tickets/${id}`);
            const ticket = response.data;

            if (!ticket) {
                detail.innerHTML = `
                    <div class="detail-error">Ticket not found.</div>
                `;
                return;
            }

            detail.innerHTML = `
                <div class="ticket-detail-heading">

                    <span class="ticket-detail-id">
                        TICKET #${escapeHTML(ticket.id)}
                    </span>

                    <h2 class="ticket-detail-title">
                        ${escapeHTML(ticket.issue)}
                    </h2>

                    <p class="ticket-detail-created">
                        Created on ${formatDate(ticket.created_at)}
                    </p>

                </div>

                <div class="ticket-stat-grid">

                    <div class="ticket-stat">
                        <small>Employee</small>
                        <strong>
                            ${escapeHTML(ticket.employee_name || "Unknown")}
                        </strong>
                    </div>

                    <div class="ticket-stat">
                        <small>Technician</small>
                        <strong>
                            ${escapeHTML(ticket.technician_name || "Unassigned")}
                        </strong>
                    </div>

                    <div class="ticket-stat">
                        <small>Priority</small>
                        <strong>
                            <span class="detail-priority ${priorityClass(ticket.priority)}">
                                ${escapeHTML(ticket.priority || "Medium")}
                            </span>
                        </strong>
                    </div>

                    <div class="ticket-stat">
                        <small>Status</small>
                        <strong>
                            <span class="detail-status ${statusClass(ticket.status)}">
                                ${escapeHTML(ticket.status || "Open")}
                            </span>
                        </strong>
                    </div>

                </div>

                ${
                    user.role !== "Employee"
                    ? `
                        <div class="ticket-update-box">

                            <div>
                                <label for="newStatus">
                                    Update Ticket Status
                                </label>

                                <select id="newStatus">
                                    ${["Open", "In Progress", "Resolved"].map(status => `
                                        <option value="${status}"
                                            ${status === ticket.status ? "selected" : ""}>
                                            ${status}
                                        </option>
                                    `).join("")}
                                </select>
                            </div>

                            <button class="ticket-save-btn" id="saveStatus">
                                Save Status
                            </button>

                        </div>
                    `
                    : ""
                }
            `;

            const saveButton = document.getElementById("saveStatus");

            if (saveButton) {
                saveButton.addEventListener("click", async () => {
                    const status = document.getElementById("newStatus").value;

                    try {
                        saveButton.disabled = true;
                        saveButton.textContent = "Saving...";

                        await api(`/tickets/${id}`, {
                            method: "PUT",
                            body: JSON.stringify({ status })
                        });

                        alert("Ticket status updated successfully.");

                        await loadAll();

                    } catch (error) {
                        alert(error.message);

                        saveButton.disabled = false;
                        saveButton.textContent = "Save Status";
                    }
                });
            }

        } catch (error) {
            detail.innerHTML = `
                <div class="detail-error">
                    ${escapeHTML(error.message)}
                </div>
            `;
        }
    }

    // ========================================
    // LOAD DISCUSSION COMMENTS
    // ========================================

    async function loadComments() {
        try {
            const response = await api(`/tickets/${id}/comments`);
            const comments = response.data || [];

            commentsBox.innerHTML = comments.map(comment => {
                const name = comment.user_name || "Unknown";
                const initials = getInitials(name);

                const canDelete =
                    user.role === "Admin" ||
                    Number(comment.user_id) === Number(user.id);

                return `
                    <article class="comment-card">

                        <div class="comment-avatar">
                            ${escapeHTML(initials)}
                        </div>

                        <div class="comment-content">

                            <div class="comment-header">

                                <div>
                                    <div class="comment-author">
                                        ${escapeHTML(name)}
                                    </div>

                                    <div class="comment-date">
                                        ${formatDate(comment.created_at)}
                                    </div>
                                </div>

                                ${
                                    canDelete
                                    ? `
                                        <button
                                            class="comment-delete"
                                            onclick="removeComment(${Number(comment.id)})">
                                            Delete
                                        </button>
                                    `
                                    : ""
                                }

                            </div>

                            <p class="comment-message">${escapeHTML(comment.comment)}</p>

                        </div>

                    </article>
                `;
            }).join("") || `
                <div class="detail-empty">
                    No discussion yet. Be the first to leave a comment.
                </div>
            `;

        } catch (error) {
            commentsBox.innerHTML = `
                <div class="detail-error">
                    ${escapeHTML(error.message)}
                </div>
            `;
        }
    }

    // ========================================
    // LOAD ACTIVITY HISTORY
    // ========================================

    async function loadActivities() {
        try {
            const response = await api(`/activities/${id}`);
            const activities = response.data || [];

            activitiesBox.innerHTML = activities.map(activity => `
                <div class="activity-item">

                    <span class="activity-dot"></span>

                    <div class="activity-content">

                        <div class="activity-title">
                            ${escapeHTML(activity.action)}
                        </div>

                        <div class="activity-description">
                            ${escapeHTML(activity.details || "")}
                        </div>

                        <div class="activity-meta">
                            By ${escapeHTML(activity.user_name || "Unknown")}
                            · ${formatDate(activity.created_at)}
                        </div>

                    </div>

                </div>
            `).join("") || `
                <div class="detail-empty">
                    No activity recorded for this ticket yet.
                </div>
            `;

        } catch (error) {
            activitiesBox.innerHTML = `
                <div class="detail-error">
                    ${escapeHTML(error.message)}
                </div>
            `;
        }
    }

    // ========================================
    // LOAD ALL SECTIONS
    // ========================================

    async function loadAll() {
        await Promise.all([
            loadTicket(),
            loadComments(),
            loadActivities()
        ]);
    }

    // ========================================
    // ADD NEW COMMENT
    // ========================================

    commentForm.addEventListener("submit", async event => {
        event.preventDefault();

        const input = document.getElementById("commentText");
        const submitButton = commentForm.querySelector('button[type="submit"]');

        const comment = input.value.trim();

        if (!comment) {
            input.focus();
            return;
        }

        try {
            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Sending...";
            }

            await api(`/tickets/${id}/comments`, {
                method: "POST",
                body: JSON.stringify({ comment })
            });

            input.value = "";

            await loadAll();

        } catch (error) {
            alert(error.message);

        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = "Send Comment →";
            }
        }
    });

    // ========================================
    // DELETE COMMENT
    // ========================================

    window.removeComment = async commentId => {
        if (!confirm("Delete this comment?")) return;

        try {
            await api(`/tickets/${id}/comments/${commentId}`, {
                method: "DELETE"
            });

            await loadAll();

        } catch (error) {
            alert(error.message);
        }
    };

    // INITIAL LOAD
    await loadAll();
});
