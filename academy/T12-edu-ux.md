# T12 · Education UX & Learning Science — W951–W1000

## Cognitive load

W951 · Three load types: **intrinsic** (content difficulty — can't reduce, only sequence), **extraneous** (format, navigation, decor, unnecessary processing — must minimize), **germane** (the productive work of connecting new to old and building schema — maximize).
W952 · The aim of a good lesson is NOT to make it as easy as possible, but to free as much working memory as possible for productive effort.
W953 · Staged complexity: introduce ONE variable, let it become background, then introduce the next. A lesson with five new variables forces tracking five new relationships simultaneously.
W954 · The learner should always be able to rely on something already learned (familiar background).
W955 · Worked examples consistently OUTPERFORM unsupported problem-solving for novices (expertise-reversal effect) — show a full worked solution first, then fade support.
W956 · Fading: support should decrease gradually as measured competence improves. SS: doubt-solution steps should collapse to hints after repeated success.
W957 · Mayer's modality principle: diagram + spoken narration beats diagram + on-screen text (auditory and visual are separate channels; text and visuals compete for the visual channel).
W958 · Mayer's redundancy principle: narrating the exact words already on screen FORCES the learner to read and listen simultaneously — commit to one channel per piece of information.
W959 · Split-attention: never make the learner mentally integrate a diagram and its explanation from different places — put the label ON the diagram.
W960 · Attention is limited like working memory: auto-scrolling feeds, glowing badge counts during a lesson, and notification popups are extraneous load in all but name.
W961 · Every tab switch or glance at a notification makes the brain reload state on return — it interferes with internal models and partly evicts task state. SS: zen mode (`body.zen41`) is the correct answer; make it the default during a session.
W962 · Treating "engagement" metrics as inherently good gets it backwards: many clicks and long session time say little about teaching; they can be busywork that keeps people active without building schema.
W963 · Learning often needs some difficulty — challenge enough to require effort, not so much that it becomes confusing or discouraging (desirable difficulties).
W964 · CLT audit checklist: split sources? redundant narration+text? >1–2 new variables per step? worked examples before problems? fading present? distraction sources during a problem? no retrieval schedule?

## Retrieval, spacing, interleaving

W965 · Recognition ≠ recall: watching videos and rereading explanations produce recognition, not the ability to retrieve independently.
W966 · Testing effect / retrieval practice: repeated retrieval plays a major role in long-term retention (Karpicke & Roediger); meta-analysis shows retrieval beats an equal amount of restudy with a medium effect (g = 0.50, 95% CI [0.42, 0.58]).
W967 · Spacing beats massing with a strong effect (g = 0.74, 95% CI [0.55, 0.91], 2021 meta-analysis).
W968 · RCT evidence (79 participants, vocabulary web app): 4 spaced sessions vs 1 massed = **+24.7 percentage points** recall (77.2% vs 52.5%); corrective feedback = **+5.2pp**; testing×feedback interaction = **+5.8pp**; optimal combination ≈ +29% over non-optimal (massed + no feedback).
W969 · Feedback's benefit appeared ONLY when combined with a high rate of retrieval trials (0.7) — feedback without retrieval practice does little.
W970 · Corrective feedback works via a prediction-error signal that switches memory systems into a more receptive encoding mode — so show the learner's wrong answer AND the correct one, not just "wrong".
W971 · Feedback should explain what went wrong and guide toward the correct idea — a red X alone is not feedback.
W972 · Feedback timing: immediate vs delayed has different effects depending on task; immediate for motor/simple items, slightly delayed can help complex ones. Default to immediate in a self-study app.
W973 · Retrieval should sometimes require real thought: if every item is an easy MCQ with an obvious answer, learners get good at RECOGNIZING without getting good at RECALLING.
W974 · Mix item types: free recall / typed answer / MCQ / worked-example completion. MCQ is fine as one of several, not the only one.
W975 · The optimal gap between sessions depends partly on how long the learner needs to remember the material (1,350+ participant interval study) — schedule to the retention goal, not a fixed ladder.
W976 · Interleaved practice (mixing problem types) beats blocked practice in maths because learners must first DISCRIMINATE which strategy applies. SS: Practice mode should interleave subjects/topics within a session, with an opt-out for blocked drilling.
W977 · Blocked practice feels better and performs worse in-session but worse on later tests — warn the user, don't just default to what feels good.
W978 · Build a visible record of what the learner has seen, how well they retained it, and when they're due to see it again — mastery/review history as a CORE feature, not a bolt-on quiz mode.
W979 · A spaced-repetition scheduler needs: item difficulty estimate, last review, interval, ease factor, and a due queue. Store per item, compute due list on demand.
W980 · Due-queue UX: "Aaj 12 review due hain" on Home is the single highest-value retention feature for a study app.
W981 · Expanding retrieval intervals (1d → 3d → 7d → 16d → 35d) are a defensible default ladder; adjust by correctness.
W982 · Lapse handling: a failed review should shorten the interval substantially but not reset it to zero (that punishes and demotivates).
W983 · Never show the answer before the learner attempts retrieval — "reveal" must cost an attempt or be explicitly chosen.
W984 · Self-rating (Again/Hard/Good/Easy) works but is biased; correctness-based scheduling is more honest where answers are checkable. SS: numeric/MCQ answers are checkable → use correctness, keep self-rating for theory.

## Motivation & habit mechanics

W985 · Streak = consecutive days of practice; it uses loss aversion to build a daily habit and works best for daily review.
W986 · Pair streaks with **streak freezes** so one missed day doesn't make a student quit entirely.
W987 · Set a minimum threshold before a day counts toward the streak (one completed recall session, or N cards) — otherwise a 10-second tap games it.
W988 · XP accumulates and never decreases; levels make progress visible and reward competence over time.
W989 · Award XP for MASTERY, not time spent: correct recalls, topics passed, quizzes completed. Time-based rewards incentivize idling.
W990 · Schedule increasing review intensity as an exam date nears: more daily cards, more practice tests, more urgent prompts.
W991 · Loss-aversion mechanics (streak at risk) must be gentle with students — one nudge, not repeated nagging; anxiety is extraneous load.
W992 · Progress visibility: show the trace of knowledge over time (what was learned, how well retained, when due) — it motivates and it informs the scheduler.
W993 · Celebration should mark mastery moments, not session-start moments.
W994 · Default sessions to QUIZZING (present item → attempt → reveal feedback) rather than to reading, because retrieval is the active ingredient.
W995 · Break suggestions should be evidence-shaped: effort-based (after N minutes of focus) and spaced (increasing break length), which is what the current break curve (5/5/5/10/15/15) approximates ✅.
W996 · A focus timer is a motivational container, not a learning mechanism — don't let timer completion award mastery XP.
W997 · Reduce friction to start: the first action on Home should begin a session in one tap (goal/subject pre-filled from last time).
W998 · Onboarding must reach the first retrieval success within ~2 minutes — that first "I got it right" is the retention hook.
W999 · Offline-first + no-account is a genuine learning advantage for Bharat students (data cost, connectivity, privacy) — state it as a feature, and make backup export the safety net.
W1000 · Product rule that ties the academy together: every UI decision is judged by whether it lowers extraneous load and raises retrieval/spacing/feedback. Pretty but distracting loses; boring but retrieval-rich wins. SS: v43 backlog is ordered by exactly this rule (`APPLY-V43.md`).
