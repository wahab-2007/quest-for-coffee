export const advanced = {
  'w7-01': [
    'A graphical interface starts with objects you can reason about before there’s a window. A Swing button can store a label as soon as you create it. Printing that label is a small way to check the button’s state without drawing anything on screen.',
    'When choosing a Java toolkit, ask what the application needs and which runtime or dependencies the people using it will have. For this course, Swing lets us focus on how components, state, and events fit together.',
    'In the example, find the line that creates the button and the line that asks for its text. The label exists independently of whether the button is visible.',
  ],
  'w7-02': [
    'Start with the information the program owns. If a study app records the number of completed lessons, that count belongs to the model. A view might turn it into a label that says “3 lessons complete”.',
    'A controller interprets an action such as finishing a lesson and asks the model to update. Then the view can show the new state. You can trace those jobs even in a small example where they’re written close together.',
    'Try changing the wording on screen in your head. It shouldn’t require changing how the program counts lessons. That’s a good check that display and data have separate responsibilities.',
  ],
  'w7-03': [
    'A Swing list can display data supplied by a model. The model keeps the items, and the component shows them through its UI delegate. You can follow where the data lives even when the look of the component changes.',
    'When the model changes, the component needs to hear about it. A model method that sends the appropriate event lets the existing list refresh. Rebuilding the entire widget each time would also throw away useful state such as selection or focus.',
    'In the example, draw one model and one list with a line between them. After editing the model, check which object holds the new value and which one is responsible for showing it.',
  ],
  'w7-04': [
    'Swing uses an event dispatch thread, or EDT, to process interface events and paint the screen. If you’re setting up Swing components from main, you can give the EDT a short setup task with SwingUtilities.invokeLater.',
    '“Later” means the task is queued. The call to invokeLater returns without waiting for that task. The example uses invokeAndWait so main waits for the demonstration to finish. The callback checks its thread when it actually runs, so you can see the handover.',
    'Keep work on the EDT short. If a handler spends a long time reading a file, the same thread can’t respond to other clicks or repaint until that work finishes.',
  ],
  'w7-05': [
    'A JFrame is the top-level window. Start by creating it on the EDT, give it a title, and put some content inside. Those are separate jobs, so you can check each one as you read the code.',
    'Use pack() to size the frame from the preferred sizes of its contents. Use setVisible(true) when you’re ready to show it. Decide how closing should behave. Disposing this window frees its resources without asking Java to exit the entire application.',
    'This example needs a desktop display. You can still read the setup one line at a time and predict the title and label before you run it.',
  ],
  'w7-06': [
    'Think about where a control belongs before you think about coordinates. A layout manager works out the sizes and positions when the window changes. You give it information about the intended arrangement.',
    'In BorderLayout, a constraint such as NORTH places a component at the top. You can predict that position without knowing the width of the window. For a different arrangement, use a different manager or put a few related controls in their own panel.',
    'Try imagining your window at two sizes. Which component should grow, and which should stay near the top? Those answers tell you what constraints the layout needs.',
  ],
  'w7-07': [
    'Choose controls according to what the person using the form needs to do. A checkbox is natural for an independent yes-or-no choice. Radio buttons can group a few mutually exclusive choices. A combo box can offer a longer single-choice list in less space.',
    'In the example, the form has something useful to say about whether it’s ready. Disabling the confirmation button keeps people from sending incomplete information and makes the state visible.',
    'When the input changes, check the readiness rule again. A button that starts disabled should become available as soon as the form satisfies that rule.',
  ],
  'w7-08': [
    'A list model answers “what items exist?” A selection model answers “which items are selected?” An item can still be in the list after you clear the selection.',
    'Trace the example before and after selecting a valid row. A missing selection can give an index of -1 or a selected value of null. Check for that state before looking up the item or asking it for details.',
    'Use the same distinction when the data changes. If an item is removed, the details panel may need to clear even though the list still contains other items.',
  ],
  'w7-09': [
    'When you register an action listener, you’re telling Swing which work to do when an action happens. Registering the callback puts it in place. It runs later, for example when someone activates the button.',
    'In the example, read the registration and activation as two separate steps. The callback runs on the EDT. It can update the view there, as long as the work finishes quickly enough to keep the interface responsive.',
    'When a button does nothing, place a print or breakpoint at the beginning of the callback. That helps distinguish a listener that never ran from a listener that ran and made no visible change.',
  ],
  'w7-10': [
    'Begin with the event you actually care about. A button activation is an action event. Selecting a list row changes selection. The appropriate listener gives you an event with information about that particular change.',
    'If you listen to the mouse for everything, you can miss actions performed with a keyboard. Register an action listener when the intention is “activate this button”, regardless of how the person activates it.',
    'In the example, observe the class of the event delivered to the callback. That makes it easier to connect the action you caused to the listener you should use.',
  ],
  'w7-11': [
    'A Swing key binding has two parts. An input map says which action key a keystroke should choose. An action map says what to do when that action key is selected. You can attach more than one key to the same operation.',
    'Choose the focus scope with care. A shortcut for one text field usually only matters when that field is focused. A shortcut meant for the whole window has a broader scope.',
    'In the example, follow the named keystroke into the input map first. Then look up the action by its key. If a binding doesn’t work, check both links before changing the action body.',
  ],
  'w7-12': [
    'A small dashboard usually has two sensible states: one with a selected item and one with nothing selected yet. Make the view useful in both. An empty selection can clear the details and disable actions that need a specific record.',
    'Put that display logic in one refresh method and call it whenever the relevant state changes. Read the selected value once, then update the labels and controls to match it.',
    'In the example, follow the same refresh for two states. Try clearing the selection after displaying something. It’s a good way to spot a label or button that still reflects the old state.',
  ],
  'w8-01': [
    'Think of a process as a running program with its own resources. A thread is one flow of work inside that process. Threads can work with the same heap objects, even though each has its own stack and position in the program.',
    'Concurrency means tasks can overlap in time. Parallelism means some tasks run at the same instant. Sharing data can help work proceed, but it also leaves more than one thread able to read or change the same state.',
    'When you estimate a speedup, look for the work that must still happen in order. Amdahl’s law is a way to think about the limit that serial work puts on parallel improvements.',
  ],
  'w8-02': [
    'Start with the job itself. A Runnable describes the instructions a thread could execute. If you call its run() method directly, those instructions run on whichever thread made the call.',
    'Use Thread.start() when you want Java to schedule work on a new thread. That thread will call run() for you. A Thread object can only be started once, even when the Runnable is reusable.',
    'The example runs the same job in both ways. Look at which thread the job reports in each case. It lets you check the difference without trying to guess which line the scheduler will run first.',
  ],
  'w8-03': [
    'Treat interrupt as a request for a thread to notice that it should stop waiting or change what it’s doing. It works best when the thread cooperates. Code might check its interrupt status between chunks of work, or handle an interruption from a blocking call.',
    'If a thread is sleeping, interrupt can cause sleep() to throw InterruptedException. Code that catches it can clean up and return. If the caller should decide what to do, propagate the exception where you can, or restore the interrupt status before handing control back.',
    'In the worked example, the important result is whether the worker responds and finishes. The exact moment the request arrives can differ from one run to the next.',
  ],
  'w8-04': [
    'Starting a worker puts its job in motion. If the caller immediately reads a result, the worker may not have written it yet. Use join() when that caller needs to wait for a particular worker to finish.',
    'After a successful join, the caller can see the effects of actions the worker took before terminating. This gives you both the ordering and the visibility you need for the example’s result.',
    'Follow the caller up to the join, then trace the worker to its end before returning to the caller’s next line. A sleep picked by guesswork would leave that ordering up to timing.',
  ],
  'w8-05': [
    'A single-looking update such as count++ involves reading a value, adding one, and writing it back. If two threads overlap those steps, they can both read the same starting value.',
    'Try starting at 0. The first thread reads 0 and pauses. The second reads 0, adds one, and saves 1. When the first finally writes its own calculation, it also writes 1. Two increments were attempted, but the total only rose by one.',
    'The worked program sets up that overlap deliberately. If you can explain how both local copies were calculated, you can explain the lost update without depending on a lucky thread schedule.',
  ],
  'w8-06': [
    'A write in one thread may need a guarantee before another thread can rely on seeing it. In Java, a happens-before relationship supplies that guarantee. Look for a specific handover, such as starting a thread or successfully joining it.',
    'In the example, the caller writes its starting value before start(), and the worker writes its result before it finishes. Following those two handovers tells you which values the two threads can safely read.',
    'volatile is useful for publishing a value such as a stop flag. An increment still has multiple steps, so several writers need something that makes the whole update atomic.',
  ],
  'w8-07': [
    'Start by naming the state that must stay consistent. If an operation changes a shared counter, make every thread use the same lock while it reads and writes that counter. A critical section only protects the work all callers agree to put inside it.',
    'A synchronized instance method uses the receiver’s monitor. Calls on two different objects use two different monitors, so you need to check that those callers really share the same receiver when you expect them to coordinate.',
    'Java monitors are reentrant. A thread that already holds a monitor can enter another synchronized section guarded by it. Other threads still wait until those sections have been left.',
  ],
  'w8-08': [
    'When work stops moving, first ask who is waiting for what. In a deadlock, threads form a cycle of waits. With starvation, one task keeps missing out while others make progress. In livelock, threads keep reacting to each other without getting the job done.',
    'For two required locks, try having every caller take them in the same order. Then two callers can’t each hold the one the other still needs. The example models the choice with resource ranks. Reverse the request and you’ll still choose the same first resource.',
    'If you’re diagnosing a running program, write down which lock each thread holds and which lock it needs next. A cycle drawn on paper is easier to spot than one buried in a stack dump.',
  ],
  'w8-09': [
    'An explicit lock gives you options like trying for a lock with a timeout or waiting in a way that responds to cancellation. Those options help when blocking forever would leave the application unable to recover.',
    'Once the lock is acquired, put the protected work in try and put unlock() in finally. That pairs the release with a successful acquisition even when the work throws. If an attempt to acquire fails, there is nothing for that attempt to release.',
    'In the example, mark the moment ownership begins and the moment it ends. Check that both the usual path and an exception in between go through the same cleanup.',
  ],
  'w8-10': [
    'A consumer that needs a ticket should check that a ticket exists while it holds the lock. If none is there, calling await releases the lock while the consumer waits. A producer can then acquire it and add a ticket.',
    'A signal tells a waiting task it may be worth checking again. The task reacquires the lock before await returns. Another consumer may already have used the ticket, or the task may wake without a signal, so put the check in a while loop.',
    'Trace the example by writing down who holds the lock and whether the queue is empty. Those two details explain when the consumer is allowed to take an item.',
  ],
  'w8-11': [
    'An AtomicInteger can update one integer as a single operation. That makes it useful for values such as a shared count that would lose updates if several threads performed count++ independently.',
    'A compareAndSet asks, “Is the value still what I observed?” It only stores a new value when the answer is yes. If the value changed first, decide whether the operation should retry with the new information.',
    'Watch the return values in the example. getAndAdd gives back the previous total, while addAndGet gives the updated one. For a rule involving several fields at once, you’ll still need a way to keep the fields consistent together.',
  ],
  'w8-12': [
    'Choose the tool according to what needs coordinating. An executor schedules tasks. A Future lets you wait for a task’s result. A blocking queue lets one thread pass work to another that can wait until it’s available.',
    'In the example, follow one submitted job into the pool and then follow its result through the Future. Find the cleanup as well. Closing down the executor gives its worker threads a defined lifetime.',
    'A concurrent map can help when threads share keyed data. Parallel reduction suits independent parts that can be combined safely. Begin with the work and the data it shares, then choose the utility.',
  ],
  'w9-01': [
    'A generic class gives a type a name while leaving one part to be chosen by the caller. In a Box<T>, the T stands for the type of the value stored. Create a Box<String>, and its constructor and getter now speak in Strings.',
    'Follow the type across the example. It appears in the field, the constructor parameter, and the getter’s return value. Once you pick String, those uses agree without needing a cast on every read.',
    'Try imagining what happens if a caller attempts to store an Integer in that String box. That’s the kind of mismatch a generic type can reveal during compilation.',
  ],
  'w9-02': [
    'You often know the type from the variable you’re declaring. In List<String> colours = new ArrayList<>();, the empty angle brackets let Java infer String for the constructor. You avoid writing the same type twice.',
    'Suppose you add a get(0) call to the example. Because the declared list holds Strings, Java can give you a String result without a cast. The type information stays with that reference as you add, read, or replace items.',
    'A raw ArrayList leaves off the type argument mechanism entirely. That drops useful checks and can introduce warnings. Use the diamond when Java has enough information to infer the argument.',
  ],
  'w9-03': [
    'A generic method can introduce a type variable for that method alone. Read <T> before the return type as “this method gets to name a type for this call”. It can do that even inside a class with no type parameter of its own.',
    'Follow the input and the output together. With a list of strings, first() can return a String. Calling it again with integers can infer Integer for that call. The same method body handles both.',
    'When inference is confusing, write the type next to the argument and the expected type next to the assignment. That usually shows how Java decided what T means in that specific call.',
  ],
  'w9-04': [
    'An Integer is a Number, but a List<Integer> and a List<Number> make different promises about what can be added. A List<Number> can take a Double. A List<Integer> can’t safely do that.',
    'Imagine using an integer list as if it were a number list. Someone could add a Double through the second reference. The first reference would then be wrong to promise that every item was an Integer. Java rules out that assignment.',
    'In the worked example, a list declared to hold Numbers can hold several numeric types safely. What you can do with an element afterwards comes from the list’s declared element type.',
  ],
  'w9-05': [
    'Sometimes a generic method needs to know more than “this could be any object”. With a bound such as <T extends Number>, you can use operations promised by Number, including doubleValue().',
    'If the job is to compare values using their natural order, use a Comparable bound. That tells the compiler it can call compareTo on the values it receives. When you read the method, find the exact operation the bound makes possible.',
    'Choose the smallest promise that supports the job. A method that just prints a value needs fewer guarantees than one that calculates with it or orders it.',
  ],
  'w9-06': [
    'A List<? extends Number> holds values of some particular numeric type. You don’t know which one from that reference, but you can safely read an item as Number. The example uses that fact to add up lists of Integer or Double values.',
    'Writing is a different question. If the actual list holds only Doubles, adding an Integer would break its promise. The wildcard doesn’t give enough information to safely add a non-null numeric element through that reference.',
    'For List<?>, you can still count the items or read them as Object. Pick a wildcard by asking what your method needs to read and what, if anything, it needs to write.',
  ],
  'w9-07': [
    'Think of a destination that needs to accept Integers. A List<Integer>, a List<Number>, and a List<Object> can all do that. A lower bound such as List<? super Integer> lets the method use any of those destinations.',
    'Reading back through that reference only promises Object. The actual list could already contain other kinds of objects. The permission to add an Integer doesn’t tell you what was there before.',
    'In the copy example, follow one Integer from its source into the destination. The source has a useful promise about reading, and the destination has a useful promise about writing.',
  ],
  'w9-08': [
    'Java checks generic type arguments while compiling. At runtime, many of those arguments are erased. A check such as value instanceof List<?> can tell you that the object is a List, but it can’t tell you what types its elements have.',
    'Think about an unknown container arriving from somewhere else. First check what kind of container it is. If you also need to trust the elements, inspect them or use an API that already gives you a stronger compile-time guarantee.',
    'Some operations need a type that Java can represent at runtime. If a factory needs to create a value of an otherwise erased type, let the caller supply a factory or another appropriate runtime type hint.',
  ],
  'w9-09': [
    'Read a lambda starting with the job it has been given. A functional interface supplies one abstract method signature for that job. Its parameters and result tell Java what the lambda has to accept and return.',
    'In the example, Shift says the lambda takes one int and gives back an int. The parameter name in the lambda can be short because the target type explains its role. An expression after the arrow can supply the result directly.',
    'If you add braces and write a body with several statements, check what return is needed. Compare the parameter list and the result with the target interface before chasing smaller syntax errors.',
  ],
  'w9-10': [
    'Give each piece of behaviour one clear job. A Predicate answers a yes-or-no question about a value. A Consumer does something with a value, such as printing it, without returning a result.',
    'In the example, first ask which words meet the predicate. Then follow the consumer over only those words in visit order. Keeping selection and action separate lets you change how words are displayed without changing what counts as a match.',
    'Try reading the predicate aloud as a question. If it sounds like an instruction to print or change something, it may be doing work that belongs in the consumer.',
  ],
  'w9-11': [
    'A comparator answers a question about two values. It returns a negative result when the first belongs earlier, zero when they tie, and a positive result when the first belongs later. Pick the rule you want before writing the comparison.',
    'The example compares word lengths. When owl and fox tie, the stable sort preserves their original order. If you want alphabetical order within each length, give the comparator a second comparison to break the tie.',
    'For numeric fields, Integer.compare or the appropriate comparator factory avoids overflow that can happen when you subtract one key from the other. Try the least and greatest values your code might see.',
  ],
  'w9-12': [
    'A reusable API can let its caller supply a rule. In the example, the calling code supplies a pricing operation. The API can run that operation later without needing to know the details of every price adjustment when it’s written.',
    'A lambda can capture a local variable when that variable is final or effectively final. Write down the value when the lambda is created and the moment when the lambda is actually called. Those can be different points in the program.',
    'Capturing a reference keeps access to its object. It doesn’t make the object immutable. If behaviour can run later or on another thread, think about which state it will read at the time it runs.',
  ],
};
