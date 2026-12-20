# Learning by doing: what the research says, and what to build

Research from December 2026 on one question: what would make DataOrbit teach better, beyond more lessons? It builds on `docs/research/S4-learning-science.md` (quizzes and spaced review). The short answer: **the next gains come from what the learner does, not from what the screen shows.**

## What the research says

| Finding | Evidence | How far to trust it | What it means here |
|---|---|---|---|
| What learners do with an animation matters more than what it shows | Hundhausen, Douglas and Stasko (2002), a review of 24 experiments on algorithm visualization: ["how students use AV technology has a greater impact on effectiveness"](https://www.bohrium.com/paper-details/a-meta-study-of-algorithm-visualization-effectiveness/812454576836837378-12577) than the content | High for the direction. Old, and about algorithms | Animations the learner drives with their own input: the two labs |
| Trying a problem before being taught helps | Sinha and Kapur (2021), 53 studies, 166 comparisons: [g = 0.36](https://ouci.dntb.gov.ua/works/4KnMgZq7) as observed, 0.87 after their bias correction. Younger pupils and general skills went the other way | Medium. We use the smaller number | Show the failure first, hints second, the solution last |
| Testing yourself and spreading it out work best | Dunlosky et al. (2013) rate [practice testing and distributed practice "high utility"](https://www.unb.ca/fredericton/cetl/services/teaching-tips/instructional-methods/effective-learning-techniques.html); rereading and highlighting are low | High | Solved challenges come back on the FSRS schedule |
| Drawing a concept map beats reading one | Schroeder et al. (2018), 142 effect sizes: [g = 0.72 for making maps, 0.43 for studying them](https://link.springer.com/doi/10.1007/s10648-017-9403-9) | High | Give the map's Challenge mode more room over time |
| Guessing first can make a surprising answer stick | Brod (2021), [a theory paper about simple facts](https://link.springer.com/10.3758/s13423-021-01904-1). `S4` found mixed results for pre-testing | Low | "Ask me first" in the SQL lab is optional and off by default |
| SQL beginners cannot picture the rows between clauses | [Think-aloud study with 21 students](https://scholarlypublications.universiteitleiden.nl/handle/1887/3250272): errors come from a wrong mental model, habits from other languages, and overgeneralising | Medium. Small studies | Show the rows after every clause, in the order the database works |
| Mixing similar topics helps you tell them apart | Brunmair and Richter (2019), [59 studies, 238 effect sizes](https://pubmed.ncbi.nlm.nih.gov/31556629/): a moderate overall effect, stronger when the categories look alike. They advise against it for expository texts and words | Medium. The effect depends a lot on the material | Mixed practice asks which fix, table or query is right, and does not name the topic first |
| Explaining in your own words helps | Bisra et al. (2018), 69 effect sizes: [g = 0.55](https://doi.org/10.1007/s10648-018-9434-x) for prompting learners to explain | Medium. We found nothing that tests mock interviews, or speaking against writing | The mock interview asks for spoken answers, then a checklist |
| A chatbot can raise practice scores and lower learning | Bastani et al. (2025), a field experiment with nearly a thousand pupils: [a plain chatbot raised practice results by 48%, and exam results without it were 17% lower](https://ideas.repec.org/a/nas/journl/v122y2025pe2422633122.html) than for pupils who never had it. A version that gave hints instead of answers raised practice by 127% and did no harm in the exam, but did not help there either | High for the warning. One school, mathematics | Make the learner answer first, everywhere. The prompts we hand to a chatbot forbid giving the answer |
| A carefully built AI tutor can teach well | Kestin et al. (2025), 194 physics students at Harvard: [more learned in less time than in an active class](https://pmc.ncbi.nlm.nih.gov/articles/PMC12179260/), effect size 0.63 or more. Experts wrote the questions and the step-by-step answers it used | Medium. One course, tested right after | Give the chatbot our checked answers instead of hoping it knows |
| Crossing lines, and lines through nodes, make a diagram hard to follow | [Eye tracking on graph layout](https://arxiv.org/pdf/0810.4431): crossings hurt when people trace a path, and shallow angles hurt most. Dawson, Munzner and McGrenere also model [line and node crossings](https://www.cs.ubc.ca/labs/edapt/papers/dawson2015.pdf) | High for tracing a path, which is what the map is for | Route every link around the nodes |
| Parallel lines should run side by side, as on a metro map | Pupyrev et al. (2011), ["ordered bundles"](https://arxiv.org/pdf/1209.4227), avoids running over nodes | Medium. A method, not a user study | A lane already in use costs more, so lines spread out |

**Not proven:** we found no outcome data showing that watching SQL run step by step lowers error rates. The SQL lab is a reasonable bet from the rows above, not a demonstrated result. The honest test is whether people solve a challenge unaided when it comes back.

## What we built from it

1. **A map you can trace.** Measured on the same 187 nodes and 297 links, before and after: links running through a node they do not belong to went from 58 to 0, line crossings from 1,512 to 754, and the closest two nodes are 122 units apart instead of 54. `DEMap.audit` now fails the build if a link runs through a node or a card fills up on one side.
2. **SQL lab.** 28 challenges from a first WHERE to sessions, streaks, SCD type 2 joins and building a star schema. Your own rows move through every clause. Answers are checked on a second, hidden set of data, so a lucky answer does not pass.
3. **Pipeline lab.** Seven incidents: duplicates, lost orders, a rush, skew, a poison message, late data, and all of them at once. Watch it fail, commit to a diagnosis, fix it.

4. **Modeling lab.** Five exercises: one big table to a star, two grains, a customer who moved, third normal form, and bronze, silver, gold. The learner places every column, and a wrong one is explained from the rows themselves: which row would need two values, or how far off the total would be.
5. **Storage lab.** Six exercises on one table drawn as its files: partitions, columns, small files, clustering, copy-on-write, and all of them at once. The simulator is checked against a table that is really partitioned, sorted and cut into files.
6. **Mixed practice.** Ten questions from every quiz and lab, shuffled, without naming the topic. What was missed comes first next time.
7. **Mock interview.** Five interviews of four timed questions: explain, compare, write SQL, design. No feedback until the end, then a checklist, a good answer and the likely follow-up.

8. **Today.** A short list built from the learner's own answers. For a weak lesson it follows the map's "needs" links down and points at the idea underneath when that one was missed or never seen.
9. **Connections and more map challenges.** Every one of the 297 links has a written reason. The learner explains it first, then compares. Thirteen maps to build from memory.
10. **Progress.** How often an answer was right when at least a night had passed. That is the measurement the roadmap asked for, on the learner's own device.

## Why not just ask a chatbot?

A chatbot explains almost anything, in any wording, at any hour. DataOrbit should not compete with that. It is for what a chat does not do on its own:

| What learning needs | A chat | DataOrbit |
|---|---|---|
| You try first | Gives the answer when asked, unless you hold it back | Nothing is shown before you answer, run or draw it |
| Someone decides what is next | You have to know what to ask | Today's list, from what you missed and what it builds on |
| It comes back before you forget | You have to remember to ask again | Every question, exercise and connection has a review date |
| Your work is checked, not judged | Gives an opinion on your query | Runs it, twice, on two sets of data, and shows the rows |
| You see how it fits together | One answer at a time | One map, 297 links, each with a reason |
| You can trust the facts | Usually right, sometimes confidently wrong | Written once, with sources, and checked |

They work best together, so the site hands over on purpose: learn and test here, then copy a prompt with your missed questions and the checked answers, and talk them through with Claude or ChatGPT.

This is a design argument. We have not compared learners who use DataOrbit with learners who use a chatbot.

## Roadmap

In order of value for the effort. Each line is one pull request.

- [ ] **Measure the labs.** Progress measures questions after a night. Do the same for lab exercises: solved without a hint when they come back, or not.
- [ ] **A whole module from memory.** The map challenges have six or seven ideas each. Let the learner place a full module.

**Left out on purpose:** points, badges and streak counters, because we did not find evidence that they improve learning; an AI tutor, because the site has no backend and wrong answers would break the "every fact must be true" rule; and running real PostgreSQL in the browser, because a download of several megabytes buys little over a small engine that can explain its own steps.
