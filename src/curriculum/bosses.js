import { blank, choose, multi, output, program, question, sequence } from './week01.js';

const challenges = {
  1: [
    [7, output(program(`int[] visitors = {3, 0, 2, 5};
int admitted = 0;
for (int desk = 0; desk < visitors.length && admitted < 5; desk++) {
    if (visitors[desk] == 0) continue;
    admitted += visitors[desk];
    System.out.println(desk + ":" + admitted);
}`), '0:3\n2:5', 'Track the desk index and admitted count independently.',
    'Desk 0 adds three. Desk 1 skips the body after continue. Desk 2 takes the total to five, so the next condition stops the loop.',
    'The organiser closes the queue after five admissions. Which desk and running total does the display print on each line?')],
    [5, question('fix', 'Supply the return statement for the minimum number of trays. Orders can be 0–500, and each tray has 1–50 slots. A partly used tray counts as one.',
      'return (orders + capacity - 1) / capacity;',
      'Integer division discards the remainder. Work out the case of exactly two full trays and the case of two trays plus one extra order.',
      'Adding capacity minus one before integer division rounds the quotient up. Testing the remainder explicitly gives the same result.', {
        code: 'return orders / capacity;',
        equivalent: ['return orders / capacity + (orders % capacity == 0 ? 0 : 1);'],
      })],
    [11, multi('A help desk looks up a reserved seat in an array. Which conditions safely read a valid occupied seat, including when the tested index is negative or too large?',
      [
        'index >= 0 && index < reserved.length && reserved[index]',
        'reserved[index] && index >= 0 && index < reserved.length',
        'index < reserved.length && index >= 0 && reserved[index]',
        'index >= 0 && index <= reserved.length && reserved[index]',
      ], [0, 2], 'Both comparisons must succeed before the array access runs.',
      'The first and third expressions short-circuit before reserved[index] when either bound fails. Index equal to length remains invalid.', {
        feedback: ['Both strict bounds are checked first.', 'The array access happens before either bound.',
          'The bounds can be checked in either order if they both precede access.', 'The upper bound must be strict.'],
      })],
    [10, choose('A café has methods collect(int counter) and collect(double weight). An int variable named number holds 4. Which overload receives collect(number + 0.5)?',
      ['collect(int) because number was declared int', 'Both overloads', 'collect(double) because the expression has type double', 'Neither because an arithmetic expression cannot be passed'],
      2, 'Determine the type of the entire argument expression.',
      'The int is promoted for addition with 0.5. The resulting double is compatible with collect(double).', { type: 'scenario' })],
  ],
  2: [
    [5, output(program(`Route west = new Route(5);
int extra = 4;
inspect(west, extra);
System.out.println(west.stops + ":" + extra);`, `static class Route {
    int stops;
    Route(int stops) { this.stops = stops; }
}
static void inspect(Route route, int counter) {
    route.stops += counter;
    route = new Route(1);
    route.stops++;
    counter++;
}`), '9:4', 'Draw an arrow for each reference slot before and after reassignment.',
    'The initial mutation reaches west through a copied reference. Reassigning route changes only the parameter slot. The local primitive counter is also a copy.',
    'After the inspector adjusts the route and then swaps to a temporary route, what line does the caller print?')],
    [2, question('diagram', 'After setting first.slots = 0, which access still reports 6?', 1,
      'Only two arrows in the diagram point to the same object.',
      'first and second both point to room A. backup points to the separate room B, whose slots remain six.', {
        diagram: 'first  ──┐\nsecond ──┴─► Room A { slots: 6 }\nbackup ────► Room B { slots: 6 }',
        options: ['second.slots', 'backup.slots', 'first.slots', 'All three accesses'],
      })],
    [9, choose('A Ticket exposes setCapacity(int) but capacity must always stay at least 1. Which design enforces the rule even on a newly created Ticket?',
      ['Update the field first, then print a warning', 'Use a public field and ask each caller to validate',
        'Make the field private and have the constructor and setter use the same validation rule', 'Validate inside getCapacity() only'],
      2, 'Check where state first enters the object and where clients can change it.',
      'The constructor establishes the invariant and a controlled setter preserves it. A private field blocks direct bypass.', { type: 'scenario' })],
    [12, multi('Each StampCard has an individual card number. The class also tracks how many cards were ever issued. Which design decisions reflect those two lifetimes?',
      ['One static issuedCount field', 'One static cardNumber field', 'One instance cardNumber field per card', 'One instance issuedCount field per card'],
      [0, 2], 'Ask what should remain shared when a second card is created.',
      'A static issuedCount belongs to the class and accumulates across cards. An instance cardNumber belongs to one object.', {
        feedback: ['All cards contribute to one total.', 'A shared cardNumber would overwrite the previous card’s value.',
          'Each card keeps its own number.', 'Individual fields cannot hold the aggregate without extra coordination.'],
      })],
  ],
  3: [
    [7, output(program(`Pass pass = new VisitorPass();
System.out.println(pass.getClass().getSimpleName());
System.out.println(pass.label + ":" + pass.access());`, `static class Pass {
    String label = "Orbit";
    String access() { return label; }
}
static class VisitorPass extends Pass {
    String label = "Guest";
    @Override String access() { return super.access() + "/" + label; }
}`), 'VisitorPass\nOrbit:Orbit/Guest', 'Trace the field access from the declared type and the method call from the actual object.',
    'The object is a VisitorPass. The Pass-typed field access selects Pass.label. Dynamic dispatch runs VisitorPass.access, whose explicit super call executes Pass.access before appending Guest.',
    'The desk prints the class name and a combined access label. Supply both lines in order.')],
    [6, choose('A check-in variable of declared type Ticket may hold an ordinary Ticket or a ReservedTicket. Only ReservedTicket defines seatNumber(). How can the desk report a seat when one exists?',
      ['Call ticket.seatNumber() because the receiver could be a ReservedTicket', 'Cast to ReservedTicket every time',
        'Test ticket instanceof ReservedTicket reserved and call reserved.seatNumber() inside that branch', 'Set ticket to null when it is an ordinary Ticket'],
      2, 'Choose a check that proves the runtime type and exposes the subtype API.',
      'The pattern checks for a compatible runtime object and binds a ReservedTicket reference only in the successful branch.', { type: 'scenario' })],
    [10, blank('Complete the constructor chain. Label must reach the superclass. The one-argument child constructor must reuse the two-argument version.',
      `class Gate {
    Gate(String label) { }
}
class StudyGate extends Gate {
    StudyGate(String label, int floor) {
        ____;
    }
    StudyGate(String label) {
        ____;
    }
}`, ['super(label)', 'this(label, 0)'],
      'Use the superclass call from the main constructor and the sibling call from the convenience constructor. The default floor is 0.',
      'super(label) satisfies Gate’s constructor. this(label, 0) selects the other StudyGate constructor and shares its initialisation path.')],
    [12, question('bug', 'Which line sets the wrong expectation about how Java selects a static method?', 2,
      'Look at the declaration of booth before considering which constructor ran.',
      'guide() is static. booth has declared type Booth, so the call resolves to Booth.guide. Use ExpressBooth.guide() when that class is intended.', {
        code: 'Booth booth = new ExpressBooth();\n// Both classes declare static String guide().\nString route = booth.guide(); // Expect ExpressBooth.guide().',
        options: ['Creating a subtype instance', 'Declaring the shared signature in both classes', 'Expecting static selection to use the runtime subtype'],
      })],
  ],
  4: [
    [7, output(program('System.out.println(stamps(5));\nSystem.out.println(stamps(6));', `static int stamps(int slots) {
    if (slots <= 1) return slots;
    return slots + stamps(slots - 2);
}`), '9\n12', 'Expand a separate chain for the odd and even arguments.',
    'The odd call sums 5 + 3 + 1. The even call sums 6 + 4 + 2 + 0. The base case handles both parity classes.',
    'Predict the totals for the five-slot and six-slot stamp schedules, one total per line.')],
    [3, multi('A workshop has an abstract Schedule with an abstract open() method and a final instance field declared List<String> rooms. Which statements hold?',
      ['A concrete child must inherit or provide an implementation of open().', 'No caller can ever alter the contents of rooms.',
        'An assignment changing which list rooms references is forbidden after initialisation.', 'new Schedule() can be used if open() is never called.'],
      [0, 2], 'Apply abstract to the behaviour contract and final to the field’s stored reference.',
      'A concrete class supplies each abstract behaviour. A final reference can still point to a mutable list, but it cannot be reassigned.', {
        feedback: ['Concrete instances need implementations.', 'An otherwise mutable list can still change.',
          'Final applies to the reference held by this field.', 'Abstract classes cannot be constructed directly.'],
      })],
    [6, question('trace', 'The first recursive call has the same argument as its caller. What is the precise correction?',
      2, 'A reachable base case needs each recursive call to move toward it.',
      'Passing n - 1 moves a positive input toward zero. Passing n-- evaluates to the old input before mutating the current frame, so the newer frame still receives the same value.', {
        code: 'static int total(int n) {\n    if (n == 0) return 0;\n    return n + total(n--);\n}',
        steps: [{ label: 'Call total(3)', state: { n: 3 } },
          { label: 'Evaluate the argument n--', state: { 'Argument passed': 3, 'Caller n after evaluation': 2 } },
          { label: 'Enter the next frame', state: { 'New frame n': 3, 'Caller frame n': 2 } }],
        options: ['Use n++', 'Change the base case to n < 0', 'Pass n - 1 as the recursive argument', 'Remove the base case'],
      })],
    [12, choose('The attendance checker only needs to know whether a badge is valid. A terminal, a phone, and a test fixture provide the answer in different ways. What should the checker depend on?',
      ['The terminal class with casts for other inputs', 'A narrow BadgeVerifier interface with isValid()', 'Three separate near-identical checker classes', 'An interface for rendering, storage and badge checking combined'],
      1, 'Describe the capability the checker actually calls.',
      'A small interface expresses the needed behaviour without tying the checker to equipment, storage, or other optional capabilities.', { type: 'scenario' })],
  ],
  5: [
    [7, choose('The admissions roster is mutable. During one pass, visitors whose tokens have expired must be removed without skipping the next visitor. Which implementation is appropriate?',
      ['Use an enhanced for loop and roster.remove(visitor)', 'Use a forward index and always increment after deleting',
        'Traverse an Iterator and call iterator.remove() once after next() for each expired visitor', 'Set every expired position to null and report size as the number of valid entries'],
      2, 'Track who owns the traversal position when an element is removed.',
      'The iterator coordinates removal with its current traversal state. Consumers later see only retained roster entries.', { type: 'scenario' })],
    [10, blank('Resolve the two defaults by reusing Signboard’s existing description.',
      `interface Signboard { default String describe() { return "Board"; } }
interface MapPoint { default String describe() { return "Pin"; } }
class OrbitStop implements Signboard, MapPoint {
    @Override public String describe() { return ____; }
}`, 'Signboard.super.describe()',
      'Be explicit about which directly implemented interface supplies the default.',
      'Signboard.super.describe() invokes that direct superinterface’s default. The class override removes the conflict deterministically.')],
    [3, question('match', 'Match each name-resolution problem to the relevant Java mechanism.', [1, 3, 0, 2],
      'Separate declaring where a class lives from making its name visible in another file.',
      'A package declaration defines the class namespace. An import enables its short name. A fully qualified reference disambiguates collisions. A wildcard import covers one package.', {
        options: ['Define which namespace owns a class', 'Refer to one external class by a short name',
          'Use two classes that share the simple name Clock', 'Import accessible types from one package'],
        pairs: ['Fully qualified names in the places of use', 'Package declaration', 'Wildcard import', 'Single-type import'],
      })],
    [6, output(program(`String[] rooms = {"A", "B"};
var desk = java.util.Arrays.asList(rooms);
var archive = new java.util.ArrayList<>(desk);
desk.set(1, "C");
archive.add("D");
System.out.println(rooms[1] + ":" + desk.size() + ":" + archive);`),
      'C:2:[A, B, D]', 'Identify the backed list and the separately copied list before tracing the updates.',
      'desk.set writes through to rooms. archive begins as a separate copy and grows independently, leaving the length of desk unchanged.',
      'Predict the room label, desk length and archive written by the last line.')],
  ],
  6: [
    [8, choose('An observations index keys a map by instrument ID and sequence number. These fields are used by equals and hashCode. An observation’s display label can change. What preserves lookup across label edits?',
      ['Include the display label in hashCode but ignore it in equals', 'Use final instrument and sequence identity fields and exclude the mutable display label from both methods',
        'Use the display label as the only hash input', 'Recalculate the key’s instrument and sequence identity whenever the label changes'],
      1, 'Choose information that holds its meaning for the entire time the key is in the map.',
      'Hash-based lookup needs stable equality fields. The display label can change independently without altering equality or the hash.', { type: 'scenario' })],
    [5, output(program(`try {
    Integer.parseInt("brew");
    System.out.println("open");
} catch (NumberFormatException problem) {
    System.out.println("bad code");
} finally {
    System.out.println("log");
}
System.out.println("next");`), 'bad code\nlog\nnext', 'Identify the first statement that throws, then follow catch and finally.',
    'Parsing throws before open is printed. The matching handler emits bad code, finally writes log, and execution resumes with next.',
    'The desk received a mistyped room code. Which messages does its log print, and in what order?')],
    [10, output(program(`var base = java.nio.file.Path.of("orbit", "library");
var request = java.nio.file.Path.of("maps", "..", "rooms.csv");
var result = base.resolve(request).normalize();
System.out.println(result.getNameCount() + ":" + result.getFileName());`), '3:rooms.csv',
      'First append the relative path, then cancel the segment immediately before the parent marker.',
      'Normalisation cancels maps and its following parent marker. The remaining names are orbit, library, and rooms.csv. No filesystem lookup occurs.',
      'What path component count and file name does the archive log after resolving the request?')],
    [12, question('bug', 'A method opens a BufferedReader, reads its first line, and calls close() on the next statement. Which change closes the reader even when readLine() throws?',
      0, 'Look for a construct that owns resource cleanup across normal and exceptional paths.',
      'Try-with-resources closes an opened reader when the block exits, including if the read throws. The caller can still handle the IOException.', {
        code: 'var reader = Files.newBufferedReader(path);\nString line = reader.readLine();\nreader.close();',
        options: ['Declare reader in the try-with-resources header', 'Move close() before readLine()', 'Catch only NumberFormatException', 'Leave the reader open and allocate a second one'],
      })],
  ],
  7: [
    [4, choose('The window opens instantly, but pressing Import freezes the entire café dashboard while 5,000 records load. Which design keeps repaint and input responsive?',
      ['Keep loading on the event dispatch thread but call repaint() before reading', 'Load off the event dispatch thread and schedule the final model/UI update on it',
        'Run load and Swing component updates entirely on the worker', 'Call Thread.sleep on the event dispatch thread between rows'],
      1, 'Separate slow I/O from operations that touch Swing components.',
      'Keep blocking work on a worker thread. Use the event dispatch thread for the resulting Swing model/view update, such as via SwingUtilities.invokeLater.', { type: 'scenario' })],
    [8, question('match', 'A branch library builds a Swing list of available lockers. Match each change to the model or control responsible.', [2, 0, 3, 1],
      'Separate the displayed collection, the selected index, the callback, and a derived button state.',
      'List data belongs to the list model. Selection belongs to the selection model. A listener reacts to changes, while the action button can be enabled according to the selected item.', {
        options: ['Store the locker rows', 'Keep the selected row index', 'Run code when the selection changes', 'Prevent confirmation with no selected locker'],
        pairs: ['ListSelectionModel', 'setEnabled on the confirmation button', 'ListModel', 'ListSelectionListener'],
      })],
    [6, choose('A page should keep a toolbar at the top and let a scrollable reading area absorb extra space as the window grows. Which BorderLayout placement matches?',
      ['Both components in CENTER', 'Toolbar in NORTH and scroll pane in CENTER', 'Toolbar in CENTER and scroll pane in SOUTH', 'Both components in NORTH'],
      1, 'Think about which BorderLayout region grows in both dimensions.',
      'The toolbar stays at the top. CENTER uses the remaining width and height after the edge regions are laid out.', { type: 'scenario' })],
    [11, question('bug', 'Space should toggle a timer from anywhere in a Swing window, including when a list holds focus. What is the relevant defect in using this listener on a single label?',
      2, 'Think about which component receives a key event after focus moves.',
      'A KeyListener sees events for its focused component. A window-scoped input/action map binding can respond when another component in the focused window owns the keyboard.', {
        code: 'clockLabel.addKeyListener(speedKeyListener);',
        options: ['Space cannot be bound in Java', 'A label always receives all keyboard events', 'A listener on one label does not cover key events delivered to other focused components'],
      })],
  ],
  8: [
    [5, question('trace', 'One shared dispenser starts at 8. Two workers each execute total = total + 1. Given this particular trace, what value remains after worker B stores its result?',
      0, 'Distinguish the shared total from the two local read values.',
      'Both workers calculated from the same read value, 8. B’s write stores 9 over A’s 9. The schedule lost one logical increment.', {
        code: 'total = total + 1;',
        steps: [{ label: 'Both workers read the current total', state: { total: 8, 'A read': 8, 'B read': 8 } },
          { label: 'A stores its calculated increment', state: { total: 9, 'B read': 8 } }],
        options: ['9', '10', '8', 'Cannot determine from the supplied trace'],
      })],
    [9, blank('Release this lock after a successful tryLock, including when transfer() exits with an exception.',
      `if (lock.tryLock()) {
    try {
        transfer();
    } finally {
        ____;
    }
}`, 'lock.unlock()', 'A finally block is entered only on this path after tryLock succeeded.',
      'unlock releases the acquisition in this thread. Putting it in finally prevents a leaked acquisition on an exceptional exit.')],
    [10, choose('Several baristas wait on a condition named ordersReady. After a signal, one barista wakes but another acquired the lock first and took the last order. What should the awakened barista do?',
      ['Proceed because any signal guarantees an available order', 'Recheck the shared queue predicate under the lock and wait again if empty',
        'Poll the queue without the lock', 'Acquire an unrelated lock before reading shared orders'],
      1, 'A signal only makes a waiter eligible to reacquire the lock.',
      'The predicate may be false again by the time the waiter holds the lock. A while loop around await handles this and spurious wakeups.', { type: 'scenario' })],
    [4, multi('The main thread starts two workers and joins both of them successfully before reading their completed results. Which conclusions follow from the joins?',
      ['Both worker threads have terminated.', 'Worker B necessarily ran after worker A.', 'Each worker’s actions happen-before a successful return from its join.', 'Unsynchronised increments by the workers became atomic.'],
      [0, 2], 'Separate waiting for termination from coordinating workers with each other.',
      'Each successful join observes termination and establishes an ordering to the caller. It does not serialize the workers or make their updates atomic.', {
        feedback: ['Each join returned only after its target terminated.', 'The workers were free to overlap.',
          'Successful join provides a happens-before edge to the caller.', 'Shared read–modify–write operations still need coordination.'],
      })],
  ],
  9: [
    [7, blank('Complete the parameter types so a list of Integer can supply elements to a list of Number without dropping type safety.',
      `static <T> void append(java.util.List<____> source,
                       java.util.List<____> destination) {
    for (T item : source) destination.add(item);
}`, ['? extends T', '? super T'],
      'The source produces T-compatible values. The destination consumes them.',
      'An upper wildcard allows a source whose element type is a subtype of T. A lower wildcard allows a destination whose element type can accept T.')],
    [11, output(program(`var rooms = new java.util.ArrayList<>(java.util.List.of("Lab", "A", "Gym", "C"));
rooms.sort((left, right) -> Integer.compare(left.length(), right.length()));
System.out.println(rooms);`), '[A, C, Lab, Gym]',
      'The comparator uses only length. List sorting is stable for equal comparisons.',
      'The one-character strings move ahead of the three-character strings. Within each tied group the original order is kept.',
      'Predict the printed list after the room names are sorted using only their lengths.')],
    [9, sequence('construct', 'Construct a one-parameter lambda that returns the negated int. Start with the parameter and include the unary minus.',
      ['->', '-n', 'n', 'return', '+n'], [2, 0, 1],
      'An expression lambda places the argument name on the left and the returned expression on the right.',
      'n -> -n is an expression lambda; the right-hand expression supplies the result directly.')],
    [12, multi('A method builds a Runnable that will later write to a settings object. Which captured local values can be used under Java’s lambda capture rules?',
      ['An int assigned once before the lambda is created', 'An int incremented by the lambda on every run',
        'A list reference assigned once, when the lambda adds an element to the same list', 'A reference reassigned to a different list later in the method'],
      [0, 2], 'Inspect reassignment of the local variable separately from mutation of the object it names.',
      'A final or effectively final local can be captured. Mutating the object does not reassign the captured variable.', {
        feedback: ['A single assignment can make the local effectively final.', 'Incrementing reassigns the local.',
          'The list reference is still effectively final.', 'Reassignment removes effective finality.'],
      })],
  ],
};

export const bossQuestions = Object.fromEntries(Object.entries(challenges).map(([week, questions]) =>
  [week, questions.map(([lesson, exercise], index) => ({
    ...exercise,
    id: `boss-${week}-${String.fromCharCode(97 + index)}`,
    lessonId: `w${week}-${String(lesson).padStart(2, '0')}`,
  }))]));
