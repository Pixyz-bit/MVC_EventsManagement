# Functional specification and parity checklist

Event image display (2026-11-25): events without an uploaded banner show the shared generated campus image across student discovery/details/registration and administrator details/edit/create review. Uploaded banners retain precedence; the display fallback is not stored as an event upload. The approved horizontal student details modal retains complete event information, sponsor details, live seat counts, registration-state gating and the existing registration link. Standard desktop content fits without internal scrolling; long content and small viewports retain accessible scrolling and a persistent action footer. See DESIGN.md for presentation rules.

Last updated: 2026-11-24 (Asia/Manila).

## Evidence and status

M1 is a static source-code inventory, not a claim of successful execution. Evidence includes 17 portal page/action inventories plus Default.aspx, shared helpers/models, repository operations and SQL definitions, and functional scripts for filtering, scanning, charts and ticket downloads. A static audit found 67 repository procedure definitions across six repository SQL files, no C# referenced procedure missing a definition, and no unresolved declared portal server handlers among the audited event attributes.

Source paths are relative to the application in [project scope](PROJECT_SCOPE.md). Database mappings/security details belong in [database and security](DATABASE_AND_SECURITY.md); visual references in [DESIGN.md](../DESIGN.md); progress in [milestones](MILESTONES.md). The NEW MVC_EventsManagement schema is verified in M2; no old records/accounts are imported. Legacy browser workflows remain unverified. Checkboxes below mean MVC feature acceptance, not inventory or database-foundation completion.

## Page and action inventory

Destination ownership is proposed until implementation establishes routes. Every Admin action, including JSON/export, requires administrator authorization; every Student action requires student authorization.

| Source | Functional actions | Destination ownership | Rules |
| --- | --- | --- | --- |
| Default.aspx | Entry routing | Home/AccountService | AUTH-01 |
| Frontend/Login/Login.aspx | Login, local return URL, role redirect | Account/AccountService | AUTH-01, AUTH-02 |
| Frontend/AccessDenied.aspx | Denial reason and portal return | Account | AUTH-01 |
| Frontend/Admin/Admin.Master | Identity/navigation/logout | Shared layouts/Account | AUTH-01 |
| Frontend/Admin/AdminEvents.aspx | Status tabs, search/reset, details navigation, cancellation confirmation | Admin/EventService | EVENT-01, EVENT-03 |
| Frontend/Admin/CreateEvent.aspx | Form steps, sponsors add/preset/remove, image preview/upload, publish | Admin/EventService | EVENT-02, EVENT-04 |
| Frontend/Admin/EventDetails.aspx | View/edit/save/cancel edit, sponsors, banner replacement, cancellation navigation | Admin/EventService | EVENT-02, EVENT-04 |
| Frontend/Admin/StudentList.aspx | Search/filter/reset, add/edit, status, password reset, CSV template/import/export | Admin/StudentService | STUDENT-01, CSV-01 |
| Frontend/Admin/AccountManagement.aspx | Search/filter/reset, manage account/profile/role/status/password, create admin, export | Admin/AccountService | ACCOUNT-01, ACCOUNT-02 |
| Frontend/Admin/EventPreRegistered.aspx | Active/revoked cohorts, search/demographic filters, attendee details, void | Admin/RegistrationService | ROSTER-01, CANCEL-02 |
| Frontend/Admin/EventAttendance.aspx | Confirmed roster, filters, latest arrival, turnout | Admin/AttendanceService | ROSTER-01 |
| Frontend/Admin/AttendanceScanner.aspx | Camera/manual lookup, review, explicit confirmation | Admin JSON/AttendanceService | SCAN-01, CHECKIN-01 |
| Frontend/Admin/EventAnalytics.aspx | Metrics, cohorts, demographic charts/inspection, arrival intervals, history return | Admin/AttendanceService and EventService | REPORT-01 |
| Frontend/Admin/EventHistory.aspx | Search/year/outcome filters/reset, totals, report navigation | Admin/EventService | HISTORY-01 |
| Frontend/Admin/TestConnection.aspx | Connectivity/retest, latency, masked settings, errors | Admin/development diagnostics | SHARED-01 |
| Frontend/User/Dashboard.aspx | Eligible catalog/category filter, registered events, pass navigation, cancel, logout | Student/EventService and RegistrationService | DISCOVER-01, CANCEL-01 |
| Frontend/User/EventRegistration.aspx | Event/profile/confirmation steps | Student/RegistrationService | REGISTER-01, ELIGIBLE-01 |
| Frontend/User/EventPass.aspx | Owned pass, status, QR, PNG export | Student/RegistrationService | PASS-01 |
| Frontend/User/StudentProfile.aspx | Read-only profile and own password change | Student/StudentService and AccountService | PROFILE-01 |

## Authentication and account rules

### AUTH-01: Login, roles and logout

The temporary no-login design preview was removed. All administrator pages, including the directory and creation form, require authenticated administrator sessions.

- [x] Sign in with a trimmed student ID or email and a password. Missing input, wrong or unknown credentials, and inactive accounts fail authentication. If an identifier matches both, the email match takes precedence.
- [x] Supported roles are Admin and Student. Sign-in accepts validated local return URLs and otherwise routes to the correct portal. Role checks protect both portal entry routes. Apply the same authorization to future export and JSON actions.
- [x] Logout clears authentication. Account deactivation or a role change invalidates existing access on the next request.

Acceptance: both identifier forms work, inactive/unknown accounts fail, direct wrong-role endpoints are denied, external return URLs are rejected, and protected requests require login after logout.

Evidence: Login.aspx.cs, Default.aspx, AccessDenied.aspx.cs, Admin.Master.cs, SessionHelper/AdminPage/StudentPage, UserRepository.cs/.sql.

### AUTH-02: New-account credentials

- [x] User Directory account creation supports Student and Admin. An active administrator chooses the role; Student requires the existing validated profile and birthdate, while Admin requires email, password and status without a student profile. The creation service rechecks the actor and commits account/profile together; the role-dependent Add account form is integrated into User Directory.

- [x] The first administrator uses ASP.NET Core Identity password hashing and a password of 15 to 128 characters. The setup command prompts for confirmation and preserves password whitespace. The new database starts without imported or seeded accounts.
- [x] Apply the new-account hashing and password policy to account creation, password change and reset flows. Verification is recorded in TESTING.md.

Acceptance: verify new-account hashes, incorrect passwords, malformed hashes, salt regeneration and deliberate whitespace handling. No source-account upgrade or seed transition is required.

### ACCOUNT-01: Account maintenance

- [x] List/search/filter/reset by role, Active/Inactive status and student college/program/campus; show total accounts, active admins, students, locked accounts. User Directory at `/admin/users` combines both roles in one list without page tabs. Global summary boxes filter All accounts, Active administrators, Active students or Inactive accounts; each clears search/academic filters and resets paging. Header actions are Add account and Import CSV. Add account starts with Student/Administrator selection and shows only the applicable fields; reuse STUDENT-01/CSV-01 validation. The first-admin setup command remains available.
- [x] Manage email, role, active state, optional new password and student demographics when Student is selected. Validate email shape, supported role, lengths and required profile fields.
- [x] Save managed user/profile/password changes atomically. Acting admin must remain active; block self-demotion/self-deactivation and leaving no active administrator. Recheck guards inside the transaction to protect concurrent changes.
- [x] Reject stale account snapshots and handle losing concurrent/deadlocked saves with a safe reopen-and-retry message rather than an HTTP 500. Clear submitted passwords from the rendered error form; do not automatically replay a stale edit.
- [x] Show a toast after account creation or save confirms success, and show an error toast with the form still open if either operation fails. Keep the validation or retry instructions in the form. Access, role and password changes use the Save changes feedback.
- [x] Preserve existing StudentId and registration history. User Directory permits validated birthdate edits, matching the former student editor; the legacy account-save alias retains its birthdate-preserving behavior. Create an absent student profile when converting to Student; reject duplicate profiles. Promotion to Admin does not automatically delete a linked profile/history.

Acceptance: invalid email/profile causes full rollback; forged IDs cannot bypass guards; concurrent changes cannot remove the last active admin. No persisted account-photo field/write was found in the five-table schema/current account save handler; an unused upload control is not a completed feature.

### ACCOUNT-02: Account CSV export (removed)

Removed by request on 2026-11-28. User Directory has no Export CSV button, download endpoints (including account/student aliases), or export-generation service methods. CSV import and template download remain supported.

## Event management

### EVENT-01: Matrix and lifecycle

Directory rows show only status, title, venue/event date, date-only registration opening/deadline, registered/capacity occupancy and a View action. Opening and deadline are shown for every status. Department remains searchable without a visible row field. View links to the approved details page at `/admin/events/{id}`.

- [x] `/admin` and `/admin/events` list unfinished Upcoming events with All upcoming, Open, Soon, and Closed filters, search/reset, and chronological ordering. Search matches title, venue, or department. Filter counts cover all upcoming events, and results paginate at 25 per page.
- [x] Add event details navigation. Completed and cancelled events appear in `/admin/events/history`; titles open their read-only details.
- [x] Stored outcomes are Upcoming, Cancelled, Completed. Effective completion occurs at now >= EventEnd. The upcoming list excludes those rows, and history includes them as Completed at the same instant. Cancellation takes precedence. Reads derive completion without writing stored outcomes or requiring a background completion job.
- [x] Registration opening/deadline are calendar dates. Using today's date in Asia/Manila, registration is Closed if today > RegEnd or capacity has been reached, Soon if today < RegStart, and Open otherwise. The opening and deadline days are inclusive; a one-day window is supported. Event completion still uses the event end timestamp.

Acceptance: Philippine midnight at opening, the last moment of the deadline day, midnight the following day, a one-day window, exactly EventEnd, full, cancelled and completed fixtures produce correct states. Open/Soon/Close are display states, not stored outcomes.

### EVENT-02: Creation and editing

- [x] Creation inputs: title, optional description, venue, positive integer capacity, one event date/start/end, registration opening/deadline, optional audience, sponsors and image. Title/venue are required; creator comes from authentication; initial registration count is zero. `/admin/events/create` provides five steps and a final confirmation; successful publishing redirects to the directory with feedback. Editing uses the same validated input rules on the details page.
- [x] Creation validation: same-day event start precedes end; registration opening is on or before the deadline, and BOTH registration dates are strictly before the event date. Inputs use date-only registration controls and DateOnly values. Supported form years are 1753-9998, and events that have already ended are rejected. These rules also apply to editing.
- [x] Edit only unfinished Upcoming events and recheck at save. Capacity cannot fall below current reservations, including concurrent bookings. Preserve creator, lifecycle and counts during edits.
- [x] Missing/invalid event IDs return unavailable/not-found; database errors never fabricate example records.

Acceptance: invalid fields/dates/capacity write nothing; cancelled/completed events reject edits; create/edit survives reload with correct identity, associations and image.

### EVENT-03: Event cancellation

- [x] Cancellation opens a modal with a reason and explicit confirmation, Close/Keep event and Escape dismissal. Failed submissions retain the reason and submitted concurrency token. Require a trimmed 1-500 character reason. Cancel only unfinished Upcoming events. Repeated requests cannot overwrite the original reason.
- [x] Set event outcome/reason, retaining registrations, timestamps and CurrentRegistrations as history.
- [x] History includes cancelled events and opens their read-only details with the retained cancellation reason.
- [x] Registration/admission and passes honor cancelled events and show the reason. Repeated cancellation races verify that fresh lookups cannot admit after cancellation; overlapping operations may retain a valid booking/check-in committed before cancellation. Source sends no automatic emails on cancellation.

Acceptance: historical evidence/counts survive, admission/booking stop immediately, repeated/finished-event cancellation fails safely.

### EVENT-04: Audience, sponsors and images

- [x] Creation supports unrestricted audience dimensions, multiple known program codes, and optional year 1-5. College selection filters programs; the server rejects mismatched combinations. Eligibility enforcement for student booking remains in ELIGIBLE-01.
- [x] Creation stages sponsor add/preset/remove, caps input at 20 names of 150 characters, and removes case-insensitive duplicates at save. Sponsor rows have CreatedAt and identity insertion order; there is no global sponsor catalog. Editing uses the same validated input rules on the details page.
- [x] Creation and editing support upload/preview/remove with one EventPhotoPath. Editing retains the banner unless replaced or explicitly removed; replacement takes precedence over removal. Creation accepts PNG/JPEG/WEBP up to 5 MiB and validates/re-encodes pixels; see [database and security](DATABASE_AND_SECURITY.md).
- [x] Creation and editing save event/sponsors in one EF transaction. Sponsor replacement is atomic. Failed saves clean new uploads; obsolete banners are removed only after successful saves.

Acceptance: failure cannot leave partial sponsor replacement; valid associations persist; unsafe images fail; existing paths still resolve after migration.

Evidence: AdminEvents/CreateEvent/EventDetails.aspx/.cs; EventModel; EventCancellationModel/Repository; RegistrationDateTime; EventRepository/SponsorRepository.cs and related SQL.

## Students and CSV

### STUDENT-01: Student directory

- [x] `/admin/users?role=Student` provides student ID/full-name/email search, college/program/campus/status filters, reset and 25-row paging. The footer shows the displayed range and filtered total, with numbered links that retain search and filters. The shared View dialog edits profiles, account state/role and an optional replacement password in one protected save. `/admin/students` remains an alias to the same page. College selection controls program choices. Rows include account email, full name followed by the student ID in parentheses, academic placement, role and access status. The profile dialog uses the same identity format and includes birthdate and gender.
- [x] Add requires student ID, institutional email, first/last names and valid birthdate in the page flow; middle name is optional. Preserve gender/campus/department/program/state. Reject duplicate IDs/emails. Edit preserves the student identity and registration history. Birthdate may remain absent when editing an existing profile; supplied dates must be from 1900 through yesterday in Philippine time.
- [x] Year and section belong to event registrations, not current StudentTable. Student profile explains year is selected during event registration.
- [x] Admin explicitly supplies a 15–128 character password for manual creation and resets. CSV import follows CSV-01. All new passwords are stored as fresh salted hashes. Profile and CSV output omit password fields.
- [x] Create linked account/profile atomically. Coordinate full student email/state/password updates rather than allowing partial success from the separate source UI calls.

Acceptance: no orphan account/profile on failure; duplicate prevention survives concurrent requests; updated state/password is consistent across directory/account management; history remains linked.

### CSV-01: Roster exchange

- [x] UTF-8 CSV upload/template uses StudentId,FirstName,MiddleName,LastName,Gender,CampusBranch,Department,Program,Email,BirthDate.
- [x] Retain twelve-column legacy format: same first eight fields, then YearLevel,Section,Email,BirthDate. Ignore legacy year/section for profile persistence.
- [x] CSV skips header/blank lines, requires ID/first/last/email, rejects existing IDs/emails, and processes rows independently. Preserve valid rows when others fail and report accurate counts and row errors in the dialog. The toast indicates full success, partial success, an empty roster or failure.
- [x] Imported blank gender/campus defaults to Not Specified/San Bartolome. Blank imported birthdate remains null; malformed dates fail that row. Dates never determine credentials.
- [x] In Development, a blank batch password uses each new student's trimmed email as their initial password, preserving case. A supplied batch password applies to all new accounts in the upload. Other environments require a batch password. The 15–128 character password limit applies to either method.
- [x] Replace line.Split(',') with proper CSV parsing and header/schema validation; support accepted formats and quoted/Unicode content. Count success only when persistence succeeds.
- [x] CSV import/template download remain available with a 2 MB/200-row upload limit; over-limit files are rejected before import writes. CSV export was removed by the 2026-11-28 scope revision in ACCOUNT-02.

Acceptance: template and both roster formats work; quotes/commas/Unicode, blank/malformed/duplicate rows and partial success are accurate; failed rows leave no orphan accounts.

Evidence: StudentList.aspx/.cs; StudentRepository.cs/.sql; account and student export handlers.

## Student discovery and reservations

### ELIGIBLE-01: Eligibility

- [x] Every restricted dimension must match: trimmed campus/department, whole comma-delimited program token with spaces removed and known alias equivalences, and selected year. Blank/null target means unrestricted.
- [x] Browse with omitted year; final commit must supply/recheck year 1-5. One matching dimension cannot bypass another restriction.
- [x] Preserve supported program aliases: BSIT/BS Information Technology; BSCS/BS Computer Science; BSIS/BS Information Systems; BSIE/BS Industrial Engineering; BSECE/BS Electronics Engineering; BSA/BS Accountancy; BSBA/BS Business Administration; BSEntrep/BS Entrepreneurship; BECEd/Bachelor of Early Childhood Education. Browse and booking use the same case-insensitive predicate.

Acceptance: independent dimension mismatches reject, unrestricted values allow, aliases match, substrings do not, and browse/preflight/commit use consistent predicates.

### DISCOVER-01: Dashboard

- [x] Discover eligible Upcoming events with image, sponsors, venue, schedule and availability. Order Open, Soon, closed, preserving schedule order within groups. The original Web Forms dashboard layout shows the Available Events and My Registered Events views.
- [x] Non-cancelled owned registrations appear in My Registered Events rather than available catalog. Cancelled bookings allow rediscovery if otherwise eligible.
- [x] Owned registration details and ticket references remain visible when registration closes or fills. Show end, cancellation and check-in states and handle missing profiles with an empty state.
- [x] Full pass presentation, booking and student cancellation follow their separate workflow requirements.

Acceptance: no duplicate current-pass/catalog item, cancelled bookings release visibility, and owned tickets remain accessible after deadline.

### REGISTER-01: Booking

- [x] Show the source’s event summary, read-only student profile, current year/section and terms confirmation on one page.
- [x] Require terms, nonblank section within column length, year 1-5, real event/profile and authenticated student identity.
- [x] Recheck Upcoming/unfinished event, inclusive registration window, capacity, eligibility and no active booking inside the commit operation. Existing active holders navigate to their pass even when closed/full.
- [x] Insert NoShow with null CheckInTimestamp and increment CurrentRegistrations together. NoShow means reserved/unscanned here, not a finalized absence.
- [x] Allow new booking after cancellation if still eligible. The old cancelled row is retained and the new pass receives a separate reference. Event rowversion and the active-pass unique index protect concurrent updates.

Acceptance: one registration/seat for concurrent duplicate submissions; never exceed capacity; no count change on failure; selected year/section persist per booking.

### CANCEL-01: Student cancellation

- [x] Owner only, NoShow only, event Upcoming/unfinished and today's Philippine date <= RegEnd. The opening date does not affect cancellation.
- [x] Transition to Cancelled and decrement counter (never below zero) atomically. Reject Present/already-cancelled/expired/wrong-owner requests without another decrement.

Acceptance: deadline boundary honored, repeat requests release at most one seat, and forged ownership fails.

### CANCEL-02: Administrator void

- [x] Administrator voiding permits any non-Cancelled registration, including Present, regardless of deadline/event state. It retains CheckInTimestamp/history and decrements the event count once (never below zero). This is broader than student cancellation and changes historical cohort counts.
- [x] The service binds the registration to the selected event, requires explicit confirmation, and uses event/pass rowversions in one transaction. Missing/wrong-event, repeated, unconfirmed and stale submissions cannot partially update the pass/count.

Acceptance: correct attendee/event is confirmed, one transition/decrement occurs, cancelled rows stay stable and reports reflect the new status.

### PASS-01: Admission pass

- [x] Resolve a real registration by numeric route ID and enforce ownership. Unknown or other students’ IDs return 404.
- [x] Reference/QR payload is TCK-{EventId:D4}-{EventRegistrationId:D5}. Admission derives from the stored booking and event state.
- [x] Valid admission requires Upcoming/not-ended event and uncancelled/unconsumed registration. Checked-in passes remain visible as evidence with reuse warning. Event cancellation invalidates admission and displays its reason.
- [x] Show real student/program/registered year-section, schedule/venue/reference. Use the original ticket presentation and local QR/PNG libraries.

Acceptance: cross-student access fails; known reference resolves correctly; forged flags do not activate a pass; PNG QR decodes to same reference; inactive status is clear.

### PROFILE-01: Own profile/password

- [x] Academic/account details are read-only. The profile groups name, student ID and gender under Student details, and campus, program, college and year-level guidance under Academic placement. Password changes verify the current password and matching 15–128 character replacement, then save a fresh Identity hash.

Acceptance: forged user IDs cannot affect another account; mismatch/wrong current password writes nothing; new password works and old fails after success.

Evidence: Dashboard/EventRegistration/EventPass/StudentProfile.aspx/.cs; EventRegistrationModel; RegistrationRepository; EventRepository eligibility procedures; local QR/PNG assets and scripts.

## Attendance and reporting

### ROSTER-01: Lists

- [x] `/admin/events/{id}/preregistered` includes all non-Cancelled registrations, including Present, with Cancelled in a separate cohort. Student ID/name search, college/program/registered-year filters, reset and 25-row paging combine on the server. Cohort counts/options cover the whole selected event. Rows show Ticket ref, Student name/ID, College & program, Year & section, Status, then View. NoShow displays as Reserved. The attendee modal adds campus and pass cancellation confirmation. Email is intentionally omitted from rows and modal per user direction. Registration year/section comes from the booking, not a current student year.
- [x] Attendance includes only current Present registrations for the selected event, ordered by check-in timestamp then registration ID descending. Student ID/full-name/ticket-reference search combines with college/program filters and 25-row paging. Event-wide checked-in count and options remain independent of filters. Rows follow Ticket ref, Student name/ID, College & program, registered Year & section, Check-in date/time (PHT), without email or actions. Latest check-in is the first row; turnout summaries belong to the later Analytics page. Available booking seats use CurrentRegistrations; physical occupancy uses Present counts.

Acceptance: check-in stays in preregistered and appears in attendance; void moves to revoked; counts and filter scope are correct, including empty lists.

### SCAN-01: Lookup/review

- [x] Admin selects a real event; the scanner provides operator-started QR camera capture and manual lookup by ticket reference, numeric registration ID, student ID or email. Search selected event first, then other events to identify wrong-event passes. An operator-assisted USB webcam scan/review/check-in was verified on 2026-11-24; physical-device coverage and limitations are recorded in TESTING.md.
- [x] Lookup is read-only and stages attendee details without email. Authentication protects both actions; NotFound/WrongEventWarning/CancelledWarning(inactive)/DuplicateWarning/ValidPending outcomes are represented. The operator reviews the university ID and explicitly clicks Confirm check-in; the proposed ID checkbox was removed per user instruction.
- [x] Validate encoded ticket event as well as registration ID, correcting the source parser gap. Legacy pipe/space suffixes remain accepted; malformed/mismatched references cannot authorize admission.
- [x] Serialize camera startup/shutdown/device switching, release tracks on shutdown or failure, and invalidate pending capture when the page hides. Clear/new lookup prevents an obsolete request from being sent after camera shutdown; stale responses and old-camera callbacks cannot replace the current attendee. Camera failures preserve manual lookup. Client regression evidence and physical-camera status are recorded in TESTING.md.

Acceptance: lookup never changes status/time; warnings block confirmation; manual/camera paths agree; expired auth blocks both endpoints; wrong-event matches are distinguishable.

### CHECKIN-01: Confirmation

- [x] Confirm only the selected event's real registration. The conditional write rechecks selected event, registration, both rowversions, lifecycle and eligibility server-side. The client confirmation button is not the security boundary.
- [x] Atomically transition eligible NoShow to Present and store the Philippine check-in time. Reject not found, duplicate, cancelled pass, inactive/cancelled/completed/ended event. Preserve the source policy allowing check-in before EventStart; no new door-opening restriction was added.
- [x] Return persisted time/reference/attendee and updated Present count. CurrentRegistrations is unchanged. Verification method/admin identity are not persisted; no stored attendance audit log is claimed.
- [x] SQL failures, including EF-wrapped deadlocks during cancellation conflicts, return safe unavailable/relookup feedback without automatic retries or admission. Administrator pass-void conflicts return safe roster review feedback.

Acceptance: concurrent confirmations yield one success and stable timestamp; selected-event tampering fails; changes after lookup are revalidated.

### REPORT-01: Analytics

- [x] Reserved/preregistered = non-Cancelled (Present + NoShow), attended = Present, cancelled = Cancelled, unscanned = reserved - attended. No registration creation date exists; check-in time must not be used as ticket creation time.
- [x] Turnout = attended/reserved; occupancy/saturation = attended/capacity; booking fill = CurrentRegistrations/capacity; attrition = cancelled/(reserved+cancelled). Zero denominators yield zero.
- [x] Active-cohort college/program/campus/year distributions and cohort lists remain. The separate college comparison/audit section was removed from Analytics per user direction. Program chart groups top five plus Other Programs only if more than six groups. The demographic doughnut exposes category/count/share through hover/focus/tap tooltips; its visible legend/readout was removed per user direction.
- [x] Confirmed-arrival intervals support 5/15/30 minutes (default 15), floor to bucket start, fill empty buckets between first/last, handle multiple days, and choose first tied peak label. Sparse ranges fill zero windows and paginate 24 buckets per group without allocating an unbounded range. No arrivals means awaiting/empty state.
- [x] Arrival counts render as straight line segments with visible interval dots, including zero windows; peak and latest check-in stay global. Target demographics use a selectable Program/College/Year level/Campus doughnut with hover/focus/tap count/share inspection and screen-reader category values. Empty cohorts show a neutral ring/message, without fictional slices. Turnout shows active Registered, Checked in and Unscanned, labeled Did not attend for Completed events, plus lifecycle-aware status. Retain useful chart inspection/filtering and history navigation. Do not invent registration-time series or persistent live push absent source/data support.

Acceptance: deterministic mixed-status/zero/multi-department/cross-midnight fixtures produce matching totals, denominators, cohorts and intervals.

### HISTORY-01: History

- [x] `/admin/events/history` shows stored/effective Completed and Cancelled events, newest EventStart then EventId first. Rows show outcome, title/target college and venue/event date. Global total/completed/cancelled counts remain independent of filters. Search matches title, venue or college without case sensitivity; academic year and outcome filters combine, with reset and 25-row pagination. Titles open read-only details. Semester filtering remains outside the visible UI, matching the source.
- [x] The report View action opens the event Analytics report with history return context.
- [x] Academic year starts August: August–December use the event year; January–July use the preceding year. Tests cover July/August, January and June. History retains cancellation reasons and counts. Semester categories remain defined for future reporting (Aug–Dec first, Jan–May second, Jun–Jul summer).

Acceptance: August/January/June fixtures and filters agree with reports and outcome totals.

### SHARED-01: Supporting behavior

- [ ] Preserve useful validation/toasts/navigation through MVC. Source diagnostics is Admin-protected; destination plan scopes it to development with retest/latency and safe errors, avoiding secrets/raw SQL exceptions.
- [ ] Replace Web Forms control IDs/postbacks/WebMethods with MVC forms and authorized JSON actions. Reuse compatible functional libraries/data only. Distinguish DB failure from truly empty lists; do not fabricate examples.

Acceptance: malformed IDs fail safely, modifying requests have CSRF protection, secrets never appear in client errors and unavailable data is represented accurately.

Evidence: EventPreRegistered/EventAttendance/AttendanceScanner/EventAnalytics/EventHistory/TestConnection.aspx/.cs; RegistrationRepository.sql; EventRepository.sql; source inline scripts.

## Migration gaps and remaining decisions

These are findings and implementation obligations, not completed fixes. Preserve intended functionality while correcting server integrity/security defects; record deliberate product changes in the owning rule.

| ID | Finding / required follow-up | Milestone |
| --- | --- | --- |
| GAP-01 | Source live schema/browser verification was unavailable in M1; old database adoption is no longer required | New M2 schema verified; full workflow checks remain M4-M11 |
| GAP-02 | Source duplicate booking check is outside SQL transaction | M2 adds verified filtered unique index/rowversion; M8 must still implement counter/booking transactions |
| GAP-03 | Gate commit/admin void do not bind the target registration to selected event server-side | M8/M9 |
| GAP-04 | Predictable source initial passwords, plaintext login fallback and inconsistent trim/reset checks | M4/M6 hash all passwords and apply the new-account policy in AUTH-02 and CSV-01 |
| GAP-05 | Event/sponsor and some student edits can partially succeed; upload/sponsor errors may be swallowed | M5/M6 |
| GAP-06 | CSV quoted fields/header/date handling and unchecked false return distort results | M6 |
| GAP-07 | Source app local time and SQL GETDATE may differ | M2 implements tested Asia/Manila EventClock; future services must use it |
| GAP-08 | Admin void can affect Present after deadline; no check-in start-time guard | Preserve unless user changes policy; M8/M9 verification |
| GAP-09 | Photo controls/security tokens not backed by persistence; student profile can survive Admin promotion | M2/M4/M6: avoid inventing fields/deleting history |
| GAP-10 | Source schema lacks email/student-user uniqueness | M2 enforces verified unique indexes in the NEW empty database; no old-data audit/import needed |

Reference readiness belongs in DESIGN.md. The source application is unchanged.
