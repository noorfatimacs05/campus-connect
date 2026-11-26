-- Campus Connect demo content: 12 verified student accounts with profile photos,
-- club memberships, 21 posts (image, link, document and text), threaded comments,
-- votes, 3 events and 2 announcements. Photos are hotlinked from Unsplash.
--
-- Additive and safe to re-run: it stops if the demo accounts already exist.
-- Every demo account signs in with password CampusDemo#2026 (see TEST_ACCOUNTS.md).
-- Requires the profile_avatars migration (profiles.avatar_url, post_feed.author_avatar).

do $$
declare
  pw  text := extensions.crypt('CampusDemo#2026', extensions.gen_salt('bf'));
  img text := 'https://images.unsplash.com/photo-';
  av  text := '?w=256&h=256&fit=crop&crop=faces&q=80&auto=format';
  ph  text := '?w=1600&q=80&auto=format&fit=crop';
  admin_id uuid;
  r record;
  new_id uuid;
begin
  if exists (select 1 from auth.users where email = 'ayesha.khan@example.com') then
    raise notice 'Demo content already seeded, nothing to do.';
    return;
  end if;

  ---------------------------------------------------------------- accounts
  create temp table seed_users (key text primary key, name text, roll text, email text, photo text, bio text, id uuid) on commit drop;
  insert into seed_users (key, name, roll, email, photo, bio) values
    ('ayesha',  'Ayesha Khan',      'FA22-BCS-014', 'ayesha.khan@example.com',      '1494790108377-be9c29b29330', 'UI/UX nerd running Design Studio. Figma over everything.'),
    ('hamza',   'Hamza Malik',      'FA22-BCS-027', 'hamza.malik@example.com',      '1507003211169-0a1dd7228f2d', 'Full-stack dev and Coding Club lead. Ask me about Next.js.'),
    ('zainab',  'Zainab Raza',      'FA23-BCS-041', 'zainab.raza@example.com',      '1488426862026-3ee34a7d66df', 'ML research assistant. Currently obsessed with transformers.'),
    ('ali',     'Ali Hassan',       'FA23-BCS-008', 'ali.hassan@example.com',       '1527980965255-d3b416303d12', 'Making small games with big feelings. Godot and pixel art.'),
    ('fatima',  'Fatima Noor',      'FA24-BCS-019', 'fatima.noor@example.com',      '1580489944761-15a19d654956', 'Notes, flashcards and too much chai. Study Corner mod.'),
    ('usman',   'Usman Tariq',      'FA22-BCS-033', 'usman.tariq@example.com',      '1599566150163-29194dcaad36', 'Breaking things, legally. CTF player and Linux enjoyer.'),
    ('mahnoor', 'Mahnoor Siddiqui', 'FA24-BCS-052', 'mahnoor.siddiqui@example.com', '1517841905240-472988babdf9', '3D artist learning Unity. Ask me for Blender tips.'),
    ('bilal',   'Bilal Ahmed',      'FA23-BCS-016', 'bilal.ahmed@example.com',      '1539571696357-5a69c17a67c6', 'Codeforces Expert and ICPC hopeful. DP is my love language.'),
    ('hira',    'Hira Sheikh',      'FA23-BCS-029', 'hira.sheikh@example.com',      '1544005313-94ddf0286df2',    'Data science and Kaggle. Turning messy CSVs into stories.'),
    ('daniyal', 'Daniyal Qureshi',  'FA24-BCS-007', 'daniyal.qureshi@example.com',  '1500648767791-00dcc994a43e', 'Frontend dev in progress. Currently learning React.'),
    ('sana',    'Sana Javed',       'FA22-BCS-045', 'sana.javed@example.com',       '1531123897727-8f129e1688ce', 'Security researcher in training. Blue team at heart.'),
    ('saad',    'Saad Iqbal',       'FA23-BCS-038', 'saad.iqbal@example.com',       '1506794778202-cad84cf45f1d', 'Brand and motion design. Making the department look good.');

  for r in select * from seed_users loop
    new_id := gen_random_uuid();
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change
    ) values (
      '00000000-0000-0000-0000-000000000000', new_id, 'authenticated', 'authenticated', r.email, pw, now() - interval '30 days',
      '{"provider":"email","providers":["email"]}',
      jsonb_build_object('full_name', r.name, 'roll_number', r.roll, 'email_verified', true),
      now() - interval '30 days', now(), '', '', '', ''
    );
    insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), new_id, new_id::text,
            jsonb_build_object('sub', new_id::text, 'email', r.email, 'email_verified', true),
            'email', now(), now() - interval '30 days', now());
    -- The on_auth_user_created trigger made the profile; add the photo and bio.
    update public.profiles set avatar_url = img || r.photo || av, bio = r.bio, created_at = now() - interval '30 days' where id = new_id;
    update seed_users set id = new_id where key = r.key;
  end loop;

  -- Photos for the existing role test accounts too.
  update public.profiles set avatar_url = img || '1472099645785-5658abf4ff4e' || av where roll_number = 'FA23-BCS-901' and avatar_url is null;
  update public.profiles set avatar_url = img || '1557862921-37829c790f19'    || av where roll_number = 'FA23-BCS-902' and avatar_url is null;
  update public.profiles set avatar_url = img || '1438761681033-6461ffad8d80' || av where roll_number = 'FA23-BCS-903' and avatar_url is null;
  select id into admin_id from public.profiles where role = 'admin' order by created_at limit 1;

  ---------------------------------------------------------------- memberships
  insert into public.club_members (club_id, user_id, is_moderator, joined_at)
  select c.id, u.id, m.is_mod, now() - interval '25 days'
  from (values
    ('coding-club', 'hamza', true), ('coding-club', 'daniyal', false), ('coding-club', 'bilal', false), ('coding-club', 'ali', false), ('coding-club', 'ayesha', false), ('coding-club', 'hira', false),
    ('ai-ml-society', 'zainab', true), ('ai-ml-society', 'hira', false), ('ai-ml-society', 'daniyal', false), ('ai-ml-society', 'usman', false), ('ai-ml-society', 'fatima', false),
    ('game-dev-guild', 'ali', true), ('game-dev-guild', 'mahnoor', false), ('game-dev-guild', 'saad', false), ('game-dev-guild', 'hamza', false),
    ('cyber-security-circle', 'usman', true), ('cyber-security-circle', 'sana', false), ('cyber-security-circle', 'bilal', false), ('cyber-security-circle', 'hamza', false),
    ('design-studio', 'ayesha', true), ('design-studio', 'saad', false), ('design-studio', 'mahnoor', false), ('design-studio', 'daniyal', false),
    ('study-corner', 'fatima', true), ('study-corner', 'zainab', false), ('study-corner', 'daniyal', false), ('study-corner', 'mahnoor', false), ('study-corner', 'sana', false),
    ('competitive-programming-b01f', 'bilal', true), ('competitive-programming-b01f', 'hamza', false), ('competitive-programming-b01f', 'zainab', false), ('competitive-programming-b01f', 'usman', false)
  ) as m(slug, ukey, is_mod)
  join public.clubs c on c.slug = m.slug
  join seed_users u on u.key = m.ukey
  on conflict (club_id, user_id) do nothing;

  -- The role test accounts join every club so their home feeds are full.
  insert into public.club_members (club_id, user_id, is_moderator, joined_at)
  select c.id, p.id, false, now() - interval '20 days'
  from public.clubs c cross join public.profiles p
  where p.roll_number in ('FA23-BCS-901', 'FA23-BCS-902', 'FA23-BCS-903')
  on conflict (club_id, user_id) do nothing;

  ---------------------------------------------------------------- posts
  create temp table seed_posts (key text primary key, slug text, author text, title text, body text, link text, file text, file_name text, pinned boolean, hours int, votes int, id uuid, created timestamptz) on commit drop;
  insert into seed_posts (key, slug, author, title, body, link, file, file_name, pinned, hours, votes) values
    ('p1', 'coding-club', 'hamza', 'Welcome to Coding Club: start here',
     E'New here? Say hi in the comments with what you''re building or want to learn.\n\n• Build nights every Thursday, 5–8 PM in Lab 2\n• Bring a laptop, we bring snacks\n• Any language, any level\n\nSee you Thursday.',
     null, null, null, true, 200, 11),
    ('p2', 'coding-club', 'hamza', 'Build night recap: 6 projects shipped in 3 hours',
     'Huge turnout last Thursday. We saw a bus-route tracker, a Discord bot for lab bookings, and a very serious app that rates canteen samosas. Repos are in the comments.',
     null, img || '1517694712202-14dd9538aa97' || ph, 'build-night.jpg', false, 20, 11),
    ('p3', 'coding-club', 'daniyal', 'The frontend roadmap I wish I had in first semester',
     'Not everything on it matters on day one. My order: HTML and CSS, then JavaScript, then Git, then React. Skip the rest until you''ve built three things.',
     'https://roadmap.sh/frontend', null, null, false, 46, 8),
    ('p4', 'ai-ml-society', 'zainab', 'Paper reading circle: Attention Is All You Need',
     'This Thursday at 4 PM in Seminar Room B. We''ll go through the transformer architecture section by section, and no prior ML is needed. Read pages 1–5 if you can.',
     null, img || '1677442136019-21780ecad995' || ph, 'ai-reading-circle.jpg', false, 9, 10),
    ('p5', 'ai-ml-society', 'hira', 'Our Kaggle team finished in the top 8%',
     'Three weeks of feature engineering paid off. Biggest lesson: a clean validation split beat every fancy model we tried. Notebook walkthrough at the next meetup.',
     null, img || '1551288049-bebda4e38f71' || ph, 'kaggle-results.jpg', false, 70, 9),
    ('p6', 'ai-ml-society', 'hira', 'Free Hugging Face courses: doing the LLM one together',
     'It''s free and self-paced. We''ll do one chapter a week and meet on Sundays to unblock each other. Comment if you''re in.',
     'https://huggingface.co/learn', null, null, false, 130, 6),
    ('p7', 'game-dev-guild', 'ali', 'Winter Jam theme revealed: One Button',
     'Your whole game has to be playable with a single button. 48 hours, teams of up to 3, any engine. Submissions close Sunday at midnight.',
     null, img || '1550745165-9bc0b252726f' || ph, 'winter-jam.jpg', false, 5, 11),
    ('p8', 'game-dev-guild', 'mahnoor', 'The VR headset is in the lab: book a slot',
     'We finally have a headset set up in Lab 4. 30-minute slots, with the sign-up sheet on the door. Please wipe the face pad after use.',
     null, img || '1593508512255-86ab42a8e620' || ph, 'vr-lab.jpg', false, 52, 7),
    ('p9', 'game-dev-guild', 'ali', 'Pick a jam for winter break',
     'Itch.io always has a dozen running. Start with a short one (48–72 hours) before committing to anything longer.',
     'https://itch.io/jams', null, null, false, 160, 4),
    ('p10', 'cyber-security-circle', 'usman', 'CTF practice night: recap and write-ups',
     'We solved 9 of 14 challenges, and the web ones were the crowd favorite. Write-ups go up this week. Next session is all about reverse engineering.',
     null, img || '1550751827-4bd374c3f58b' || ph, 'ctf-night.jpg', false, 28, 9),
    ('p11', 'cyber-security-circle', 'sana', 'Turn on 2FA for your university email. Today.',
     'Two students got phished this week by a fake "portal password expired" email. The portal will never ask for your password over email. Turn on 2FA, it takes two minutes.',
     null, null, null, false, 14, 11),
    ('p12', 'cyber-security-circle', 'sana', 'Upcoming CTFs we''re registering for',
     'CTFtime has the full calendar. We''re targeting two beginner-friendly ones in December. Reply if you want a spot on the team.',
     'https://ctftime.org/', null, null, false, 96, 5),
    ('p13', 'design-studio', 'ayesha', 'Color study from Saturday''s workshop',
     'We built palettes from campus photos, then tested them for contrast. A few of these are going into the department''s new posters.',
     null, img || '1561070791-2526d30994b5' || ph, 'color-study.jpg', false, 3, 10),
    ('p14', 'design-studio', 'saad', 'Sketching UI: iPad or paper?',
     'I''ve gone fully digital this semester, but I still miss the speed of paper for the first round of ideas. What does everyone else use?',
     null, img || '1558655146-9f40138edfeb' || ph, 'sketching.jpg', false, 38, 6),
    ('p15', 'design-studio', 'ayesha', 'Workshop Figma files are up',
     'All the components and the type scale we built are in the community file. Duplicate it and make it yours.',
     'https://www.figma.com/community', null, null, false, 110, 5),
    ('p16', 'study-corner', 'fatima', 'Library third floor is open till midnight during finals',
     'Quiet floor, plug points at every desk, and the chai stall stays open till 11. Group rooms can be booked at the front desk.',
     null, img || '1481627834876-b7833e8f5570' || ph, 'library.jpg', false, 7, 11),
    ('p17', 'study-corner', 'fatima', 'Git cheat sheet for the Data Structures lab',
     'Half the questions in last week''s lab were Git questions, so here''s the one-page cheat sheet. Print it and stick it on your wall.',
     null, 'https://education.github.com/git-cheat-sheet-education.pdf', 'git-cheat-sheet.pdf', false, 60, 8),
    ('p18', 'study-corner', 'daniyal', 'Looking for a study group for Theory of Automata',
     'The midterm is in two weeks and DFAs are winning. Thinking two sessions a week in the library. Anyone in Section B want to join?',
     null, null, null, false, 22, 4),
    ('p19', 'competitive-programming-b01f', 'bilal', 'Weekly contest results: congrats to the top 3',
     'Problem E had only two solves. The editorial is up for all six problems. Next contest is Saturday at 2 PM in the same lab.',
     null, img || '1461749280684-dccba630e2f6' || ph, 'contest-results.jpg', false, 16, 10),
    ('p20', 'competitive-programming-b01f', 'bilal', 'Div. 3 this Sunday: virtual participation in Lab 4',
     'We''ll do it together and upsolve right after. Bring your template code.',
     'https://codeforces.com/contests', null, null, false, 80, 6),
    ('p21', 'competitive-programming-b01f', 'hamza', 'ICPC practice: three teams, five hours, one printer',
     'Full mock contest last weekend. Team strategy matters as much as speed: who reads, who codes, who debugs. Next mock is in two weeks.',
     null, img || '1531482615713-2afd69097998' || ph, 'icpc-practice.jpg', false, 120, 8);

  for r in select p.*, c.id as club_id, u.id as author_id from seed_posts p join public.clubs c on c.slug = p.slug join seed_users u on u.key = p.author loop
    insert into public.posts (club_id, author_id, title, body, link_url, attachment_path, attachment_name, is_pinned, created_at)
    values (r.club_id, r.author_id, r.title, r.body, r.link, r.file, r.file_name, r.pinned, now() - make_interval(hours => r.hours))
    returning id into new_id;
    update seed_posts set id = new_id, created = now() - make_interval(hours => r.hours) where key = r.key;
  end loop;

  -- Upvotes from members other than the author.
  insert into public.post_votes (post_id, user_id, value)
  select p.id, v.id, 1
  from seed_posts p
  cross join lateral (
    select u.id from seed_users u where u.key <> p.author order by md5(u.key || p.key) limit p.votes
  ) v
  on conflict do nothing;

  ---------------------------------------------------------------- comments
  create temp table seed_comments (ord serial, key text, post text, parent text, author text, body text, minutes int, id uuid) on commit drop;
  insert into seed_comments (key, post, parent, author, body, minutes) values
    ('c1',  'p1',  null,  'daniyal', 'Hi! Second semester and trying to get better at React. See you Thursday!', 30),
    ('c2',  'p1',  'c1',  'hamza',   'Perfect timing, we have a React mini-track this month.', 45),
    ('c3',  'p1',  null,  'mahnoor', 'Is it okay if I mostly work on game projects?', 120),
    ('c4',  'p1',  'c3',  'hamza',   'Absolutely, any project counts.', 140),
    ('c5',  'p2',  null,  'ayesha',  'The samosa rating app deserves funding.', 25),
    ('c6',  'p2',  'c5',  'hamza',   'It already has more users than my portfolio.', 40),
    ('c7',  'p2',  null,  'bilal',   'Where''s the repo for the lab booking bot? I want to add a waitlist.', 60),
    ('c8',  'p2',  null,  'hira',    'Missed this one, coming next week for sure.', 180),
    ('c9',  'p4',  null,  'hira',    'Saving a seat. Will we cover positional encodings too?', 20),
    ('c10', 'p4',  'c9',  'zainab',  'Yes, that''s the second half.', 35),
    ('c11', 'p4',  null,  'fatima',  'Joining as a total beginner, hope that''s fine!', 90),
    ('c12', 'p4',  'c11', 'zainab',  'That''s exactly who it''s for.', 100),
    ('c13', 'p7',  null,  'saad',    'One button… so a rhythm game is basically mandatory.', 15),
    ('c14', 'p7',  'c13', 'ali',     'Or a very stressful jumping game. Surprise us.', 30),
    ('c15', 'p7',  null,  'mahnoor', 'Looking for a programmer. I can do art and sound.', 50),
    ('c16', 'p7',  'c15', 'hamza',   'I''m in if you''ll have me.', 70),
    ('c17', 'p11', null,  'usman',   'Seconding this. Also check the sender''s domain before clicking anything.', 30),
    ('c18', 'p11', null,  'daniyal', 'Just turned it on. Took less than two minutes.', 75),
    ('c19', 'p11', null,  'fatima',  'Can you share the steps for the student portal?', 120),
    ('c20', 'p11', 'c19', 'sana',    'Posting a short guide tomorrow.', 140),
    ('c21', 'p13', null,  'saad',    'The teal-and-amber one is going straight into my next poster.', 20),
    ('c22', 'p13', null,  'mahnoor', 'Can we get the hex codes?', 45),
    ('c23', 'p13', 'c22', 'ayesha',  'Adding them to the Figma file tonight.', 60),
    ('c24', 'p16', null,  'zainab',  'Finally. The second floor is basically a café during finals.', 15),
    ('c25', 'p16', null,  'sana',    'Is the chai stall open on weekends too?', 50),
    ('c26', 'p16', 'c25', 'fatima',  'Saturdays yes, Sundays no, sadly.', 65),
    ('c27', 'p19', null,  'hamza',   'Problem E was brutal. Great editorial though.', 30),
    ('c28', 'p19', null,  'zainab',  'Got C after the contest ended. Still counts emotionally.', 70),
    ('c29', 'p19', 'c28', 'bilal',   'Upsolving is how you get better. It counts.', 85),
    ('c30', 'p17', null,  'daniyal', 'Printed. It''s on my wall now.', 40),
    ('c31', 'p17', null,  'bilal',   'Add git reflog to the list, it has saved me twice.', 90),
    ('c32', 'p10', null,  'bilal',   'The SQL injection challenge was so satisfying.', 40),
    ('c33', 'p10', 'c32', 'sana',    'Wait until the reverse engineering session.', 55),
    ('c34', 'p5',  null,  'zainab',  'Congrats! Would love the notebook walkthrough.', 35),
    ('c35', 'p8',  null,  'ali',     'Booked Thursday. When is the rhythm game tournament?', 60),
    ('c36', 'p8',  'c35', 'mahnoor', 'Don''t tempt me.', 80),
    ('c37', 'p18', null,  'zainab',  'I''m in Section A but would join. Do Tuesdays work?', 50),
    ('c38', 'p18', 'c37', 'daniyal', 'Tuesday works. Library at 4?', 70);

  for r in
    select c.*, p.id as post_id, p.created as post_created, u.id as author_id
    from seed_comments c
    join seed_posts p on p.key = c.post
    join seed_users u on u.key = c.author
    order by c.ord
  loop
    insert into public.comments (post_id, parent_id, author_id, body, created_at)
    values (r.post_id, (select id from seed_comments where key = r.parent), r.author_id, r.body, r.post_created + make_interval(mins => r.minutes))
    returning id into new_id;
    update seed_comments set id = new_id where key = r.key;
  end loop;

  ---------------------------------------------------------------- events and announcements
  insert into public.events (title, description, venue, starts_at, ends_at, category, created_by) values
    ('Guest talk: Shipping ML to production',
     'An industry engineer walks through what happens after the model trains: data drift, monitoring and rollbacks. Q&A after the talk.',
     'Main Auditorium', '2026-12-03 14:00+05', '2026-12-03 15:30+05', 'career', admin_id),
    ('Game jam showcase',
     'Play every Winter Jam entry, vote for your favorite and meet the teams. Free popcorn.',
     'Student Center', '2026-12-08 16:00+05', '2026-12-08 18:00+05', 'social', admin_id),
    ('Winter Hackathon 2026',
     '24 hours, teams of up to four, three tracks: campus life, AI for good, and open. Meals provided, with prizes for the top three teams.',
     'CS Block, Labs 1–4', '2026-12-12 09:00+05', '2026-12-13 18:00+05', 'technical', admin_id);

  insert into public.announcements (author_id, title, body, category, attachment_path, attachment_name, published_at) values
    (admin_id, 'Spring 2027 course registration opens Monday',
     'Registration runs Monday to Friday on the student portal. Check prerequisites before you pick electives. Advisors hold office hours all week in Room 204.',
     'academic', null, null, now() - interval '50 hours'),
    (admin_id, 'Department photo day: Friday, 11 AM on the main lawn',
     'Final-year students, wear your department hoodies. Everyone else is welcome for the big group photo. If it rains, we move to the main auditorium.',
     'event', img || '1541339907198-e08756dedf3f' || ph, 'photo-day.jpg', now() - interval '30 hours');

  raise notice 'Seeded % accounts, % posts, % comments.', (select count(*) from seed_users), (select count(*) from seed_posts), (select count(*) from seed_comments);
end $$;
