# IOOP2 curriculum coverage · Weeks 4–6

Combined slide numbers refer to the supplied COMPSCI 2001 handouts in their verified manifest order. The handouts and their graphics stay in the source course archive. The lesson and challenge wording, code and examples in this project are original.

Each checkpoint has six exercises covering recall, application and transfer. Exercise IDs append `-a` through `-f` to the lesson ID. Checkpoint exercises feed concept revision. Weekly challenges draw on concepts from the whole region.

## Week 4 · Abstraction and debugging

| Lesson | Lecture and source file | Combined slides | Concepts and learning objectives |
| --- | --- | --- | --- |
| w4-01 | Abstract classes · `4_1_abstract-classes.pptx` | 122–126 | Define a shared API, distinguish abstract and concrete classes, and use a concrete subclass through an abstract reference. |
| w4-02 | Abstract classes · `4_1_abstract-classes.pptx` | 124–126 | Supply constructors, fields and concrete methods in an abstract base. Identify a subclass with an incomplete implementation. |
| w4-03 | Abstract classes · `4_1_abstract-classes.pptx` | 127–132 | Distinguish final classes, methods, variables and constants. Explain final references and static method hiding. |
| w4-04 | Enumerated types · `4_2_enumeratedTypes.pptx` | 133–136 | Represent a closed set of alternatives and read values, names and ordinals. |
| w4-05 | Enumerated types · `4_2_enumeratedTypes.pptx` | 136–138 | Parse enum constants, dispatch on enum choices and attach data to constants. |
| w4-06 | Recursion · `4_3_recursion.pptx` | 139–146 | Specify an algorithm, establish a base case and prove progress towards termination. |
| w4-07 | Recursion · `4_3_recursion.pptx` | 146–149, 151–153 | Trace recursive calls and return values in numeric and string examples. |
| w4-08 | Recursion · `4_3_recursion.pptx` | 148–153 | Explain the branching cost of naive Fibonacci and permutation generation, and the sorted-input prerequisite of binary search. |
| w4-09 | Debugging · `4_4_Debugging.pdf` | 154–165 | Use editor navigation, breakpoints, step commands, variable inspection and stack traces to investigate an observed fault. |
| w4-10 | Clean code I · `4_5_cleanCodeA.pptx` | 166–180 | Name Java symbols by role, choose narrow visibility, and separate a query from an action. |
| w4-11 | Clean code II · `4_6_cleanCodeB..pptx` | 181–190, 196–198 | Use domain vocabulary and constants, extract duplicated policy, and extend independent behaviours. |
| w4-12 | Clean code II · `4_6_cleanCodeB..pptx` | 187–198 | Preserve subtype contracts, split wide interfaces and depend on a narrow abstraction. |

## Week 5 · Packages and interfaces

| Lesson | Lecture and source file | Combined slides | Concepts and learning objectives |
| --- | --- | --- | --- |
| w5-01 | Announcements · `5_0_announcements.pptx` | 199–200 | Set up source roots, compile Java 17 source independently of stale classes, and give reproducible review feedback. |
| w5-02 | Packages · `5_1_packages.pptx` | 201–206, 210–213 | Use namespaced types, match directory layout to declarations, and reason about package visibility. |
| w5-03 | Packages · `5_1_packages.pptx` | 203–215 | Resolve simple names, qualify collisions, and distinguish explicit imports, wildcard imports and subpackages. |
| w5-04 | Collections · `5_2_collections-intro.pptx` | 216–220, 227–228 | Distinguish arrays, collection interfaces and implementations, and choose an appropriate container. |
| w5-05 | Collections · `5_2_collections-intro.pptx` | 221–226 | Track list size, capacity, index bounds, insertion, update, removal and membership. |
| w5-06 | Collections · `5_2_collections-intro.pptx` | 227–230, 232 | Convert between arrays and lists, recognise array-backed fixed-size views and make independent copies. |
| w5-07 | Collections · `5_2_collections-intro.pptx` | 225–226, 231–232 | Traverse a list by index or value and remove safely with an iterator. |
| w5-08 | Interfaces · `5_3_interfaces.pptx` | 233–241 | Separate one superclass from multiple capabilities and implement public method contracts. |
| w5-09 | Interfaces · `5_3_interfaces.pptx` | 239–244 | Extend interface types, use interface-typed references and dispatch to concrete implementations. |
| w5-10 | Interfaces · `5_3_interfaces.pptx` | 242–245 | Resolve conflicting default methods and distinguish conflicts that cannot be implemented together. |
| w5-11 | Interfaces · `5_3_interfaces.pptx` | 245–246 | Choose an interface for a capability and an abstract class for shared state or setup. |
| w5-12 | Interfaces and collections · `5_3_interfaces.pptx` and `5_2_collections-intro.pptx` | 219–228, 239–246 | Combine a typed collection and a capability interface to keep reusable interaction rules separate from objects. |

## Week 6 · Collections, exceptions and files

| Lesson | Lecture and source file | Combined slides | Concepts and learning objectives |
| --- | --- | --- | --- |
| w6-01 | Assessments · `6_0_IOOP2_exams.pptx` | 247–254 | Distinguish implementation and code-reading practice, test boundaries and calculate worked marks using the briefing’s arithmetic rules. |
| w6-02 | Generics and collections · `6_1_collections-generics.pptx` | 255–260 | Infer generic types, use wrapper classes, and trace boxing, unboxing and integer list operations. |
| w6-03 | Generics and collections · `6_1_collections-generics.pptx` | 261–262 | Remove duplicates, interpret the return from `Set.add` and choose encounter order or sorted order. |
| w6-04 | Generics and collections · `6_1_collections-generics.pptx` | 263–264 | Associate unique keys with values, handle absent keys and count frequencies in a map. |
| w6-05 | Exceptions · `6_2_exceptions.pptx` | 265–272, 274, 278 | Classify exceptions, select matching handlers, read stack traces and recover from bad scanner input. |
| w6-06 | Exceptions · `6_2_exceptions.pptx` | 270–277 | Declare or catch checked exceptions. Distinguish `throw` from `throws` and place recovery at a caller that has context. |
| w6-07 | Equality and hashing · `6_3_equals-hashCode.pptx` | 279–283, 287–289 | Distinguish identity from value equality, implement `equals(Object)` and provide a readable `toString`. |
| w6-08 | Equality and hashing · `6_3_equals-hashCode.pptx` | 282–289 | Keep equality and hashing consistent and predict what mutable keys do to hash-based lookups. |
| w6-09 | File I/O · `6_4_file-io.pptx` | 290–297 | Form paths and inspect their root, names, parent and filename. Distinguish relative from absolute paths. |
| w6-10 | File I/O · `6_4_file-io.pptx` | 298–301 | Resolve and normalise paths, distinguish lexical operations from filesystem resolution, and inspect file attributes. |
| w6-11 | File I/O · `6_4_file-io.pptx` | 300–304 | Create directories, copy, move, delete and enumerate files while handling failures. |
| w6-12 | File I/O · `6_4_file-io.pptx` | 304–307 | Choose whole-file or buffered reads, write text with explicit lifetime and close resources reliably. |
