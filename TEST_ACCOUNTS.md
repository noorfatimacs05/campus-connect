# Demo / test accounts

Seeded directly in Supabase (already email-verified) for local testing and demos. Use them to demo each role. Change or delete them before going live.

| Role | Name | Roll number | Email | Password |
| --- | --- | --- | --- | --- |
| Admin (HOD) | Test Admin | FA23-BCS-901 | admin@example.com | CampusDemo#2026 |
| Student (moderator after assignment) | Test Moderator | FA23-BCS-902 | moderator@example.com | CampusDemo#2026 |
| Student | Test Student | FA23-BCS-903 | student@example.com | CampusDemo#2026 |

## Demo students (seeded content)

Created by [`supabase/seed/demo-content.sql`](supabase/seed/demo-content.sql), along with their posts, comments, votes, events and announcements. All are verified, have Unsplash profile photos, and use the password **CampusDemo#2026**. Each one moderates the club in brackets.

| Name | Roll number | Email |
| --- | --- | --- |
| Ayesha Khan (Design Studio) | FA22-BCS-014 | ayesha.khan@example.com |
| Hamza Malik (Coding Club) | FA22-BCS-027 | hamza.malik@example.com |
| Zainab Raza (AI & ML Society) | FA23-BCS-041 | zainab.raza@example.com |
| Ali Hassan (Game Dev Guild) | FA23-BCS-008 | ali.hassan@example.com |
| Fatima Noor (Study Corner) | FA24-BCS-019 | fatima.noor@example.com |
| Usman Tariq (Cyber Security Circle) | FA22-BCS-033 | usman.tariq@example.com |
| Bilal Ahmed (Competitive Programming) | FA23-BCS-016 | bilal.ahmed@example.com |
| Mahnoor Siddiqui | FA24-BCS-052 | mahnoor.siddiqui@example.com |
| Hira Sheikh | FA23-BCS-029 | hira.sheikh@example.com |
| Daniyal Qureshi | FA24-BCS-007 | daniyal.qureshi@example.com |
| Sana Javed | FA22-BCS-045 | sana.javed@example.com |
| Saad Iqbal | FA23-BCS-038 | saad.iqbal@example.com |

Admins are promoted with SQL the first time (afterwards, any admin can promote others in **Admin console → Users & roles**):

```sql
update public.profiles set role = 'admin', admin_title = 'HOD'
where roll_number = 'FA23-BCS-901';
```
