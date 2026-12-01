(function () {
  "use strict";

  const config = window.MY_KENYA_SUPABASE;
  const client = config && window.supabase
    ? window.supabase.createClient(config.url, config.anonKey)
    : null;
  window.myKenyaSupabaseClient = client;

  const counties = [
    "Baringo", "Bomet", "Bungoma", "Busia", "Elgeyo-Marakwet", "Embu", "Garissa",
    "Homa Bay", "Isiolo", "Kajiado", "Kakamega", "Kericho", "Kiambu", "Kilifi",
    "Kirinyaga", "Kisii", "Kisumu", "Kitui", "Kwale", "Laikipia", "Lamu",
    "Machakos", "Makueni", "Mandera", "Marsabit", "Meru", "Migori", "Mombasa",
    "Murang'a", "Nairobi", "Nakuru", "Nandi", "Narok", "Nyamira", "Nyandarua",
    "Nyeri", "Samburu", "Siaya", "Taita-Taveta", "Tana River", "Tharaka-Nithi",
    "Trans Nzoia", "Turkana", "Uasin Gishu", "Vihiga", "Wajir", "West Pokot"
  ];

  const subCounties = {
    "Baringo": ["Tiaty", "Baringo North", "Baringo Central", "Baringo South", "Mogotio", "Eldama Ravine"],
    "Bomet": ["Sotik", "Chepalungu", "Bomet East", "Bomet Central", "Konoin"],
    "Bungoma": ["Mount Elgon", "Sirisia", "Kabuchai", "Bumula", "Kanduyi", "Webuye East", "Webuye West", "Kimilili", "Tongaren"],
    "Busia": ["Teso North", "Teso South", "Nambale", "Matayos", "Butula", "Funyula", "Budalangi"],
    "Elgeyo-Marakwet": ["Keiyo North", "Keiyo South", "Marakwet East", "Marakwet West"],
    "Embu": ["Manyatta", "Runyenjes", "Mbeere South", "Mbeere North"],
    "Garissa": ["Garissa Township", "Balambala", "Lagdera", "Dadaab", "Fafi", "Ijara"],
    "Homa Bay": ["Kasipul", "Kabondo Kasipul", "Karachuonyo", "Rangwe", "Homa Bay Town", "Ndhiwa", "Suba North", "Suba South"],
    "Isiolo": ["Isiolo North", "Isiolo South"],
    "Kajiado": ["Kajiado North", "Kajiado Central", "Kajiado East", "Kajiado West", "Kajiado South"],
    "Kakamega": ["Lugari", "Likuyani", "Malava", "Lurambi", "Navakholo", "Mumias West", "Mumias East", "Matungu", "Butere", "Khwisero", "Shinyalu", "Ikolomani"],
    "Kericho": ["Kipkelion East", "Kipkelion West", "Ainamoi", "Bureti", "Belgut", "Sigowet-Soin"],
    "Kiambu": ["Gatundu South", "Gatundu North", "Juja", "Thika Town", "Ruiru", "Githunguri", "Kiambu", "Kiambaa", "Kabete", "Kikuyu", "Limuru", "Lari"],
    "Kilifi": ["Kilifi North", "Kilifi South", "Kaloleni", "Rabai", "Ganze", "Malindi", "Magarini"],
    "Kirinyaga": ["Mwea", "Gichugu", "Ndia", "Kirinyaga Central"],
    "Kisii": ["Bonchari", "South Mugirango", "Bomachoge Borabu", "Bobasi", "Bomachoge Chache", "Nyaribari Masaba", "Nyaribari Chache", "Kitutu Chache North", "Kitutu Chache South"],
    "Kisumu": ["Kisumu Central", "Kisumu East", "Kisumu West", "Muhoroni", "Nyakach", "Nyando", "Seme"],
    "Kitui": ["Mwingi North", "Mwingi West", "Mwingi Central", "Kitui West", "Kitui Rural", "Kitui Central", "Kitui East", "Kitui South"],
    "Kwale": ["Msambweni", "Lunga Lunga", "Matuga", "Kinango"],
    "Laikipia": ["Laikipia West", "Laikipia East", "Laikipia North"],
    "Lamu": ["Lamu East", "Lamu West"],
    "Machakos": ["Masinga", "Yatta", "Kangundo", "Matungulu", "Kathiani", "Mavoko", "Machakos Town", "Mwala"],
    "Makueni": ["Mbooni", "Kilome", "Kaiti", "Makueni", "Kibwezi West", "Kibwezi East"],
    "Mandera": ["Mandera West", "Banissa", "Mandera North", "Mandera South", "Mandera East", "Lafey"],
    "Marsabit": ["Moyale", "North Horr", "Saku", "Laisamis"],
    "Meru": ["Igembe South", "Igembe Central", "Igembe North", "Tigania West", "Tigania East", "North Imenti", "Buuri", "Central Imenti", "South Imenti"],
    "Migori": ["Awendo", "Kuria East", "Kuria West", "Nyatike", "Rongo", "Suna East", "Suna West", "Uriri"],
    "Mombasa": ["Changamwe", "Jomvu", "Kisauni", "Nyali", "Likoni", "Mvita"],
    "Murang'a": ["Kangema", "Mathioya", "Kiharu", "Kigumo", "Maragwa", "Kandara", "Gatanga"],
    "Nairobi": ["Westlands", "Dagoretti North", "Dagoretti South", "Lang'ata", "Kibra", "Roysambu", "Kasarani", "Ruaraka", "Embakasi South", "Embakasi North", "Embakasi Central", "Embakasi East", "Embakasi West", "Makadara", "Kamukunji", "Starehe", "Mathare"],
    "Nakuru": ["Molo", "Njoro", "Naivasha", "Gilgil", "Kuresoi South", "Kuresoi North", "Subukia", "Rongai", "Bahati", "Nakuru Town West", "Nakuru Town East"],
    "Nandi": ["Tinderet", "Aldai", "Nandi Hills", "Chesumei", "Emgwen", "Mosop"],
    "Narok": ["Kilgoris", "Emurua Dikirr", "Narok North", "Narok East", "Narok South", "Narok West"],
    "Nyamira": ["Kitutu Masaba", "West Mugirango", "North Mugirango", "Borabu"],
    "Nyandarua": ["Kinangop", "Kipipiri", "Ol Kalou", "Ol Jorok", "Ndaragwa"],
    "Nyeri": ["Tetu", "Kieni", "Mathira", "Othaya", "Mukurweini", "Nyeri Town"],
    "Samburu": ["Samburu West", "Samburu North", "Samburu East"],
    "Siaya": ["Ugenya", "Ugunja", "Alego Usonga", "Gem", "Bondo", "Rarieda"],
    "Taita-Taveta": ["Taveta", "Wundanyi", "Mwatate", "Voi"],
    "Tana River": ["Garsen", "Galole", "Bura"],
    "Tharaka-Nithi": ["Maara", "Chuka/Igambang'ombe", "Tharaka"],
    "Trans Nzoia": ["Kwanza", "Endebess", "Saboti", "Kiminini", "Cherangany"],
    "Turkana": ["Turkana North", "Turkana West", "Turkana Central", "Loima", "Turkana South", "Turkana East"],
    "Uasin Gishu": ["Soy", "Turbo", "Moiben", "Ainabkoi", "Kapseret", "Kesses"],
    "Vihiga": ["Vihiga", "Sabatia", "Hamisi", "Luanda", "Emuhaya"],
    "Wajir": ["Wajir North", "Wajir East", "Tarbaj", "Wajir West", "Eldas", "Wajir South"],
    "West Pokot": ["Kapenguria", "Sigor", "Kacheliba", "Pokot South"]
  };

  const categories = [
    "Corruption and Misuse of Public Funds",
    "Poor Infrastructure",
    "Roads and Transportation",
    "Healthcare",
    "Education",
    "Water and Sanitation",
    "Environmental Issues",
    "Public Service Delivery",
    "Security and Community Concerns",
    "Other Public-Interest Issues"
  ];

  const publicStatuses = {
    submitted: "Submitted",
    pending: "Submitted",
    under_review: "Under Review",
    verified: "Verified",
    approved: "Published (legacy status)",
    rejected: "Rejected (legacy status)",
    referred_to_authority: "Referred to Relevant Authority",
    action_in_progress: "Action in Progress",
    resolved: "Resolved",
    closed: "Closed"
  };

  function addOptions(select, values, placeholder) {
    if (!select) return;
    select.replaceChildren(new Option(placeholder, ""));
    values.forEach((value) => select.add(new Option(value, value)));
  }

  function setMessage(element, text, kind) {
    if (!element) return;
    element.textContent = text;
    element.className = `alert alert-${kind}`;
    element.hidden = false;
  }

  function setLoading(element, text) {
    if (!element) return;
    element.replaceChildren();
    const message = document.createElement("p");
    message.className = "empty-state";
    message.textContent = text;
    element.appendChild(message);
  }

  function createReportCard(report, linkTitle) {
    const article = document.createElement("article");
    article.className = "report-card";

    const reference = document.createElement("p");
    reference.className = "report-meta mb-2";
    reference.textContent = report.report_ref || "Public report";

    const title = document.createElement("h3");
    if (report.report_ref && linkTitle !== false) {
      const link = document.createElement("a");
      link.href = `report.html?ref=${encodeURIComponent(report.report_ref)}`;
      link.textContent = report.title;
      title.appendChild(link);
    } else {
      title.textContent = report.title;
    }

    const description = document.createElement("p");
    description.textContent = report.description;

    const meta = document.createElement("p");
    meta.className = "report-meta mb-2";
    meta.textContent = [report.county, report.sub_county, report.category]
      .filter(Boolean).join(" · ");

    const status = document.createElement("span");
    status.className = `status-pill${report.status === "resolved" ? " status-resolved" : ""}`;
    status.textContent = publicStatuses[report.status] || "Published";

    const date = document.createElement("span");
    date.className = "report-meta ms-2";
    date.textContent = report.created_at
      ? new Date(report.created_at).toLocaleDateString()
      : "";

    article.append(reference, title, description, meta, status, date);
    return article;
  }

  function setupSiteChrome() {
    const header = document.getElementById("siteHeader");
    if (header) {
      header.innerHTML = `
        <a class="skip-link" href="#main">Skip to content</a>
        <header class="site-header py-3">
          <div class="container d-flex align-items-center">
            <a class="brand-mark" href="index.html" aria-label="My Kenya Report home">
              <span class="brand-emblem" aria-hidden="true">MKR</span>
              <span><span class="brand-title d-block">My Kenya Report</span><span class="brand-tagline">Your Voice, Kenya's Accountability</span></span>
            </a>
          </div>
        </header>
        <nav class="site-nav navbar navbar-expand-lg" aria-label="Main navigation">
          <div class="container">
            <button class="navbar-toggler ms-auto" type="button" data-bs-toggle="collapse" data-bs-target="#mainNavigation" aria-controls="mainNavigation" aria-expanded="false" aria-label="Toggle navigation">
              <span class="navbar-toggler-icon"></span>
            </button>
            <div class="collapse navbar-collapse" id="mainNavigation">
              <ul class="navbar-nav me-auto gap-lg-2">
                <li class="nav-item"><a class="nav-link" href="index.html">Home</a></li>
                <li class="nav-item"><a class="nav-link" href="reports.html">Explore reports</a></li>
                <li class="nav-item"><a class="nav-link" href="counties.html">Counties</a></li>
                <li class="nav-item"><a class="nav-link" href="track.html">Track a report</a></li>
                <li class="nav-item"><a class="nav-link" href="analytics.html">Transparency data</a></li>
                <li class="nav-item"><a class="nav-link" href="guidelines.html">Guidelines</a></li>
                <li class="nav-item"><a class="nav-link" href="about.html">About</a></li>
                <li class="nav-item"><a class="nav-link" href="contact.html">Contact</a></li>
              </ul>
            </div>
          </div>
        </nav>`;

      const current = location.pathname.split("/").pop() || "index.html";
      header.querySelectorAll(".nav-link").forEach((link) => {
        if (link.getAttribute("href") === current) {
          link.classList.add("active");
          link.setAttribute("aria-current", "page");
        }
      });
    }

    const footer = document.getElementById("siteFooter");
    if (footer) {
      footer.innerHTML = `
        <footer class="site-footer">
          <div class="container">
            <div class="row g-4">
              <div class="col-lg-5">
                <p class="footer-title">My Kenya Report</p>
                <p class="mb-0">A civic platform for sharing public-interest concerns responsibly and following accountability progress across Kenya.</p>
              </div>
              <div class="col-6 col-lg-3">
                <p class="footer-title">Explore</p>
                <ul class="list-unstyled mb-0">
                  <li><a href="reports.html">Public reports</a></li>
                  <li><a href="counties.html">Counties</a></li>
                  <li><a href="analytics.html">Transparency data</a></li>
                  <li><a href="track.html">Track a report</a></li>
                </ul>
              </div>
              <div class="col-6 col-lg-3">
                <p class="footer-title">Information</p>
                <ul class="list-unstyled mb-0">
                  <li><a href="guidelines.html">Reporting guidelines</a></li>
                  <li><a href="privacy.html">Privacy</a></li>
                  <li><a href="terms.html">Terms</a></li>
                  <li><a href="faq.html">FAQs</a></li>
                  <li><a href="contact.html">Contact</a></li>
                  <li><a href="admin.html">Moderator sign in</a></li>
                </ul>
              </div>
            </div>
            <div class="footer-bottom d-flex flex-column flex-md-row justify-content-between gap-2">
              <span>© <span id="currentYear"></span> My Kenya Report</span>
              <span>Submitted reports are allegations until independently verified.</span>
            </div>
          </div>
        </footer>`;
      const year = footer.querySelector("#currentYear");
      if (year) year.textContent = new Date().getFullYear();
    }
  }

  async function loadStats() {
    const targets = document.querySelectorAll("[data-stat]");
    if (!targets.length) return;
    if (!client) {
      targets.forEach((target) => { target.textContent = "—"; });
      return;
    }
    const { data, error } = await client.rpc("get_public_stats");
    const stats = Array.isArray(data) ? data[0] : data;
    if (error || !stats) {
      targets.forEach((target) => { target.textContent = "—"; });
      const note = document.getElementById("statsStatus");
      if (note) note.textContent = "Live statistics are temporarily unavailable.";
      if (error) console.error("Could not load public statistics:", error);
      return;
    }
    const statsRow = document.getElementById("publicStats");
    if (Number(stats.total_reports) === 0) {
      if (statsRow) statsRow.hidden = true;
      const note = document.getElementById("statsStatus");
      if (note) note.textContent = "There aren’t any public reports yet. Once the first reports are reviewed and shared, the numbers will appear here.";
      return;
    }
    targets.forEach((target) => {
      const value = stats[target.dataset.stat];
      target.textContent = Number(value || 0).toLocaleString();
    });
  }

  async function loadLatestReports() {
    const container = document.getElementById("latestReports");
    if (!container) return;
    if (!client) {
      setLoading(container, "Report services are not configured.");
      return;
    }
    const { data, error } = await client.rpc("search_public_reports", {
      p_search: "",
      p_county: "",
      p_category: "",
      p_from: null,
      p_to: null,
      p_sort: "newest"
    });
    if (error) {
      setLoading(container, "Could not load public reports. Please try again later.");
      console.error("Could not load reports:", error);
      return;
    }
    container.replaceChildren();
    if (!data || !data.length) {
      const empty = document.createElement("div");
      empty.className = "col-12";
      const message = document.createElement("p");
      message.className = "empty-state";
      message.textContent = "There aren’t any public reports yet. When a report is reviewed and shared, you’ll find it here.";
      empty.appendChild(message);
      container.appendChild(empty);
      return;
    }
    data.slice(0, 3).forEach((report) => {
      const column = document.createElement("div");
      column.className = "col-md-6 col-lg-4";
      column.appendChild(createReportCard(report));
      container.appendChild(column);
    });
  }

  async function setupDirectory() {
    const form = document.getElementById("reportFilters");
    const results = document.getElementById("reportResults");
    if (!form || !results) return;
    if (!client) {
      setLoading(results, "Report services are not configured.");
      return;
    }
    addOptions(document.getElementById("filterCounty"), counties, "All counties");
    const countyParam = new URLSearchParams(location.search).get("county");
    const countyFilter = document.getElementById("filterCounty");
    if (countyParam && counties.includes(countyParam)) {
      countyFilter.value = countyParam;
    }
    const { data: activeCategories, error: categoryError } = await client
      .from("report_categories")
      .select("name")
      .eq("is_active", true)
      .order("name");
    if (categoryError) {
      console.error("Could not load report categories:", categoryError);
      setLoading(results, "Could not load report categories. Please try again later.");
      return;
    }
    addOptions(document.getElementById("filterCategory"), activeCategories.map((item) => item.name), "All categories");

    async function refresh() {
      if (!client) {
        setLoading(results, "Report services are not configured.");
        return;
      }
      setLoading(results, "Loading published reports...");
      const formData = new FormData(form);
      const { data, error } = await client.rpc("search_public_reports", {
        p_search: String(formData.get("search") || "").trim(),
        p_county: String(formData.get("county") || ""),
        p_category: String(formData.get("category") || ""),
        p_from: formData.get("from") || null,
        p_to: formData.get("to") || null,
        p_sort: String(formData.get("sort") || "newest")
      });
      if (error) {
        setLoading(results, "Could not load reports. Please try again.");
        console.error("Report search failed:", error);
        return;
      }
      results.replaceChildren();
      const summary = document.getElementById("resultCount");
      if (summary) summary.textContent = `${data ? data.length : 0} report${data && data.length === 1 ? "" : "s"} found`;
      if (!data || !data.length) {
        setLoading(results, "No reports match these filters. Try changing your search.");
        return;
      }
      data.forEach((report) => {
        const column = document.createElement("div");
        column.className = "col-md-6";
        column.appendChild(createReportCard(report));
        results.appendChild(column);
      });
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      refresh();
    });
    form.addEventListener("reset", () => window.setTimeout(refresh, 0));
    await refresh();
  }

  async function setupSubmission() {
    const form = document.getElementById("reportForm");
    if (!form) return;
    const status = document.getElementById("submitStatus");
    const countySelect = document.getElementById("county");
    const subCountySelect = document.getElementById("subCounty");
    const updateSubCounties = () => {
      if (!subCountySelect) return;
      const selectedCounty = countySelect ? countySelect.value : "";
      const values = subCounties[selectedCounty] || [];
      if (!selectedCounty) {
        subCountySelect.replaceChildren(new Option("Choose a county first", ""));
        subCountySelect.disabled = true;
        return;
      }
      addOptions(subCountySelect, [...values, "Other / not listed"], "Choose a sub-county");
      subCountySelect.disabled = false;
    };

    if (countySelect && subCountySelect) {
      countySelect.addEventListener("change", updateSubCounties);
      form.addEventListener("reset", () => window.setTimeout(updateSubCounties, 0));
    }
    const waitForInitialization = (event) => {
      event.preventDefault();
      setMessage(status, "The report form is still loading. Please wait a moment and try again.", "warning");
    };
    form.addEventListener("submit", waitForInitialization);

    addOptions(document.getElementById("county"), counties, "Choose a county");
    updateSubCounties();
    if (!client) {
      addOptions(document.getElementById("category"), categories, "Choose a category");
    } else {
      const { data: activeCategories, error: categoryError } = await client
        .from("report_categories")
        .select("name")
        .eq("is_active", true)
        .order("name");
      if (categoryError) {
        console.error("Could not load report categories:", categoryError);
        setMessage(document.getElementById("submitStatus"), "Could not load reporting categories. Please reload the page.", "danger");
        return;
      }
      addOptions(document.getElementById("category"), activeCategories.map((item) => item.name), "Choose a category");
    }
    const dateInput = document.getElementById("incidentDate");
    if (dateInput) {
      const localToday = new Date(Date.now() - new Date().getTimezoneOffset() * 60000);
      dateInput.max = localToday.toISOString().slice(0, 10);
    }

    const contactToggle = document.getElementById("shareContact");
    const contactFields = document.getElementById("contactFields");
    if (contactToggle && contactFields) {
      contactToggle.addEventListener("change", () => {
        contactFields.hidden = !contactToggle.checked;
      });
    }

    form.removeEventListener("submit", waitForInitialization);
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const button = form.querySelector('[type="submit"]');
      if (!client) {
        setMessage(status, "Report services are not configured. Please contact the site administrator.", "danger");
        return;
      }

      const title = document.getElementById("title").value.trim();
      const description = document.getElementById("description").value.trim();
      if (title.length < 5 || description.length < 20) {
        setMessage(status, "Please provide a title of at least 5 characters and a description of at least 20 characters.", "warning");
        return;
      }

      const files = Array.from(document.getElementById("evidence").files || []);
      const allowedTypes = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
      if (files.length > 3 || files.some((file) => !allowedTypes.includes(file.type) || file.size > 8 * 1024 * 1024)) {
        setMessage(status, "Attach up to 3 JPG, PNG, WebP, or PDF files. Each file must be 8 MB or smaller.", "warning");
        return;
      }

      const county = document.getElementById("county").value;
      const category = document.getElementById("category").value;
      const duplicateCheck = await client.rpc("find_duplicate_reports", {
        p_title: title,
        p_description: description,
        p_county: county,
        p_category: category
      });
      if (duplicateCheck.error) {
        console.warn("Duplicate check unavailable:", duplicateCheck.error);
      } else if (duplicateCheck.data && duplicateCheck.data.length) {
        const proceed = window.confirm(
          "A similar report may have already been submitted in this county and category in the past 30 days. Do you still want to submit this report?"
        );
        if (!proceed) {
          setMessage(status, "Submission cancelled. Please review existing reports or add more specific information.", "warning");
          return;
        }
      }

      button.disabled = true;
      button.textContent = "Submitting report…";
      status.hidden = true;
      let reportId = null;
      let reportReference = null;
      try {
        const { data, error } = await client.rpc("create_report", {
          p_title: title,
          p_description: description,
          p_county: county,
          p_sub_county: document.getElementById("subCounty").value.trim(),
          p_category: category,
          p_incident_date: dateInput.value || null,
          p_contact_name: contactToggle.checked ? document.getElementById("contactName").value.trim() || null : null,
          p_contact_email: contactToggle.checked ? document.getElementById("contactEmail").value.trim() || null : null,
          p_honeypot: document.getElementById("website").value
        });
        if (error) throw error;

        reportId = data.report_id;
        reportReference = data.report_reference;
        let evidenceFailed = false;
        for (const file of files) {
          const safeName = `${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-100)}`;
          const path = `${reportId}/${safeName}`;
          const upload = await client.storage.from("report-evidence").upload(path, file, {
            contentType: file.type,
            upsert: false
          });
          if (upload.error) {
            evidenceFailed = true;
            console.error("Evidence upload failed:", upload.error);
            continue;
          }
          const registration = await client.rpc("register_report_evidence", {
            p_report_id: reportId,
            p_file_name: safeName,
            p_content_type: file.type,
            p_size_bytes: file.size
          });
          if (registration.error) {
            evidenceFailed = true;
            console.error("Evidence registration failed:", registration.error);
          } else {
            const evidenceDescription = document.getElementById("evidenceDescription").value.trim();
            if (evidenceDescription) {
              const descriptionResult = await client.rpc("register_evidence_description", {
                p_evidence_id: registration.data,
                p_description: evidenceDescription
              });
              if (descriptionResult.error) {
                console.error("Evidence description failed:", descriptionResult.error);
              }
            }
          }
        }

        const ref = encodeURIComponent(reportReference);
        const detail = evidenceFailed
          ? " Your report was saved, but at least one attachment could not be uploaded."
          : "";
        setMessage(status, `Report submitted. Your reference is ${reportReference}.${detail} Save this reference to track progress.`, evidenceFailed ? "warning" : "success");
        const referenceLink = document.createElement("a");
        referenceLink.href = `track.html?ref=${ref}`;
        referenceLink.className = "d-block mt-2";
        referenceLink.textContent = "Track this report";
        status.appendChild(referenceLink);
        form.reset();
        if (contactFields) contactFields.hidden = true;
      } catch (error) {
        console.error("Report submission failed:", error);
        const suffix = reportId ? ` Your report reference is ${reportReference}; save it and check status before trying again.` : "";
        setMessage(status, `We could not complete the submission.${suffix} Please try again or contact support.`, "danger");
      } finally {
        button.disabled = false;
        button.textContent = "Submit report";
      }
    });
  }

  async function setupTracking() {
    const form = document.getElementById("trackingForm");
    if (!form) return;
    const input = document.getElementById("reportReference");
    const result = document.getElementById("trackingResult");
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!client) {
        setMessage(result, "Report tracking is not configured. Please contact the site administrator.", "danger");
        return;
      }
      setLoading(result, "Looking up your report…");
      const { data, error } = await client.rpc("get_report_tracking", {
        p_reference: input.value.trim().toUpperCase()
      });
      if (error) {
        setMessage(result, "We could not check this reference right now. Please try again.", "danger");
        console.error("Report tracking failed:", error);
        return;
      }
      if (!data || !data.length) {
        setMessage(result, "No report was found for that reference. Check the code and try again.", "warning");
        return;
      }
      const report = data[0];
      result.replaceChildren();
      const card = document.createElement("div");
      card.className = "surface-card";
      const heading = document.createElement("h2");
      heading.className = "h4";
      heading.textContent = report.report_ref;
      const status = document.createElement("p");
      status.className = "mb-1";
      status.textContent = `Current status: ${publicStatuses[report.status] || "Submitted"}`;
      const updated = document.createElement("p");
      updated.className = "text-muted mb-0";
      updated.textContent = `Last updated: ${new Date(report.updated_at).toLocaleString()}`;
      card.append(heading, status, updated);
      result.appendChild(card);
    });
    const params = new URLSearchParams(location.search);
    if (params.get("ref")) {
      input.value = params.get("ref");
      form.requestSubmit();
    }
  }

  async function setupReportDetail() {
    const container = document.getElementById("publicReportDetail");
    if (!container) return;
    const reference = new URLSearchParams(location.search).get("ref");
    if (!reference) {
      setMessage(container, "This report link is missing its reference.", "warning");
      return;
    }
    if (!client) {
      setMessage(container, "Report services are not configured.", "danger");
      return;
    }
    setLoading(container, "Loading report details…");
    const { data, error } = await client.rpc("get_public_report", {
      p_reference: reference.trim().toUpperCase()
    });
    if (error) {
      setMessage(container, "Could not load this report. Please try again later.", "danger");
      console.error("Could not load public report details:", error);
      return;
    }
    container.replaceChildren();
    if (!data || !data.length) {
      setMessage(container, "This report is not available for public viewing.", "warning");
      return;
    }
    container.appendChild(createReportCard(data[0], false));
  }

  async function setupContact() {
    const form = document.getElementById("contactForm");
    if (!form) return;
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const status = document.getElementById("contactStatus");
      const button = form.querySelector('[type="submit"]');
      if (!client) {
        setMessage(status, "Contact service is not configured. Please use the email address shown.", "danger");
        return;
      }
      button.disabled = true;
      button.textContent = "Sending…";
      try {
        const { error } = await client.rpc("send_contact_message", {
          p_name: document.getElementById("contactName").value.trim(),
          p_email: document.getElementById("contactEmail").value.trim(),
          p_message: document.getElementById("contactMessage").value.trim()
        });
        if (error) throw error;
        setMessage(status, "Your message was sent. Thank you for getting in touch.", "success");
        form.reset();
      } catch (error) {
        console.error("Contact message failed:", error);
        setMessage(status, "We could not send your message. Please try again later.", "danger");
      } finally {
        button.disabled = false;
        button.textContent = "Send message";
      }
    });
  }

  async function setupAnalytics() {
    const stats = document.getElementById("analyticsStats");
    const countyList = document.getElementById("countyStats");
    const categoryList = document.getElementById("categoryStats");
    if (!stats || !client) return;
    const { data, error } = await client.rpc("get_public_analytics");
    if (error) {
      setMessage(document.getElementById("analyticsStatus"), "Could not load public analytics.", "danger");
      console.error("Analytics query failed:", error);
      return;
    }
    const appendRows = (target, rows) => {
      target.replaceChildren();
      if (!rows || !rows.length) {
        const empty = document.createElement("p");
        empty.className = "text-muted";
        empty.textContent = "No published data yet.";
        target.appendChild(empty);
        return;
      }
      const max = Math.max(...rows.map((row) => Number(row.total) || 0), 1);
      rows.forEach((row) => {
        const item = document.createElement("li");
        item.className = "border-bottom py-2";
        const line = document.createElement("div");
        line.className = "d-flex justify-content-between gap-3";
        const label = document.createElement("span");
        label.textContent = row.label;
        const value = document.createElement("strong");
        value.textContent = Number(row.total).toLocaleString();
        line.append(label, value);
        const track = document.createElement("div");
        track.className = "progress mt-2";
        track.setAttribute("role", "img");
        track.setAttribute("aria-label", `${row.label}: ${value.textContent} reports`);
        const bar = document.createElement("div");
        bar.className = "progress-bar";
        bar.style.width = `${Math.max(2, (Number(row.total) / max) * 100)}%`;
        track.appendChild(bar);
        item.append(line, track);
        target.appendChild(item);
      });
    };
    stats.replaceChildren();
    const monthly = document.createElement("div");
    monthly.className = "surface-card";
    const heading = document.createElement("h2");
    heading.className = "h5";
    heading.textContent = "Reports published by month";
    const months = document.createElement("ul");
    months.className = "list-unstyled mb-0";
    monthly.append(heading, months);
    stats.appendChild(monthly);
    appendRows(countyList, data.counties);
    appendRows(categoryList, data.categories);
    appendRows(months, data.months);
  }

  async function setupCountyExplorer() {
    const container = document.getElementById("countyExplorer");
    if (!container) return;
    if (!client) {
      setLoading(container, "County reporting services are not configured.");
      return;
    }
    const counts = new Map();
    const { data, error } = await client.rpc("get_public_analytics");
    if (error) {
      setMessage(document.getElementById("countyExplorerStatus"), "Could not load county reporting totals.", "danger");
      console.error("County analytics failed:", error);
      return;
    }
    (data.counties || []).forEach((row) => counts.set(row.label, Number(row.total) || 0));
    const maximum = Math.max(...counts.values(), 1);
    container.replaceChildren();
    counties.forEach((county) => {
      const total = counts.get(county) || 0;
      const column = document.createElement("div");
      column.className = "col-sm-6 col-md-4 col-lg-3";
      const link = document.createElement("a");
      link.href = `reports.html?county=${encodeURIComponent(county)}`;
      link.className = "surface-card d-block text-decoration-none";
      link.style.minHeight = "8rem";
      if (total > 0) {
        link.style.background = `linear-gradient(135deg, rgba(23,107,69,${0.08 + (total / maximum) * 0.16}), white)`;
      }
      const title = document.createElement("h2");
      title.className = "h6 text-dark";
      title.textContent = county;
      const count = document.createElement("strong");
      count.className = "stat-value";
      count.textContent = total.toLocaleString();
      const label = document.createElement("span");
      label.className = "stat-label";
      label.textContent = total === 1 ? "published report" : "published reports";
      link.append(title, count, label);
      column.appendChild(link);
      container.appendChild(column);
    });
  }

  setupSiteChrome();
  addOptions(document.getElementById("county"), counties, "Choose a county");
  addOptions(document.getElementById("category"), categories, "Choose a category");
  loadStats();
  loadLatestReports();
  setupDirectory();
  setupSubmission();
  setupTracking();
  setupReportDetail();
  setupCountyExplorer();
  setupContact();
  setupAnalytics();
})();
