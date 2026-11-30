(function () {
  "use strict";

  const config = window.MY_KENYA_SUPABASE;
  const client = window.myKenyaSupabaseClient || (config && window.supabase
    ? window.supabase.createClient(config.url, config.anonKey)
    : null);
  const statuses = [
    ["submitted", "Submitted"],
    ["under_review", "Under Review"],
    ["verified", "Verified"],
    ["referred_to_authority", "Referred to Relevant Authority"],
    ["action_in_progress", "Action in Progress"],
    ["resolved", "Resolved"],
    ["closed", "Closed"],
    ["pending", "Submitted (legacy)"],
    ["approved", "Published (legacy status)"],
    ["rejected", "Rejected (legacy status)"]
  ];

  const login = document.getElementById("adminLogin");
  const panel = document.getElementById("moderationPanel");
  const message = document.getElementById("adminStatus");
  const loginForm = document.getElementById("adminLoginForm");
  const rows = document.getElementById("moderationRows");
  let queueReports = [];

  function showMessage(text, kind) {
    message.textContent = text;
    message.className = `alert alert-${kind}`;
    message.hidden = false;
  }

  function addText(parent, tag, text, className) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = text || "";
    parent.appendChild(element);
    return element;
  }

  function setAuthenticated(user) {
    const isAdmin = user && user.app_metadata && user.app_metadata.role === "admin";
    login.hidden = Boolean(isAdmin);
    panel.hidden = !isAdmin;
    if (isAdmin) {
      document.getElementById("adminIdentity").textContent = user.email || "Authorized administrator";
      loadQueue();
        loadCategories();
        loadNotifications();
    }
    return isAdmin;
  }

  function makeSubmissionCell(report) {
    const cell = document.createElement("td");
    addText(cell, "p", `${report.report_ref} · ${report.status.replaceAll("_", " ")}`, "small text-muted mb-1");
    addText(cell, "h3", report.title, "h6");
    addText(cell, "p", report.description, "small");
    addText(cell, "p", [report.county, report.sub_county, report.category, report.incident_date].filter(Boolean).join(" · "), "small text-muted mb-0");
    return cell;
  }

  function makePrivateDetailsCell(report, contact, evidence) {
    const cell = document.createElement("td");
    if (contact) {
      if (contact.name) addText(cell, "p", `Name: ${contact.name}`, "small mb-1");
      if (contact.email) {
        const link = document.createElement("a");
        link.href = `mailto:${encodeURIComponent(contact.email)}`;
        link.textContent = contact.email;
        link.className = "small d-block";
        cell.appendChild(link);
      }
    } else {
      addText(cell, "p", "Anonymous", "small text-muted");
    }
    evidence.forEach((item) => {
      const link = document.createElement("button");
      link.type = "button";
      link.className = "btn btn-sm btn-link px-0 d-block";
      link.textContent = `Open private file: ${item.file_name}`;
      link.addEventListener("click", async () => {
        link.disabled = true;
        const { data, error } = await client.storage
          .from("report-evidence")
          .createSignedUrl(item.storage_path, 300);
        link.disabled = false;
        if (error) {
          showMessage("Could not create a temporary evidence link.", "danger");
          console.error("Could not sign evidence URL:", error);
          return;
        }
        window.open(data.signedUrl, "_blank", "noopener,noreferrer");
      });
      cell.appendChild(link);
    });
    if (!contact && evidence.length === 0) addText(cell, "span", "No contact or files", "small text-muted");
    return cell;
  }

  function makeModerationCell(report, existingNote) {
    const cell = document.createElement("td");
    const form = document.createElement("form");
    form.className = "moderation-form";
    const select = document.createElement("select");
    select.className = "form-select form-select-sm mb-2";
    select.setAttribute("aria-label", `Status for ${report.report_ref}`);
    statuses.forEach(([value, label]) => {
      const option = new Option(label, value, false, value === report.status);
      select.add(option);
    });
    const publishLabel = document.createElement("label");
    publishLabel.className = "form-check mb-2";
    const publish = document.createElement("input");
    publish.type = "checkbox";
    publish.className = "form-check-input";
    publish.checked = report.is_public;
    const publishText = document.createElement("span");
    publishText.className = "form-check-label";
    publishText.textContent = "Visible publicly";
    publishLabel.append(publish, publishText);

    const note = document.createElement("textarea");
    note.className = "form-control form-control-sm mb-2";
    note.rows = 2;
    note.maxLength = 5000;
    note.value = existingNote ? existingNote.note : "";
    note.setAttribute("aria-label", `Private moderator note for ${report.report_ref}`);

    const save = document.createElement("button");
    save.type = "submit";
    save.className = "btn btn-sm btn-primary";
    save.textContent = "Save review";
    form.append(select, publishLabel, note, save);
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      save.disabled = true;
      const { error } = await client.from("reports").update({
        status: select.value,
        is_public: publish.checked
      }).eq("id", report.id);
      if (error) {
        showMessage(`Could not update ${report.report_ref}. Check the status and publication settings.`, "danger");
        console.error("Report moderation update failed:", error);
        save.disabled = false;
        return;
      }
      if (note.value.trim()) {
        const noteResult = await client.from("report_moderation_notes").upsert({
          report_id: report.id,
          note: note.value.trim()
        });
        if (noteResult.error) {
          showMessage(`Report status saved, but the private note for ${report.report_ref} was not saved.`, "warning");
          console.error("Moderation note update failed:", noteResult.error);
          save.disabled = false;
          await loadQueue();
          return;
        }
      }
      showMessage(`Review saved for ${report.report_ref}.`, "success");
      await loadQueue();
    });
    cell.appendChild(form);
    return cell;
  }

  async function loadQueue() {
    rows.replaceChildren();
    const loadingRow = document.createElement("tr");
    const loadingCell = addText(loadingRow, "td", "Loading submissions…", "text-muted text-center py-4");
    loadingCell.colSpan = 3;
    rows.appendChild(loadingRow);
    const [reportResult, contactResult, evidenceResult, noteResult] = await Promise.all([
      client.from("reports")
        .select("id,report_ref,title,description,county,sub_county,category,incident_date,status,is_public,created_at")
        .order("created_at", { ascending: false })
        .limit(200),
      client.from("reporter_contacts").select("report_id,name,email"),
      client.from("report_evidence").select("report_id,file_name,storage_path"),
      client.from("report_moderation_notes").select("report_id,note")
    ]);

    const failure = [reportResult, contactResult, evidenceResult, noteResult].find((item) => item.error);
    if (failure) {
      rows.replaceChildren();
      const row = document.createElement("tr");
      const cell = addText(row, "td", "Unable to load the moderation queue. Confirm the admin role and database policies.", "text-danger py-4");
      cell.colSpan = 3;
      rows.appendChild(row);
      console.error("Moderation queue failed:", failure.error);
      return;
    }

    rows.replaceChildren();
    queueReports = reportResult.data || [];
    if (!reportResult.data.length) {
      const row = document.createElement("tr");
      const cell = addText(row, "td", "No reports have been submitted.", "text-muted text-center py-4");
      cell.colSpan = 3;
      rows.appendChild(row);
      return;
    }
    const contacts = new Map(contactResult.data.map((item) => [item.report_id, item]));
    const notes = new Map(noteResult.data.map((item) => [item.report_id, item]));
    const evidence = evidenceResult.data.reduce((map, item) => {
      const current = map.get(item.report_id) || [];
      current.push(item);
      map.set(item.report_id, current);
      return map;
    }, new Map());

    reportResult.data.forEach((report) => {
      const row = document.createElement("tr");
      row.append(
        makeSubmissionCell(report),
        makePrivateDetailsCell(report, contacts.get(report.id), evidence.get(report.id) || []),
        makeModerationCell(report, notes.get(report.id))
      );
      rows.appendChild(row);
    });
  }

  async function loadNotifications() {
    const container = document.getElementById("notificationManager");
    if (!container || !client) return;
    const { data, error } = await client
      .from("report_notifications")
      .select("id,message,recipient_email,is_read,created_at")
      .order("created_at", { ascending: false })
      .limit(30);
    if (error) {
      container.textContent = "Could not load queued notifications.";
      console.error("Notification queue failed:", error);
      return;
    }
    container.replaceChildren();
    if (!data.length) {
      container.textContent = "No status notifications are queued.";
      return;
    }
    data.forEach((notification) => {
      const row = document.createElement("div");
      row.className = "border-bottom py-2";
      const message = document.createElement("p");
      message.className = "mb-1";
      message.textContent = notification.message;
      const meta = document.createElement("small");
      meta.className = "text-muted";
      meta.textContent = `${notification.recipient_email || "No opted-in email"} · ${notification.is_read ? "Read" : "Unread"} · ${new Date(notification.created_at).toLocaleString()}`;
      row.append(message, meta);
      container.appendChild(row);
    });
  }

  async function loadCategories() {
    const container = document.getElementById("categoryManager");
    if (!container || !client) return;
    const { data, error } = await client
      .from("report_categories")
      .select("id,name,is_active")
      .order("name");
    if (error) {
      container.textContent = "Could not load categories.";
      console.error("Could not load categories:", error);
      return;
    }
    container.replaceChildren();
    data.forEach((category) => {
      const row = document.createElement("div");
      row.className = "d-flex align-items-center justify-content-between gap-2 border-bottom py-2";
      const name = document.createElement("span");
      name.textContent = category.name;
      const active = document.createElement("button");
      active.type = "button";
      active.className = `btn btn-sm ${category.is_active ? "btn-outline-success" : "btn-outline-secondary"}`;
      active.textContent = category.is_active ? "Active" : "Inactive";
      active.addEventListener("click", async () => {
        active.disabled = true;
        const { error: updateError } = await client
          .from("report_categories")
          .update({ is_active: !category.is_active })
          .eq("id", category.id);
        if (updateError) {
          showMessage("Could not change category availability.", "danger");
          console.error("Category update failed:", updateError);
          active.disabled = false;
          return;
        }
        await loadCategories();
      });
      row.append(name, active);
      container.appendChild(row);
    });
  }

  document.getElementById("exportReports")?.addEventListener("click", () => {
    if (!queueReports.length) {
      showMessage("There are no queue records to export.", "warning");
      return;
    }
    const columns = ["report_ref", "title", "county", "sub_county", "category", "incident_date", "status", "is_public", "created_at"];
    const escapeCsv = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const lines = [
      columns.join(","),
      ...queueReports.map((report) => columns.map((column) => escapeCsv(report[column])).join(","))
    ];
    const blob = new Blob([lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `my-kenya-report-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  });

  document.getElementById("categoryForm")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const input = document.getElementById("newCategory");
    const name = input.value.trim();
    if (!name) return;
    const button = event.submitter;
    button.disabled = true;
    const { error } = await client
      .from("report_categories")
      .insert({ name, is_active: true });
    button.disabled = false;
    if (error) {
      showMessage("Could not add that category. It may already exist.", "danger");
      console.error("Category insert failed:", error);
      return;
    }
    input.value = "";
    showMessage("Category added.", "success");
    await loadCategories();
  });

  document.getElementById("printReports")?.addEventListener("click", () => {
    window.print();
  });

  if (!client) {
    showMessage("Supabase is not configured.", "danger");
    login.hidden = true;
  } else {
    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const button = loginForm.querySelector('[type="submit"]');
      button.disabled = true;
      const { data, error } = await client.auth.signInWithPassword({
        email: document.getElementById("adminEmail").value.trim(),
        password: document.getElementById("adminPassword").value
      });
      button.disabled = false;
      if (error) {
        showMessage("Sign-in failed. Check your credentials and try again.", "danger");
        console.error("Administrator sign-in failed:", error);
        return;
      }
      if (!setAuthenticated(data.user)) {
        await client.auth.signOut();
        showMessage("This account does not have administrator access.", "danger");
      } else {
        message.hidden = true;
      }
    });

    document.getElementById("resetAdminPassword")?.addEventListener("click", async () => {
      const email = document.getElementById("adminEmail").value.trim();
      if (!email) {
        showMessage("Enter your administrator email first.", "warning");
        return;
      }
      const { error } = await client.auth.resetPasswordForEmail(email, {
        redirectTo: `${location.origin}/admin.html`
      });
      if (error) {
        showMessage("Could not start password reset.", "danger");
        console.error("Password reset failed:", error);
        return;
      }
      showMessage("If the account exists, a password-reset email has been sent.", "success");
    });

    document.getElementById("adminSignOut").addEventListener("click", async () => {
      const { error } = await client.auth.signOut();
      if (error) {
        showMessage("Could not sign out. Please close this browser session and retry.", "danger");
        console.error("Administrator sign-out failed:", error);
        return;
      }
      panel.hidden = true;
      login.hidden = false;
    });

    client.auth.getSession().then(({ data, error }) => {
      if (error) {
        showMessage("Could not check the current sign-in session.", "danger");
        console.error("Session lookup failed:", error);
        return;
      }
      if (data.session && !setAuthenticated(data.session.user)) {
        client.auth.signOut();
        showMessage("This account does not have administrator access.", "danger");
      }
    });
  }
})();
