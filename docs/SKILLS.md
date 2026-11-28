# Skills and technical references

Last updated: 2026-11-28 (Asia/Manila).

For every task, identify and apply all available skills necessary to implement and verify the work. Read each applicable skill and the references needed for the task. Use complementary guidance when several skills apply. The project's architecture, Tailwind setup, supplied design references, and documentation ownership in AGENTS.md take precedence over generic skill defaults.

ASP.NET Core and EF Core are installed. Frontend God Mode, Impeccable, and UI/UX Pro Max are available for design and frontend work.

| Candidate | Source | Intended use | State |
| --- | --- | --- | --- |
| aspnet-core | https://github.com/openai/skills/tree/main/skills/.curated/aspnet-core | MVC, DI, routing, authentication, configuration, testing | Installed via Skill Installer; relevant guidance read |
| efcore-patterns | https://github.com/aaronontheweb/dotnet-skills/tree/master/skills/efcore-patterns | Supplementary queries, tracking, migrations, transaction guidance | Installed via Skill Installer (master); relevant guidance read |
| webapp-testing | https://github.com/anthropics/skills/tree/main/skills/webapp-testing | Browser flows, screenshots, console errors | Recommended; not installed |
| recreate-reference | https://github.com/ChrstprJohn/reaw/tree/main/recreate-reference | Faithful website recreation through browser inspection, local implementation, and visual comparison | Installed via Skill Installer (main) on 2026-11-28; SKILL.md and supporting directories verified; available next turn |

Skills.sh research on 2026-11-21 showed approximately 4.3K, 1.6K, and 210.6K installs respectively; counts are historical selection signals, not quality guarantees. Source instructions were reviewed. Adapt restrictive/community defaults to actual requirements; Microsoft guidance is authoritative for framework behavior. Review install compatibility and supporting scripts when installation begins. Install only selected skills, not entire unrelated packs.

Previously researched installation commands (not executed):
```powershell
npx skills add https://github.com/openai/skills --skill aspnet-core
npx skills add https://github.com/aaronontheweb/dotnet-skills --skill efcore-patterns
npx skills add https://github.com/anthropics/skills --skill webapp-testing
```

Technical references to verify during relevant work:
- ASP.NET Core authentication migration: https://learn.microsoft.com/en-us/aspnet/core/migration/fx-to-core/areas/authentication
- EF reverse engineering: https://learn.microsoft.com/en-us/ef/core/managing-schemas/scaffolding/
- EF migrations: https://learn.microsoft.com/en-us/ef/core/managing-schemas/migrations/
- EF concurrency: https://learn.microsoft.com/en-us/ef/core/saving/concurrency
- Tailwind CLI/build/source detection: https://tailwindcss.com/docs/installation/tailwind-cli
