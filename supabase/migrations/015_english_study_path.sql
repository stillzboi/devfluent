-- The interface is in English: the study path content now matches it.
-- Same rows and ids as before, so learners keep their progress.

insert into public.study_units
  (id, unit_number, level, filter_levels, title, description)
values
  (
    'unit-01', 1, 'A2+', array['a2'],
    'Async updates in Slack, Jira and Linear',
    'Share short progress updates, ask for ticket context and confirm deployments without sounding robotic.'
  ),
  (
    'unit-02', 2, 'A2+ → B1', array['a2', 'b1'],
    'Daily standups and how to explain blockers',
    'Use the past simple and present continuous to sum up your work in 90 seconds for a US team.'
  ),
  (
    'unit-03', 3, 'B1', array['b1'],
    'Constructive code reviews and pull requests',
    'Suggest code changes tactfully (“nit:”, “consider…”) and defend your decisions without sounding blunt.'
  ),
  (
    'unit-04', 4, 'B1+', array['b1', 'b2'],
    'Production incidents, debugging and post-mortems',
    'Explain root causes, latency metrics and mitigation steps under pressure in calls with product teams.'
  ),
  (
    'unit-05', 5, 'B2 goal', array['b2'],
    'Technical interviews, system design and salary negotiation in USD',
    'Think aloud in live coding, answer behavioral questions with STAR and negotiate remote compensation with confidence.'
  )
on conflict (id) do update set
  unit_number = excluded.unit_number,
  level = excluded.level,
  filter_levels = excluded.filter_levels,
  title = excluded.title,
  description = excluded.description;

insert into public.study_activities
  (id, unit_id, position, title, activity_type, duration_minutes, phrase, practice_key)
values
  (
    'u1-t1', 'unit-01', 1,
    'Writing: Ask for ticket context in Slack',
    'Slack-Escritura', 5,
    'Hey Sarah, quick question on ENG-412: should we keep backwards compatibility for v1 clients or deprecate it in this release?',
    'Use “quick question on [ticket]” to get to the point without over-apologizing.'
  ),
  (
    'u1-t2', 'unit-01', 2,
    'Vocabulary: Ticket and PR statuses',
    'Vocabulario', 4,
    'merged, cherry-picked, stale branch, hotfix, rollback, edge case, repro steps, flaky test.',
    'Learn these 8 terms to follow Slack threads and GitHub comments right away.'
  ),
  (
    'u1-t3', 'unit-01', 3,
    'Speaking: Confirm a fix in staging',
    'Speaking', 6,
    'I just deployed the fix to staging. Could you verify it on your end when you have a minute?',
    'Remote teams say “on your end” to mean “on your side” or “in your environment”.'
  ),
  (
    'u2-t1', 'unit-02', 1,
    'Vocabulary: Quick phrases for your standup',
    'Vocabulario', 4,
    'Yesterday I wrapped up the pagination refactor and opened a PR for review. Today I’m tackling the caching layer.',
    'Use “wrapped up” (finished) and “I’m tackling” (I’m working on) to sound fluent in standups.'
  ),
  (
    'u2-t2', 'unit-02', 2,
    'Speaking: Report a technical blocker clearly',
    'Speaking', 6,
    'I’m currently blocked on the auth endpoint because the staging token expires too quickly. Could someone pair with me after the call?',
    'Instead of just “I have a problem”, say “I’m blocked on [task] because [cause]” and end by asking for a specific action.'
  ),
  (
    'u2-t3', 'unit-02', 3,
    'Writing: Announce a delay in Slack',
    'Slack-Escritura', 5,
    'Heads up: the migration script took longer than expected due to legacy null values. I’ll push the updated PR by 3 PM EST.',
    'Start with “Heads up:” to warn people early, explain the technical cause in one line and give a clear estimated time.'
  ),
  (
    'u3-t1', 'unit-03', 1,
    'Writing: Suggest a refactor tactfully in a PR',
    'Slack-Escritura', 6,
    'Nit: we could extract this validation into a shared helper so it’s easier to unit test. Thoughts?',
    'Start minor comments with “Nit:” and end with “Thoughts?” to invite discussion.'
  ),
  (
    'u3-t2', 'unit-03', 2,
    'Speaking: Justify a database decision',
    'Speaking', 7,
    'We went with PostgreSQL over Mongo here because we needed strict ACID guarantees for billing transactions.',
    'The pattern “We went with [X] over [Y] because…” helps you justify decisions in design reviews.'
  ),
  (
    'u3-t3', 'unit-03', 3,
    'Vocabulary: Explain technical trade-offs',
    'Vocabulario', 5,
    'The main trade-off is between lower latency and the extra complexity of maintaining a cache.',
    'Use “trade-off” to present the benefits and costs of a decision clearly.'
  ),
  (
    'u4-t1', 'unit-04', 1,
    'Writing: Post a summary in the incident channel',
    'Slack-Escritura', 6,
    'We’ve identified the root cause and are rolling back the latest release to restore service.',
    'Separate the current status from the next action so the team can scan the update quickly.'
  ),
  (
    'u4-t2', 'unit-04', 2,
    'Speaking: Explain the root cause of an incident',
    'Speaking', 8,
    'The spike in latency was caused by a connection pool exhaustion after the traffic increase.',
    'Describe the symptom, the root cause and the mitigation, in that order.'
  ),
  (
    'u4-t3', 'unit-04', 3,
    'Vocabulary: Observability terms',
    'Vocabulario', 5,
    'latency spike, error budget, saturation, trace, mitigation, rollback.',
    'Practice these terms to explain metrics and decisions during a post-mortem.'
  ),
  (
    'u5-t1', 'unit-05', 1,
    'Speaking: System design mock interview',
    'Speaking', 12,
    'I’d start by clarifying the expected traffic and consistency requirements before choosing the storage layer.',
    'Explain your reasoning step by step and clarify the requirements before you propose an architecture.'
  ),
  (
    'u5-t2', 'unit-05', 2,
    'Speaking: Present your experience with the STAR method',
    'Speaking', 8,
    'In my previous role, I led a migration that reduced deployment time by 40 percent.',
    'Link situation, task, action and result, and highlight the measurable impact of your work.'
  ),
  (
    'u5-t3', 'unit-05', 3,
    'Writing: Propose a remote salary range',
    'Slack-Escritura', 7,
    'Based on the scope of the role and my experience, I was hoping we could discuss a range closer to…',
    'Keep a confident, collaborative tone and back up your proposal with the scope of the role.'
  )
on conflict (id) do update set
  unit_id = excluded.unit_id,
  position = excluded.position,
  title = excluded.title,
  activity_type = excluded.activity_type,
  duration_minutes = excluded.duration_minutes,
  phrase = excluded.phrase,
  practice_key = excluded.practice_key;
