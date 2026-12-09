
# Learning curriculum

The Learning Center contains 90 required daily activities in six phases of 15. The day numbers define curriculum order. Study is self-paced.

| Days | Phase | Main practice |
| --- | --- | --- |
| 1–15 | Financial foundations | Budgeting, emergency reserves and financial capacity |
| 16–30 | Stock market fundamentals | Researching securities, orders, costs and the PSE |
| 31–45 | Stock analysis | Reading statements and questioning valuation and chart signals |
| 46–60 | Trading practice | Planning hypothetical trades, costs and losses |
| 61–75 | Strategy and risk management | Defining limits, recognizing bias and checking assumptions |
| 76–90 | Performance evaluation | Interpreting realized results and reviewing plan adherence |

## Maintaining content

`frontend/src/features/learning/content/days.ts` contains original lesson content. Each row includes a title, explanation, worked example, misconception and practical exercise. `curriculum.ts` adds phase, stable IDs, linked tools and sources. Use stable IDs when revising titles. Preserve related lesson links and bump the content version when question definitions change. Factual review remains separate from structural validation.

Each activity has two questions. Five phase assessment activities include eight additional review questions each. The sixth phase has a separate ten-question performance assessment. Day 90 has a 20-question final assessment. Assessment banks reuse questions from the 180 daily questions. The final score stays separate from completion. The first five phase assessment days and final day require a submitted assessment to mark them complete. A phase completes when all its required days are marked complete.

Quiz scoring gives one point per correct answer. Multi-select requires the exact set, in any order, with no partial credit. Numerical answers are scored by absolute tolerance. Score is correct divided by graded questions × 100. Empty quizzes cannot be submitted. The progress view uses 80% as a review cue. The Learning Center average uses the latest attempt per quiz. Quiz feedback has no bearing on financial suitability.

Progress is unique completed current activity IDs divided by 90 × 100. Opening a lesson does not complete it. Versioned browser storage retains progress, quiz attempts and answers, bookmarks, notes, exercise marks, preferences, broker notes, readiness choices and the rulebook. Unknown historical IDs are retained in the backup but excluded from current completion counts. Existing attempts retain their original score and content version.

The Progress page can export learning JSON and validate a version 1 backup before explicit replacement. Invalid or unsupported stored data can be exported in its original form instead of being automatically overwritten. The shared portfolio and journal backup has yet to be implemented, so learning backup and restore currently operate independently. Storage is local to the browser and is not encrypted.

## Exercises

All exercise figures are hypothetical. The emergency fund example uses ₱8,000 per month and ₱12,000 already saved, yielding a ₱48,000 six-month target, ₱36,000 remaining, 1.5 months of coverage and 25% progress. The fee-free sizing exercise results in 20 shares, ₱2,000 acquisition cost, ₱100 modeled loss, ₱200 modeled reward and a 2:1 ratio. The fixed-fee break-even exercise gives ₱100.60 per share. The P/E example is 20. The 70% win-rate example still loses ₱200 and has a profit factor of approximately 0.7778.

Calculator presets are temporary. The fee-inclusive planner exercise uses the existing illustrative fees. The simulator reuses trading fee arithmetic for both favorable and unfavorable exits. The journal exercise creates a practice entry only when saved. Watchlist exercises are research drafts. None of the integrations writes an actual portfolio transaction.

The rulebook keeps user-defined constraints and displays them in the Trade Planner for manual review. It does not parse free text into numeric limits or alter existing plans. Financial readiness is an optional reflection with per-topic follow-up links.

Milestone 6 adds paper trading links in phases 4–6. The practice checklist marks actions using confirmed virtual executions, pending or cancelled orders, and saved reflections. A journal reflection and review can be recorded without a profitable result. Opening the practice workspace leaves daily curriculum completion unchanged.

Paper Trading Settings can export a combined learning and paper backup. Restore learning data in Learning Progress and the paper accounts in Paper Trading Settings. Each restore validates the bundle before replacing its own data.
