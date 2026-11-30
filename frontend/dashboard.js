
document.addEventListener("DOMContentLoaded", async () => {
    const user = getUser();

    if (!getToken() || !user) {
        location.href = "index.html";
        return;
    }

    document.getElementById("welcome").textContent =
        `Welcome, ${user.name}`;

    const form = document.getElementById("createForm");
    const notice = document.getElementById("notice");
    const ticketsElement = document.getElementById("tickets");

    // Add employee dashboard ticket styles
    const style = document.createElement("style");

    style.textContent = `
        .employee-page .ticket {
            background: #ffffff;
            border: 1px solid #e5eaf2;
            border-radius: 12px;
            padding: 20px;
            transition: .2s ease;
        }

        .employee-page .ticket:hover {
            border-color: #bfdbfe;
            box-shadow: 0 5px 18px rgba(37,99,235,.07);
        }

        .employee-page .ticket h3 {
            color: #172554;
            font-size: 15px;
            font-weight: 700;
            margin: 0 0 15px;
            line-height: 1.5;
        }

        .employee-page .ticket p {
            color: #64748b;
            font-size: 13px;
            margin: 10px 0;
            line-height: 1.7;
        }

        .employee-page .ticket .ticket-meta {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 9px;
        }

        .employee-page .ticket .ticket-label {
            color: #94a3b8;
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: .5px;
        }

        .employee-page .ticket .pill {
            display: inline-flex;
            align-items: center;
            padding: 5px 10px;
            border-radius: 20px;
            background: #eff6ff;
            color: #2563eb;
            font-size: 11px;
            font-weight: 700;
        }

        .employee-page .ticket .pill.Low {
            background: #f1f5f9;
            color: #475569;
        }

        .employee-page .ticket .pill.Medium {
            background: #fef3c7;
            color: #92400e;
        }

        .employee-page .ticket .pill.High {
            background: #ffedd5;
            color: #c2410c;
        }

        .employee-page .ticket .pill.Critical {
            background: #fee2e2;
            color: #b91c1c;
        }

        .employee-page .ticket .pill.Open {
            background: #dbeafe;
            color: #1d4ed8;
        }

        .employee-page .ticket .pill.InProgress {
            background: #fef3c7;
            color: #92400e;
        }

        .employee-page .ticket .pill.Resolved {
            background: #dcfce7;
            color: #15803d;
        }

        .employee-page .ticket .ticket-footer {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 12px;
            flex-wrap: wrap;
            border-top: 1px solid #f1f5f9;
            margin-top: 16px;
            padding-top: 15px;
        }

        .employee-page .ticket .technician-info {
            color: #64748b;
            font-size: 12px;
        }

        .employee-page .ticket .small-btn {
            background: #eff6ff;
            color: #2563eb;
            border: none;
            border-radius: 8px;
            padding: 9px 13px;
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
        }

        .employee-page .ticket .small-btn:hover {
            background: #2563eb;
            color: #ffffff;
        }

        .employee-page .ticket-empty {
            text-align: center;
            padding: 35px 20px;
            background: #f8fafc;
            border: 1px dashed #dbe3ef;
            border-radius: 12px;
            color: #64748b;
        }

        .employee-page .ticket-empty strong {
            display: block;
            color: #334155;
            font-size: 14px;
            margin-bottom: 7px;
        }

        .employee-page .ticket-empty p {
            font-size: 12px;
            margin: 0;
        }

        .employee-page .form-grid button:disabled {
            opacity: .65;
            cursor: not-allowed;
        }
    `;

    document.head.appendChild(style);

    // Load employee tickets
    async function load() {
        try {
            ticketsElement.innerHTML = `
                <p class="muted">Loading your tickets...</p>
            `;

            const response = await api("/tickets/my-tickets");
            const tickets = response.data || [];

            ticketsElement.innerHTML = tickets.length
                ? tickets.map(ticket => {

                    const priorityClass = String(ticket.priority || "")
                        .replace(/[^a-zA-Z0-9_-]/g, "");

                    const statusClass = String(ticket.status || "")
                        .replace(/\s+/g, "");

                    return `
                        <article class="ticket">

                            <h3>
                                #${Number(ticket.id)} —
                                ${escapeHtml(ticket.issue)}
                            </h3>

                            <div class="ticket-meta">

                                <span class="ticket-label">Priority</span>

                                <span class="pill ${priorityClass}">
                                    ${escapeHtml(ticket.priority)}
                                </span>

                                <span class="ticket-label">Status</span>

                                <span class="pill ${statusClass}">
                                    ${escapeHtml(ticket.status)}
                                </span>

                            </div>

                            <div class="ticket-footer">

                                <div class="technician-info">
                                    <strong>Assigned technician:</strong>
                                    ${escapeHtml(ticket.technician_name || "Not assigned")}
                                </div>

                                <button class="small-btn"
                                    onclick="openTicket(${Number(ticket.id)})">
                                    View Details →
                                </button>

                            </div>

                        </article>
                    `;
                }).join("")
                : `
                    <div class="ticket-empty">
                        <strong>No support tickets yet</strong>
                        <p>Create your first support ticket using the form above.</p>
                    </div>
                `;

        } catch (error) {
            ticketsElement.textContent = error.message;
        }
    }

    // Create ticket
    if (form) {
        form.addEventListener("submit", async event => {
            event.preventDefault();

            const issue = document.getElementById("issue").value.trim();
            const priority = document.getElementById("priority").value;

            if (!issue) {
                notice.textContent = "Please enter your issue.";
                notice.className = "message error";
                return;
            }

            const submitButton = form.querySelector(
                "button[type='submit'], button:not([type])"
            );

            try {
                if (submitButton) {
                    submitButton.disabled = true;
                    submitButton.textContent = "Creating...";
                }

                notice.textContent = "";

                await api("/tickets", {
                    method: "POST",
                    body: JSON.stringify({
                        issue,
                        priority
                    })
                });

                notice.textContent = "Ticket created successfully!";
                notice.className = "message success";

                form.reset();

                await load();

            } catch (error) {
                notice.textContent = error.message;
                notice.className = "message error";

            } finally {
                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.textContent = "+ Create Support Ticket";
                }
            }
        });
    }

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

// Open ticket details
function openTicket(id) {
    location.href = `ticket-details.html?id=${id}`;
}
