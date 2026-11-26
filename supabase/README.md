# Database

Campus Connect runs on Supabase Postgres. Everything the app relies on is defined in `migrations/`. The files are applied in filename order and are the same SQL that runs on the live project.

| Migration | What it adds |
| --- | --- |
| `20261126121313_schema.sql` | Core tables (profiles, clubs, members, club requests, posts with pins and locks, comments, votes, bookmarks, announcements, events), the `handle_new_user` signup trigger, the `is_admin` / `is_member` / `can_moderate` helpers, row-level security on every table, the `post_feed` view, and the private `attachments` storage bucket |
| `20261126125539_features_v2.sql` | In-app notifications with triggers for comments, club decisions, moderator changes, announcements and events; "edited" markers on posts and comments; the `club_directory` view; and the `set_moderator` / `set_user_role` admin functions |
| `20261126153711_profile_avatars.sql` | Profile photos (`profiles.avatar_url`), with the author's photo added to `post_feed` |

## How roles are enforced

Every table has row-level security turned on, so the database checks each request no matter which client sends it.

- **Admins** are profiles whose `role` is `admin`, with an `admin_title` of HOD, Head CR or Head GR. All three titles have the same access.
- **Moderators** are `club_members` rows with `is_moderator = true`. Their extra rights apply only inside that club.
- **Students** get the default access.

## Set up a fresh project

1. Create a Supabase project. Run the three migrations in order in the SQL editor, or link the project and run `supabase db push`.
2. Optionally load demo data from `seed/demo-content.sql`. It needs all three migrations first.
3. Put the project values in `.env.local`:

   ```
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   # Optional: branded emails through Resend
   SUPABASE_SERVICE_ROLE_KEY=
   RESEND_API_KEY=
   EMAIL_FROM=
   ```

4. To create the first admin, sign up normally, then run this in the SQL editor:

   ```sql
   update public.profiles set role = 'admin', admin_title = 'HOD' where roll_number = 'YOUR-ROLL-NO';
   ```
