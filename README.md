# My Kenya Report

My Kenya Report is a static, responsive Bootstrap site backed by Supabase Postgres and private Supabase Storage. It supports anonymous public-interest report submission, optional reporter contact details, private evidence uploads, moderation-controlled publication, status lookup, public report search, and aggregate public statistics.

## Technology and architecture

- HTML, CSS, Bootstrap 5, and browser JavaScript for the site.
- Supabase Postgres, Row Level Security, SQL RPCs, and private Storage for backend data.
- The browser uses only the Supabase publishable key in `supabase-config.js`. Never put a service-role key or other secret in this repository.
- There is no custom server, citizen account system, notification service, or rate-limiting service in this project yet.

## Supabase setup

1. In the Supabase SQL Editor, review and run `supabase-setup.sql`. It adds schema and policies, retains existing reports/contact messages and legacy statuses, and keeps previously approved reports public. It does not delete report data.
2. Confirm the `report-evidence` bucket is private and limited to the configured file types and 8 MB.
3. Configure Supabase Auth only if you need administrator access. Administrator checks use the trusted `app_metadata.role = "admin"` claim. Assign this claim only through the Supabase dashboard or a trusted server using the Admin API; never from browser code or user-editable metadata.
4. Serve the folder through a static web server or hosting provider over HTTPS. Do not open the pages directly with `file://`.
5. Test report submission, attachment upload, public listing, tracking, statistics, and contact messages in a non-production project before publishing.

For a local preview from the project root, run `python -m http.server 4173` and open `http://localhost:4173`.

## Public workflow

- `submit.html`: anonymous report form, optional contact details, and optional private evidence upload.
- `track.html`: status lookup using the high-entropy report reference.
- `reports.html`: search/filter published reports. Only reports explicitly marked public are returned.
- `report.html`: public detail view for an individual published report.
- `counties.html`: all 47 Kenyan counties with live published-report totals.
- The county and sub-county submission options use county-government sub-counties aligned with constituencies. The [IEBC lists 290 constituency offices](https://www.iebc.or.ke/docs/Physical_Locations_of_Constituency_Offices_in_Kenya_290_Constituencies.pdf); choose “Other / not listed” when a location is not represented.
- `admin.html`: trusted moderator sign-in, report review, private notes, category management, notifications, CSV export, and print/PDF export.
- Duplicate warnings run against reports from the previous 30 days.
- The submission form includes a honeypot and evidence descriptions.
- `analytics.html` and the homepage: aggregate published-report data, never invented counters.
- `admin.html`: sign-in and moderation queue for accounts with a trusted Supabase admin claim.
- `guidelines.html`, `privacy.html`, `terms.html`, and `faq.html`: user information and responsible reporting guidance.

Reports are private when submitted. Authorized moderators can review them in `admin.html` and set a permitted status plus `is_public = true`. Status changes, publication toggles, and private-note changes are recorded in audit/status-history tables. Contact details and evidence metadata are stored separately and are restricted to admin claims. Categories are seeded in the database; manage active categories through trusted Supabase tooling.

## Important production work remaining

This is a public MVP, not a fully operational or legally certified reporting service. Before accepting real sensitive reports:

- Add a trusted Edge Function or equivalent for abuse/rate limiting, CAPTCHA/spam controls, and notification delivery. Browser-only controls are not a security boundary.
- Add admin password recovery/stronger MFA requirements, admin category management, and test the moderation workflow with a real administrator account.
- Confirm moderator access and evidence download are tested with a real admin account; the SQL policies intentionally deny anonymous reads of evidence and reporter contact information.
- Have the privacy notice, retention schedule, moderation process, and terms reviewed for the Data Protection Act, 2019 and other applicable Kenyan requirements.
- Establish secure backups, incident response, data-subject request handling, and a process for unsafe, defamatory, or unsupported submissions.

The site does not provide legal or emergency services. A submitted or published allegation is not automatically verified or proven.
