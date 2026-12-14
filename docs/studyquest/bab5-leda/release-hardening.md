# Bab 5, release hardening

Both lessons remain Studio-only candidates. Media completeness is not teacher approval.
Do not use the generic Save/Publish action to stage either draft in the production database.

1. Match the eight-block package and exact audio map in base44/shared/bab5Release.mjs.
   The stable package includes each block type, display title, semantic order and payload,
   including the full script, no generated record IDs/timestamps. The Calendar scenes,
   question audio masters and cue times are part of the package.
2. Record a human review of the exact version and package with a project-authorized
   reviewer, valid reviewer account, decision date and evidence link. The evidence must
   cover listening (BM Malaysia), responsive QA and Studio QA. The clip checklist next to
   this file is not a signed review. The server-side review manifest is intentionally empty
   while any item is open. Do not mark PASS from technical playback or slot counts.
3. Approve the stored preview only as the identified reviewer, with the checklist complete.
   The canonical publisher enforces the review record, current reviewer role, and the
   versioned preview flags, validates all eight blocks and ten draft bank records, and does
   not accept force_publish for these two missions.
4. Protect isolated staging first. The current generic lesson tables have broad read rules.
   The scoped student runtime rejects drafts or old versions and does not use curated UI
   fallback for these two missions; that is not a claim of production table or CDN privacy.
   Use an approved isolated environment for staging and authentic role-based QA. Nothing
   in this candidate writes a reviewed version, grants publication or changes shared RLS.
