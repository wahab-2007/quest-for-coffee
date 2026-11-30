const q = (type, prompt, answer, explanation, hint, extra = {}) =>
  ({ type, prompt, answer, explanation, hint, ...extra });
const select = (prompt, options, answer, explanation, hint, type = 'single', extra = {}) =>
  q(type, prompt, answer, explanation, hint, { options, ...extra });
const blank = (prompt, code, answer, explanation, hint) => q('blank', prompt, answer, explanation, hint, { code });
const output = (code, answer, explanation, hint) =>
  q('output', 'Predict the output when these lines run with the example declarations.', answer, explanation, hint, { code });
const truth = (prompt, answer, explanation, hint) => q('truefalse', prompt, answer, explanation, hint);
const lesson = (number, title, concepts, file, pages, objective, steps, example, exercises) => {
  const id = `w5-${String(number).padStart(2, '0')}`;
  return {
    id, week: 5, title, concepts, source: `${file} · combined slides ${pages}`, objective, steps, example,
    exercises: exercises.map((question, index) => ({ ...question, id: `${id}-${'abcdef'[index]}` })),
  };
};
const program = (body, output, note, { imports = '', members = '' } = {}) => ({
  code: `${imports ? imports + '\n\n' : ''}public class Main {\n${members ? members + '\n' : ''}    public static void main(String[] args) {\n${body}\n    }\n}\n`, output, note,
});
const setup = '5_0_announcements.pptx';
const packages = '5_1_packages.pptx';
const lists = '5_2_collections-intro.pptx';
const interfaces = '5_3_interfaces.pptx';

export default [
  lesson(1, 'Start with a clean source tree', ['source roots', 'class output', 'peer review'], setup, '199–200',
    'Locate source and compiled output and write reproducible code review feedback.',
    [
      'A Java project has one or more source roots, often a directory called src. Package paths start inside a source root. Keep compiled classes in a separate output directory so they can be rebuilt from the source.',
      'A clean compile checks that every required source file and dependency is present. An editor may be able to resolve an old class file even when a fresh checkout cannot compile.',
      'Code review is most useful when it cites a small input, the observed output, and the expected behaviour. Positively identify a tested behaviour or describe a concrete change that would improve it.',
    ],
    program(`        int cups = 2;
        System.out.println("Order: " + cups);`, 'Order: 2', 'Save this file as Main.java. Compile with javac --release 17 -d out src/Main.java and run java -cp out Main from the project root.'),
    [
      select('Where should src/campus/till/Main.java sit relative to the source root?', ['campus/till/Main.java', 'src/campus/till/Main.java', 'out/Main.class', 'campus/Main.java'], 0, 'The src directory is the root, so the path remaining under it is campus/till/Main.java.', 'Remove the source root prefix.'),
      blank('Select the output directory when compiling the source file.', 'javac --release 17 ____ out src/Main.java', '-d', 'The javac -d option names the directory for generated class files.', 'Think destination.'),
      output('int cups = 2;\nSystem.out.println("Order: " + cups);', 'Order: 2', 'The integer is converted to text during String concatenation.', 'Read the prefix including the space after the colon.'),
      select('Which review message gives the author a reproducible finding?', ['Fix all the code', 'With zero cups, run checkout(); it prints a negative fee but the specification requires zero', 'I prefer another IDE', 'This file seems long'], 1, 'The review names an input, a test action, the observed result and the expected result.', 'Imagine opening a clean copy of the project to reproduce the issue.', 'scenario'),
      truth('A successful run of an old Main.class proves that current Main.java compiles.', false, 'The class file can come from a previous successful compile and contain older code.', 'The Java launcher can run a class file without reading its matching source.'),
      select('Order a clean build of a source-only project.', ['Run Main from the output directory on the classpath', 'Find the source root and correct JDK', 'Compile source files into a clean output directory'], [1, 2, 0], 'Find the inputs first, then compile them and run the generated class.', 'The launcher needs the product of compilation.', 'order'),
    ]),
  lesson(2, 'Give a type a campus address', ['package declarations', 'package paths', 'access control'], packages, '201–206, 210–213',
    'Use package names and reason about package-private access.',
    [
      'A package groups related types and gives them a namespace. Two packages can contain a Ticket class, each with its own fully qualified name.',
      'Put the package declaration before imports and types. Under a source root, package campus.cafe normally corresponds to campus/cafe. The public top-level class name must match its filename.',
      'A member with no access modifier is accessible within its own package. Public members can be used across packages when the type is also accessible. A subpackage is a separate package for these rules.',
    ],
    { code: `package campus.cafe;
public class Main {
    static String tillName() { return "North"; }
    public static void main(String[] args) {
        System.out.println(tillName());
    }
}`, output: 'North', note: 'Compile as Main.java into an output root, then run the fully qualified class campus.cafe.Main.' },
    [
      blank('Identify this code as part of the campus.cafe package.', '____ campus.cafe;', 'package', 'A package declaration sets the namespace for the types that follow.', 'The declaration is usually the first non-comment line.'),
      output('System.out.println(tillName());', 'North', 'The package-private method is accessible inside its own class.', 'Look at the string returned by tillName().'),
      select('Which source path convention matches package campus.cafe under src?', ['src/CampusCafe/Main.java', 'src/campus/cafe/Main.java', 'src/cafe/campus/Main.java', 'src/campus.cafe.Main.class'], 1, 'Each component of the package corresponds to a directory beneath src.', 'Split the package name at each dot.'),
      select('From which code is Main.tillName() directly accessible without inheritance in this example?', ['Another class in campus.cafe', 'A class in campus', 'A class in campus.cafe.menu', 'Any class that imports it'], 0, 'The method has package access, so only code in the same package can access it.', 'Compare the full package names.'),
      truth('A package named campus.cafe.menu automatically gets the same access as campus.cafe.', false, 'Dotted prefixes organise names but do not let a subpackage access package-private members.', 'Treat the two fully qualified package names as separate.'),
      select('Which qualities make a package name maintainable?', ['Use a descriptive lowercase namespace', 'Follow project conventions for source paths', 'Change the package only in callers', 'Use an individual package for every method'], [0, 1], 'A stable lowercase hierarchy and consistent paths keep related code discoverable.', 'Look for choices that preserve correspondence between declaration and location.', 'multi', { feedback: ["A meaningful namespace says where the type belongs.", "Consistent paths help editors and developers locate the type.", "Update the declaration and source path as well as references when moving a type.", "A package groups related types, so placing every method in a separate one fragments the code."] }),
    ]),
  lesson(3, 'Resolve the name the compiler sees', ['imports', 'fully qualified name', 'wildcard imports'], packages, '207–215',
    'Choose imports or qualification and solve simple-name conflicts.',
    [
      'You can use a public type by writing its fully qualified name or importing it and using its simple name. Types in the current package and public types from java.lang are ordinarily available without an explicit import.',
      'A wildcard import makes the accessible types of that package available by simple name. It does not recursively import subpackages.',
      'When different packages expose the same simple name, qualify one or both references so the reader and compiler can tell which type you intend. IDE auto-import suggestions still need checking.',
    ],
    program(`        List<String> toppings = new java.util.ArrayList<>();
        toppings.add("Cocoa");
        System.out.println(toppings);`, '[Cocoa]', 'List uses a single-type import and ArrayList uses a fully qualified name.', { imports: 'import java.util.List;' }),
    [
      blank('Import the List interface so List<String> can use its simple name.', 'import ____;', 'java.util.List', 'A single-type import names the complete type.', 'Combine the package java.util and the type List.'),
      output('List<String> toppings = new java.util.ArrayList<>();\ntoppings.add("Cocoa");\nSystem.out.println(toppings);', '[Cocoa]', 'The type declaration is resolved and the list’s string form shows its only item.', 'Remember the brackets used in standard list formatting.'),
      select('You need java.util.Date and java.sql.Date in one source file. Which approach removes the ambiguity?', ['Declare both using only Date', 'Qualify at least one Date type', 'Import both types by simple name and use Date', 'Rename java.sql in your project'], 1, 'The complete name tells the compiler which Date you need.', 'Two types can coexist when their qualified names differ.', 'scenario'),
      truth('import java.util.*; imports types from java.util.concurrent as well.', false, 'A wildcard import covers a single package, and java.util.concurrent is a separate package.', 'Look at the exact package containing the type.'),
      select('Which names from java.lang normally need no explicit import?', ['String', 'System', 'ArrayList', 'IllegalArgumentException'], [0, 1, 3], 'String, System and IllegalArgumentException live in java.lang, while ArrayList lives in java.util.', 'Check each type’s package.', 'multi', { feedback: ["String belongs to java.lang.", "System belongs to java.lang.", "ArrayList belongs to java.util and needs an import or qualification.", "IllegalArgumentException belongs to java.lang."] }),
      select('Which line creates an ArrayList without relying on any import?', ['new ArrayList<String>()', 'new java.util.ArrayList<String>()', 'new java.lang.ArrayList<String>()', 'java.util.import(ArrayList)'], 1, 'The full name identifies the public class directly.', 'Pick the expression that includes both the package and class.'),
    ]),
  lesson(4, 'Choose a container by its behaviour', ['arrays', 'Collection', 'List', 'implementation types'], lists, '216–220, 227–228',
    'Choose an array or a collection and distinguish an interface from an implementation.',
    [
      'An array has a fixed length and can directly store a primitive type. An ArrayList has a changing size and stores references. It implements the List interface.',
      'Collection is a shared interface for many containers, including lists, sets and queues. A List preserves positional order. A Set expresses uniqueness and a Queue models items awaiting processing.',
      'Declare an interface type when the code only needs that interface’s operations. The concrete implementation still controls properties such as growth, indexing cost and internal storage.',
    ],
    program(`        int[] tills = {2, 4};
        List<String> queue = new ArrayList<>();
        queue.add("Latte");
        queue.add("Latte");
        System.out.println(tills.length + ":" + queue.size());`, '2:2', 'The primitive array has a fixed length. The list grew twice and includes both orders.', { imports: 'import java.util.ArrayList;\nimport java.util.List;' }),
    [
      blank('Use the interface type for a growable indexed sequence.', '____<String> orders = new ArrayList<>();', 'List', 'List is the interface providing positional operations and permitting repeated elements.', 'The implementation name appears after new.'),
      output('int[] tills = {2, 4};\nList<String> queue = new ArrayList<>();\nqueue.add("Latte");\nqueue.add("Latte");\nSystem.out.println(tills.length + ":" + queue.size());', '2:2', 'The array length is 2 and the two equal strings are both list elements.', 'A list can hold duplicates.'),
      select('Which type directly stores a fixed number of int values without boxing?', ['List<int>', 'int[]', 'Queue<int>', 'ArrayList<Integer>'], 1, 'An int array directly holds primitive int slots.', 'Collection type parameters require reference types.'),
      select('Match each requirement to a useful declared interface.', ['List', 'Queue', 'Set'], [2, 1, 0], 'A set enforces uniqueness, a queue models items awaiting processing, and a list supports indexes.', 'Focus on the behaviour each client needs.', 'match', { pairs: ['Unique bib numbers', 'Orders waiting to be processed', 'Recipe steps by index'] }),
      truth('All List implementations must support adding an element.', false, 'List defines mutation operations but implementations may be unmodifiable or restrict particular changes.', 'Consider a list created with List.of().'),
      select('You need numbered recipe steps that can be inserted mid-sequence. What is a reasonable first choice?', ['ArrayList<String>', 'int[]', 'HashSet<String>', 'One String variable'], 0, 'ArrayList supports positional insertion in a growable ordered collection.', 'Check both the ordering and growth requirements.', 'scenario'),
    ]),
  lesson(5, 'Follow the moving indexes', ['list size', 'capacity', 'list mutation', 'index bounds'], lists, '221–226',
    'Trace changes from add, set and remove and identify the valid index range.',
    [
      'size() counts actual elements. Capacity is how many elements the storage can currently hold before growing. Constructing an ArrayList with capacity 10 still makes an empty list.',
      'add(value) appends. add(index, value) inserts and shifts later elements. set(index, value) replaces an existing element. get() and set() require an existing index.',
      'remove(index) removes the indexed element and shifts later items left. contains(value) checks membership. At any time, a nonempty list’s last valid read index is size() − 1.',
    ],
    program(`        List<String> drinks = new ArrayList<>(10);
        drinks.add("Tea");
        drinks.add("Cocoa");
        drinks.add(1, "Latte");
        drinks.set(0, "Chai");
        drinks.remove(2);
        System.out.println(drinks + ":" + drinks.size());`, '[Chai, Latte]:2', 'The capacity did not create any items. Each insertion and removal affects later indexes.', { imports: 'import java.util.ArrayList;\nimport java.util.List;' }),
    [
      output('List<String> drinks = new ArrayList<>(10);\nSystem.out.println(drinks.size());', '0', 'The constructor’s argument sets initial storage capacity and adds no elements.', 'Compare room available with slots filled.'),
      blank('Replace the first element with Chai without growing the list.', 'drinks.____(0, "Chai");', 'set', 'set replaces an element at an existing index.', 'Compare replacing with inserting.'),
      select('Starting at [Tea, Cocoa], add(1, "Latte") then remove(0). What remains?', ['[Tea, Latte]', '[Cocoa]', '[Latte, Cocoa]', '[Cocoa, Latte]'], 2, 'Latte is inserted between Tea and Cocoa. Removing index 0 removes Tea.', 'Write down the list after each operation.', 'trace', { steps: [{ label: 'Before insertion', state: '[Tea, Cocoa]' }, { label: 'After insertion', state: '[Tea, Latte, Cocoa]' }] }),
      select('drinks.size() is 2. Which call attempts to read outside the list?', ['drinks.get(0)', 'drinks.get(1)', 'drinks.get(2)', 'drinks.contains("Tea")'], 2, 'A two-element list has indexes zero and one.', 'The size itself is one beyond the last readable position.', 'bug'),
      truth('Inserting at exactly size() is allowed and appends the element.', true, 'A list insertion accepts positions from zero through size(), inclusive, because size() is the insertion point after the last item.', 'Differentiate inserting after the end from reading there.'),
      select('Which can change the size of an ArrayList?', ['set', 'contains', 'add', 'remove'], [2, 3], 'An insertion or successful removal changes the element count. Replacement and search do not.', 'Count how many items remain after each method.', 'multi', { feedback: ["Replacing an existing element leaves the size unchanged.", "Looking for a value does not add or remove items.", "Successful insertion creates an element at the chosen position.", "A successful removal lowers the number of elements."] }),
    ]),
  lesson(6, 'Decide whether data is shared', ['Arrays.asList', 'List.of', 'toArray', 'defensive copy'], lists, '227–230, 232',
    'Convert between arrays and lists and distinguish fixed-size views from independent copies.',
    [
      'Arrays.asList(array) gives a list backed by the supplied reference array. set() can change an element through the view and the array sees the change. Size-changing operations are unsupported.',
      'new ArrayList<>(existing) copies the element references into a separate growable list. Structural changes to the new list then leave the old container alone. The element objects themselves may still be shared.',
      'Pass an array of the intended element type to toArray to get a typed array, such as new String[0]. List.of makes an unmodifiable list with no null elements.',
    ],
    program(`        String[] stock = {"red", "blue"};
        List<String> view = Arrays.asList(stock);
        view.set(0, "green");
        List<String> copy = new ArrayList<>(view);
        copy.add("amber");
        System.out.println(stock[0] + ":" + view.size() + ":" + copy.size());`, 'green:2:3', 'The edit through the view changes stock. Adding to the copied container changes only its size.', { imports: 'import java.util.ArrayList;\nimport java.util.Arrays;\nimport java.util.List;' }),
    [
      blank('Complete the Java expression that wraps the reference array in a fixed-size list view.', 'List<String> view = Arrays.____(stock);', 'asList', 'Arrays.asList returns a list backed by the supplied array.', 'The method name describes an array used as a list.'),
      output('String[] stock = {"red", "blue"};\nList<String> view = Arrays.asList(stock);\nview.set(0, "green");\nSystem.out.println(stock[0]);', 'green', 'The array and the view refer to the same slots.', 'Track whether set modifies the original array.'),
      select('How can you add a third item without resizing the source array?', ['Call stock.add()', 'Make an ArrayList copy and add to it', 'Call view.add()', 'Set the array length to 3'], 1, 'A fresh ArrayList has its own growable storage.', 'Look for a new container rather than another view.', 'scenario'),
      select('Which expression produces a String[] from a List<String> called words?', ['words.toArray()', 'words.toArray(new String[0])', 'words.toArray("String")', '(String[]) words'], 1, 'The array argument supplies the runtime array type used for this conversion.', 'The overload with a typed array has a typed return value.'),
      truth('Copying a list of mutable objects with new ArrayList<>(original) makes a deep copy of every object.', false, 'The new list initially holds references to the same element objects.', 'Distinguish copying an element reference from cloning the object.'),
      select('Which statements apply to List.of("A", "B")?', ['Reading index 0 gives A', 'Adding C is supported', 'Replacing index 0 is supported', 'Size is 2'], [0, 3], 'The list has two readable entries and rejects mutators.', 'An unmodifiable list retains its read operations.', 'multi', { feedback: ["The first element is accessible using its zero-based index.", "An unmodifiable list rejects structural insertion.", "This list also rejects replacement.", "The factory receives two elements."] }),
    ]),
  lesson(7, 'Walk a list and remove safely', ['enhanced for', 'iterator', 'safe removal'], lists, '225–226, 231–232',
    'Choose a traversal strategy and remove elements through the iterator that visits them.',
    [
      'An indexed loop exposes the positions as integers. An enhanced for loop exposes each element, making it concise when the position is irrelevant.',
      'Changing the list structure directly while its iterator is active can invalidate the iterator. When removing during traversal, use Iterator.remove() after next(), or traverse backwards by index.',
      'Removing at a moving index changes all later positions. If a loop removes directly by index, traverse backwards or account for shifts so adjacent matches are processed.',
    ],
    program(`        List<String> cups = new ArrayList<>(List.of("Tea", "-", "-", "Cocoa"));
        Iterator<String> cursor = cups.iterator();
        while (cursor.hasNext()) {
            if (cursor.next().equals("-")) cursor.remove();
        }
        System.out.println(cups);`, '[Tea, Cocoa]', 'The same iterator visits and removes both adjacent placeholders.', { imports: 'import java.util.ArrayList;\nimport java.util.Iterator;\nimport java.util.List;' }),
    [
      blank('Check whether the iterator has an element left.', 'while (cursor.____()) { cursor.next(); }', 'hasNext', 'hasNext reports if a later call to next can return an element.', 'The name asks about the next element.'),
      select('Which method safely removes the most recently returned item from this ArrayList iterator?', ['cups.set()', 'cursor.remove()', 'cursor.hasNext()', 'cups.add()'], 1, 'Removing through the same iterator updates the traversal state.', 'Use the object responsible for visiting the element.'),
      select('An increasing index loop removes position 1, then increments the index. Which item does it skip in [Tea, -, -, Cocoa]?', ['Tea', 'The first -', 'The second -', 'Cocoa'], 2, 'The second placeholder shifts to index 1 and the loop advances to index 2.', 'Draw both lists at the moment the position shifts.', 'bug'),
      truth('An enhanced for loop provides the current index as part of each iteration.', false, 'It gives the value. Use an index loop when you need the position.', 'Look at what the variable after for( represents.'),
      output('List<String> cups = new ArrayList<>(List.of("Tea", "-", "-", "Cocoa"));\nfor (int index = cups.size() - 1; index >= 0; index--) {\n    if (cups.get(index).equals("-")) cups.remove(index);\n}\nSystem.out.println(cups);', '[Tea, Cocoa]', 'Traversing backwards removes both matches. A shift affects only elements already passed.', 'Both placeholders satisfy the same condition.'),
      select('Put the iterator operations in a safe order for a matching element.', ['Call remove()', 'Check hasNext()', 'Call next() and check the value'], [1, 2, 0], 'The element must exist and be returned before it can be removed.', 'An iterator removes the most recently visited value.', 'order'),
    ]),
  lesson(8, 'Give different objects the same role', ['interface declaration', 'implements', 'multiple capabilities'], interfaces, '233–241',
    'Declare and implement a capability shared across unrelated class hierarchies.',
    [
      'A class has one direct superclass, which provides inherited state and implementation. Java lets a class implement several interfaces so callers can use the object in several roles.',
      'An ordinary abstract interface method is implicitly public and abstract. A concrete implementation must provide a public compatible method. An interface field is a public static final constant.',
      'The implements list belongs after extends in a class declaration. Describe one responsibility per capability so callers can use the role independently.',
    ],
    program(`        Showable label = new Notice();
        Printable ticket = new Notice();
        System.out.println(label.show() + ":" + ticket.print());`, 'Ready:Receipt', 'Both references select the operation exposed by their own interface.', {
      members: `    interface Showable { String show(); }
    interface Printable { String print(); }
    static class Notice implements Showable, Printable {
        public String show() { return "Ready"; }
        public String print() { return "Receipt"; }
    }`,
    }),
    [
      blank('Declare that Notice fulfils two interface contracts.', 'class Notice ____ Showable, Printable { /* methods */ }', 'implements', 'A class uses implements for its interfaces.', 'Use the keyword for providing a contract.'),
      output('Showable label = new Notice();\nPrintable ticket = new Notice();\nSystem.out.println(label.show() + ":" + ticket.print());', 'Ready:Receipt', 'The underlying Notice class supplies a concrete method for each reference type.', 'Use the same order as the two method calls.'),
      q('fix', 'Fix the declared method so it implements Showable.show() and returns the same text.', 'public String show() { return "Ready"; }', 'The implementation must be public with a compatible signature and return type.', 'The interface operation is public even without a modifier.', { code: 'private String show() { return "Ready"; }' }),
      truth('A concrete class can extend two unrelated superclasses.', false, 'A class has one direct superclass. Multiple interface types give it additional roles.', 'Distinguish implementation inheritance from multiple interface contracts.'),
      select('Which facts apply to an interface constant String READY = "Ready"?', ['It is implicitly public', 'It is implicitly static', 'Every object can replace its value', 'It is implicitly final'], [0, 1, 3], 'An interface field belongs to the interface and its value cannot be reassigned.', 'Interface fields specify shared constants.', 'multi', { feedback: ["The interface field is public by language rule.", "The value belongs to the interface type.", "The final field cannot be reassigned through objects.", "The interface field is final by language rule."] }),
      select('Construct the class declaration using these fragments.', ['Showable, Printable', 'extends', 'class Notice', 'implements', 'DisplayItem'], [2, 1, 4, 3, 0], 'List the class name, its one direct superclass, then its capability interfaces.', 'The superclass clause precedes the interface clause.', 'construct'),
    ]),
  lesson(9, 'Work through a narrower view', ['interface references', 'interface inheritance', 'dynamic dispatch'], interfaces, '239–244',
    'Predict which methods are available through an interface and which body runs.',
    [
      'A variable declared with an interface type can hold any compatible object. Its declared type controls the methods you may call without changing the reference view.',
      'An interface can extend one or more interfaces. Any implementing object can be used through the extended interface or through any of the parent interfaces.',
      'For an instance call, the implementing object supplies the body. If a concrete class offers extra methods, they are available through a reference with a type declaring those methods.',
    ],
    program(`        ShopCard card = new CaféCard();
        // The same object can also be used only as a Payable.
        Payable payment = card;
        System.out.println(payment.amount() + ":" + card.label());`, '250:Café', 'The narrower declared type exposes amount(). Both references still describe one object.', {
      members: `    interface Payable { int amount(); }
    interface Displayable { String label(); }
    interface ShopCard extends Payable, Displayable {}
    static class CaféCard implements ShopCard {
        public int amount() { return 250; }
        public String label() { return "Café"; }
    }`,
    }),
    [
      blank('Inherit both parent interface contracts.', 'interface ShopCard ____ Payable, Displayable {}', 'extends', 'An interface uses extends for its parent interfaces.', 'The declaration inherits rather than implements a body.'),
      output('ShopCard card = new CaféCard();\nPayable payment = card;\nSystem.out.println(payment.amount());', '250', 'The amount() call chooses the concrete CaféCard implementation.', 'The reference is Payable, but its object is still a CaféCard.'),
      select('Which call fails to compile for Payable payment = new CaféCard()?', ['payment.amount()', 'payment.toString()', 'payment.label()', 'System.out.println(payment)'], 2, 'The declared Payable type exposes amount and Object methods. It does not declare label.', 'Look at the type before the variable name.', 'bug'),
      select('What does the arrow diagram represent?', ['Two different objects', 'Two aliases of one CaféCard with different declared types', 'An instance of an interface and a class', 'One package with two names'], 1, 'The assignment copies the reference into a second variable. Both references reach the same object.', 'Count the object boxes, then count the arrows.', 'diagram', { diagram: 'card (ShopCard) ──────┐\n                      ├──► [ CaféCard ]\npayment (Payable) ────┘' }),
      truth('Payable alone can be constructed with new Payable() when it has an abstract method and you provide no body.', false, 'An interface declaration cannot be directly instantiated. Construct an implementing class or provide an anonymous class body.', 'The required instance method still needs an implementation.'),
      select('Which argument types can receive a CaféCard through an ordinary widening reference conversion?', ['ShopCard', 'Payable', 'Displayable', 'String'], [0, 1, 2], 'The class implements ShopCard and therefore satisfies both inherited capabilities.', 'Follow the extends links from ShopCard.', 'multi', { feedback: ["It is the direct interface implemented by CaféCard.", "ShopCard extends Payable, so the type relationship is preserved.", "ShopCard also extends Displayable.", "The class has no widening conversion to String."] }),
    ]),
  lesson(10, 'Resolve competing interface defaults', ['default methods', 'interface conflicts', 'covariant return'], interfaces, '242–245',
    'Identify default-method ambiguity and resolve it with an explicit override.',
    [
      'An interface default method includes an implementation. A class may inherit one applicable default or override it with a public implementation.',
      'If two unrelated interfaces contribute competing defaults for the same signature, the class must resolve the choice. Override the method and optionally invoke an eligible direct parent default with InterfaceName.super.method().',
      'A default clash can be resolved by one implementation. Incompatible return types for the same method signature are a different problem. A single method cannot simultaneously return int and boolean.',
    ],
    program(`        System.out.println(new CaféBoard().title());`, 'Café / Campus', 'The explicit override intentionally joins both parent defaults.', {
      members: `    interface CaféSign {
        default String title() { return "Café"; }
    }
    interface CampusSign {
        default String title() { return "Campus"; }
    }
    static class CaféBoard implements CaféSign, CampusSign {
        public String title() {
            return CaféSign.super.title() + " / " + CampusSign.super.title();
        }
    }`,
    }),
    [
      blank('Call the CaféSign default from the override.', 'return CaféSign.____.title();', 'super', 'The qualified super syntax targets the named direct superinterface default.', 'Choose the keyword used for inherited implementations.'),
      output('System.out.println(new CaféBoard().title());', 'Café / Campus', 'The override first obtains the café title and then the campus title.', 'Preserve the separator and case.'),
      select('What happens if CaféBoard provides no override and still implements both interfaces?', ['The first interface always wins', 'The second interface always wins', 'The compiler reports competing defaults', 'The two strings are joined automatically'], 2, 'Unrelated applicable defaults for the same signature require an explicit resolution.', 'Consider whether implementation order is a reliable contract.', 'bug'),
      truth('A class may override a default method rather than inherit its provided body.', true, 'The public override supplies the class’s chosen behaviour.', 'A default is already a concrete implementation the class can replace.'),
      select('Which pair is impossible to satisfy with one implementation of the same zero-argument method?', ['String label() and Object label()', 'int level() and boolean level()', 'void close() and void close()', 'String tag() and String tag()'], 1, 'The primitive result types int and boolean are incompatible. String can satisfy a compatible Object return requirement.', 'Return type alone cannot distinguish overloads.'),
      select('What is a valid fix for two unrelated label() defaults with String returns?', ['Override label() once in the class', 'Mark the class final', 'Remove both interface names from each method body', 'Create two same-signature label() methods'], 0, 'A single explicit public override both resolves ambiguity and fulfils the two contracts.', 'One method can satisfy both matching signatures.', 'scenario'),
    ]),
  lesson(11, 'Share a recipe or name a capability', ['interface versus abstract class', 'single inheritance', 'shared setup'], interfaces, '245–246',
    'Choose a design that fits common state and separately reusable capabilities.',
    [
      'An abstract class can hold per-object fields and have constructors that establish shared state. Subclasses have one direct superclass, so using it for an unrelated capability makes future inheritance harder.',
      'An interface is a good fit for a capability needed across distinct kinds of objects. Default methods can share some behaviour, but interface fields are constants rather than mutable instance state.',
      'A model can use both. For example, all campus machines can extend a shared base with an identifier, and otherwise unrelated classes can implement a refill capability.',
    ],
    program(`        Machine terminal = new Dispenser("N3");
        Refillable refillJob = new Dispenser("N4");
        System.out.println(terminal.label());
        System.out.println(refillJob.refill());`, 'Machine N3\nRefilled N4', 'The abstract base protects common state and Refillable offers an independent capability.', {
      members: `    abstract static class Machine {
        private final String id;
        Machine(String id) { this.id = id; }
        final String id() { return id; }
        final String label() { return "Machine " + id(); }
    }
    interface Refillable { String refill(); }
    static class Dispenser extends Machine implements Refillable {
        Dispenser(String id) { super(id); }
        public String refill() { return "Refilled " + id(); }
    }`,
    }),
    [
      select('Which construct can use a superclass constructor to validate and initialise a per-object serial number?', ['An interface alone', 'An abstract base class', 'A wildcard import', 'A static method declaration alone'], 1, 'An abstract class can initialise instance fields in a superclass constructor.', 'Look for support for constructor chaining.'),
      blank('Give Dispenser its independent refill capability.', 'class Dispenser extends Machine implements ____ { /* implementation */ }', 'Refillable', 'The interface names the refill operation independently of the machine hierarchy.', 'Which type declares refill()?'),
      output('Machine terminal = new Dispenser("N3");\nSystem.out.println(terminal.label());', 'Machine N3', 'The Machine constructor stores N3 and the base label() reads it.', 'Follow the argument through super(id).'),
      truth('A class can extend an abstract class and implement several interfaces.', true, 'The superclass occupies Java’s single class-inheritance slot. Implemented interfaces are independent.', 'Check the two distinct declaration clauses.'),
      select('A bottle and a printer need refill(), but they have unrelated state. What is a good way to share the capability?', ['Require both to have the same superclass', 'Define Refillable and implement it on both', 'Put a mutable capacity field in the interface', 'Duplicate caller logic for each class'], 1, 'A capability interface lets callers handle both without forcing an unrelated superclass.', 'Share only what the caller needs to ask for.', 'scenario'),
      select('Match the feature to the construct that directly supports it.', ['Interface', 'Abstract class'], [1, 0], 'Abstract bases share construction and instance state. Interfaces model roles across hierarchies.', 'Consider what a type can extend or implement.', 'match', { pairs: ['Common constructor and per-object state', 'Capability across unrelated direct superclasses'] }),
    ]),
  lesson(12, 'Build one interaction queue', ['polymorphic collections', 'interface contracts', 'safe iteration'], '5_2_collections-intro.pptx / 5_3_interfaces.pptx', '219–228, 239–246',
    'Combine a typed list and an interface to interact with different kinds of objects.',
    [
      'A collection type parameter may itself be an interface. List<Action> can contain anything that meets the Action contract, so a loop can invoke different bodies without a class-by-class switch.',
      'An action can return a result that guides the caller. Here, true means an item should leave the queue, and false means it stays. Document that convention where implementers can see it.',
      'The container owns the update. The action reports a result while the loop that owns the iterator performs removal, avoiding competing structural changes.',
    ],
    program(`        List<Action> queue = new ArrayList<>(List.of(new Stamp(), new Sign()));
        Iterator<Action> pending = queue.iterator();
        while (pending.hasNext()) {
            if (pending.next().apply()) pending.remove();
        }
        System.out.println("Remaining: " + queue.size());`, 'Remaining: 1', 'Stamp reports success and leaves. Sign survives for another visitor.', {
      imports: 'import java.util.ArrayList;\nimport java.util.Iterator;\nimport java.util.List;',
      members: `    interface Action { boolean apply(); }
    static class Stamp implements Action {
        public boolean apply() { return true; }
    }
    static class Sign implements Action {
        public boolean apply() { return false; }
    }`,
    }),
    [
      output('List<Action> queue = new ArrayList<>(List.of(new Stamp(), new Sign()));\nIterator<Action> pending = queue.iterator();\nwhile (pending.hasNext()) { if (pending.next().apply()) pending.remove(); }\nSystem.out.println(queue.size());', '1', 'Only Stamp returns true, so Sign remains in the queue.', 'Trace the two concrete apply() return values.'),
      blank('Allow implementing classes to report whether the owning loop should remove them.', 'interface Action { ____ apply(); }', 'boolean', 'The caller needs a true-or-false decision and checks it in an if condition.', 'Find the result type required by if.'),
      select('Which changes can add an order-printing action without changing the iteration code?', ['Make PrintOrder implement Action', 'Store PrintOrder in the List<Action>', 'Change the loop to cast everything to Stamp', 'Make every action inherit from Sign'], [0, 1], 'A compatible implementation can be stored and called through the existing contract.', 'Keep the loop’s declared type consistent.', 'multi', { feedback: ["Implementing the contract makes PrintOrder usable as an Action.", "The interface-typed list can hold that compatible implementation.", "A specific cast restricts the existing polymorphic loop and can fail for other types.", "Sign is one implementation and need not become the superclass of other actions."] }),
      select('Which method removes a completed entry during this traversal?', ['pending.next()', 'pending.remove()', 'queue.add()', 'queue.toString()'], 1, 'Remove through pending so that the active iterator keeps its state consistent.', 'Select the operation on the object currently traversing.', 'scenario'),
      truth('Changing Sign.apply() to return true in this exact loop would remove Sign as well.', true, 'The controlling if depends exclusively on the boolean return value.', 'The loop interprets true consistently for all Action objects.'),
      select('Which design would make this logic harder to extend to a third action type?', ['Use one shared Action interface', 'Invoke apply() on each action', 'Replace dynamic dispatch with explicit cases for Stamp and Sign', 'Let new types implement Action'], 2, 'A type-specific switch needs another case for every extension, coupling the caller to all implementations.', 'Find the design that requires knowing every concrete type.'),
    ]),
];
