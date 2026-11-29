# Project scope and source application

Last updated: 2026-11-30 (Asia/Manila).

Source application (reference; preserve unchanged):
`C:\Martin Archive\Programming\ASP NET\241611JalopEventsManagement\241611JalopEventsManagement`

Destination solution:
`C:\Martin Archive\Programming\ASP NET\MVC_QCUEventsManagement`

Destination application:
`C:\Martin Archive\Programming\ASP NET\MVC_QCUEventsManagement\MVC_QCUEventsManagement`

Migrate the ASP.NET Web Forms application on .NET Framework 4.7.2 to the existing ASP.NET Core MVC application using Entity Framework Core and SQL Server. Preserve its features, business rules, permissions and workflows. Start with a new, empty database named MVC_EventsManagement. Application setup uses the source SQL only as a reference for behavior and schema. The exceptions below describe separately authorized data work. Redesign the UI/UX using user-supplied references and Tailwind CSS, as specified in DESIGN.md. The old UI is not the visual target. Its screenshots may help understand behavior only.

Observed source: administrator and student portals, session access helpers, PBKDF2 password helper, ADO.NET repositories, stored procedures, database scripts, local fonts/images/scripts, QR generation/scanning, and PNG ticket export. Repository/page logic and SQL procedures must both be inspected for rules.

The destination targets net11.0; SDK 11.0.100 builds the original starter successfully with zero warnings/errors. Exact package/setup versions belong in [setup](SETUP.md). Existing starter Bootstrap references remain untouched until the Tailwind/layout milestone.

On 2026-11-23 the user explicitly authorized fictional sample accounts/events/registrations for local visual previews. This is an additive development-only dataset in MVC_EventsManagement, not an import of source data; existing records are preserved. See SETUP.md and DATABASE_AND_SECURITY.md for the explicit command and restrictions.

On 2026-11-24 the user explicitly requested preview population and unscanned QR passes for both local applications. This authorizes additive, marked fictional records in local MVC_EventsManagement and UniversityEventDB for preview work. The dedicated LocalAdminPreview utility runs outside the application. Operational credentials, manifests and QR images stay private and untracked.

On 2026-11-30 the user authorized one private MVC-format roster derived from a Web Forms Student Directory export, with fictional student names and the source values for the other roster columns. The user will perform the import. The CSV stays untracked. MVC validates programs and assigns initial passwords according to the [roster import rules](FUNCTIONAL_SPEC.md#csv-01-roster-exchange).

Before the manual upload on 2026-11-30, the user confirmed a one-time reset of the local MVC Student Directory and its linked registration and attendance records. The reset took a verified SQL Server backup, removed the student accounts and profiles with their registrations in one transaction, and adjusted the affected event counters. A separate read verified an empty Student Directory. The recovery backup stays outside the repository.

The user also confirmed removal of the three identified demo and preview administrator accounts and their 12 events from the local MVC database. A fresh backup was verified before the transaction removed those accounts, events and 21 linked sponsor records. A separate read verified one active administrator, two remaining events and no orphaned sponsor records.
