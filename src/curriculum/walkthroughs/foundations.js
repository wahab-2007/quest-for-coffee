export const foundations = {
  'w1-01': [
    'A Java program can look busy before it does anything interesting. Start by finding public static void main(String[] args). You can read that whole line as “start here”. The braces mark off the instructions Java runs when you launch this class.',
    'Write int tickets = 3; and read it slowly. int says what kind of value fits, tickets gives it a name, and 3 is the first value. Later, tickets = 4; uses the same name and changes its value. There’s no need to write int again because the variable already exists.',
    'In the worked example below, put your finger on the first assignment and then the second. What number does tickets hold by the time println reads it? That little habit of keeping track of the current value will help you in almost every lesson.',
  ],
  'w1-02': [
    'Start with one pair of braces. A local variable comes into scope at its declaration and stays in scope until that block ends. If you step into a smaller block inside it, you can still see the outer variable. A name declared only inside the smaller block disappears from view when you leave it.',
    'An object can also have a field called name while a method takes a parameter called name. Java reads the plain name as the nearer parameter. If you mean the field, write this.name. In this.name = name;, the value on the right goes into the field on the left.',
    'When a name is confusing, point to the declaration it refers to before reading the rest of the line. Java rejects overlapping local declarations with the same name, even though a parameter can hide a field.',
  ],
  'w1-03': [
    'Begin with what the value represents. A count can be an int, a yes-or-no answer can be a boolean, and a single UTF-16 code unit can be a char. For decimal calculations, float and double are options. For labels or messages, use String.',
    'Imagine someone types “42” into a form. The text has two characters. Integer.parseInt("42") reads those characters as the number 42, so you can do arithmetic with it. The other direction is String.valueOf(42). If someone types “forty-two” instead, parsing the text as an int fails.',
    'Integer is the object wrapper for int. Keep those two spellings distinct as you read. A wrapper lets Java use a primitive value where an object type is required, as you’ll see when we make collections.',
  ],
  'w1-04': [
    'Suppose you start with the whole number 9 and store it in a double. Java can make that conversion for you, giving 9.0. Going the other way needs more care, because an int has no fractional part.',
    'The cast (int) -4.9 gives -4. Picture moving towards zero and stopping as soon as you reach a whole number. You can see the difference on a negative value especially well.',
    'Now pay attention to when the cast happens. In (double) (5 / 2), Java has already done integer division inside the parentheses. It can convert the resulting 2 to 2.0. If you want 2.5, convert an operand before Java divides.',
  ],
  'w1-05': [
    'Imagine putting 19 items into containers of 4. Fill four containers first. You’ve used 16 items, so three are still on the table. In Java, 19 / 4 counts the full containers and 19 % 4 gives the three left over.',
    'If you were calculating an average per container, you might want 4.75. Give division a floating-point operand, for example 19 / 4.0, and it keeps the fractional part. Two integer operands give an integer result, even if you store that result in a double afterwards.',
    'Try finding a pair where the remainder is zero. It’s a useful check when you write code for even numbers, batches, or rotating through a list.',
  ],
  'w1-06': [
    'Read an if chain from the top. At each branch, ask whether the condition is true. Take the first branch that fits and stop checking that chain. An else at the end gives a place for everything the earlier conditions missed.',
    'Java can sometimes answer a condition before it reads the whole thing. For false && something, the answer is already false, so something is skipped. For true || something, the answer is already true. That’s called short-circuiting.',
    'A good use of that rule is putting the safe check first. With text != null && text.isEmpty(), Java only tries to call isEmpty() when there is a String to call it on.',
  ],
  'w1-07': [
    'Take a for loop apart before you trace its body. The first part sets up the counter once. The second part asks whether another turn is allowed. The third part runs after each completed turn.',
    'For for (int i = 0; i < 3; i++), write out the counter values. The body runs with i equal to 0, 1, and 2. The next update produces 3, and the test fails before the body can run again.',
    'If the body adds something to a total, give that total its own column on paper. Write down the value after each turn. It’s much easier to spot a missed item or an extra turn when you can see the steps.',
  ],
  'w1-08': [
    'Use a while loop when you know what should keep the work going, even if you don’t know how many turns it will take. For a search, you might keep reading until you find a match or have no more items.',
    'A break leaves the whole loop. A continue skips the rest of this turn and goes back to the test. If the counter only changes near the bottom, a continue can jump over that update and leave you looking at the same item.',
    'In the example, follow the counter for each pass and circle the turn that meets continue. You should still be able to say which value ends the loop later.',
  ],
  'w1-09': [
    'Start with the value inside switch. Java looks for a matching case, or uses default if no case matches. With colon-style cases, execution keeps going from the matching label until something stops it, usually break.',
    'That means two labels can deliberately share a body. Picture cases for floors 1 and 2 stacked above the same instruction. Once that instruction runs, break keeps the next case or default from running as well.',
    'When a switch seems to print too much, trace from the matched label down to the first break. In a switch written with arrow cases, each matching arm is already separate.',
  ],
  'w1-10': [
    'Think of a method as a small job with a name. The parameters describe what you have to hand it. The return type describes what it hands back, if anything. A call such as trays(4, 3) supplies two arguments, one for each parameter.',
    'Inside the method, the int parameter starts as a copy of the caller’s number. Changing the parameter to 5 leaves the caller’s own variable at 4. The caller can still use the value that the method returns.',
    'If two methods have the same name, Java can choose between them using the parameters. Changing only the return type would leave the call ambiguous, so it doesn’t create a valid overload.',
  ],
  'w1-11': [
    'With new int[3], Java makes three cells and fills them with zero. Label the cells 0, 1, and 2. The length is 3, but the last valid index is 2. Sketching three boxes is a quick way to keep those two facts straight.',
    'An assignment to values[2] changes that one cell. The other two cells still have their starting values, and the array stays the same length. Reading values[3] fails because there is no fourth cell.',
    'When you write a loop over the array, compare the index with values.length using <. That stops before the first index that doesn’t exist.',
  ],
  'w1-12': [
    'If you only need to visit the values, an enhanced for loop lets you read them one at a time without managing an index. If you need to replace a specific element, an index gives you a way to name the cell you want to change.',
    'Watch what happens to an int loop variable in a for-each loop. Each turn copies one element into that variable. Assigning a different number to the variable only changes the copy. An assignment to the array cell changes the array itself.',
    'The Arrays utilities have different jobs. Arrays.sort changes the existing array, while Arrays.toString gives you text to inspect. Decide whether you want to change the data or simply see it before choosing a method.',
  ],
  'w2-01': [
    'Picture two primitive variables, both holding a number. Copying one into the other gives each its own value. If you change the first number afterwards, the second variable still holds the value it received.',
    'An array variable is different. It contains a reference that lets you reach the array, while the elements live in that array. Copying the reference gives you two ways to reach the same array. Copying an int into one array cell gives that cell a copy of the number.',
    'In the example, trace the primitive hall and the first element of seats separately. Ask yourself which one is being written each time. You’ll be able to explain the two printed values without guessing.',
  ],
  'w2-02': [
    'Suppose east and display both refer to the same array. You can write to a cell through either name and read that change through the other. We call the two names aliases because they lead to the same object.',
    'Now assign a new array to display. That moves one reference, so east still reaches the old array. Separate “change the object” from “change which object this variable points to”. Drawing an arrow from each variable to its array helps.',
    'When you use == on the references, Java asks whether both arrows lead to exactly the same object. The contents could look identical and the answer could still be false.',
  ],
  'w2-03': [
    'Two String objects can contain the same letters. If you’re checking what the text says, use equals. If you use ==, Java compares the references, so two separately created objects can give false even when the words match.',
    'Strings are immutable. Calling toUpperCase() gives back a String with the new text. If you ignore that return value, your variable still refers to the original text. Capture the result when you want to use it again.',
    'Arrays also need a deliberate contents comparison. Arrays.equals gives you element-by-element comparison for two suitable arrays. Pick the comparison by asking what “the same” means for your task.',
  ],
  'w2-04': [
    'A reference can hold null. That means there is no object on the other end. An empty String is a real object with zero characters, so you can still call length() or isEmpty() on it.',
    'Check for null before you ask an object a question. With text != null && text.isEmpty(), the second half is only evaluated if the first half is true. If you reverse the checks, Java may try to call the method before it knows whether text points anywhere.',
    'Try tracing three cases on paper: null, the empty string, and a word. Thinking about all three tends to catch missing checks while the code is still small.',
  ],
  'w2-05': [
    'When you call a method, Java copies the value of each argument into a parameter. If the argument refers to an array, the copied value is a reference. The caller and method can now both reach the same array.',
    'Writing to a cell through the parameter will be visible to the caller. Assigning a new array to the parameter changes only that parameter. The caller’s variable still refers to the old array.',
    'On the worked example, trace the write before the reassignment and the write after it. Put them on two separate drawings if you need to. The question is where the parameter points at the moment each write happens.',
  ],
  'w2-06': [
    'A class tells Java what fields and methods its objects will have. When you create two Brewer instances, they follow the same class definition and start with separate sets of instance fields.',
    'You can call the same method on both variables. The receiver, the object before the dot, tells Java whose state to use. That’s why two calls to the same method can give different results after the two objects have been used differently.',
    'When several objects appear in a question, name them or draw them as separate boxes. Fill each box with that object’s field values. This avoids having to remember which value belongs to which instance.',
  ],
  'w2-07': [
    'Java supplies default values for fields when it creates an object. An int starts at zero, a boolean starts false, and a reference starts null. An explicit field initializer, like the one for limit below, can replace that starting value.',
    'Local variables follow a stricter rule. If you declare an int inside a method, you need to assign it on every path that can reach a later read. Java checks that before running the program.',
    'When a value looks surprising, ask where the variable was declared. Inside the object and inside the current method have different rules, even when the two variables use the same type.',
  ],
  'w2-08': [
    'A constructor runs when new creates an object. Its name matches the class, and it has no return type. You can pass it the starting values that make this particular instance useful.',
    'In this.name = name;, the parameter on the right belongs to the constructor call. The field on the left belongs to the new object. The word this tells you which object is receiving the value.',
    'In the example, compare the two constructor calls one at a time. They run the same instructions with different arguments, leaving each object with its own stored state.',
  ],
  'w2-09': [
    'Suppose a counter is allowed to go up and down, but can never go below zero. That rule is an invariant, a promise you want the object to keep after every public operation.',
    'A private field gives the class control over how it changes. Put the check inside the method that updates it. If the request would break the rule, reject it before writing the new value.',
    'The client can ask what the current value is through a method. Try a valid update and an invalid update in the example. Notice that the invalid call leaves the last good value in place.',
  ],
  'w2-10': [
    'An object can do useful work by asking another object for help. In the example, a station contains a Tank and passes its refill work to that Tank. This is composition: the station has a tank.',
    'Follow the receiver before reading the method name. Calling refill on one station reaches that station’s tank field. If each station creates its own tank, a refill through one station leaves the other tank alone.',
    'When you design this kind of relationship, give each class a job you can explain in one sentence. The station decides when to ask for a refill. The tank looks after its own capacity.',
  ],
  'w2-11': [
    'Start with the two ends of access control. A public member is part of the API other code can call, provided the containing type is accessible. A private field is kept behind the class’s own methods.',
    'Leaving off an access modifier gives package access. A subpackage counts as a different package. protected also gives package access, with an additional path for subclasses from elsewhere under the subclass receiver rule.',
    'In the example, the outside caller uses the public method. The method reads the private field from inside the class. Keeping that boundary makes it easier to change how the class stores its data later.',
  ],
  'w2-12': [
    'Each object has its own instance fields, but a static field belongs to the class. If you want a succession of ticket IDs, the class can keep one shared counter and each ticket can keep its own copy of the value it was given.',
    'When the next Ticket is created, the shared counter has already moved on. The earlier object still has the ID it was assigned. Follow the shared counter and the two instance IDs on separate lines as you trace.',
    'A static method has no current receiver called this. It can work with static state directly. To use an instance field, it needs a reference to the object that owns it.',
  ],
  'w3-01': [
    'An Espresso can be used where the program asks for a Drink because an espresso is a kind of drink. In Java, extends declares that relationship. It lets code that expects a Drink work with several specific kinds of drink.',
    'Start by looking at the declared type of the reference. It tells you which operations Java lets you ask for. The actual object can then supply its own implementation of an overridden operation.',
    'A quick design check is to ask whether the subclass can honour the promises of its superclass. An espresso can meet the drink contract. An object that only holds drinks would usually contain one instead.',
  ],
  'w3-02': [
    'A subclass can start with what the base class already does and add a job of its own. A StudyDesk inherits the reservation operation and adds a way to connect power. Those operations work on the same StudyDesk object.',
    'If you store that object in a reference declared as the more general desk type, Java still knows how to reserve it. The more specialised method is only available through a type that actually declares or inherits it.',
    'Try marking each call in the example as inherited or added. You can do that before tracing any output. It makes the relationship between the two classes much easier to see.',
  ],
  'w3-03': [
    'A subclass does not replace a field just by declaring another field with the same name. The object can hold both. If the base has colour and the child declares colour too, Java chooses a field using the declared type of the reference.',
    'This differs from an overridden instance method, which uses the object’s actual class to choose its body. That’s why base.colour and child.colour can read different fields even when both references lead to the same object.',
    'Private state in the base class still belongs to the base. When the inherited method reads serial, follow the field named by that method in the base class.',
  ],
  'w3-04': [
    'An override gives an inherited instance method a new body in the subclass. The name and parameter types must match. A compatible return type can be more specific for reference types, and the override can’t tighten access.',
    'Put @Override on the new method. If you accidentally change a parameter type, the compiler can tell you that you haven’t overridden the method you meant to. That’s easier to spot here than later when a call reaches the wrong body.',
    'In the example, start by checking that the base type offers the method. Then look at the actual receiver. DoorAlert supplies the body that runs.',
  ],
  'w3-05': [
    'When you read an instance call, answer two questions in order. First, does the declared type let this call compile? Then, which actual object receives it?',
    'In the example, a collection can hold different objects behind Marker references. Each reference offers the same text operation. Java reaches the appropriate method body for whichever object the loop is visiting.',
    'Try tracing two turns without changing the loop code. Write down the class of the first receiver, then the class of the second receiver. The call can stay the same even if the resulting text changes.',
  ],
  'w3-06': [
    'It’s safe to use a specialised object through a broader type. Going back to a narrower type needs a check. A general device reference might point at a printer, but it might point at another kind of device.',
    'Use instanceof before asking for printer-specific behaviour. With a pattern such as device instanceof Printer printer, the name printer is available where Java knows the test succeeded. It refers to the same object.',
    'If the object doesn’t match, the guarded code is skipped. An unchecked cast to the wrong type would fail at runtime. Read the condition and the guarded call together.',
  ],
  'w3-07': [
    'Sometimes a subclass mostly wants what the inherited method already does, with a little extra. It can call super.label() to get the base label and add something to that result.',
    'Read the order of work. The override starts, the super call runs the superclass implementation, and control returns to the override to finish the label. Both methods are working with the same object.',
    'In the example, predict the standard text before looking at the new suffix. If an override duplicates a long base calculation, check whether it could call super and focus on the extra step instead.',
  ],
  'w3-08': [
    'When a program prints an object, Java calls on its string representation. A useful toString() tells you something about the object that helps while reading logs or tracing a question.',
    'Choose a couple of fields that identify the state you care about, then build a short description. The method should return that text. It needn’t print it itself, and it shouldn’t change the object just to describe it.',
    'Use @Override to check that the spelling and signature match. Then compare what println shows for two instances with different field values.',
  ],
  'w3-09': [
    'If a class offers more than one way to create an object, one constructor can supply a default and call a more detailed constructor in the same class. The call looks like this(defaultValue).',
    'On the Java 17 baseline, put that delegation first. The chosen constructor does the shared setup, so the code that assigns fields or checks arguments stays in one place.',
    'When you trace the no-argument version below, follow its default argument into the other constructor. The call still initializes one object. It doesn’t create a second one.',
  ],
  'w3-10': [
    'A subclass constructor also needs its superclass part initialized. If you don’t write a constructor delegation call on the Java 17 baseline, Java tries to call super() for you.',
    'That only works if an accessible no-argument superclass constructor exists. If the superclass needs a name or ID, provide it with an explicit super(argument) call at the start of the subclass constructor.',
    'Follow the base constructor first, then the remaining subclass body. Mark which fields each part can put in order. This helps explain both compilation errors and the order of printed messages.',
  ],
  'w3-11': [
    'Think of protected as having two ways to get access. In the same package, another class can access the protected member. Across packages, a subclass has access through its subclass context.',
    'In that other package, a subclass can use this or a suitable subclass-typed reference. A general Parent reference might not identify an object the subclass is allowed to access in that way.',
    'A protected method is also useful for letting a subclass ask for information while the base keeps its field private. Follow the method in the example and see which class actually reads the data.',
  ],
  'w3-12': [
    'The dot in a call can hide two different rules. A static method belongs to its class. If the subclass has a static method with the same signature, that hides the superclass version. Use the class name to make the choice visible.',
    'An overridden instance method runs according to the actual class of the receiver once the call has been checked. The declared type still tells Java what calls are allowed in the first place.',
    'Predict the two explicitly class-qualified calls below before the instance call. Keeping the two kinds of call separate makes the three outputs much easier to explain.',
  ],
};
