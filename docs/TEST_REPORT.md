# Campus Connect: test report

Tested on 26 Nov 2026 against the Webathon brief (`Campus_Connect_Webathon_Challenge.pdf`), using the local dev server (`localhost:3000`) and the Supabase project `campus-connect`. Every flow was clicked through in a real browser with the three seeded accounts in `docs/TEST_ACCOUNTS.md`. Test data created along the way (QA posts, announcement, event, role and moderator changes) was removed or reverted afterwards.

**Result: every core requirement in the brief works end to end.** TypeScript (`tsc --noEmit`) and ESLint pass with no errors or warnings.

## Requirements coverage

### A. Club management and community

| Requirement | Result | How it was checked |
| --- | --- | --- |
| Explore clubs, join and leave | Pass | Student joined and left clubs from the club grid and club page; counts updated |
| Request a new club | Pass | Student submitted a request; it showed in "My requests" with a status stepper |
| Admin approves or rejects requests | Pass | Approved *Competitive Programming* (club went live); rejected *Robotics Society* (shown as Declined, pending count dropped to 0) |
| Admin assigns moderators per club | Pass | Assigned the test student to AI & ML Society, then removed them again |
| Moderators act only in their own club | Pass | Moderator could pin, lock and delete in Coding Club; in AI & ML Society the post menu showed only "Copy link" |
| Club feed: text posts, links, comments, replies | Pass | Created text, link and image posts; commented and replied in a thread |
| Optional: votes, pins, bookmarks, image/document sharing | Pass | Up/down votes, pin/unpin, lock/unlock, save/unsave, image upload with preview and lightbox |

### B. Official announcements

| Requirement | Result | How it was checked |
| --- | --- | --- |
| Admins publish, students view | Pass | Created, edited and deleted a QA announcement; students were notified in-app |
| Text, links or attachments, with publish date and time | Pass | Shown on every announcement ("Published Thu, 26 Nov 2026 at 6:27 PM · 2h ago"); image attachments render inline |

### C. Event calendar

| Requirement | Result | How it was checked |
| --- | --- | --- |
| Upcoming and past events | Pass | Upcoming/Past tabs plus a month calendar with event dots |
| Admins create, update and cancel | Pass | Created, edited (venue), cancelled, restored and deleted a QA event; each step confirmed with a message |
| Title, description, date, time, venue | Pass | All five shown on each event ticket |

### D. Roles and access control

| Requirement | Result | How it was checked |
| --- | --- | --- |
| HOD, Head CR and Head GR share admin access | Pass | Promoted the test student to Head CR, then revoked; the console lists all three titles |
| Moderators scoped to their clubs | Pass | See A |
| Students: join, post, comment, request clubs | Pass | All done as the student account |
| Admin pages blocked for non-admins | Pass | Student is redirected away from `/admin` with a notice |

### Technical requirements

| Requirement | Result | Notes |
| --- | --- | --- |
| Frontend, backend, persistent database | Pass | Next.js 16 server actions and Supabase Postgres; changes survive reloads |
| Authentication and role-based access | Pass | Email and password sign-in, two-step signup with a CS roll-number check, email verification, password reset. Row-level security in the database enforces roles |
| Responsive design | Pass | Checked at phone (375px), tablet (768px), laptop (1280px) and 1366×680; no sideways scrolling; bottom dock on phones |
| No static UI or dead buttons | Pass | Every button exercised above performs a real action |

## Bugs found and fixed during testing

| Bug | Fix |
| --- | --- |
| Background orbs caused a sideways scrollbar | Clipped horizontal overflow on the app shell |
| Thread line in comments rendered as a thick grey block | Comments rebuilt as chat-style bubbles with "View/Hide replies" |
| Admin → Moderators: student suggestions hidden behind the club cards | Raised the assign panel's layer and gave the list a solid background |
| `/clubs/new`, `/forgot-password` and `/reset-password` had no page title | Added titles |
| Forgot password: an invalid email showed only the browser's tooltip | Inline "Enter a valid email" error, matching the other forms |
| Active top-menu icon (e.g. Clubs) became a blank solid shape | Solid icons now cut out their detail (compass needle, house door, calendar rows, shield tick) |
| Signup asked for everything at once and didn't fit on one screen | Two steps (email and password, then name and roll number); fits at 1366×680 |

The tablet dock-overlap issue noted earlier could not be reproduced: forms clear the dock at 768px.

## Open items and recommendations

1. **Admin accounts appear in moderator suggestions.** Harmless, since admins can already moderate, but the list could be limited to students.
2. **Email delivery.** Signup and reset emails come from Supabase's built-in mailer, which is rate-limited to a few per hour. A sending-only Resend key is in `.env.local`, but Resend needs a verified domain before it can email students, and the branded emails also need `SUPABASE_SERVICE_ROLE_KEY`.
3. **Before shipping:** delete `public/_board/` (design scratch files) and change or remove the demo accounts.

### Resolved after this pass

- **Granting admin access had no confirmation.** Granting or revoking admin now asks first and spells out what the person gains or loses. Switching between HOD, Head CR and Head GR stays one click, since access doesn't change. Cancel, grant and revoke were all retested.
- **The database schema wasn't in the repo.** The three migrations that built the live database are now in `supabase/migrations/`, with a guide in `supabase/README.md`. All 11 tables match the live project.

## Not covered

- Direct database probes of row-level security (calling the API as a moderator against another club). The UI hides the controls and the policies are in place, but the raw API path wasn't exercised.
- Document (PDF/Word) attachments on announcements; image attachments were tested.
- Whether in-app notifications for a deleted announcement still link to it.
- The marketing landing page, which was being edited separately during this pass.
