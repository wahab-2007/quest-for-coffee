# IOOP2 curriculum coverage for Weeks 7–9

Source locators refer to the original IOOP2 slide decks and are cross-checked against the combined lecture presentation at source pages 308–378. Source decks, images, programmes, and official assessments are kept outside this project. All teaching and assessments below use newly authored examples. References use the inclusive original deck pages and the combined numbering without the Dark Recap cover.

## Week 7 — Swing and events

| Checkpoint | Lecture and source deck | Slides (deck and combined) | Concept and learning objective | Exercises | Revision or assessment |
| --- | --- | --- | --- | --- | --- |
| `w7-01` | GUI programming with Swing · `7_1_swing-basics.pptx` | 1–3 / 308–310 | Locate Swing among AWT and JavaFX and distinguish component state from the visible desktop | `w7-01-a` to `w7-01-f` | Toolkits and components |
| `w7-02` | GUI programming with Swing · `7_1_swing-basics.pptx` | 4 / 311 | Distinguish data, presentation and control in a counter that can change view | `w7-02-a` to `w7-02-f` | Identify MVC responsibilities |
| `w7-03` | GUI programming with Swing · `7_1_swing-basics.pptx` | 5, 10 / 312, 317 | Explain how a Swing component and its delegate expose a model and react to its changes | `w7-03-a` to `w7-03-f` | Trace a model notification |
| `w7-04` | GUI programming with Swing · `7_1_swing-basics.pptx` | 6 / 313 | Schedule component creation on the event dispatch thread and explain why long work belongs elsewhere | `w7-04-a` to `w7-04-f` | Route work to the correct thread |
| `w7-05` | GUI programming with Swing · `7_1_swing-basics.pptx` | 6–8 / 313–315 | Construct a top-level window, install its content, size it and choose a close operation | `w7-05-a` to `w7-05-f` | Assemble the window lifecycle |
| `w7-06` | GUI programming with Swing · `7_1_swing-basics.pptx` | 8 / 315 | Choose a layout manager and give children appropriate constraints | `w7-06-a` to `w7-06-f` | Place controls in a layout |
| `w7-07` | GUI programming with Swing · `7_1_swing-basics.pptx` | 9, 11 / 316, 318 | Select controls by purpose and use enabled state to express valid actions | `w7-07-a` to `w7-07-f` | Design an accessible form |
| `w7-08` | GUI programming with Swing · `7_1_swing-basics.pptx` | 9–10 / 316–317 | Separate indexed list data, selected index and the rendered rows | `w7-08-a` to `w7-08-f` | Trace list data and empty selection |
| `w7-09` | Events in Swing · `7_2_swing-events.pptx` | 1–5 / 319–323 | Register a listener and trace an action from source to callback to model | `w7-09-a` to `w7-09-f` | Diagnose an inert button |
| `w7-10` | Events in Swing · `7_2_swing-events.pptx` | 6 / 324 | Match an event source and listener type and handle adjusting selection correctly | `w7-10-a` to `w7-10-f` | Choose the right listener |
| `w7-11` | Events in Swing · `7_2_swing-events.pptx` | 6–7 / 324–325 | Place key bindings in the right input scope and separate shortcuts from focus-local listeners | `w7-11-a` to `w7-11-f` | Diagnose event scope |
| `w7-12` | Events in Swing · `7_2_swing-events.pptx` | 5–7 / 323–325 | Build an interface with consistent refresh, selection and background work | `w7-12-a` to `w7-12-f` | Synthesis and weekly challenge |

## Week 8 — Threads and concurrency

| Checkpoint | Lecture and source deck | Slides (deck and combined) | Concept and learning objective | Exercises | Revision or assessment |
| --- | --- | --- | --- | --- | --- |
| `w8-01` | Threads · `8_1_threads.pptx` | 1–5 / 326–330 | Separate process, thread, concurrency, parallelism, safety and liveness; estimate speed-up with Amdahl’s law | `w8-01-a` to `w8-01-f` | Classify overlapping tasks |
| `w8-02` | Threads · `8_1_threads.pptx` | 5–6 / 330–331 | Separate a Runnable task from its executing Thread and compare start with direct run | `w8-02-a` to `w8-02-f` | Trace caller and worker execution |
| `w8-03` | Threads · `8_1_threads.pptx` | 7–9 / 332–334 | Cooperatively cancel a worker and handle sleep interruption and status semantics | `w8-03-a` to `w8-03-f` | Diagnose unresponsive cancellation |
| `w8-04` | Threads · `8_1_threads.pptx` | 10–11 / 335–336 | Use join to await termination and preserve caller interruption | `w8-04-a` to `w8-04-f` | Trace dependency ordering |
| `w8-05` | Thread interference and deadlock · `8_2_thread-interference.pptx` | 1–4, 9 / 337–340, 345 | Trace the read, computation and write that cause a lost update | `w8-05-a` to `w8-05-f` | Interleaving and atomicity |
| `w8-06` | Thread interference and deadlock · `8_2_thread-interference.pptx` | 5, 9 / 341, 345 | Establish visibility with happens-before edges and distinguish volatile visibility from compound atomicity | `w8-06-a` to `w8-06-f` | Construct a visibility argument |
| `w8-07` | Thread interference and deadlock · `8_2_thread-interference.pptx` | 6–8 / 342–344 | Choose the shared monitor that protects an invariant and reason about reentrancy | `w8-07-a` to `w8-07-f` | Identify inconsistent monitor use |
| `w8-08` | Thread interference and deadlock · `8_2_thread-interference.pptx` | 10–12 / 346–348 | Distinguish deadlock, starvation and livelock and order lock acquisition | `w8-08-a` to `w8-08-f` | Identify and remove a wait cycle |
| `w8-09` | Higher-level concurrency · `8_3_concurrency-2.pptx` | 1–5 / 349–353 | Use an explicit Lock, release after successful acquisition and use timed or interruptible acquisition | `w8-09-a` to `w8-09-f` | Repair lock cleanup |
| `w8-10` | Higher-level concurrency · `8_3_concurrency-2.pptx` | 6 / 354 | Wait on a Condition while holding its lock and recheck the predicate after waking | `w8-10-a` to `w8-10-f` | Trace a producer notification |
| `w8-11` | Higher-level concurrency · `8_3_concurrency-2.pptx` | 7–8 / 355–356 | Use atomic read-modify-write and compare-and-set for a single shared value | `w8-11-a` to `w8-11-f` | Choose atomic versus locked updates |
| `w8-12` | Higher-level concurrency · `8_3_concurrency-2.pptx` | 9 / 357 | Choose an executor, blocking queue, concurrent map, or safe stream reduction to manage shared work | `w8-12-a` to `w8-12-f` | Synthesis and weekly challenge |

## Week 9 — Generics and lambda expressions

| Checkpoint | Lecture and source deck | Slides (deck and combined) | Concept and learning objective | Exercises | Revision or assessment |
| --- | --- | --- | --- | --- | --- |
| `w9-01` | Writing generic classes and methods · `generics.pptx` | 1–4 / 358–361 | Define a generic class and distinguish a type parameter from a type argument | `w9-01-a` to `w9-01-f` | Replace weak object typing |
| `w9-02` | Writing generic classes and methods · `generics.pptx` | 2, 7 / 359, 364 | Read constructor diamond and use target types to explain type inference | `w9-02-a` to `w9-02-f` | Predict inferred type arguments |
| `w9-03` | Writing generic classes and methods · `generics.pptx` | 6–7 / 363–364 | Declare a generic method with its own parameters and infer them from use | `w9-03-a` to `w9-03-f` | Construct a typed utility |
| `w9-04` | Writing generic classes and methods · `generics.pptx` | 5 / 362 | Distinguish inheritance through a generic interface from invariance of type arguments | `w9-04-a` to `w9-04-f` | Judge assignment compatibility |
| `w9-05` | Writing generic classes and methods · `generics.pptx` | 8–9 / 365–366 | Restrict type parameters with bounds and compare values through Comparable | `w9-05-a` to `w9-05-f` | Design a natural-order operation |
| `w9-06` | Writing generic classes and methods · `generics.pptx` | 10–11 / 367–368 | Read upper-bounded and unbounded producers at the safe element type | `w9-06-a` to `w9-06-f` | Choose read-only API types |
| `w9-07` | Writing generic classes and methods · `generics.pptx` | 10–12 / 367–369 | Write through lower bounds and relate producer and consumer with a named parameter | `w9-07-a` to `w9-07-f` | Design a typed transfer |
| `w9-08` | Writing generic classes and methods · `generics.pptx` | 13 / 370 | Explain the effects of type erasure and use reference wrappers, factories and reifiable checks | `w9-08-a` to `w9-08-f` | Diagnose erasure restrictions |
| `w9-09` | Lambda expressions · `Lambda Expressions.pptx` | 1–4 / 371–374 | Identify the functional-interface target and build a lambda of matching arity and return type | `w9-09-a` to `w9-09-f` | Repair a lambda syntax error |
| `w9-10` | Lambda expressions · `Lambda Expressions.pptx` | 5–6 / 375–376 | Use Predicate and Consumer to select and observe elements | `w9-10-a` to `w9-10-f` | Trace filtering and visitation |
| `w9-11` | Lambda expressions · `Lambda Expressions.pptx` | 5, 7 / 375, 377 | Define a safe comparator and choose between a lambda and a named operation | `w9-11-a` to `w9-11-f` | Predict a stable sort |
| `w9-12` | Lambda expressions · `Lambda Expressions.pptx` | 7–8 / 377–378 | Pass behaviour to a reusable API and distinguish capture, evaluation and concurrency | `w9-12-a` to `w9-12-f` | Synthesis and weekly challenge |

## Validation

These three weeks contain 36 checkpoints and 216 original exercises spanning all 14 exercise types. Each worked example is compiled with the Java 17 language and API target. Thirty-five examples also run on Temurin JDK 21 and compare stdout to their expected result. The JFrame lifecycle example is compile-only for headless environments. The static exercise grader checks curated answers and traces while the authoring verifier executes the worked examples in a real JVM.
