# IOOP2 coverage matrix for Weeks 1–3

All 121 source slides across ten lecture decks were checked in order, including their diagrams and code examples. The references below use one-based pages in the combined lecture PDF and refer to the source deck within each week's lecture material. Original explanations, code, and exercises in the game use the Java 17 baseline. Each checkpoint has six questions with stable identifiers from the lesson ID plus `-a` through `-f`. Missed questions are available for spaced review, and weekly cumulative challenges draw from all teaching areas in the corresponding week.

| Week | Lecture and source file | Combined pages | Concepts and objectives | Checkpoints |
| --- | --- | --- | --- | --- |
| 1 | Variables, identifiers and scope · `1_1_identifiers.pptx` with control-structure scope examples from `1_3_loops.pptx` | 1–11, 29, 31 | Find the entry point, declare and assign typed values, recognise legal identifiers and name conventions, resolve field shadowing and block scope | `w1-01`–`w1-02` |
| 1 | Primitive types and integer division · `1_2_primitive-types.pptx` | 12–25 | Choose among eight primitives, differentiate String and wrapper classes, reason about widening and narrowing, parse text, evaluate integer and floating arithmetic | `w1-03`–`w1-05` |
| 1 | Control structures · `1_3_loops.pptx` | 26–39 | Select a Boolean branch, trace counted loops, trace sentinel loops and jumps, handle fall-through and default labels | `w1-06`–`w1-09` |
| 1 | Methods · `1_4_methods.pptx` | 40–50 | Define and call an operation, use typed parameters, spot illegal overloads, track locals and copy-by-value | `w1-10` |
| 1 | Arrays · `1_5_arrays.pptx` | 51–63 | Allocate and initialise arrays, respect fixed lengths and bounds, choose an indexed or enhanced loop, compare and transform contents | `w1-11`–`w1-12` |
| 2 | Non-primitive types · `2_1_non-primitive-types.pptx` | 64–76 | Distinguish primitive and reference values, identify aliases, use textual versus identity equality, guard null, trace passing and reassigning an array reference | `w2-01`–`w2-05` |
| 2 | Objects · `2_2_objects.pptx` | 77–89 | Model a class and its instances, locate state and methods, predict field defaults, initialise with constructors, use instance methods and compose objects | `w2-06`–`w2-10` |
| 2 | Visibility and static members · `2_3_visibility-static.pptx` | 90–99 | Preserve invariants with a controlled API, apply four member access levels, distinguish one instance ID from a shared counter, follow `System.out.println` through its members | `w2-09`, `w2-11`–`w2-12` |
| 3 | Inheritance · `3_1_inheritance.pptx` | 100–111 | Model an is-a relationship, add fields and methods, differentiate inherited state and field hiding, override a method, separate declared type from runtime class, safely test downcasts, extend a base implementation, override `toString()` | `w3-01`–`w3-08` |
| 3 | Constructor chaining and access · `3_2_inheritance-constructors-v2.pptx` | 112–119 | Overload and delegate with `this(...)`, distinguish explicit and generated no-arg constructors, trace subclass initialisation, apply protected access rules | `w3-09`–`w3-11` |
| 3 | Static dispatch · `3_2_inheritance-constructors-v2.pptx` | 120–121 | Distinguish static hiding from runtime instance dispatch in a mixed trace | `w3-12` |

Source exercise themes for Labs A–C inform the gameplay examples, with original code and problem statements. Examples use queue counts, café equipment, study-room devices, and campus signs as their contexts.

Development verification compiled the 36 worked examples and 41 output-prediction prompts with `javac --release 17`. All 77 programs ran on JDK 21 and produced the expected output.
