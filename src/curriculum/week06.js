const q = (type, prompt, answer, explanation, hint, extra = {}) =>
  ({ type, prompt, answer, explanation, hint, ...extra });
const select = (prompt, options, answer, explanation, hint, type = 'single', extra = {}) =>
  q(type, prompt, answer, explanation, hint, { options, ...extra });
const blank = (prompt, code, answer, explanation, hint) => q('blank', prompt, answer, explanation, hint, { code });
const output = (code, answer, explanation, hint) =>
  q('output', 'Predict the output when these lines run with the example declarations.', answer, explanation, hint, { code });
const truth = (prompt, answer, explanation, hint) => q('truefalse', prompt, answer, explanation, hint);
const lesson = (number, title, concepts, file, pages, objective, steps, example, exercises) => {
  const id = `w6-${String(number).padStart(2, '0')}`;
  return {
    id, week: 6, title, concepts, source: `${file} · combined slides ${pages}`, objective, steps, example,
    exercises: exercises.map((question, index) => ({ ...question, id: `${id}-${'abcdef'[index]}` })),
  };
};
const program = (body, output, note, { imports = '', members = '', checked = '' } = {}) => ({
  code: `${imports ? imports + '\n\n' : ''}public class Main {\n${members ? members + '\n' : ''}    public static void main(String[] args)${checked ? ' throws ' + checked : ''} {\n${body}\n    }\n}\n`, output, note,
});
const assessment = '6_0_IOOP2_exams.pptx';
const collections = '6_1_collections-generics.pptx';
const errors = '6_2_exceptions.pptx';
const equality = '6_3_equals-hashCode.pptx';
const files = '6_4_file-io.pptx';
const nio = 'import java.io.IOException;\nimport java.nio.file.Files;\nimport java.nio.file.Path;';

export default [
  lesson(1, 'Practise implementation and reading', ['boundary testing', 'assessment preparation', 'scoring arithmetic'], assessment, '247–254',
    'Rehearse both writing a small Java class and explaining what unfamiliar code does.',
    [
      'The archived briefing distinguishes a practical Java implementation and a written assessment that asks you to reason about code. Practise constructing a small class from requirements and reading short unfamiliar programs by hand.',
      'For implementation practice, check expected behaviour at the boundaries and compare it with actual execution. A class can compile and still return a wrong result for zero, a missing item or an exact limit.',
      'For a marking example, suppose correct gives +2, incorrect gives −2/3, and skipped gives zero. Apply a floor of zero per section. Compute with fractional arithmetic and consult current course guidance for actual examination rules.',
    ],
    program(`        System.out.println(markThirds(2, 3));
        System.out.println(markThirds(0, 1));`, '6\n0', 'The result is in thirds of a point. Two successes and three errors give 12 − 6 = 6 thirds.', {
      members: `    static int markThirds(int correct, int incorrect) {
        return Math.max(0, 6 * correct - 2 * incorrect);
    }`,
    }),
    [
      output('System.out.println(markThirds(2, 3));\nSystem.out.println(markThirds(0, 1));', '6\n0', 'Work in integer thirds, flooring each result at zero.', 'Multiply each correct answer by six and each wrong answer by two.'),
      blank('Apply a zero floor while counting in thirds of a point.', 'return Math.____(0, 6 * correct - 2 * incorrect);', 'max', 'Math.max chooses the greater of zero and the calculated score.', 'Pick the larger result, even when the calculation is negative.'),
      select('A method awards a refill when beans >= 8. Which two inputs distinguish that rule from beans > 8 at the boundary?', ['0 and 1', '7 and 8', '9 and 40', '0 and 99'], 1, 'At 8 the rule must award the refill, and at 7 it must refuse it.', 'Include the exact threshold and the closest smaller value.', 'scenario'),
      truth('If a class compiles, a behavioural test cannot reveal an incorrect return value.', false, 'Compilation checks Java syntax and types. Behavioural tests compare results against a stated requirement.', 'A syntactically valid comparison can use the wrong operator.'),
      select('Which activities prepare you to reason about an unfamiliar snippet?', ['Trace variable changes by hand', 'Predict a call before running it', 'Assume the method name guarantees the behaviour', 'Test zero or an exact boundary'], [0, 1, 3], 'Reading and small checks expose assumptions about control flow and boundaries.', 'Pick techniques that create an observable prediction.', 'multi', { feedback: ["A small trace links each statement to a visible effect.", "A prediction gives you a result to compare with execution.", "A method name expresses intent and can disagree with actual behaviour.", "Boundary cases reveal disagreements about inclusiveness and empty inputs."] }),
      select('Under the example scoring rule, what do 7 correct and 2 wrong earn in points before rounding?', ['12⅔', '13⅓', '14', '11⅓'], 0, 'Seven correct gives 14 and two incorrect costs 4/3, leaving 38/3 = 12⅔ points.', 'Calculate both penalties explicitly.', 'mixed'),
    ]),
  lesson(2, 'Read a typed collection', ['generic type arguments', 'boxing', 'unboxing', 'Integer'], collections, '255–260',
    'Use wrapper type arguments and predict the conversions that happen at a call.',
    [
      'A generic type such as List<String> gives the compiler the element type, so it can reject adding the wrong type and returns String from get(). A raw List discards those guarantees.',
      'Type arguments are reference types. Use Integer instead of int, Double instead of double and Boolean instead of boolean. Boxing converts a primitive to its wrapper; unboxing extracts the primitive value.',
      'Unboxing null throws NullPointerException. With List<Integer>, remove(2) uses the int index overload. remove(Integer.valueOf(2)) asks to remove an element equal to 2.',
    ],
    program(`        List<Integer> counts = new ArrayList<>();
        counts.add(4);
        counts.add(7);
        int difference = counts.get(1) - counts.get(0);
        System.out.println(difference);`, '3', 'List.add boxes each int, and integer subtraction unboxes both Integer operands.', { imports: 'import java.util.ArrayList;\nimport java.util.List;' }),
    [
      blank('Use the correct generic type for storing counts.', 'List<____> counts = new ArrayList<>();', 'Integer', 'Generic type arguments are reference types, so use the primitive’s wrapper.', 'Capitalise the name of the int wrapper.'),
      output('List<Integer> counts = new ArrayList<>();\ncounts.add(4);\ncounts.add(7);\nSystem.out.println(counts.get(1) - counts.get(0));', '3', 'The list indexes select 7 and 4, then subtraction unboxes them and yields 3.', 'Use zero-based indexes and subtract in the displayed order.'),
      select('Which line fails to compile given List<Integer> counts?', ['counts.add(4);', 'Integer first = counts.get(0);', 'counts.add("4");', 'int first = counts.get(0);'], 2, 'The type argument gives add an Integer parameter, and Java does not box a String to Integer.', 'Distinguish quotes and digits.', 'bug'),
      select('Which call removes the value 2 rather than reading 2 as an index?', ['counts.remove(2)', 'counts.remove(Integer.valueOf(2))', 'counts.remove("2")', 'counts.clear(2)'], 1, 'The wrapper argument picks the object-removal overload.', 'Pass a reference value rather than a primitive int.'),
      truth('If a list element is null, assigning counts.get(0) to an int may throw.', true, 'The assignment requires unboxing an Integer reference. A null reference has no value to extract.', 'Follow the conversion required by the left side.'),
      select('Match each action to the conversion Java uses.', ['Unboxing', 'Boxing'], [1, 0], 'An int passed into List<Integer> is boxed. An Integer assigned to int is unboxed.', 'Follow the conversions in the direction of assignment.', 'match', { pairs: ['counts.add(7)', 'int n = counts.get(0)'] }),
    ]),
  lesson(3, 'Collect each value once', ['Set', 'HashSet', 'TreeSet', 'LinkedHashSet'], collections, '261–262',
    'Use a Set to remove duplicates and choose its ordering contract.',
    [
      'A Set represents unique elements. add returns true if the set changed and false if an equal element was already present.',
      'HashSet makes no promise about iteration order. LinkedHashSet iterates in insertion order. TreeSet orders elements by their natural order or by a supplied comparator.',
      'Build an independent set from existing data to collect distinct values. Choose it when membership matters more than positions. A Set has no get(index) operation.',
    ],
    program(`        Set<String> beans = new LinkedHashSet<>();
        System.out.println(beans.add("Mocha"));
        System.out.println(beans.add("Cocoa"));
        System.out.println(beans.add("Mocha"));
        System.out.println(beans);`, 'true\ntrue\nfalse\n[Mocha, Cocoa]', 'The repeated Mocha cannot grow the set, and first insertion determines the order.', { imports: 'import java.util.LinkedHashSet;\nimport java.util.Set;' }),
    [
      blank('Select insertion-order iteration for a new set.', 'Set<String> beans = new ____<>();', 'LinkedHashSet', 'LinkedHashSet retains encounter order.', 'The name includes a link between the entries.'),
      output('Set<String> beans = new LinkedHashSet<>();\nbeans.add("Mocha");\nSystem.out.println(beans.add("Mocha"));\nSystem.out.println(beans.size());', 'false\n1', 'The second add does not change the set, and the element count stays at one.', 'Check whether the members change on the second call.'),
      select('Which implementation presents a natural alphabetical iteration order for strings?', ['HashSet', 'LinkedHashSet', 'TreeSet', 'ArrayList with no sorting'], 2, 'TreeSet uses natural ordering by default.', 'The name refers to a structure organised for ordering.'),
      truth('HashSet guarantees the iteration order seen in one successful test run.', false, 'HashSet makes no iteration-order promise, even if a particular run appears repeatable.', 'Separate a contract from an observation.'),
      select('A label printer needs every name once in the order each first appeared. Which collection works directly?', ['TreeSet<String>', 'LinkedHashSet<String>', 'HashSet<String>', 'A single String variable'], 1, 'LinkedHashSet retains first encounter order and rejects equal duplicates.', 'Find one option meeting both requirements.', 'scenario'),
      select('Which are Set operations?', ['contains(value)', 'add(value)', 'get(0)', 'size()'], [0, 1, 3], 'Sets support membership, adding and size. They have no general indexed get operation.', 'Locations in a set are defined by membership rather than position.', 'multi', { feedback: ["contains checks whether a value belongs to the set.", "add attempts to grow the set with a new value.", "A Set is not an indexed sequence.", "size reports how many members are present."] }),
    ]),
  lesson(4, 'Count with a map', ['Map', 'keys and values', 'frequency counting', 'absence'], collections, '263–264',
    'Retrieve and update one value per key and distinguish absence from a stored null.',
    [
      'A Map associates each key with at most one value. put(key, value) inserts a new association or replaces an existing one. Two distinct keys can hold the same value.',
      'get returns the associated value or null if no mapping exists. Some maps permit a stored null, so containsKey can tell the difference. Use getOrDefault when you provide a precise default for absence.',
      'A frequency map uses the item as its key and a count as its value. For each item, read its old count, add one, and put the updated count back.',
    ],
    program(`        Map<String, Integer> totals = new LinkedHashMap<>();
        for (String order : List.of("tea", "chai", "tea")) {
            int before = totals.getOrDefault(order, 0);
            totals.put(order, before + 1);
        }
        System.out.println(totals);`, '{tea=2, chai=1}', 'The map has one entry for each distinct word and increments the repeated tea order.', { imports: 'import java.util.LinkedHashMap;\nimport java.util.List;\nimport java.util.Map;' }),
    [
      blank('Use zero whenever a previously unseen order has no mapping.', 'int before = totals.____(order, 0);', 'getOrDefault', 'getOrDefault supplies the configured value only when the key has no mapping.', 'The method name mentions both lookup and fallback.'),
      output('Map<String, Integer> totals = new LinkedHashMap<>();\ntotals.put("tea", 1);\ntotals.put("tea", 4);\nSystem.out.println(totals.size() + ":" + totals.get("tea"));', '1:4', 'Replacing a value keeps the same key count and changes tea’s mapping to 4.', 'There is only one distinct key.'),
      select('A HashMap permits a stored null. Which expression tests whether "tea" has a mapping even when its value is null?', ['totals.get("tea") != null', 'totals.containsKey("tea")', 'totals.containsValue("tea")', 'totals.size() > 0'], 1, 'containsKey checks the presence of the key independently of its value.', 'An absent key and a present null both give null from get.'),
      truth('Distinct map keys are allowed to map to equal values.', true, 'Uniqueness applies to keys. Two menu items can share a price.', 'Imagine two different names priced at 200.'),
      select('Which map keeps keys in a sorted order using their natural ordering?', ['HashMap', 'LinkedHashMap', 'TreeMap', 'HashSet'], 2, 'TreeMap orders its keys according to the configured comparator or their natural ordering.', 'Identify the map counterpart of TreeSet.'),
      select('Which data structure fits a running count of each distinct drink ordered?', ['Set<String> alone', 'List<Boolean>', 'Map<String, Integer>', 'int storing the busiest item only'], 2, 'The drink is the key and its count is the associated value.', 'You need both a unique identifier and a number for each drink.', 'scenario'),
    ]),
  lesson(5, 'Recover from a bad input token', ['unchecked exceptions', 'Scanner', 'catch ordering', 'stack traces'], errors, '265–272, 274, 278',
    'Classify scanner failures, select matching catches and resume after a bad token.',
    [
      'An exception interrupts ordinary execution and looks for a matching handler on the call stack. A stack trace records active calls when the error occurred. Read the exception type and inspect the closest relevant frame from your code.',
      'Scanner.nextInt() can throw InputMismatchException for a token that is not a valid int, NoSuchElementException at end of input, or IllegalStateException after closure. These are unchecked exceptions.',
      'If the scanner still has the invalid token, retrying the same nextInt call repeats the same problem. Consume that token or end the operation deliberately. Put specific catch clauses before broader ones.',
    ],
    program(`        try (Scanner input = new Scanner("oops 3")) {
            try {
                input.nextInt();
            } catch (InputMismatchException error) {
                System.out.println("Skipped " + input.next());
            }
            System.out.println(input.nextInt());
        }`, 'Skipped oops\n3', 'The catch consumes the offending token so a later numeric read makes progress.', { imports: 'import java.util.InputMismatchException;\nimport java.util.Scanner;' }),
    [
      select('Scanner reads "oops 3". Which operation in the catch can advance past oops?', ['Call input.next()', 'Call input.nextInt() on the same token', 'Read only error.getMessage()', 'Construct a new exception'], 0, 'next() consumes the offending token as text before another numeric read.', 'Choose an operation that can accept arbitrary token text.'),
      output('try (Scanner input = new Scanner("oops 3")) {\n    try { input.nextInt(); }\n    catch (InputMismatchException error) { System.out.println(input.next()); }\n    System.out.println(input.nextInt());\n}', 'oops\n3', 'The recovery prints and consumes oops before reading 3.', 'Check whether nextInt has successfully consumed a token before it throws.'),
      blank('Catch the likely invalid-token failure from nextInt().', 'catch (____ error) { /* recovery */ }', 'InputMismatchException', 'An available token with the wrong format causes InputMismatchException.', 'The input is available but its type does not match.'),
      select('These catch clauses appear in order. Which one must come first?', ['catch (RuntimeException error)', 'catch (InputMismatchException error)', 'catch (Exception error)', 'The order does not matter'], 1, 'The specific unchecked subtype needs to come before handlers that would catch all of its instances.', 'The compiler rejects a handler made unreachable by an earlier broader handler.', 'bug'),
      truth('A caller must declare or catch every unchecked exception mentioned in documentation before compilation succeeds.', false, 'Unchecked exceptions can propagate without a declaration. Handle them where the program can reasonably recover.', 'Compare a runtime input error with a checked file failure.'),
      select('The nearest frame from your code is parseOrder at line 24. What should you inspect first?', ['Which argument or scanner was used at line 24', 'Every JDK source file', 'Only the compiler version', 'Whether main.java opens in dark mode'], 0, 'Find the point where your code sent an invalid value or performed the failing operation.', 'Find a relevant source line you own.', 'scenario'),
    ]),
  lesson(6, 'Put recovery at the right level', ['checked exceptions', 'throw', 'throws', 'propagation'], errors, '270–277',
    'Declare a checked failure or handle it in the caller that knows how to respond.',
    [
      'A checked exception becomes part of a method’s contract. When an operation can throw IOException, the enclosing method must catch it or declare that it may propagate with throws IOException.',
      'throw introduces an exception object at an execution point. throws appears in the method declaration. Statements after an executed throw in the current block do not run.',
      'A low-level parser can report failure while the higher-level operation chooses whether to retry or display an error. Use the most meaningful recoverable type and message rather than catching everything and discarding the cause.',
    ],
    program(`        try {
            System.out.println(requireStock(0));
        } catch (IOException failure) {
            System.out.println("Counter closed: " + failure.getMessage());
        }`, 'Counter closed: no stock', 'requireStock reports a failure and the caller chooses the user-facing response.', {
      imports: 'import java.io.IOException;',
      members: `    static int requireStock(int stock) throws IOException {
        if (stock == 0) throw new IOException("no stock");
        return stock;
    }`,
    }),
    [
      blank('Declare that requireStock may propagate an IOException.', 'static int requireStock(int stock) ____ IOException { /* body */ }', 'throws', 'throws belongs in the declaration and describes a checked failure that may leave the method.', 'The declaration is a warning to callers about possible failures.'),
      blank('Actually raise the checked failure at this point in the method.', 'if (stock == 0) ____ new IOException("no stock");', 'throw', 'throw evaluates and raises the exception object during execution.', 'Choose the singular keyword for the action.'),
      output('try {\n    System.out.println(requireStock(0));\n} catch (IOException failure) {\n    System.out.println(failure.getMessage());\n}', 'no stock', 'requireStock throws before returning a number, so the handler prints the exception message instead.', 'Only one path reaches a println.'),
      select('Which changes can satisfy the compiler at a caller of requireStock?', ['Catch IOException around the call', 'Declare throws IOException on the calling method', 'Add a comment saying it is safe', 'Make the variable final'], [0, 1], 'The checked failure must be handled or become part of the caller’s contract.', 'Choose changes that explicitly address exception propagation.', 'multi', { feedback: ["The handler handles the checked exception at the call boundary.", "The method declaration tells the next caller about the checked failure.", "A comment does not change exception checking.", "The final modifier does not affect whether a checked exception can propagate."] }),
      truth('A catch block executes even when all statements in its try block return normally.', false, 'A catch handles a matching exceptional exit. A finally block is the usual place for unconditional cleanup.', 'Compare handling failure with cleanup after either outcome.'),
      select('A settings loader detects unreadable storage. The screen can offer Retry or Defaults. Which design separates concerns?', ['The loader reports IOException and the screen handles it', 'The loader silently returns null for every error', 'The screen assumes loading cannot break', 'The loader calls System.exit(0) directly'], 0, 'The higher layer knows the user’s choices and can recover while the loader retains a precise failure signal.', 'Place the policy where the available actions are known.', 'scenario'),
    ]),
  lesson(7, 'Compare what the values mean', ['object identity', 'equals contract', 'toString', 'Object'], equality, '279–283, 287–289',
    'Distinguish reference identity from meaningful equality and describe an object clearly.',
    [
      'With object references, == tests whether both references identify the same object or both are null. Object.equals uses identity unless a class overrides it to define value equality.',
      'An equals override uses the signature equals(Object). It should be reflexive, symmetric, transitive and consistent while the compared state remains fixed, and should return false for null. Different types need an explicit compatibility rule.',
      'Override toString to provide a concise readable description. A value-based equals should count the same fields as hashCode. Use a strict class check or a final class when needed to preserve symmetry across subclasses.',
    ],
    program(`        Code one = new Code("T7");
        Code two = new Code("T7");
        System.out.println(one == two);
        System.out.println(one.equals(two));
        System.out.println(one);`, 'false\ntrue\nCode T7', 'The code values are equal even though the references point to different objects.', {
      imports: 'import java.util.Objects;',
      members: `    static final class Code {
        private final String text;
        Code(String text) { this.text = text; }
        @Override public boolean equals(Object other) {
            return other instanceof Code code && Objects.equals(text, code.text);
        }
        @Override public int hashCode() { return Objects.hashCode(text); }
        @Override public String toString() { return "Code " + text; }
    }`,
    }),
    [
      output('Code one = new Code("T7");\nCode two = new Code("T7");\nSystem.out.println(one == two);\nSystem.out.println(one.equals(two));', 'false\ntrue', 'Two allocations produce distinct identities, while equals compares their text.', 'Count the new expressions, then compare field values.'),
      blank('Complete the Object.equals override signature.', '@Override public boolean equals(____ other) { /* body */ }', 'Object', 'Object is the parameter type of the method being overridden.', 'A narrower parameter creates an overload rather than replacing Object.equals.'),
      select('Which equality rule requires ar.equals(br) and br.equals(ar) to agree?', ['Reflexivity', 'Symmetry', 'Transitivity', 'Ordering'], 1, 'Symmetric comparisons agree when the two arguments swap roles.', 'The relation goes both ways.'),
      select('What is true for the diagram?', ['left == right', 'left.equals(right) but left != right', 'right is null', 'left and right point to one object'], 1, 'The two Code objects have equal text values and distinct identities.', 'Compare boxes for identity and text for value equality.', 'diagram', { diagram: 'left  ──► [ Code: T7 ]\nright ──► [ Code: T7 ]' }),
      truth('For a non-null instance x, a compliant x.equals(null) returns false.', true, 'The contract declares a non-null instance unequal to null.', 'An instance check fails when the compared reference is null.'),
      select('Which method directly supplies the human-readable description in System.out.println(one)?', ['equals', 'hashCode', 'toString', 'getClass'], 2, 'Printing an object uses its String representation, with toString supplying the description for non-null objects.', 'The method name describes producing a string.'),
    ]),
  lesson(8, 'Keep keys reliable', ['hashCode', 'immutable keys', 'collisions', 'HashMap'], equality, '282–289',
    'Choose stable fields for equality and hashing so a map can retrieve an existing key.',
    [
      'Equal objects must have equal hash codes. Different objects can legally share a hash code, and a hash-based collection checks equality to distinguish colliding entries.',
      'A key’s hash and equality should stay stable while the key is stored. If those operations read a mutable field that changes, a lookup may search the wrong place or violate the collection’s assumptions about uniqueness.',
      'Prefer immutable value keys or keys whose identity fields never change. Override hashCode using the same information as equals. A readable toString can expose those identity fields while investigating problems.',
    ],
    program(`        Map<Shelf, String> labels = new HashMap<>();
        labels.put(new Shelf(3), "Ground");
        System.out.println(labels.get(new Shelf(3)));
        System.out.println(labels.containsKey(new Shelf(2)));`, 'Ground\nfalse', 'The freshly constructed Shelf(3) computes the same hash and compares equal to the stored key.', {
      imports: 'import java.util.HashMap;\nimport java.util.Map;',
      members: `    static final class Shelf {
        private final int number;
        Shelf(int number) { this.number = number; }
        @Override public boolean equals(Object other) {
            return other instanceof Shelf shelf && number == shelf.number;
        }
        @Override public int hashCode() { return Integer.hashCode(number); }
    }`,
    }),
    [
      output('Map<Shelf, String> labels = new HashMap<>();\nlabels.put(new Shelf(3), "Ground");\nSystem.out.println(labels.get(new Shelf(3)));', 'Ground', 'Both keys represent the same shelf number and produce equal hash codes.', 'Check whether the key’s meaning or identity controls this lookup.'),
      select('Which implication is required by Object’s contract?', ['Equal objects have equal hash codes', 'Equal hash codes imply equal objects', 'Hash codes must be non-negative', 'Different identities always have different hash codes'], 0, 'Value equality implies matching hashes, but collisions are allowed.', 'Consider the implication’s direction.'),
      truth('A hash collision can occur between unequal objects.', true, 'Only equal objects are required to have equal hash codes. A finite integer hash cannot identify every possible object.', 'A collision means two different values share one hash.'),
      select('A TileKey hashes its editable colour field. After insertion the colour changes. Why might get(key) fail?', ['The map reorders all keys by colour before each lookup', 'The changed field may route the lookup to a different bucket', 'The key becomes a primitive', 'A final Map variable prevents lookup'], 1, 'The entry was stored using the old hash. A lookup now uses the new hash.', 'Compare the hash at insert time with the hash at lookup time.', 'scenario'),
      blank('Base the hash on the same immutable field used by equals.', '@Override public int hashCode() { return Integer.hashCode(____); }', 'number', 'The immutable shelf number defines both equality and hashing.', 'Read which field equals compares.'),
      select('Which designs preserve stable key identity?', ['Use an immutable String key', 'Use a final primitive ID for equals and hashCode', 'Base hashCode on frequently editable display text', 'Define key equality by a counter incremented on each lookup'], [0, 1], 'Stable values keep the map’s equality and hashing assumptions true across lookups.', 'Choose fields that cannot change while the key is stored.', 'multi', { feedback: ["The content of a String instance does not change after it is created.", "A final primitive ID cannot change, keeping both results stable.", "Editing the display text can alter the key’s hash after insertion.", "A counter changes the equality result across calls."] }),
    ]),
  lesson(9, 'Read a path as components', ['relative paths', 'absolute paths', 'filename', 'parent', 'root'], files, '290–297',
    'Form a path and inspect its components without accessing an actual file.',
    [
      'The Path type in java.nio.file describes a location. A Path object can describe a file that does not currently exist. Construct paths using component arguments to Path.of where practical.',
      'An absolute path starts at a filesystem root. Relative paths are interpreted with reference to another path or to the process’s working directory. Directory separators vary by platform.',
      'getFileName() returns the final name component and getParent() returns the path above it, when there is one. getName(index) counts names from zero and does not count the root.',
    ],
    program(`        Path log = Path.of("campus", "till", "orders.txt");
        System.out.println(log.isAbsolute());
        System.out.println(log.getNameCount());
        System.out.println(log.getFileName());`, 'false\n3\norders.txt', 'Path.of constructs the relative name without touching the filesystem.', { imports: 'import java.nio.file.Path;' }),
    [
      blank('Return the final name component.', 'System.out.println(log.____());', 'getFileName', 'getFileName returns the final name such as orders.txt.', 'The method name distinguishes the last entry from its containing path.'),
      output('Path log = Path.of("campus", "till", "orders.txt");\nSystem.out.println(log.getName(1));\nSystem.out.println(log.isAbsolute());', 'till\nfalse', 'The second component is till and the path has no root.', 'Indexes start at zero.'),
      select('For this relative path, what does log.getRoot() return?', ['"campus"', 'The working directory', 'null', '"orders.txt"'], 2, 'This path is relative and has no root component.', 'The first named directory is not necessarily a filesystem root.'),
      truth('Constructing Path.of("future.txt") creates the file if it is absent.', false, 'Path construction describes a location. Files.createFile and writing methods can change the filesystem.', 'Identify whether there is any Files I/O call.'),
      select('Which Path expression gives the directory immediately containing orders.txt in the example?', ['log.getRoot()', 'log.getParent()', 'log.getNameCount()', 'log.getFileName()'], 1, 'getParent removes the last component and returns the remaining path.', 'The parent here includes campus and till.'),
      select('You want a path for campus/till/orders.txt without hard-coded separators. What works?', ['Path.of("campus", "till", "orders.txt")', 'Path.of("campustillorders.txt")', 'Path.of("campus/till") + "orders.txt"', 'Path.of("campus").getFileName()'], 0, 'Path.of joins the supplied name components using the platform’s provider.', 'Pass the three names as separate parameters.', 'scenario'),
    ]),
  lesson(10, 'Resolve the path you intend', ['resolve', 'normalize', 'toAbsolutePath', 'toRealPath', 'file identity'], files, '298–301',
    'Distinguish syntactic path operations from filesystem lookups.',
    [
      'resolve joins a relative child path to its base. When the child is absolute, resolve returns that child. normalize removes redundant components such as a matching name and .. without testing which files exist.',
      'toAbsolutePath normally relates a relative path to the working directory. toRealPath accesses the filesystem and resolves links by default, so it requires an existing location and can throw IOException.',
      'Files.exists and Files.isReadable inspect filesystem conditions that may change between the test and actual use. Files.isSameFile can detect two different paths that point to the same underlying file.',
    ],
    program(`        Path here = Path.of("campus");
        Path route = here.resolve(Path.of("library", "..", "till"));
        Path normal = route.normalize();
        System.out.println(normal.getNameCount());
        System.out.println(normal.getFileName());`, '2\ntill', 'The library component and the following .. cancel syntactically, leaving campus and till.', { imports: 'import java.nio.file.Path;' }),
    [
      blank('Remove redundant path components without looking up files.', 'Path normal = route.____();', 'normalize', 'normalize simplifies the path as a sequence of names.', 'It operates on the path itself.'),
      output('Path here = Path.of("campus");\nPath route = here.resolve(Path.of("library", "..", "till"));\nSystem.out.println(route.normalize().getFileName());', 'till', 'The final normalised name remains till after the redundant components are removed.', 'Apply each path operation in order.'),
      select('Which operation requires an existing path and follows symbolic links by default?', ['normalize()', 'toRealPath()', 'toAbsolutePath()', 'getName(0)'], 1, 'toRealPath asks the filesystem to locate and canonicalise the actual entry.', 'Look for the operation that resolves real filesystem names.'),
      truth('A successful Files.exists check guarantees that a later read will succeed.', false, 'The file may be removed or permissions may change after the check. The read still needs failure handling.', 'Existence is a snapshot in time.'),
      select('What does base.resolve(child) produce if child is already absolute?', ['base followed by child', 'The absolute child path', 'A permanently invalid relative path', 'A file copy'], 1, 'An absolute child already supplies its own root and location.', 'Ask which path can stand on its own.'),
      select('Two existing paths have different spelling but may name the same file through a link. Which method checks that possibility?', ['first.equals(second)', 'Files.isSameFile(first, second)', 'first.getNameCount()', 'first.toString().equals(second.toString())'], 1, 'isSameFile checks the actual filesystem identity when needed. String comparisons only inspect spellings.', 'Choose a Files operation that examines actual entries.', 'scenario'),
    ]),
  lesson(11, 'Organise files without losing track', ['createDirectories', 'copy', 'move', 'deleteIfExists', 'directory listing'], files, '300–304',
    'Create nested folders, move a file and close directory iteration safely.',
    [
      'Files.createDirectory creates one directory whose parent already exists. Files.createDirectories creates missing parent directories and leaves an existing directory available.',
      'Files.copy preserves the source. Files.move changes its location. Both normally fail if the destination already exists unless an appropriate replacement option is chosen. deleteIfExists handles missing targets but still reports real I/O failures.',
      'A DirectoryStream or the stream from Files.list holds resources. Use try-with-resources so it closes if iteration fails. Do not assume a directory stream yields a sorted order.',
    ],
    program(`        Path temp = Files.createTempDirectory("coffee");
        Path box = temp.resolve("archive");
        Path original = temp.resolve("note.txt");
        Path archived = box.resolve("note.txt");
        try {
            Files.createDirectories(box);
            Files.writeString(original, "Ready");
            Files.move(original, archived);
            try (var entries = Files.newDirectoryStream(box)) {
                for (Path entry : entries) System.out.println(entry.getFileName());
            }
            System.out.println(Files.exists(original));
        } finally {
            Files.deleteIfExists(archived);
            Files.deleteIfExists(original);
            Files.deleteIfExists(box);
            Files.deleteIfExists(temp);
        }`, 'note.txt\nfalse', 'The move changes the actual location, and the directory listing sees the one archived note.', { imports: nio, checked: 'IOException' }),
    [
      blank('Create both missing directories in the child path.', 'Files.____(temp.resolve(Path.of("archive", "daily")));', 'createDirectories', 'createDirectories creates missing parent directories in addition to the target.', 'The plural form covers more than one directory.'),
      q('output', 'What do these lines print immediately after the example’s successful move?', 'note.txt\nfalse', 'The archive path keeps the name and the original location is empty.', 'Evaluate before the cleanup block.', { code: 'System.out.println(archived.getFileName());\nSystem.out.println(Files.exists(original));' }),
      select('Which call leaves the source file in place after making a separate destination file?', ['Files.move(source, target)', 'Files.copy(source, target)', 'Files.deleteIfExists(source)', 'Files.createDirectory(source)'], 1, 'copy creates a second file while retaining the original.', 'Think about whether the operation changes the source path.'),
      truth('Files.deleteIfExists can still throw when an existing file cannot be removed.', true, 'It treats the missing-file case specially. Other failures such as insufficient permission can still throw IOException.', 'Distinguish absence from an I/O failure.'),
      select('Match each Files call to its effect.', ['Open an iterable directory resource', 'Remove a named entry if present', 'Change a file’s location'], [2, 1, 0], 'move changes the location, deleteIfExists handles absence, and newDirectoryStream opens the listing resource.', 'Use the action indicated by each method name.', 'match', { pairs: ['move', 'deleteIfExists', 'newDirectoryStream'] }),
      select('Which steps successfully archive one file when archive does not exist? Use all steps.', ['List the archive directory', 'Create the archive directory', 'Move the source into archive'], [1, 2, 0], 'Create the destination directory before moving into it, then list the created entry.', 'Files.move needs a usable destination parent.', 'order'),
    ]),
  lesson(12, 'Read and write with clear resource lifetime', ['readString', 'readAllLines', 'buffered reader', 'try-with-resources'], files, '304–307',
    'Choose a small-file method or incremental reader and close resources reliably.',
    [
      'Files.readString loads a whole text file. Files.readAllLines uses one list entry per line. Use them when the data will fit sensibly in memory. Buffered readers can process larger input incrementally.',
      'A BufferedReader.readLine() returns the next line without its line terminator, or null at the end. An empty line is the empty string, so preserve it if it matters.',
      'Files.writeString writes text as UTF-8 by default, and by default creates or replaces the destination contents. Use try-with-resources around a reader or writer you open for multiple operations.',
    ],
    program(`        Path log = Files.createTempFile("till", ".txt");
        try {
            Files.writeString(log, "tea\\n\\ncocoa\\n");
            try (var reader = Files.newBufferedReader(log)) {
                for (String line; (line = reader.readLine()) != null; ) {
                    System.out.println(line.isEmpty() ? "(blank)" : line);
                }
            }
        } finally {
            Files.deleteIfExists(log);
        }`, 'tea\n(blank)\ncocoa', 'The blank line has a value. Only null marks the end of input.', { imports: nio, checked: 'IOException' }),
    [
      blank('Read the whole small text file into one String.', 'String content = Files.____(log);', 'readString', 'readString returns the decoded file contents as one String.', 'The required return type is String.'),
      q('output', 'What is printed when these operations use the example’s temporary file?', '3', 'The empty line is included and the trailing newline terminates the third line.', 'Count tea, the empty line and cocoa.', { code: 'Files.writeString(log, "tea\\n\\ncocoa\\n");\nSystem.out.println(Files.readAllLines(log).size());' }),
      select('Which condition correctly recognises end-of-file after readLine()?', ['line.equals("")', 'line == null', 'line.length() < 1', 'line == "\\n"'], 1, 'readLine returns null when no line remains. An empty line is a valid empty string.', 'Distinguish a present line without content from no line.'),
      select('A text file may be too large to load as one String. Which strategy fits?', ['Call readString and ignore memory size', 'Read through a BufferedReader one line at a time', 'Read the whole file twice', 'Convert its path to an int'], 1, 'A buffered reader lets the program process each line without retaining the whole file.', 'Look for incremental processing.', 'scenario'),
      truth('A reader in a try-with-resources clause closes even if the body throws.', true, 'The language arranges resource cleanup when exiting the try block normally or exceptionally.', 'The resource clause defines the object’s lifetime.'),
      select('Which method and result pairings are accurate?', ['readString: one String', 'readAllLines: a List<String>', 'newBufferedReader: an open reader', 'readLine at end-of-file: an empty string'], [0, 1, 2], 'The first three return the stated values. A reader’s end-of-file sentinel is null.', 'Separate returned content from an object that can read more content.', 'multi', { feedback: ["The method combines all text in one String.", "The method returns one list entry per decoded line.", "The method opens a BufferedReader that the caller should close.", "An empty string is an actual empty line. The end sentinel is null."] }),
    ]),
];
