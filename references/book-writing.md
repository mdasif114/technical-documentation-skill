# Writing a technical book

## Find the reader's question

Decide what the reader already knows and what they should be able to do by the last page. Pick an opening they can understand with that starting knowledge. A useful test is whether they could make a plausible prediction before seeing the explanation.

The same topic needs different openings for different readers. For a first SQL lesson, show two cinema rows with three empty seats each and ask where two friends can sit together. For engineers who know joins, show a query that returns two pairs and ask whether four tickets can be sold. For a manager, start with what the booking screen can promise a customer. Keep the underlying facts consistent.

Use the author's voice and the requested depth. A precise observation, a familiar object or a surprising result can carry the reader's interest. Avoid invented testimonials, dramatic stakes and repeated rhetorical questions. Label a fictional setting once.

## Plan the progression

Work backwards from a final task or insight. For each chapter, jot down the question it answers, what the reader brings, the new idea and where the reader will use it next. Use this plan to draft, keeping planning notes out of the book. Combine chapters that produce the same insight. Supply a missing foundation before relying on it.

Carry a concrete example across chapters when it earns its place. Keep a small record of the data, names, constraints and changes. If another example explains an idea better, make the connection explicit. A collection of independent essays can share a theme without sharing a plot.

## Make the reasoning visible

Choose the moves that suit the material. Vary their order and emphasis across chapters.

* **Invite a prediction.** Give enough evidence to reason with. “Which seat numbers will this query return?” is answerable once readers can see both tables. Give the reader room to think, then resolve the question.
* **Explain the mechanism.** Follow one item by hand before showing the general rule. If a reader predicts a different result, show which assumption would have made that prediction true.
* **Let the reader experiment.** Change one input, constraint or design choice. Give the expected result and the reason, or criteria for judging an open design exercise. Make it clear which steps change the shared example.
* **Choose the right illustration.** A table makes missing matches visible. A sequence diagram shows timing. Explain the detail worth noticing. If you use an analogy, say where the real mechanism differs.
* **Connect chapters.** Resolve the current question. Let a remaining limitation or a new ambition motivate the next one. Use a short recap when several ideas need bringing together. Skip repeated introductions and generic closing summaries.

For code, give a starting state and a way to check the output. Explain why the interesting line works. For a conceptual book, give readers a new case to reason through. Keep diagnostics and operational procedures where they advance the subject or in a separate reference section.

## Read the draft as a learner

Read the opening, chapter transitions and ending together. Does the ending deliver the promise made at the start? Can the reader apply the idea in a changed situation? Check for unexplained terms, repeated lessons, examples that silently reset and questions with no payoff. Run executable examples in reading order when possible. Check any answer key against the final text.

For a complete example, read [Can we sit together?](../assets/book/cinema.md). Notice how the unit being counted changes from seats to pairs to groups. For layout and export, follow [book design and publishing](book-themes.md).
