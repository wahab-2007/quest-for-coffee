const exercise = (type, prompt, answer, explanation, hint, extra = {}) =>
  ({ type, prompt, answer, explanation, hint, ...extra });
const choice = (prompt, options, answer, explanation, hint, type = 'single', extra = {}) =>
  exercise(type, prompt, answer, explanation, hint, { options, ...extra });
const blank = (prompt, code, answer, explanation, hint) => exercise('blank', prompt, answer, explanation, hint, { code });
const output = (code, answer, explanation, hint) =>
  exercise('output', 'Predict the output produced by these lines in the example.', answer, explanation, hint, { code });
const truth = (prompt, answer, explanation, hint) => exercise('truefalse', prompt, answer, explanation, hint);
const lesson = (number, title, concepts, source, objective, steps, members, body, expected, note, exercises) => {
  const id = `w4-${String(number).padStart(2, '0')}`;
  return {
    id, week: 4, title, concepts, source, objective, steps,
    example: { code: `public class Main {\n${members ? members + '\n' : ''}    public static void main(String[] args) {\n${body}\n    }\n}\n`, output: expected, note },
    exercises: exercises.map((question, index) => ({ ...question, id: `${id}-${'abcdef'[index]}` })),
  };
};
const abstract = '4_1_abstract-classes.pptx';
const enums = '4_2_enumeratedTypes.pptx';
const recursion = '4_3_recursion.pptx';
const debugging = '4_4_Debugging.pdf';
const cleanOne = '4_5_cleanCodeA.pptx';
const cleanTwo = '4_6_cleanCodeB..pptx';
const source = (file, pages) => `${file} · combined slides ${pages}`;

export default [
  lesson(1, 'Abstract classes and methods', ['abstract classes', 'abstract methods', 'overriding'], source(abstract, '122–126'),
    'Declare an abstract operation and call a concrete implementation through its base type.',
    [
      'A checkout system must be able to ask every drink for its price. Each drink computes its own price, so the shared class can require the operation and leave its implementation to subclasses.',
      'Declare a method with abstract and end the declaration with a semicolon. A concrete subclass uses the same signature and supplies a body. The compiler checks the signature when it sees @Override.',
      'A variable can have an abstract class type and hold a concrete object. Calling the declared operation chooses the override at runtime. An expression such as new Drink() fails because the class is abstract.',
    ],
    `    abstract static class Drink {
        abstract int price();
    }
    static class Cocoa extends Drink {
        @Override int price() { return 220; }
    }`,
    `        Drink order = new Cocoa();
        System.out.println(order.price());`,
    '220', 'The reference exposes the Drink operation and the Cocoa object supplies the body.',
    [
      blank('Mark the operation as having no implementation in Drink.', '____ int price();', 'abstract', 'An abstract method declaration ends with a semicolon.', 'Look for the modifier on the class that owns the unfinished method.'),
      choice('What does new Drink() do in this example?', ['Creates a Drink with price zero', 'Fails to compile', 'Calls the Cocoa constructor', 'Throws when price is first used'], 1, 'The compiler rejects direct construction of an abstract class.', 'Check the type written after new.'),
      output('Drink order = new Cocoa();\nSystem.out.println(order.price());', '220', 'The Cocoa override returns 220.', 'Follow the type of the object created on the first line.'),
      choice('In a subclass, which declaration overrides int price()?', ['int price(int number)', 'double price()', 'int price() { return 310; }', 'abstract boolean price()'], 2, 'The name, parameter list and primitive result type agree with the base declaration.', 'The operation takes zero arguments and returns an int.'),
      truth('An abstract method can supply an ordinary method body in the same declaration.', false, 'Write an abstract method declaration with a semicolon in place of the body.', 'The subclass supplies the missing operation.'),
      choice('You add a concrete Tea subclass with no price() method. Where is the first problem detected?', ['When the compiler checks Tea', 'At the checkout invocation only', 'When loading a receipt', 'When the first Tea is compared to Cocoa'], 0, 'Every concrete subclass must have a concrete implementation of its inherited abstract obligations.', 'Ask whether Tea is ready to instantiate.', 'bug', { code: 'class Tea extends Drink {}' }),
    ]),
  lesson(2, 'Shared constructors and methods', ['base constructors', 'concrete methods', 'abstract subclasses'], source(abstract, '124–126'),
    'Use constructors and concrete methods in an abstract base and recognise an incomplete subclass.',
    [
      'An abstract class can keep shared state and initialise it in a constructor. Creating a concrete subclass first runs the chosen superclass constructor as part of building the same object.',
      'A concrete base method can call an abstract operation where a subclass must provide a particular detail. Shared formatting can stay in one place even when the brew recipe varies.',
      'A midway subclass can leave methods unfinished if it also declares itself abstract. Avoid calling an overridable method during construction because subclass fields may still have their default values.',
    ],
    `    abstract static class Brew {
        final String cup;
        Brew(String cup) { this.cup = cup; }
        abstract String ingredient();
        String label() { return cup + ": " + ingredient(); }
    }
    static class Mocha extends Brew {
        Mocha() { super("Tall"); }
        @Override String ingredient() { return "cocoa"; }
    }`,
    `        System.out.println(new Mocha().label());`,
    'Tall: cocoa', 'The base stores the cup and assembles the label using the override.',
    [
      blank('Pass the size to the superclass constructor.', 'Mocha() { ____("Tall"); }', 'super', 'super(...) invokes a superclass constructor as part of constructing Mocha.', 'The constructor starts by initialising its base portion.'),
      output('System.out.println(new Mocha().label());', 'Tall: cocoa', 'The base method joins the inherited cup value with the Mocha ingredient.', 'Trace the constructor before tracing label().'),
      choice('Which members can an abstract class declare?', ['Constructors', 'Instance fields', 'Concrete instance methods', 'Only abstract methods'], [0, 1, 2], 'Abstract classes can share constructors, instance state and implemented behaviour.', 'Abstract limits instantiation and allows unfinished methods.', 'multi', { feedback: ["A constructor can establish the base portion of each subclass object.", "Each object can keep fields declared by its base.", "The base can implement shared behaviour.", "The abstract modifier allows unfinished operations but does not require every member to be unfinished."] }),
      choice('A middle class WarmBrew extends Brew but leaves ingredient() for its own subclasses. Which declaration is legitimate?', ['final class WarmBrew', 'abstract class WarmBrew', 'private void WarmBrew', 'static interface WarmBrew'], 1, 'The abstract modifier signals that a further concrete subclass must finish ingredient().', 'Think about a type that cannot yet be constructed.'),
      truth('A constructor in a base class can call a subclass override before the subclass initialises its own fields.', true, 'Overridable instance calls dispatch dynamically, even while the object is still being constructed.', 'Separate the object’s eventual type from the current phase of construction.'),
      choice('Four drink subclasses repeat the same label punctuation. Which design keeps one copy?', ['Place label() in Brew and leave ingredient() abstract', 'Copy a private formatter to every subclass', 'Place the whole program in main()', 'Store a formatted label in a static variable on each class'], 0, 'A shared concrete method can use subclass operations for the details.', 'Look for the shared algorithm and the part that varies.', 'scenario'),
    ]),
  lesson(3, 'Decide what can change', ['final', 'constants', 'static hiding', 'reference mutation'], source(abstract, '127–132'),
    'Distinguish final assignments, final methods and final classes.',
    [
      'A final class cannot have subclasses. A final instance method cannot be overridden. A static method is selected using the declared type or class name, and final prevents a subclass from hiding it.',
      'A final variable can receive a value once. If it stores an object reference, the reference stays fixed while the object can still change through its methods.',
      'Static fields are shared at class level. A static final field is a common way to name a constant value such as a limit. A final field assigned in a constructor must receive a value on every normal constructor path.',
    ],
    `    private static final int MAX_STAMPS = 8;`,
    `        final StringBuilder ticket = new StringBuilder("A");
        ticket.append(MAX_STAMPS);
        System.out.println(ticket);`,
    'A8', 'The builder changes while its final reference keeps referring to that same builder.',
    [
      blank('Make the field shared and assignable only once.', 'private ____ int MAX_STAMPS = 8;', 'static final', 'static gives a class-level field and final prevents reassignment.', 'Use one modifier for sharing and one for assignment.'),
      output('final StringBuilder ticket = new StringBuilder("A");\nticket.append(MAX_STAMPS);\nSystem.out.println(ticket);', 'A8', 'append mutates the existing builder.', 'Track the builder contents separately from the variable ticket.'),
      choice('Which line attempts a forbidden reassignment?', ['ticket.append("B");', 'System.out.println(ticket.length());', 'ticket = new StringBuilder("B");', 'String copy = ticket.toString();'], 2, 'Assigning a replacement object to ticket violates the final variable rule.', 'Look for a line that changes which object ticket names.', 'bug'),
      choice('Match each modifier use to its consequence.', ['Prevents overriding', 'Prevents reassignment', 'Prevents subclassing'], [2, 0, 1], 'A final class resists extension, a final method resists overriding, and a final parameter resists reassignment.', 'Read the kind of declaration where final occurs.', 'match', { pairs: ['final class', 'final instance method', 'final method parameter'] }),
      truth('Declaring a collection reference final guarantees that the collection’s elements cannot change.', false, 'Mutator methods can still change the collection when the object is mutable.', 'Consider what the declaration controls.'),
      choice('class B extends A and declares the same static method as A. How does Java describe that declaration?', ['Overloading an inherited instance method', 'Hiding a static method', 'Implementing an abstract class', 'Creating a constant'], 1, 'Static method selection uses the qualifying type and does not dispatch to the runtime class.', 'Check whether the operation has a receiver object.'),
    ]),
  lesson(4, 'Name the closed choices', ['enums', 'values', 'name', 'ordinal'], source(enums, '133–136'),
    'Represent a fixed domain of values and read each declared constant.',
    [
      'An enum describes a fixed set of named instances, such as the sizes sold at one counter. A variable with that enum type accepts a size constant and can also hold null. A string variable could accept any spelling.',
      'Call values() on the enum type to get an array in declaration order. name() returns the declaration spelling. ordinal() is a zero-based position.',
      'Use a name or a stable, explicit code for saved data if you control its compatibility. Inserting a constant before another changes that other constant’s ordinal.',
    ],
    `    enum Size { SHORT, TALL, GRANDE }`,
    `        for (Size size : Size.values()) {
            System.out.println(size.name() + "=" + size.ordinal());
        }`,
    'SHORT=0\nTALL=1\nGRANDE=2', 'The loop walks through all three enum instances in declaration order.',
    [
      blank('Complete the enum declaration.', '____ Size { SHORT, TALL, GRANDE }', 'enum', 'The enum keyword declares a named set of instances.', 'The keyword is short for enumerated type.'),
      output('System.out.println(Size.TALL.ordinal());\nSystem.out.println(Size.GRANDE.name());', '1\nGRANDE', 'TALL is the second constant and GRANDE keeps its declared name.', 'Start counting positions at zero.'),
      choice('Which expression has type Size[]?', ['Size.TALL.name()', 'Size.GRANDE.ordinal()', 'Size.values()', 'Size.SHORT'], 2, 'values() creates an array containing the constants.', 'Which operation has an array of several size values to return?'),
      truth('An enum variable declares a type that accepts every arbitrary String.', false, 'Assign a Size constant such as Size.SHORT or explicitly parse text into a Size.', 'Check the type of the value on the right of the assignment.'),
      choice('A receipt stores TALL using its ordinal. You insert MINI before SHORT. What do older saved ordinals risk?', ['They still point to TALL', 'They now refer to a different constant', 'They throw only for GRANDE', 'Java rewrites existing receipts automatically'], 1, 'The position numbers of the old constants shift when MINI is inserted at the front.', 'Which constant is now at index 1?', 'scenario'),
      choice('Which uses suit a simple enum?', ['Colours currently stocked as fixed options', 'A customer’s arbitrary name', 'The four allowed order statuses', 'A free-form comment'], [0, 2], 'Enums work well when the program defines the whole set of alternatives.', 'Distinguish a finite, controlled list from user-written text.', 'multi', { feedback: ["These are a fixed set of choices defined by the system.", "Names are open-ended text and need a general String.", "There are exactly four named possibilities in this domain.", "Comments can contain arbitrary text."] }),
    ]),
  lesson(5, 'Put behaviour on an enum', ['enum fields', 'enum constructors', 'valueOf', 'enum switch'], source(enums, '136–138'),
    'Give each enum constant data and branch safely on its value.',
    [
      'An enum can have fields, constructors and methods. Each constant passes its constructor arguments at declaration. A semicolon separates the constants from member declarations.',
      'valueOf expects the exact declared name and throws IllegalArgumentException for an unknown non-null name. A friendly input label can be handled separately from parsing.',
      'An enum switch allows the cases to use the unqualified constant names. For example, write case TAKEAWAY inside a switch on Service rather than case Service.TAKEAWAY under Java 17.',
    ],
    `    enum Service {
        TABLE(0), TAKEAWAY(15);
        private final int fee;
        Service(int fee) { this.fee = fee; }
        int fee() { return fee; }
    }`,
    `        Service mode = Service.valueOf("TAKEAWAY");
        String label = switch (mode) {
            case TABLE -> "tray";
            case TAKEAWAY -> "lid";
        };
        System.out.println(label + " " + mode.fee());`,
    'lid 15', 'The selected enum instance decides the switch arm and stores its own fee.',
    [
      blank('Parse the exact spelling "TABLE" into an enum constant.', 'Service service = Service.____("TABLE");', 'valueOf', 'Service.valueOf returns the constant with that exact declared name.', 'A built-in enum method converts names to constants.'),
      output('Service mode = Service.valueOf("TAKEAWAY");\nSystem.out.println(mode.fee());', '15', 'The TAKEAWAY declaration supplies 15 to that enum instance.', 'Look at the argument beside TAKEAWAY.'),
      choice('Which string makes Service.valueOf return TABLE?', ['"Table"', '"table"', '"TABLE "', '"TABLE"'], 3, 'Enum name parsing is case sensitive and does not ignore trailing spaces.', 'Compare every character against the declared name.'),
      choice('Which text is the enum switch label for takeaway in Java 17?', ['case Service.TAKEAWAY', 'case "TAKEAWAY"', 'case TAKEAWAY', 'case mode.TAKEAWAY'], 2, 'The switch expression already determines the enum type, so the case uses the simple constant name.', 'The compiler already knows mode is a Service.'),
      truth('TABLE and TAKEAWAY can hold different fee values in an instance field.', true, 'Each enum constant is a distinct instance constructed with its own argument.', 'The fee field is final and has no static modifier.'),
      choice('Build the enum with constants first, followed by its field and constructor.', ['private final int fee;', 'enum Service {', 'Service(int fee) { this.fee = fee; }', 'TABLE(0), TAKEAWAY(15);', '}'], [1, 3, 0, 2, 4], 'The constants go first, and a semicolon separates them from the field and constructor.', 'Close the declaration only once all its members are in place.', 'construct'),
    ]),
  lesson(6, 'Find the smallest case', ['algorithms', 'base cases', 'recursive progress'], source(recursion, '139–146'),
    'Design a finite recursive algorithm with a smaller subproblem.',
    [
      'An algorithm is a precise list of steps for a class of inputs. Recursion lets a method solve a smaller version of its own problem and use that result to finish.',
      'The base case directly returns the answer for an input the method can handle immediately. For stack(0), the total is zero. For a positive n, the total is n plus the total for n − 1.',
      'Prove that each call gets closer to the base case for every supported input. If you pass a negative value into this example, subtracting one makes it farther from zero.',
    ],
    `    static int stack(int n) {
        if (n == 0) return 0;
        return n + stack(n - 1);
    }`,
    `        System.out.println(stack(4));`,
    '10', 'The calls shrink to stack(0) and then add 1, 2, 3 and 4 while returning.',
    [
      blank('Supply the base case result for an empty stack.', 'if (n == 0) return ____;', '0', 'The sum of no values is zero.', 'There is nothing yet to add.'),
      exercise('fix', 'Repair the entire return statement so the recursive sum decreases its argument by one.', 'return n + stack(n - 1);', 'Subtracting one eventually reaches zero from any positive n.', 'Decrease only the argument passed to stack and include the current n in the total.', { code: 'return n + stack(n);', equivalent: ['return stack(n - 1) + n;'] }),
      output('System.out.println(stack(0));\nSystem.out.println(stack(4));', '0\n10', 'The empty stack returns immediately. The positive call sums 4 + 3 + 2 + 1.', 'First trace only the zero call.'),
      choice('For this exact method, which input reveals a domain problem?', ['0', '1', '-1', '2'], 2, 'Each call on a negative n moves away from zero and exhausts the call stack before reaching the base case.', 'Compare what n - 1 does on either side of zero.', 'bug'),
      truth('A base case is enough to guarantee termination even if recursive calls repeat the original input.', false, 'There must be progress towards reaching the base case.', 'Consider stack(n) calling stack(n) unchanged.'),
      choice('Which smallest supported inputs are a good boundary pair for stack(n)?', ['-3 and -4', '100 and 102', '80 and -2', '0 and 1'], 3, 'Zero exercises the base case and one exercises the smallest recursive step.', 'Pick one base case and its immediate supported neighbour.', 'scenario'),
    ]),
  lesson(7, 'Trace calls and returns', ['call stack', 'recursive arithmetic', 'recursive strings'], source(recursion, '146–149, 151–153'),
    'Track pending operations while a recursive call stack grows and unwinds.',
    [
      'Each active call has its own frame containing its parameters and local variables. The caller waits at its call expression until the smaller call returns.',
      'For power(base, exp), a non-negative exponent of zero gives one. Each higher exponent multiplies by the base and waits for the smaller power.',
      'Strings can shrink by taking a substring. For a recursive reversal, an empty input gives an empty result. To move the first character to the end, reverse the remaining suffix before appending it.',
    ],
    `    static int power(int base, int exp) {
        if (exp == 0) return 1;
        return base * power(base, exp - 1);
    }
    static String reverse(String value) {
        if (value.isEmpty()) return "";
        return reverse(value.substring(1)) + value.charAt(0);
    }`,
    `        System.out.println(power(3, 3));
        System.out.println(reverse("mug"));`,
    '27\ngum', 'The multiplication or concatenation in each caller happens after its nested call returns.',
    [
      output('System.out.println(power(3, 0));\nSystem.out.println(reverse("tea"));', '1\naet', 'Exponent zero uses the identity 1. The recursion reverses the suffix before appending the first character.', 'Identify the result of the deepest call first.'),
      choice('Immediately before power(3, 0) returns, what are the active exponents from outermost to innermost?', ['0, 1, 2, 3', '3, 0', '3, 2, 1, 0', '1, 2, 3'], 2, 'The calls descend by one and the suspended callers remain on the stack.', 'Trace the arguments before any pending multiplication finishes.', 'trace', { steps: [{ label: 'Initial call', state: 'exp = 3' }, { label: 'First recursive call', state: 'exp = 2' }, { label: 'Next recursive call', state: 'exp = 1' }] }),
      blank('Finish the identity case for power.', 'if (exp == 0) return ____;', '1', 'One is the multiplicative identity and is the zeroth power by this definition.', 'Choose a return value that leaves the pending multiplication unchanged.'),
      choice('A factorial implementation already handles n == 1. Which supported boundary is easy to overlook?', ['n == 0', 'n == 3', 'n == 10', 'n == 50'], 0, 'Zero factorial is 1. If zero is allowed, the base rule should cover it.', 'Think about the smallest non-negative integer.'),
      choice('A course exercise counts occurrences of a character by shrinking a string. Which subproblem guarantees progress?', ['Search the same entire string again', 'Search value.substring(1)', 'Search value + value', 'Search an unrelated constant'], 1, 'For non-empty strings, substring(1) removes precisely one leading character.', 'Compare the input lengths before and after each suggested call.', 'scenario'),
      truth('Local variables in different recursive calls can share a name and have different values.', true, 'Each active invocation has its own frame, even when the declaration comes from the same source line.', 'The calls store different arguments.'),
    ]),
  lesson(8, 'Search and branch deliberately', ['binary search', 'Fibonacci', 'permutations'], source(recursion, '148–153'),
    'Choose a recursive branching strategy and recognise its assumptions.',
    [
      'Some recursive algorithms solve more than one subproblem. Naive Fibonacci repeats earlier calculations, while permutation generation genuinely explores many different branches.',
      'Binary search compares the target with a midpoint in sorted data. It reduces the search to at most one half. If the current range is empty, the search reports failure.',
      'A recursive permutation generator chooses one remaining character per level. It must account for duplicate characters if it promises unique results. An algorithm producing every arrangement must still visit every output.',
    ],
    `    static int find(int[] sorted, int target, int low, int high) {
        if (low > high) return -1;
        int mid = low + (high - low) / 2;
        if (sorted[mid] == target) return mid;
        if (sorted[mid] > target) return find(sorted, target, low, mid - 1);
        return find(sorted, target, mid + 1, high);
    }`,
    `        int[] prices = {90, 130, 150, 190, 250};
        System.out.println(find(prices, 190, 0, prices.length - 1));
        System.out.println(find(prices, 200, 0, prices.length - 1));`,
    '3\n-1', 'The found item has index 3. Searching for 200 reaches an empty range.',
    [
      output('int[] prices = {90, 130, 150, 190, 250};\nSystem.out.println(find(prices, 190, 0, 4));', '3', 'The midpoint 150 sends the search right to 190 at index 3.', 'Follow indexes instead of counting price positions from one.'),
      blank('Exclude the midpoint when continuing in the right half.', 'return find(sorted, target, ____, high);', 'mid + 1', 'The checked midpoint can neither hold the target nor remain in the next range.', 'Start immediately after the midpoint.'),
      choice('Why can the algorithm discard an entire half?', ['The array is sorted', 'The array has odd length', 'Every number is positive', 'Recursion guarantees it'], 0, 'Sorting guarantees the elements in a discarded half cannot contain the target.', 'The choice relies on relative value order.'),
      truth('Naive recursive Fibonacci usually computes some subproblems more than once.', true, 'The two branches for n−1 and n−2 both depend on earlier terms.', 'Draw the children of fib(5) and fib(4).'),
      choice('How many arrangements can ABC have if each letter is used once?', ['3', '5', '6', '9'], 2, 'Three first-letter choices lead to two second-letter choices and one final choice each.', 'Count options for each position.'),
      choice('When n grows, which tasks can still make more than one recursive call per result?', ['Binary search of a sorted array', 'Naive Fibonacci', 'Generating all letter permutations', 'Adding n down to zero'], [1, 2], 'Fibonacci and permutation generation branch. The search and the sum only choose a single next subproblem per call.', 'Inspect how many distinct recursive calls one frame can make.', 'multi', { feedback: ["The value comparison selects one sorted half per call.", "The naive definition calls fib(n - 1) and fib(n - 2).", "Each distinct next choice spawns a branch.", "Adding a sum of consecutive values only needs the n - 1 subproblem."] }),
    ]),
  lesson(9, 'Stop where the state changes', ['breakpoint', 'debug stepping', 'stack trace'], source(debugging, '154–165'),
    'Use a debugger to identify the first state that diverges from your prediction.',
    [
      'Reproduce a fault with a small, consistent input. Use editor navigation or symbol search to find the method that owns the behaviour. A breakpoint pauses execution at a selected location.',
      'Step into a call to inspect its body, step over to run it as one step, or step out to finish the current method and return to its caller. Continue resumes normal execution until another stop.',
      'The call stack shows active methods and callers. Inspect variables in the active frame and compare them with your prediction. A stack trace from an exception reports the relevant calls and source lines after failure.',
    ],
    `    static int change(int paid, int price) {
        return paid - price;
    }`,
    `        int paid = 500;
        int price = 350;
        int returned = change(paid, price);
        System.out.println(returned);`,
    '150', 'A breakpoint at the call shows paid and price before change() calculates the result.',
    [
      choice('Which command enters change() from its call site?', ['Step over', 'Step into', 'Step out', 'Continue'], 1, 'Step into stops inside the method rather than running the call as one operation.', 'Pick the control that follows the call into its own frame.'),
      choice('The debugger stops inside change(). You want to finish that method and pause in its caller. Which command helps?', ['Restart', 'Step into', 'Step out', 'Stop'], 2, 'Step out completes the active frame and returns to the caller.', 'Check where you want the next pause.'),
      output('int returned = change(500, 350);\nSystem.out.println(returned);', '150', 'The argument values bind to paid and price, then subtraction gives 150.', 'Watch the operand order inside change().'),
      choice('A trace starts at a library method and then lists your order() method at line 28. Where can you inspect inputs that your code supplied?', ['Only the first library line', 'The last printed receipt', 'Your order() call at line 28', 'The operating system build number'], 2, 'The first frame in your code often shows the arguments or call that triggered the library error.', 'Find a frame referring to a source file you can edit.', 'scenario'),
      truth('Changing a local variable in the debugger automatically edits the source file.', false, 'An edited variable changes the current running frame. Change the source separately to fix future runs.', 'The Variables panel displays the live program state.'),
      choice('Put these debugging actions in a useful order.', ['Compare the paused state to the prediction', 'Choose a reproducible failing input', 'Run in debug mode to a breakpoint', 'Identify where the expected value should be set'], [1, 3, 2, 0], 'A reproducible failure leads to a focused pause where you can inspect the earliest bad state.', 'You need a breakpoint location before running to it.', 'order'),
    ]),
  lesson(10, 'Name the job, then do it', ['Java naming', 'visibility', 'query and action', 'cohesion'], source(cleanOne, '166–180'),
    'Use names and visibility that make the intent of a small class clear.',
    [
      'Start with domain words. Java types use PascalCase, methods and variables use lower camel case, package names are lowercase and constants often use UPPER_CASE.',
      'Keep state private unless another type genuinely needs direct access. A descriptive public method can enforce the class’s rules while callers remain unaware of its representation.',
      'Separate a query that reports a value from an action that changes state where doing so clarifies the API. Use code size guidelines as prompts to inspect cohesion, the degree to which related responsibilities belong together.',
    ],
    `    static final class BeanJar {
        private int beans;
        int beanCount() { return beans; }
        void addBeans(int amount) {
            if (amount < 0) throw new IllegalArgumentException("negative amount");
            beans += amount;
        }
    }`,
    `        BeanJar jar = new BeanJar();
        jar.addBeans(3);
        System.out.println(jar.beanCount());`,
    '3', 'The state changes through one named action, and the query then reports the count.',
    [
      choice('Which method name best describes a boolean enquiry about an empty jar?', ['action', 'get', 'BeanJarEmpty', 'isEmpty'], 3, 'isEmpty clearly reads as a yes-or-no query.', 'Try reading the method name as a question.'),
      blank('Limit direct access to the fields of BeanJar itself.', '____ int beans;', 'private', 'private fields let the class own updates and validation.', 'Choose the narrowest member access modifier.'),
      output('BeanJar jar = new BeanJar();\njar.addBeans(3);\njar.addBeans(2);\nSystem.out.println(jar.beanCount());', '5', 'Each action increases the same jar field and the query reads it.', 'Follow the state across both actions.'),
      choice('Which declarations match the stated Java naming conventions?', ['class CoffeeTicket', 'package orbit.coffee', 'final int MAX_BEANS = 12', 'void PrintReceipt()'], [0, 1, 2], 'Type, package and constant names follow different conventions. A method name should start lowercase.', 'Check the category of each name.', 'multi', { feedback: ["Types start uppercase and use PascalCase.", "Java package components conventionally use lowercase.", "A named constant conventionally uses upper case and underscores.", "Java methods conventionally start lowercase."] }),
      truth('A method with more than five locals breaks a Java language rule.', false, 'A large set of locals may merit refactoring, but the number is a design heuristic.', 'Distinguish code readability guidance from compiler rules.'),
      choice('Which split best separates a query from an action?', ['count() and deposit(int)', 'doStuff() and runThing()', 'checkAndReplaceWithoutAsking()', 'getCountByErasingAllBeans()'], 0, 'The query can be called without mutating state, while deposit communicates a change.', 'Pick names that tell the caller whether the jar changes.', 'scenario'),
    ]),
  lesson(11, 'Give each policy one home', ['domain language', 'constants', 'single responsibility', 'open–closed', 'DRY'], source(cleanTwo, '181–190, 196–198'),
    'Organise rules so a change in one policy has a small, predictable scope.',
    [
      'Domain words describe the problem the software serves. In a café, serving size and stock capacity are distinct values even if they occasionally share a number.',
      'Use a named constant for a stable policy and configuration for policy values that operators can change. Extract duplicated rules that must actually vary together. Keep unrelated rules independent.',
      'Single responsibility groups code that changes for the same reason. The open–closed principle suggests supporting new independent variants by extending a contract while leaving stable checkout logic alone.',
    ],
    `    interface Fee {
        int cents();
    }
    static class CupFee implements Fee {
        private static final int CUP_DEPOSIT = 40;
        public int cents() { return CUP_DEPOSIT; }
    }
    static int total(int drinkPrice, Fee fee) {
        return drinkPrice + fee.cents();
    }`,
    `        System.out.println(total(270, new CupFee()));`,
    '310', 'The total calculation reads a fee through its contract and the cup policy owns the amount.',
    [
      choice('Which name communicates why the integer 40 is added for a reusable cup?', ['VALUE', 'NUMBER_TWO', 'CUP_DEPOSIT', 'TEMP'], 2, 'CUP_DEPOSIT names the policy and allows readers to understand the arithmetic.', 'Name what the money represents.'),
      output('System.out.println(total(270, new CupFee()));', '310', 'The calculation adds the named cup deposit to the drink price.', 'Find the value CupFee.cents() supplies.'),
      choice('Which change gives a new optional delivery fee the least reason to alter total()?', ['Add DeliveryFee implements Fee', 'Rename total() every time', 'Repeat the checkout code in the new type', 'Replace Fee with Object and cast'], 0, 'The existing contract allows a fee variant to be passed into stable checkout logic.', 'Look for a design that reuses the caller’s current parameter type.', 'scenario'),
      truth('Identical literal numbers always express the same rule and should share a constant.', false, 'Duplicate policy should share a definition. Coincidentally equal values from different policies should be allowed to change independently.', 'Imagine a stock count and a price that happen to both be 40.'),
      choice('Why move receipt formatting out of a class whose primary concern is fee policy?', ['It allows receipt and pricing requirements to evolve independently', 'Methods cannot use strings', 'Formatting needs a switch expression', 'Private methods are required to return integers'], 0, 'Separate responsibilities produce smaller changes when only one policy evolves.', 'Ask what would cause each job to change.'),
      blank('Name the contract used by a new surcharge type.', 'class Surcharge implements ____ { public int cents() { return 25; } }', 'Fee', 'Surcharge satisfies the operation expected by total().', 'Check the type of the second argument to total.'),
    ]),
  lesson(12, 'Keep the promise to the caller', ['substitutability', 'interface segregation', 'dependency inversion'], source(cleanTwo, '187–198'),
    'Preserve behavioural contracts and make dependencies target narrow interfaces.',
    [
      'A caller that works with a contract should keep working when a valid implementation is substituted. Compatible method signatures are necessary, and the behaviour must also respect the promises that callers rely on.',
      'Interface segregation keeps unrelated operations separate. A consumer that only needs to read one value can depend on a reader capability, leaving administrative operations to another interface.',
      'Dependency inversion lets high-level rules refer to contracts instead of particular implementations. Provide a concrete dependency at the boundary, so the same rule can run with a real checkout or a small test double.',
    ],
    `    interface BeanBalance { int available(); }
    static class TestBalance implements BeanBalance {
        public int available() { return 6; }
    }
    static boolean canRedeem(BeanBalance balance, int cost) {
        return balance.available() >= cost;
    }`,
    `        System.out.println(canRedeem(new TestBalance(), 6));
        System.out.println(canRedeem(new TestBalance(), 7));`,
    'true\nfalse', 'A narrow interface lets the redemption rule work on controlled example data.',
    [
      output('System.out.println(canRedeem(new TestBalance(), 6));\nSystem.out.println(canRedeem(new TestBalance(), 7));', 'true\nfalse', 'The rule accepts a cost equal to the balance and rejects a greater cost.', 'Check both sides of the >= comparison.'),
      choice('A purported balance implementation returns -1 while the contract promises a non-negative value. What is the design issue?', ['It cannot be compiled in any case', 'It violates the behavioural contract', 'It extends multiple concrete classes', 'A test double may never use negatives'], 1, 'The implementation compiles but violates an assumption every caller is allowed to make.', 'The method signature and the returned value are different parts of the contract.', 'scenario'),
      choice('Match each design principle to its effect.', ['Make the rule depend on a contract', 'Keep interfaces focused on client needs', 'Preserve the promises of the parent contract'], [2, 1, 0], 'Substitutability concerns promises, segregation concerns narrow role boundaries, and inversion concerns the direction of dependencies.', 'Identify caller promises, the width of the interface, and what the high-level rule references.', 'match', { pairs: ['Liskov substitution', 'Interface segregation', 'Dependency inversion'] }),
      blank('Allow any compatible balance implementation to be passed to this method.', 'static boolean canRedeem(____ balance, int cost) { return balance.available() >= cost; }', 'BeanBalance', 'The rule needs only the BeanBalance capability.', 'Which type declares the available() method used here?'),
      truth('Depending on an interface means that callers no longer have to honour the interface’s documented preconditions.', false, 'Both sides still have obligations. A contract documents what callers supply and what implementations guarantee.', 'A contract is an agreement between both sides.'),
      choice('Which changes would preserve the redemption rule’s independence?', ['Add a compatible file-backed implementation', 'Require every balance client to delete accounts', 'Provide a test balance with a fixed non-negative amount', 'Instantiate a database implementation inside canRedeem'], [0, 2], 'New compatible implementations are interchangeable through the interface. Additional unrelated methods or hard-coded construction make the rule less independent.', 'Choose changes that leave the high-level method unchanged.', 'multi', { feedback: ["The same interface can support different storage.", "An unrelated action adds a dependency this rule does not need.", "The test double meets the balance contract without changing the decision policy.", "Creating the database inside the rule couples policy to storage."] }),
    ]),
];
