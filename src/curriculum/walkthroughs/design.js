export const design = {
  'w4-01': [
    'Suppose every drink has a price, but a cocoa and a coffee calculate theirs differently. Put the shared promise in an abstract class. A method such as price() can give its name, parameters, and return type and leave the body for subclasses to write.',
    'Read the example from the caller’s side first. A Drink reference promises that price() is available. When the receiver is a Cocoa object, Java runs the Cocoa implementation. You can use Drink as a type without needing to create a plain Drink object.',
    'If a subclass wants to be concrete, check that it supplies or inherits a body for every abstract method. Otherwise it too must be abstract.',
  ],
  'w4-02': [
    'An abstract class can still have a constructor, fields, and working methods. Imagine a family of drinks that all need to record a cup size. The base constructor can set up that field while each subclass fills in the details specific to the drink.',
    'In the worked example, follow the cup through the constructor first. Then follow the method that assembles the label. It reuses the shared code and calls a subclass method for the part that can vary.',
    'Keep the distinction between initialization and later method calls in mind. Calling an overridable method from a constructor can run subclass code before the subclass fields are ready.',
  ],
  'w4-03': [
    'Before adding final, choose which thing should stay fixed. A final variable is assigned once. If it holds a reference, the reference can still point to an object whose contents are allowed to change.',
    'That’s what happens to the builder in the example. The same variable still leads to the same StringBuilder after append(), but the text inside it has grown. Replacing the variable with a new builder would break the final rule.',
    'There are separate meanings for a final method and a final class. The method can’t be overridden, and a final static method can’t be hidden. A final class can’t have subclasses. Ask what is being marked before applying the rule.',
  ],
  'w4-04': [
    'If a value comes from a small, fixed set of choices, an enum gives those choices names Java can check. Choose one of the declared constants instead of passing around arbitrary text that could be misspelled.',
    'The values() method lets you walk through the constants in declaration order. Each constant has a name() and an ordinal(). The name tells you the declared spelling, while the ordinal gives its zero-based position.',
    'Try moving one constant in your head and see what changes. It keeps its name but gets a different ordinal. If you need a stable value for storage or an external format, give the enum a field to hold it.',
  ],
  'w4-05': [
    'An enum constant can carry useful data, like the fee for a particular service. Supply that value in the list of constants and store it in the enum constructor. Then callers can ask the selected constant for its own fee.',
    'A switch can also pick behaviour based on the constant. Trace one choice all the way through, from its enum value to the matching switch arm. Then try a second choice and notice which part of the code stays the same.',
    'To turn text into an enum value, valueOf expects the declared name with matching case. If the text comes from a user, decide what should happen when it matches no constant.',
  ],
  'w4-06': [
    'Give a recursive method a version of the problem it can finish immediately. That’s the base case. In the example, stack(0) supplies an answer without needing to call stack again.',
    'Next, check that the other calls move towards that case. Starting at 4, the argument goes 4, 3, 2, 1, 0. Pause there. Nothing else can be added until the call for zero gives a result.',
    'On the way back up, each waiting caller adds its own number. You can check whether a recursive method will finish by writing the arguments down the page before worrying about the return values.',
  ],
  'w4-07': [
    'When a recursive call starts, Java keeps the caller’s local values and the work it still has to do. Imagine each waiting call as a line on a piece of paper. Stop adding lines when you reach the base case.',
    'Now read back up from the bottom. Each return value fills the empty spot in the caller’s expression. For a multiplication, do the multiply then. For a string example, attach the text where that call’s expression says to attach it.',
    'It’s easy to mix up the order of calls with the order of results. Draw separate arrows for going down and coming back. That usually makes the trace clear.',
  ],
  'w4-08': [
    'In a sorted array, a midpoint comparison lets you discard half of the remaining range. Start by writing down the two bounds. After each comparison, keep only the side that could still contain the target.',
    'Use the same bounds convention throughout. If both ends are included, crossing the bounds means the range is empty. In the worked search, follow a value you can find, then follow a value that eventually leaves no range.',
    'Other recursive algorithms branch. Naive Fibonacci recalculates the same smaller cases, and permutations explore multiple choices. Before choosing recursion, ask how many calls each turn creates and whether those calls repeat work.',
  ],
  'w4-09': [
    'Think about the earliest place the value could go wrong. Set a breakpoint just before that line. The debugger pauses there so you can look at the current values before the program changes them.',
    'Step over a call to see its effect in the current method. Step into it if you want to follow the method’s own instructions. In the example, check paid and price before you step into change().',
    'If the call stack looks crowded, read the top frame for where you are now, then go down one frame at a time to see who called it. That lets you trace an unexpected value back to its source.',
  ],
  'w4-10': [
    'Before naming a method, say what a caller expects it to do. A name such as getCount suggests an answer. A name such as addItem suggests a change. Keeping those jobs separate makes code easier to read one call at a time.',
    'In the example, first find the call that changes state. Then find the query that reads the count. You can tell which lines you’d need to revisit if the count were wrong.',
    'A method that requires a long explanation of everything it does may have several jobs. First look for one part that can be named and checked on its own.',
  ],
  'w4-11': [
    'When a fee changes, you want to update the rule in one place. Put the amount and the reason for choosing it with the code that owns that policy. Let the code that totals the order ask for the fee through a small contract.',
    'The example separates those jobs. Follow a request for a total, then find the point where the fee policy supplies the amount. If a new policy can fit the same contract, the total calculation doesn’t need another branch for it.',
    'Two repeated pieces of code are worth joining when they express the same rule. If they only happen to look alike today, keep their separate reasons for changing in mind.',
  ],
  'w4-12': [
    'Picture a caller that only needs to ask whether a redemption is allowed. Give it a small interface for that job. It can depend on the promise made by that interface without depending on how a particular class keeps its records.',
    'If you swap implementations, the caller should still get the behaviour the contract promises. A substitute that rejects input the original contract accepts can break callers even when it compiles.',
    'Try using a simple test implementation that returns answers you choose. Now you can check the redemption rule separately from the system that supplies its data.',
  ],
  'w5-01': [
    'Separate the files you edit from the files the compiler creates. The source root is where Java starts looking for source package paths. An output directory such as out keeps generated class files together.',
    'In the worked example, javac compiles src/Main.java and puts the class file under out. The java command then uses out as its classpath and takes the class name Main. It doesn’t take the original .java filename in this command.',
    'If the launcher can’t find a class, check the directory where the command ran and the path you passed to the classpath. Those two checks are often quicker than changing the source.',
  ],
  'w5-02': [
    'A package gives a Java type a neighbourhood in the program’s names. With package orbit.cafe;, the class Main has the full name orbit.cafe.Main. That full name distinguishes it from a Main class somewhere else.',
    'Start from the source root and read the package components as folders. The public class Main normally goes in Main.java under orbit/cafe. When running the compiled class, use the name with dots instead of the source path.',
    'Package access follows the exact package declaration. A class in orbit.cafe.menu is in a different package from orbit.cafe, even though parts of their names match.',
  ],
  'w5-03': [
    'If you need a type from another package, you can write its full name or import it and use its short name. An import gives the compiler a way to understand the short form. It does not copy the other class into your source file.',
    'A wildcard import covers accessible types in the package you name. It doesn’t reach into subpackages. Types in your own package and common public types in java.lang usually need no explicit import.',
    'When two packages offer the same short name, mark which one you want by writing a fully qualified name at the call site. The example shows the short form and full form next to each other.',
  ],
  'w5-04': [
    'Start by asking whether the number of items is fixed. An array gives you a fixed number of cells. If orders can keep arriving and leaving, a resizable list is a better fit.',
    'List describes an ordered collection with indexed access. ArrayList is one way to implement it. Using the List type for the variable gives the caller the operations it needs while leaving the implementation as a separate choice.',
    'A primitive array can hold int values directly. A List stores references, so use Integer when you want it to hold integer values. Java can box the primitives as you add them.',
  ],
  'w5-05': [
    'Imagine a list with space set aside for ten items. If you haven’t added anything yet, the list is still empty. Capacity describes how much room is reserved, while size counts the items you can actually read.',
    'Adding an item at index 1 shifts the item that used to be there and the ones after it. Removing an item shifts later items back. When tracing several operations, rewrite the indexes after every change.',
    'A read or replacement needs an existing index. Inserting is different: you can add at index equal to size to put the new item at the end.',
  ],
  'w5-06': [
    'Before editing collection data, ask whether you have a separate container or another view of the same one. Arrays.asList gives a fixed-size list backed by the array. Replacing an element through the list changes that array cell.',
    'If you make a new ArrayList from the view, you can add or remove entries without changing the original container. The objects inside may still be shared, because this copies the references. If you need to protect those objects too, think about how to copy their state.',
    'List.of gives an unmodifiable list and rejects null elements. Choose how much sharing and editing the caller should have before picking the operation.',
  ],
  'w5-07': [
    'A for-each loop over a list gets an iterator for you. If you also remove items directly from the list during that loop, the iterator can lose track of what has changed and report a concurrent modification.',
    'If you want to remove items while walking, use an explicit iterator. Call next() to get an item, decide whether it should stay, and use that iterator’s remove() when the implementation supports it.',
    'Try two adjacent matching items as a test. They’re a good check that your loop removes both and still reaches the next item instead of skipping it.',
  ],
  'w5-08': [
    'Two classes can offer the same capability without sharing a superclass that implements it. An interface names that capability and gives callers the operation they can rely on. Each class can supply the body in its own way.',
    'A reference declared as the interface can hold an object from any implementing class. Read the method call by first checking what the interface promises, then tracing the body that belongs to the receiver.',
    'A class can implement more than one interface. That lets an object be used through different small views, each suited to the job the caller needs it to do.',
  ],
  'w5-09': [
    'If a piece of code only needs amount(), give it a reference whose interface makes that promise. Even if the actual object has many more methods, the narrower type keeps the call focused on what this piece of code needs.',
    'A child interface inherits the operations of its parent and can add more. Giving the same object a parent reference makes fewer operations visible through that reference. The original object and its fields stay where they are.',
    'In the example, follow both variables back to the same object. Then ask which operations each declared type exposes before you predict the dynamic method call.',
  ],
  'w5-10': [
    'A default interface method gives implementing classes a ready-made body. If two unrelated interfaces supply a default with the same signature, the class has to decide what it means to support both.',
    'Write an explicit override. From inside that method, InterfaceName.super.method() can call a directly inherited default when Java permits that selection. The example calls both defaults so you can see both pieces in the returned text.',
    'Read the signature carefully while you do it. An overriding method may return a more specific reference type if it fits the inherited contract. Its parameter list still has to match.',
  ],
  'w5-11': [
    'Start with what you need to share. If several classes need the same state and initialization, an abstract base can keep those fields and run a common constructor. Put the setup there once.',
    'If you want to describe something an object can do, an interface usually expresses it with less commitment. A class that has an unrelated base can still implement Refillable if it supports that operation.',
    'The example uses both. Follow the shared setup through the base class, then look at the caller that just needs the refill capability. Each piece has a separate reason to be there.',
  ],
  'w5-12': [
    'A list can hold different objects through a shared interface. When you visit each entry, ask it to do the job described by the interface. The actual object determines what work happens and what outcome it reports.',
    'In the example, the outcome tells the caller whether to keep that entry for later. Trace the successful Stamp and the Sign separately. Think about where the shared loop ends and the object-specific behaviour begins.',
    'If entries are removed while the list is being traversed, use the iterator’s removal operation where supported. Test two removable entries in a row as well as an entry that must stay.',
  ],
  'w6-01': [
    'Break an assessment formula into quantities you can check independently. In this example, count the successes and errors first. Working in thirds of a point keeps the intermediate calculation in whole numbers.',
    'Two successes contribute 12 thirds and three errors remove 6 thirds. The result is 6 thirds. Math.max(0, ...) keeps a negative score from going below zero. Keep the units beside each number and convert to points at the end if the task asks for points.',
    'Before you trust a formula, try zero items, a single item, and a mixed case you can calculate by hand. These small checks also tell you whether you put a boundary condition in the right place.',
  ],
  'w6-02': [
    'A List<Integer> promises that the elements you get out are Integer references. When you add an int to it, Java can box that number into an Integer. When you subtract two Integer values, Java can unbox them back to ints.',
    'As you follow the example, note the type before and after each operation. The list stores references, and the subtraction operates on numbers. Writing one short type note next to each line makes both conversions visible.',
    'A null reference has no primitive value to unbox. If data can come from a nullable list, check that possibility before treating an element as an int.',
  ],
  'w6-03': [
    'Choose a Set when each distinct value should appear once. If you add Mocha twice, the second add can report that nothing changed. You don’t need a second pass through the collection to remove the duplicate.',
    'Next ask whether order matters. HashSet offers no iteration order promise. LinkedHashSet retains insertion order, and TreeSet visits its elements in sorted order. These choices matter when you print the set or walk through it.',
    'Use the example to separate uniqueness from ordering. Which entries survive? Once you know that, which order does this particular implementation promise?',
  ],
  'w6-04': [
    'A map lets you store one value for each key. For a frequency table, use the word as the key and the number of times it has appeared as the value. Seeing the same word again updates its existing entry.',
    'Walk through the first two words in the example and write down the map after each one. If a word hasn’t appeared, start its count from zero. The next time it appears, read the old count before adding one.',
    'If a map permits null values, get() returning null can mean a key is missing or that it maps to null. Use containsKey when that distinction affects what your code should do.',
  ],
  'w6-05': [
    'A Scanner can hit a token that doesn’t match the type you ask it to read. If nextInt() sees a word, it reports an input mismatch. That invalid token is still there, so retrying the same read immediately can fail again.',
    'In the example, the catch branch consumes the bad input before the program tries another number. Follow the scanner’s position as if you were moving your finger along the tokens. You should be able to see why the next read can make progress.',
    'Catch a specific exception before a broader one that includes it. If you’re unsure what failed, begin at the exception type and the first stack frame that belongs to your program.',
  ],
  'w6-06': [
    'Think about who has enough information to recover. A helper can recognise that stock is missing. The caller may be the one that knows whether to ask the user for another item, cancel, or show a message.',
    'Use throw to signal a failure. A throws declaration says which checked failures can come out of a method, so callers know they must handle the exception or declare that it propagates.',
    'In the example, follow the call until requireStock detects the problem. Then jump to the caller’s matching catch block. Notice which ordinary lines Java skips on the way out.',
  ],
  'w6-07': [
    'Ask what you mean by “equal”. Two separately created objects have different identities. They can still represent the same value, such as two records with the same code.',
    'Java uses == when you compare object references directly. Implement equals when the shared value should determine equality. Use the same identity fields for both operands so that swapping their positions won’t change the answer.',
    'Then try three quick checks: compare an object with itself, with an equal object, and with null. A useful toString can help you see the state while testing, but equality should come from the fields that define the value.',
  ],
  'w6-08': [
    'A HashMap uses a key’s hash to find the right group of entries and then compares candidate keys using equals. Equal keys must give the same hash. Different keys can share a hash and still be distinguished by equality.',
    'A key can stay in a map for a long time. If the fields used for equality or hashing change while it’s stored, a later lookup may follow a different path. Prefer stable key data and keep changing display details out of that identity.',
    'In the example, a new Shelf(3) finds the existing entry because its stable ID gives the same hash and the keys compare equal.',
  ],
  'w6-09': [
    'Read a Path as a sequence of names. In orbit/till/orders.txt, the filename is the last name and the parent contains the names before it. That description is useful even if the file has never been created.',
    'A relative path starts from a location supplied by the surrounding program, often the working directory. An absolute path includes a root. Construct either kind with Path.of and pass each name separately when you want Java to handle the platform’s separator.',
    'Trace the first component, last component, and root for the example. The first named directory does not become a filesystem root just because it appears first.',
  ],
  'w6-10': [
    'Read relative path operations in order. Start with the base, then resolve the relative name onto it. If the argument is already absolute, resolving it can use that absolute path directly.',
    'normalize cleans up syntax such as a name followed by the parent marker. You can trace that as text. toAbsolutePath gives the path a starting point. toRealPath goes further and asks the filesystem for the resolved path of an existing entry.',
    'In the example, cross out the library component and its following parent marker. Check the remaining names before you think about whether any of them exist on disk.',
  ],
  'w6-11': [
    'Imagine archiving one note. First make sure the destination directory exists. Then choose whether you want a second copy or whether the only copy should move to the new location. The Files operations express different intentions.',
    'After moving a file, check the destination as well as the old location. In the example, the directory listing shows the result from the archive. If you open a stream to list files, close it when you’ve finished.',
    'Decide how a missing file or an existing destination should be handled before testing. A small temporary directory is a simple place to try both situations safely.',
  ],
  'w6-12': [
    'For a small text file, reading the whole thing can be convenient. If you need to work through it a line at a time, a buffered reader gives you that control. Choose the method based on what you plan to do with the contents.',
    'When readLine() gives an empty string, the file contained a blank line. When it gives null, there are no more lines. If you stop on an empty string, you may miss everything after the first blank line.',
    'Use try-with-resources when a reader or writer needs to be closed. It gives Java one place to manage cleanup, even if reading or writing throws an exception.',
  ],
};
