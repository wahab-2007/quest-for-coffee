export default [
  {
    "id": "w9-01",
    "week": 9,
    "title": "Define a generic class",
    "concepts": [
      "generic type",
      "type parameter"
    ],
    "source": "generics.pptx · deck slides 1–4 (combined 358–361)",
    "objective": "Declare a reusable class whose storage type is checked by the compiler.",
    "steps": [
      "A generic class declares a type parameter such as T. Its methods and fields can use T anywhere an instance-specific reference type belongs. A client supplies an actual type argument such as String.",
      "A Ticket<String> returns a String without a cast. A Ticket<Integer> uses the same class definition, but its value has type Integer. The compiler rejects attempts to insert unrelated data.",
      "A raw Ticket omits the type argument and discards useful checks. It differs from Ticket<Object>, which is an explicit type that can accept an Object and later returns an Object."
    ],
    "example": {
      "code": "class Main {\n    static class Ticket<T> {\n        private final T value;\n        Ticket(T value) { this.value = value; }\n        T value() { return value; }\n    }\n    public static void main(String[] args) {\n        Ticket<String> room = new Ticket<>(\"lab-2\");\n        System.out.println(room.value().toUpperCase());\n    }\n}",
      "output": "LAB-2",
      "note": "The type argument String determines the field, constructor argument and getter type for this reference."
    },
    "exercises": [
      {
        "id": "w9-01-a",
        "type": "single",
        "prompt": "In Crate<T> and Crate<String>, which name is the type parameter declared by the class?",
        "answer": 0,
        "explanation": "T is the declared placeholder. String is an actual type argument.",
        "hint": "Find the symbol whose meaning will vary across uses.",
        "options": [
          "T",
          "Crate",
          "Object",
          "String"
        ]
      },
      {
        "id": "w9-01-b",
        "type": "blank",
        "prompt": "Declare a generic holder class with a type parameter named E.",
        "answer": "<E>",
        "explanation": "Writing <E> after the name declares E at the class level.",
        "hint": "Use angle brackets after the class name.",
        "code": "class Holder____ { E entry; }"
      },
      {
        "id": "w9-01-c",
        "type": "multi",
        "prompt": "Which operations can use T in a class Packet<T>?",
        "answer": [
          0,
          2
        ],
        "explanation": "T can type fields and return values. It does not expose a concrete constructor, and generic type arguments are reference types.",
        "hint": "Select type positions that do not need a concrete runtime class.",
        "options": [
          "Declare an instance field of type T",
          "Write Packet<int> for integer input",
          "Declare a method returning T",
          "Create an arbitrary value with new T()"
        ],
        "feedback": [
          "An instance field can hold values of the selected reference type.",
          "Primitive types cannot be type arguments; use Integer.",
          "A getter can return its class’s type parameter.",
          "A type parameter does not provide a concrete constructor."
        ]
      },
      {
        "id": "w9-01-d",
        "type": "truefalse",
        "prompt": "Convention uses E for an element and K and V for keys and values, but Java can compile a longer type parameter name.",
        "answer": true,
        "explanation": "These single letters are a readability convention. Type parameter names are identifiers.",
        "hint": "Think about style versus syntax."
      },
      {
        "id": "w9-01-e",
        "type": "bug",
        "prompt": "Which client statement breaks the type contract?",
        "answer": 2,
        "explanation": "The constructor must receive the declared Integer type argument, so passing a String conflicts with its contract.",
        "hint": "Compare each constructor argument to the type written at the call site.",
        "options": [
          "Ticket<String> badge = new Ticket<>(\"blue\");",
          "String colour = badge.value();",
          "Ticket<Integer> size = new Ticket<>(\"large\");"
        ]
      },
      {
        "id": "w9-01-f",
        "type": "output",
        "prompt": "Predict the printed value when the getter returns an Integer.",
        "answer": "16",
        "explanation": "Java unboxes the Integer before adding 6 to 10.",
        "hint": "Read the value in the holder, then calculate the addition.",
        "code": "Ticket<Integer> amount = new Ticket<>(10);\nSystem.out.println(amount.value() + 6);"
      }
    ]
  },
  {
    "id": "w9-02",
    "week": 9,
    "title": "Constructor diamond and inference",
    "concepts": [
      "diamond",
      "type inference",
      "raw type"
    ],
    "source": "generics.pptx · deck slides 2 and 7 (combined 359, 364)",
    "objective": "Explain how Java infers type arguments from target types and call inputs.",
    "steps": [
      "The diamond operator <> in a constructor call asks the compiler to infer type arguments. In List<String> tags = new ArrayList<>(), the declaration supplies a target type and the compiler chooses an appropriate element type.",
      "A constructor's argument types can help inference too. With var names = new ArrayList<String>(), the explicit argument fixes the list's type. With var names = new ArrayList<>(), the empty call has no List<String> target and normally infers Object.",
      "Never omit the angle brackets just to silence an error. Raw types lose generic checks and can pass values that cause later casts or uses to fail."
    ],
    "example": {
      "code": "import java.util.ArrayList;\nimport java.util.List;\nclass Main {\n    public static void main(String[] args) {\n        List<String> colours = new ArrayList<>();\n        colours.add(\"blue\");\n        colours.add(\"red\");\n        System.out.println(colours.size());\n    }\n}",
      "output": "2",
      "note": "The declaration controls the colour list's element type and get returns a String directly."
    },
    "exercises": [
      {
        "id": "w9-02-a",
        "type": "blank",
        "prompt": "Ask Java to infer the element type from the declaration.",
        "answer": "<>",
        "explanation": "The diamond retains type checking without repeating String in the constructor call.",
        "hint": "Use empty angle brackets.",
        "code": "List<String> titles = new ArrayList____();"
      },
      {
        "id": "w9-02-b",
        "type": "single",
        "prompt": "What does new ArrayList() with no generic brackets create at this call site?",
        "answer": 2,
        "explanation": "Omitting the brackets produces raw Java compatibility syntax.",
        "hint": "The diamond token is entirely missing.",
        "options": [
          "An inferred List<String>",
          "A read-only list",
          "A raw type",
          "A primitive list"
        ]
      },
      {
        "id": "w9-02-c",
        "type": "multi",
        "prompt": "Which declarations infer or explicitly assign String elements?",
        "answer": [
          0,
          1,
          3
        ],
        "explanation": "The first and fourth have String target types; the second supplies String directly. A no-target diamond has no reason to infer String.",
        "hint": "Look for either an explicit element or a target context.",
        "options": [
          "List<String> names = Collections.emptyList();",
          "List<String> names = new ArrayList<>();",
          "var names = new ArrayList<>();",
          "var names = new ArrayList<String>();"
        ],
        "feedback": [
          "The List<String> assignment target lets Java infer String for emptyList.",
          "The left-hand declaration supplies the target element type String.",
          "This declaration supplies no target element type or constructor element, so Java infers Object.",
          "String is written as an explicit constructor type argument."
        ]
      },
      {
        "id": "w9-02-d",
        "type": "truefalse",
        "prompt": "The diamond syntax changes which elements the compiled ArrayList accepts compared with repeating matching explicit type arguments.",
        "answer": false,
        "explanation": "It is a compile-time type inference shorthand for suitable explicit arguments.",
        "hint": "Java is filling in the missing type information."
      },
      {
        "id": "w9-02-e",
        "type": "bug",
        "prompt": "A local variable uses var list = new ArrayList<>(). A String s = list.get(0) does not compile. Why?",
        "answer": 0,
        "explanation": "With no target and no constructor input, the successful inference is Object. It cannot assign an arbitrary Object to String.",
        "hint": "The following assignment cannot retroactively narrow the list's element type.",
        "options": [
          "It inferred Object elements and get returns Object",
          "get is unavailable on ArrayList",
          "var makes the list immutable"
        ]
      },
      {
        "id": "w9-02-f",
        "type": "scenario",
        "prompt": "When should you prefer List<String> notes = new ArrayList<>() to a raw ArrayList declaration?",
        "answer": 1,
        "explanation": "At declaration and use sites, generics document and enforce which values flow.",
        "hint": "Ask what callers should be able to rely on.",
        "options": [
          "When you want to hide every type from the compiler",
          "When all callers need a list of strings and you want Java to enforce that promise",
          "When the elements must be primitives"
        ]
      }
    ]
  },
  {
    "id": "w9-03",
    "week": 9,
    "title": "Generic methods and type scope",
    "concepts": [
      "generic method",
      "type variable scope"
    ],
    "source": "generics.pptx · deck slides 6–7 (combined 363–364)",
    "objective": "Declare a method's own type parameter before its return type.",
    "steps": [
      "An ordinary class can declare a generic method. The method advertises its type parameters before its return type, as in static <T> T first. The type variable belongs to that method only.",
      "The compiler can infer the variable from call inputs and a target assignment. Passing a List<String> to <T> T first(List<T> values) gives the call a String result.",
      "A static method on a generic class cannot use the surrounding class's instance type parameter. Declare a fresh parameter for the static method when it has its own generic contract."
    ],
    "example": {
      "code": "import java.util.List;\nclass Main {\n    static <T> T first(List<T> items) { return items.get(0); }\n    public static void main(String[] args) {\n        String item = first(List.of(\"index card\", \"folder\"));\n        System.out.println(item);\n    }\n}",
      "output": "index card",
      "note": "The method's T is inferred from the list argument and the assignment target."
    },
    "exercises": [
      {
        "id": "w9-03-a",
        "type": "blank",
        "prompt": "Declare the method-scoped type parameter T.",
        "answer": "<T>",
        "explanation": "A method's generic parameter list appears between the modifiers and return type.",
        "hint": "The first T is declared before the T that denotes the result.",
        "code": "static ____ T last(List<T> items) { return items.get(items.size() - 1); }"
      },
      {
        "id": "w9-03-b",
        "type": "single",
        "prompt": "Which code is valid as a generic method header?",
        "answer": 3,
        "explanation": "Declare the type parameter before the return type.",
        "hint": "The type variable must already be in scope when the return type is read.",
        "options": [
          "static T <T> first(List<T> items)",
          "static T first<>(List<T> items)",
          "static first<T> T(List<T> items)",
          "static <T> T first(List<T> items)"
        ]
      },
      {
        "id": "w9-03-c",
        "type": "truefalse",
        "prompt": "Two methods in one class may each independently declare a parameter named T.",
        "answer": true,
        "explanation": "Each declaration scopes its type variable to its own method.",
        "hint": "A name can be reused in disjoint scopes."
      },
      {
        "id": "w9-03-d",
        "type": "output",
        "prompt": "Predict the value printed after type inference.",
        "answer": "6",
        "explanation": "first obtains the first Integer, which is unboxed for multiplication.",
        "hint": "Use the first element of List.of.",
        "code": "System.out.println(first(List.of(2, 7, 8)) * 3);"
      },
      {
        "id": "w9-03-e",
        "type": "construct",
        "prompt": "Assemble the first line of a static generic method that returns one of its arguments.",
        "answer": [
          2,
          3,
          1,
          0
        ],
        "explanation": "The modifier precedes the type parameter declaration, then the result type and method signature.",
        "hint": "Declare T before naming the return type.",
        "options": [
          "pick(T a, T b) {",
          "T",
          "static",
          "<T>"
        ]
      },
      {
        "id": "w9-03-f",
        "type": "scenario",
        "prompt": "A generic Holder<E> needs a static helper callable for any argument type unrelated to any Holder. What should its declaration do?",
        "answer": 1,
        "explanation": "A static context has no instance type argument. The helper can introduce a separate type variable.",
        "hint": "Ask where a static method would obtain an instance-specific E.",
        "options": [
          "Use only raw Holder references",
          "Declare its own method type parameter",
          "Use E from a specific Holder instance without receiving one"
        ]
      }
    ]
  },
  {
    "id": "w9-04",
    "week": 9,
    "title": "Invariance and generic subtyping",
    "concepts": [
      "invariance",
      "generic inheritance"
    ],
    "source": "generics.pptx · deck slide 5 (combined 362)",
    "objective": "Predict which assignments are safe when type arguments or container implementations differ.",
    "steps": [
      "Integer is a subtype of Number. A List<Number> can therefore store Integer and Double values. This element relationship does not make List<Integer> a subtype of List<Number>.",
      "If the assignment were allowed, another caller could add a Double through the List<Number> view. Later reads through List<Integer> would break their guarantee. Java prevents the assignment.",
      "Generic inheritance still works when the parameter stays consistent. An ArrayList<String> implements List<String>, which extends Collection<String>. Changing the container type is separate from changing the element type."
    ],
    "example": {
      "code": "import java.util.ArrayList;\nimport java.util.List;\nclass Main {\n    public static void main(String[] args) {\n        List<Number> measures = new ArrayList<>();\n        measures.add(2);\n        measures.add(2.5);\n        System.out.println(measures.get(1).doubleValue());\n    }\n}",
      "output": "2.5",
      "note": "The list's declared Number type permits a mixture of numeric reference types."
    },
    "exercises": [
      {
        "id": "w9-04-a",
        "type": "multi",
        "prompt": "Which assignments are accepted?",
        "answer": [
          0,
          1
        ],
        "explanation": "The implementing class can change while keeping its element type. The two mixed arguments would break the promises made by the target.",
        "hint": "Compare the type argument on both sides.",
        "options": [
          "Collection<Double> c = new ArrayList<Double>();",
          "List<Number> a = new ArrayList<Number>();",
          "List<Integer> b = new ArrayList<Number>();",
          "List<Number> d = new ArrayList<Integer>();"
        ],
        "feedback": [
          "ArrayList<Double> implements List<Double>, a subtype of Collection<Double>.",
          "ArrayList<Number> implements List<Number> directly.",
          "A list of all Numbers cannot promise Integer on reads.",
          "A collection of Double cannot accept all Number values."
        ]
      },
      {
        "id": "w9-04-b",
        "type": "truefalse",
        "prompt": "Any List<Integer> can be assigned directly to a List<Number> reference because Integer extends Number.",
        "answer": false,
        "explanation": "Java's generic arguments are invariant unless a wildcard or another suitable abstraction is used.",
        "hint": "What could a caller add using the List<Number> reference?"
      },
      {
        "id": "w9-04-c",
        "type": "blank",
        "prompt": "Keep the element parameter unchanged while choosing ArrayList as the implementation.",
        "answer": "String",
        "explanation": "An ArrayList<String> implements List<String> with the same element type.",
        "hint": "Keep the arguments on either side consistent.",
        "code": "List<String> rooms = new ArrayList<____>();"
      },
      {
        "id": "w9-04-d",
        "type": "bug",
        "prompt": "Identify the assignment that the compiler rejects.",
        "answer": 2,
        "explanation": "A particular Double is a Number, but the container assignment would imply permission to add non-Double values.",
        "hint": "Separate the type of one value from the type of the whole list.",
        "options": [
          "Number value = Integer.valueOf(2);",
          "List<String> a = new ArrayList<String>();",
          "List<Number> b = new ArrayList<Double>();"
        ]
      },
      {
        "id": "w9-04-e",
        "type": "diagram",
        "prompt": "Which value could this hypothetical alias add through numbers that would violate the promise made by integers?",
        "answer": 0,
        "explanation": "A List<Number> variable allows adding Double, which would pollute the aliased list of Integer.",
        "hint": "Which numeric wrapper is not Integer?",
        "options": [
          "A Double value",
          "An Integer value",
          "A new List<Integer> stored in an unrelated variable"
        ],
        "diagram": "integers : List<Integer> ──→ [3, 7]\nnumbers : List<Number>  ──→ same list (hypothetical)"
      },
      {
        "id": "w9-04-f",
        "type": "scenario",
        "prompt": "You need one argument type for lists of Integer or Double, without adding anything. Which contract fits?",
        "answer": 0,
        "explanation": "An upper wildcard accepts a list of an unknown Number subtype while limiting safe writes.",
        "hint": "This argument supplies values to read as Number.",
        "options": [
          "List<? extends Number>",
          "List<Number>",
          "List<Integer>"
        ]
      }
    ]
  },
  {
    "id": "w9-05",
    "week": 9,
    "title": "Bounds and natural ordering",
    "concepts": [
      "bounded type parameter",
      "comparable"
    ],
    "source": "generics.pptx · deck slides 8–9 (combined 365–366)",
    "objective": "Constrain a generic type to the operations a method needs.",
    "steps": [
      "An upper bound has the form T extends Number. Inside the generic method, the compiler knows that T supports Number's methods. This also rejects non-numeric arguments that the method cannot use.",
      "The keyword extends names a bound even when the bound is an interface. T extends Comparable<T> requires values that can be compared with others of the same type. A negative, zero or positive compareTo result indicates the relation.",
      "Converting with intValue may truncate a fractional Number. Pick the conversion that preserves the information needed. For a more flexible natural order, T extends Comparable<? super T> also allows inherited comparison."
    ],
    "example": {
      "code": "class Main {\n    static <T extends Number> double magnitude(T n) {\n        return Math.abs(n.doubleValue());\n    }\n    static <T extends Comparable<T>> T earlier(T a, T b) {\n        return a.compareTo(b) <= 0 ? a : b;\n    }\n    public static void main(String[] args) {\n        System.out.println(magnitude(-3.5));\n        System.out.println(earlier(\"ivy\", \"fern\"));\n    }\n}",
      "output": "3.5\nfern",
      "note": "The numeric bound permits doubleValue, and the comparable bound permits a normal lexical comparison of strings."
    },
    "exercises": [
      {
        "id": "w9-05-a",
        "type": "blank",
        "prompt": "Limit the generic parameter to types that provide the Number API.",
        "answer": "extends",
        "explanation": "The keyword extends declares an upper bound.",
        "hint": "The same keyword is used for both class and interface bounds.",
        "code": "static <T ____ Number> int whole(T n) { return n.intValue(); }"
      },
      {
        "id": "w9-05-b",
        "type": "single",
        "prompt": "Which numeric example keeps the fractional part when converted for magnitude?",
        "answer": 2,
        "explanation": "doubleValue provides a floating-point representation. The integral conversions drop the fraction.",
        "hint": "Choose a return type that can hold 0.5.",
        "options": [
          "n.intValue()",
          "n.byteValue()",
          "n.doubleValue()",
          "n.shortValue()"
        ]
      },
      {
        "id": "w9-05-c",
        "type": "multi",
        "prompt": "Which types satisfy T extends Number in these examples?",
        "answer": [
          1,
          3
        ],
        "explanation": "Integer and Double are subclasses of Number. String and Boolean are not.",
        "hint": "Choose reference wrapper classes for numeric types.",
        "options": [
          "Boolean",
          "Double",
          "String",
          "Integer"
        ],
        "feedback": [
          "Boolean wraps boolean and does not extend Number.",
          "Double is a subtype of Number.",
          "String is not a numeric wrapper.",
          "Integer is a subtype of Number."
        ]
      },
      {
        "id": "w9-05-d",
        "type": "truefalse",
        "prompt": "The syntax T implements Comparable<T> is the way to express an interface bound in a method.",
        "answer": false,
        "explanation": "Java's generic bound syntax uses extends for both classes and interfaces.",
        "hint": "Do not copy the class declaration keyword into the generic parameter list."
      },
      {
        "id": "w9-05-e",
        "type": "output",
        "prompt": "With earlier as defined in the lesson, predict the returned value.",
        "answer": "jade",
        "explanation": "Lexicographic String comparison orders jade before lime. The method selects the smaller argument by compareTo.",
        "hint": "Compare the two initial letters.",
        "code": "System.out.println(earlier(\"jade\", \"lime\"));"
      },
      {
        "id": "w9-05-f",
        "type": "scenario",
        "prompt": "A reusable sorted container needs to compare elements in their natural order. Which bound expresses that contract?",
        "answer": 2,
        "explanation": "Comparable supplies compareTo with a useful input type. Object and Runnable provide no ordering operation.",
        "hint": "Name the interface that describes natural ordering.",
        "options": [
          "T extends Runnable",
          "T extends Object",
          "T extends Comparable<T>"
        ]
      }
    ]
  },
  {
    "id": "w9-06",
    "week": 9,
    "title": "Reading wildcard producers",
    "concepts": [
      "upper wildcard",
      "unbounded wildcard"
    ],
    "source": "generics.pptx · deck slides 10–11 (combined 367–368)",
    "objective": "Read an unknown generic type through its upper bound.",
    "steps": [
      "List<? extends Number> means a list of one unknown type that is Number or a subtype. Even without knowing whether its elements are Integer or Double, you can safely read them as Number.",
      "An ordinary Number cannot be safely added to that reference. If the actual list accepts only Double, adding an Integer through the upper-bounded reference would violate its element contract.",
      "List<?> puts no useful element bound beyond Object. Use it for size, iteration as Object, or operations independent of the element type. An upper bound restricts what can be added, not every mutation supported by the list."
    ],
    "example": {
      "code": "import java.util.List;\nclass Main {\n    static double sum(List<? extends Number> readings) {\n        double total = 0;\n        for (Number reading : readings) total += reading.doubleValue();\n        return total;\n    }\n    public static void main(String[] args) {\n        System.out.println(sum(List.of(1.25, 2.25)));\n    }\n}",
      "output": "3.5",
      "note": "A single method can sum a list of Double or Integer elements by reading through Number's API."
    },
    "exercises": [
      {
        "id": "w9-06-a",
        "type": "single",
        "prompt": "What element type can be read directly from List<? extends Number>?",
        "answer": 3,
        "explanation": "Every actual element type permitted by the bound is assignable to Number.",
        "hint": "Use the declared upper bound rather than guessing a subtype.",
        "options": [
          "Double without a cast",
          "Integer without a cast",
          "Only String",
          "Number"
        ]
      },
      {
        "id": "w9-06-b",
        "type": "blank",
        "prompt": "Accept a producer of values that are at least as specific as Number.",
        "answer": "? extends Number",
        "explanation": "The upper wildcard makes different Number lists acceptable as inputs.",
        "hint": "Use a wildcard with Number as its upper bound.",
        "code": "double sum(List<____> values) {\n    double result = 0;\n    for (Number item : values) result += item.doubleValue();\n    return result;\n}"
      },
      {
        "id": "w9-06-c",
        "type": "multi",
        "prompt": "Which calls are accepted for a method taking List<? extends Number>?",
        "answer": [
          0,
          2,
          3
        ],
        "explanation": "Those lists have numeric element types. String elements do not satisfy the bound.",
        "hint": "Check whether all list view elements can be read as Number.",
        "options": [
          "sum(new ArrayList<Number>())",
          "sum(List.of(\"1\", \"2\"))",
          "sum(List.of(1, 2))",
          "sum(List.of(1.0, 2.0))"
        ],
        "feedback": [
          "The bound accepts Number itself as well as its subtypes.",
          "Strings do not meet the Number bound.",
          "A list of Integer elements can be read through Number.",
          "A list of Double elements can also be read through Number."
        ]
      },
      {
        "id": "w9-06-d",
        "type": "truefalse",
        "prompt": "List<?> and List<Object> describe exactly the same assignments.",
        "answer": false,
        "explanation": "List<?> can refer to any parameterised list. List<Object> has a particular element contract that accepts arbitrary Objects.",
        "hint": "An unknown type is different from choosing Object explicitly."
      },
      {
        "id": "w9-06-e",
        "type": "bug",
        "prompt": "Which operation on List<? extends Number> readings would fail to compile?",
        "answer": 2,
        "explanation": "The actual list may require a Number subtype other than Integer.",
        "hint": "A safe read guarantee does not make one write valid.",
        "options": [
          "Number first = readings.get(0);",
          "int size = readings.size();",
          "readings.add(Integer.valueOf(4));"
        ]
      },
      {
        "id": "w9-06-f",
        "type": "scenario",
        "prompt": "A helper will report the size of lists containing any element type. Which signature is most direct?",
        "answer": 0,
        "explanation": "The method does not need to know the element type, and an unbounded wildcard accepts each list.",
        "hint": "What is the weakest element contract that supports size?",
        "options": [
          "size(List<?> items)",
          "size(List<Integer> items)",
          "size(List<Object> items)"
        ]
      }
    ]
  },
  {
    "id": "w9-07",
    "week": 9,
    "title": "Writing to wildcard consumers",
    "concepts": [
      "lower wildcard",
      "producer",
      "consumer"
    ],
    "source": "generics.pptx · deck slides 10–12 (combined 367–369)",
    "objective": "Connect a producer and a consumer with a shared type variable.",
    "steps": [
      "List<? super Integer> accepts lists whose element type is Integer or a supertype. Add an Integer safely because each eligible element type accepts it. When reading, the compiler guarantees only Object.",
      "Use extends for a source that produces T and super for a destination that consumes T. Giving the method its own T relates the two parameters without forcing the containers to have exactly the same generic argument.",
      "For a method that consumes and produces values of one precise type, a plain named argument such as List<T> is often clearer. Prefer specific return types so the caller need not reason about a wildcard unnecessarily."
    ],
    "example": {
      "code": "import java.util.ArrayList;\nimport java.util.List;\nclass Main {\n    static <T> void copy(List<? extends T> source, List<? super T> target) {\n        for (T value : source) target.add(value);\n    }\n    public static void main(String[] args) {\n        List<Number> store = new ArrayList<>();\n        copy(List.of(4, 6), store);\n        System.out.println(store.get(0));\n    }\n}",
      "output": "4",
      "note": "A Number list can safely receive Integers from a more specific source."
    },
    "exercises": [
      {
        "id": "w9-07-a",
        "type": "blank",
        "prompt": "Allow the caller to supply either a List<Integer> or a mutable List<Number> for integer scores.",
        "answer": "? super Integer",
        "explanation": "A lower bound describes lists that can consume Integer values.",
        "hint": "The argument must accept Number as well as Integer.",
        "code": "void log(List<____> scores) { scores.add(3); }"
      },
      {
        "id": "w9-07-b",
        "type": "single",
        "prompt": "What type is always safe when reading an item from List<? super Integer>?",
        "answer": 0,
        "explanation": "The unknown actual type can be Object, so narrower types need additional evidence.",
        "hint": "Pick the broadest reference type.",
        "options": [
          "Object",
          "Number",
          "Integer",
          "Double"
        ]
      },
      {
        "id": "w9-07-c",
        "type": "multi",
        "prompt": "Which destinations match List<? super Integer>?",
        "answer": [
          0,
          1,
          2
        ],
        "explanation": "Integer, Number and Object can all hold an Integer. Double is a different numeric wrapper.",
        "hint": "Can this destination store Integer directly?",
        "options": [
          "ArrayList<Integer>",
          "ArrayList<Number>",
          "ArrayList<Object>",
          "ArrayList<Double>"
        ],
        "feedback": [
          "An Integer list accepts Integer directly.",
          "A Number list can hold Integer values.",
          "Object is a supertype of Integer and allows that insertion.",
          "Double is not a supertype of Integer."
        ]
      },
      {
        "id": "w9-07-d",
        "type": "truefalse",
        "prompt": "A List<? super Integer> reference guarantees that add will succeed even if the underlying list is immutable.",
        "answer": false,
        "explanation": "The generic bound proves type compatibility. Mutation support is a separate runtime API contract.",
        "hint": "Think of the list returned from List.of."
      },
      {
        "id": "w9-07-e",
        "type": "construct",
        "prompt": "Assemble a signature that copies compatible values without narrowing the destination element type.",
        "answer": [
          1,
          2,
          0
        ],
        "explanation": "The source produces T and the destination consumes T. Both share the method's T.",
        "hint": "Build the declaration first, then place the input before the output.",
        "options": [
          "List<? super T> sink)",
          "static <T> void copy(",
          "List<? extends T> source,"
        ]
      },
      {
        "id": "w9-07-f",
        "type": "scenario",
        "prompt": "An in-place generic method must read a selected element as T and write another T. What is the simplest argument type?",
        "answer": 1,
        "explanation": "A plain List<T> supports both operations with the exact same type contract.",
        "hint": "The parameter both produces and consumes T.",
        "options": [
          "List<? super T>",
          "List<T>",
          "List<? extends T>"
        ]
      }
    ]
  },
  {
    "id": "w9-08",
    "week": 9,
    "title": "Erasure and runtime limits",
    "concepts": [
      "type erasure",
      "reifiable type",
      "wrappers"
    ],
    "source": "generics.pptx · deck slide 13 (combined 370)",
    "objective": "Diagnose generic syntax that needs type information Java does not retain at runtime.",
    "steps": [
      "Java enforces generic restrictions at compile time. At runtime, a generic list object does not carry a separate class identity for List<String> versus List<Integer>. This is a consequence of type erasure.",
      "Use instanceof List<?> to test whether an arbitrary object is a List, then check individual elements if their types matter. Do not try instanceof List<String> on an arbitrary Object. Overloads that differ only by erased generic arguments also clash.",
      "Type parameters require reference types, so use Integer rather than int. Java cannot directly construct new T(), create new List<String>[10], declare a static field of the class's T, or make a generic exception type. Pass a factory for construction or use nested lists for storage."
    ],
    "example": {
      "code": "import java.util.List;\nclass Main {\n    public static void main(String[] args) {\n        Object status = List.of(1, 2);\n        System.out.println(status instanceof List<?>);\n    }\n}",
      "output": "true",
      "note": "The wildcard runtime test checks the container class. It does not assert an element type."
    },
    "exercises": [
      {
        "id": "w9-08-a",
        "type": "single",
        "prompt": "Which test is valid when value has static type Object?",
        "answer": 3,
        "explanation": "The unbounded wildcard does not ask the JVM to confirm a particular erased argument.",
        "hint": "Test whether it is a list rather than whether it is a list of strings.",
        "options": [
          "value instanceof List<String>",
          "value instanceof List<int>",
          "value instanceof T with unconstrained T",
          "value instanceof List<?>"
        ]
      },
      {
        "id": "w9-08-b",
        "type": "multi",
        "prompt": "Which are rejected by generic restrictions?",
        "answer": [
          0,
          1,
          2
        ],
        "explanation": "Runtime construction, primitive arguments and class-wide use of an instance type parameter are restricted. Integer is a valid wrapper.",
        "hint": "Check which forms require unavailable type data.",
        "options": [
          "List<int>",
          "A class static field of the class's T",
          "new T()",
          "List<Integer>"
        ],
        "feedback": [
          "The primitive int cannot be a generic argument.",
          "A static field belongs to the class and cannot vary by its instance type parameter.",
          "A generic type variable does not make a concrete constructor available.",
          "The Integer wrapper is a valid reference type argument."
        ]
      },
      {
        "id": "w9-08-c",
        "type": "blank",
        "prompt": "Use a reference wrapper in this collection declaration.",
        "answer": "Integer",
        "explanation": "Generic parameters use reference types, and Integer is the wrapper for int.",
        "hint": "Capitalise the wrapper's name.",
        "code": "List<____> scores = List.of(1, 3);"
      },
      {
        "id": "w9-08-d",
        "type": "truefalse",
        "prompt": "void open(List<String> a) and void open(List<Integer> a) can ordinarily coexist as overloads because their erased signatures differ.",
        "answer": false,
        "explanation": "Both erase to a method taking List, so their erased signatures clash.",
        "hint": "Remove the type arguments and compare again."
      },
      {
        "id": "w9-08-e",
        "type": "bug",
        "prompt": "Which expression is illegal as written?",
        "answer": 1,
        "explanation": "Java cannot make arrays whose component is this non-reifiable parameterised type.",
        "hint": "Array element type checks happen at runtime.",
        "options": [
          "new ArrayList<List<String>>()",
          "new List<String>[10]",
          "value instanceof List<?>"
        ]
      },
      {
        "id": "w9-08-f",
        "type": "scenario",
        "prompt": "A generic cache must create a new T when a key misses. How can callers supply the missing construction behaviour?",
        "answer": 0,
        "explanation": "A typed factory constructs a concrete instance at the call site and returns it through the known contract.",
        "hint": "Let code that knows the constructor supply it.",
        "options": [
          "Pass a Supplier<T> such as Badge::new",
          "Cast a new Object to T and assume its type",
          "Use new T() inside the generic class"
        ]
      }
    ]
  },
  {
    "id": "w9-09",
    "week": 9,
    "title": "Lambda target and syntax",
    "concepts": [
      "lambda",
      "functional interface",
      "arity"
    ],
    "source": "Lambda Expressions.pptx · deck slides 1–4 (combined 371–374)",
    "objective": "Match a lambda's parameter count and result to a single abstract method.",
    "steps": [
      "A functional interface describes one abstract operation. A lambda is concise syntax for supplying that operation at a particular use site. The target interface tells Java what the parameters and result must be.",
      "Separate parameters and body with ->. A single inferred parameter can omit parentheses. A two-parameter lambda needs parentheses. An expression body supplies its value directly; a block with a value-producing target needs an appropriate return.",
      "Do not expect the lambda to run when it is registered as a listener. The event source stores the behaviour and invokes it later. A lambda can also have a void target, such as ActionListener."
    ],
    "example": {
      "code": "class Main {\n    @FunctionalInterface\n    interface Shift { int apply(int value); }\n    public static void main(String[] args) {\n        Shift offset = x -> x + 7;\n        System.out.println(offset.apply(5));\n    }\n}",
      "output": "12",
      "note": "The target says that Shift accepts and returns int, so offset describes one integer transformation."
    },
    "exercises": [
      {
        "id": "w9-09-a",
        "type": "blank",
        "prompt": "Separate the lambda parameter from its expression body.",
        "answer": "->",
        "explanation": "The Java arrow token connects the declared parameter to behaviour.",
        "hint": "Use a hyphen followed by a greater-than sign.",
        "code": "IntUnaryOperator doubleIt = value ____ value * 2;"
      },
      {
        "id": "w9-09-b",
        "type": "single",
        "prompt": "Which expression meets a two-int-argument int-returning interface?",
        "answer": 3,
        "explanation": "Two parameters need parentheses, and the expression body produces an int.",
        "hint": "Check parameter count and how the result is returned.",
        "options": [
          "() -> 0",
          "a, b -> a + b",
          "(a, b) -> { a + b; }",
          "(a, b) -> a + b"
        ]
      },
      {
        "id": "w9-09-c",
        "type": "truefalse",
        "prompt": "A functional interface can have a default helper method in addition to its single abstract operation.",
        "answer": true,
        "explanation": "Default and static methods do not add unimplemented contracts for lambda purposes.",
        "hint": "Count only its relevant abstract methods."
      },
      {
        "id": "w9-09-d",
        "type": "output",
        "prompt": "Predict what applyAsInt returns.",
        "answer": "8",
        "explanation": "The lambda adds five to the input 3 and supplies the sum as its implicit result.",
        "hint": "Substitute the argument into the expression body.",
        "code": "IntUnaryOperator f = x -> x + 5;\nSystem.out.println(f.applyAsInt(3));"
      },
      {
        "id": "w9-09-e",
        "type": "fix",
        "prompt": "Edit the initializer so the block body explicitly returns twice n. Keep the declaration.",
        "answer": "IntUnaryOperator twice = n -> { return n * 2; };",
        "explanation": "A value-returning block needs return on its normal completion paths.",
        "hint": "Place the return statement inside the braces.",
        "code": "IntUnaryOperator twice = n -> { n * 2; };",
        "equivalent": [
          "IntUnaryOperator twice = (n) -> { return n * 2; };",
          "IntUnaryOperator twice = n -> { return 2 * n; };"
        ]
      },
      {
        "id": "w9-09-f",
        "type": "scenario",
        "prompt": "A button receives an ActionListener lambda. When does the lambda print its message?",
        "answer": 0,
        "explanation": "Registration stores the callback. An appropriate event later invokes it.",
        "hint": "Distinguish supplying behaviour from applying it.",
        "options": [
          "When the registered listener receives an action event",
          "At the declaration regardless of events",
          "When Java infers the lambda's type"
        ]
      }
    ]
  },
  {
    "id": "w9-10",
    "week": 9,
    "title": "Filter and visit through behaviour",
    "concepts": [
      "predicate",
      "consumer",
      "forEach"
    ],
    "source": "Lambda Expressions.pptx · deck slides 5–6 (combined 375–376)",
    "objective": "Use a predicate to choose values and a consumer to receive a selected value.",
    "steps": [
      "A Predicate<T> tests a value and returns boolean. A filtering operation passes each element to the predicate and keeps those that satisfy it. Keep the rule focused on deciding whether one element belongs.",
      "A Consumer<T> accepts an input and has no result. forEach uses it to act on each element. Printing an item is a common consumer. A transformation that must return a new value needs a different interface, such as Function.",
      "Filtering a stream does not normally mutate the original list. Be explicit about which step computes a new collection, which step visits it and which steps perform side effects."
    ],
    "example": {
      "code": "import java.util.List;\nclass Main {\n    public static void main(String[] args) {\n        List.of(\"bus\", \"train\", \"bike\").stream()\n            .filter(word -> word.startsWith(\"b\"))\n            .forEach(System.out::println);\n    }\n}",
      "output": "bus\nbike",
      "note": "The predicate selects words beginning with b and the consumer prints them in visit order."
    },
    "exercises": [
      {
        "id": "w9-10-a",
        "type": "match",
        "prompt": "Match each functional interface to a job.",
        "answer": [
          1,
          0,
          2
        ],
        "explanation": "A predicate yields a boolean, a consumer yields no result, and a function transforms a value.",
        "hint": "Identify the output contract of each job.",
        "options": [
          "Consumer<String>",
          "Predicate<String>",
          "Function<String, Integer>"
        ],
        "pairs": [
          "Test whether a name is empty",
          "Print each accepted name",
          "Convert a name to its length"
        ]
      },
      {
        "id": "w9-10-b",
        "type": "blank",
        "prompt": "Keep the even values in this pipeline.",
        "answer": "n % 2 == 0",
        "explanation": "Modulo 2 yields zero for an even integer. The boolean result drives filtering.",
        "hint": "Test the remainder when dividing by two.",
        "code": "scores.stream().filter(n -> ____);",
        "equivalent": [
          "0 == n % 2"
        ]
      },
      {
        "id": "w9-10-c",
        "type": "truefalse",
        "prompt": "Consumer<T>.accept returns a value that forEach collects into a new list.",
        "answer": false,
        "explanation": "accept is void. forEach visits values for side effects instead of collecting return values.",
        "hint": "Check the interface's return type."
      },
      {
        "id": "w9-10-d",
        "type": "trace",
        "prompt": "After the third input, which items has the ordered consumer printed?",
        "answer": 1,
        "explanation": "The predicate keeps the first and third inputs. train does not match.",
        "hint": "Check startsWith on each input in order.",
        "options": [
          "bus only",
          "bus, then bike",
          "train, then bike"
        ],
        "steps": [
          {
            "label": "Read bus",
            "state": "match",
            "output": "bus"
          },
          {
            "label": "Read train",
            "state": "no match"
          },
          {
            "label": "Read bike",
            "state": "match"
          }
        ]
      },
      {
        "id": "w9-10-e",
        "type": "output",
        "prompt": "Predict the count of values kept by the filter.",
        "answer": "2",
        "explanation": "Only 9 and 12 are strictly greater than 8.",
        "hint": "Take the predicate literally, including the boundary.",
        "code": "long n = List.of(2, 8, 9, 12).stream().filter(x -> x > 8).count();\nSystem.out.println(n);"
      },
      {
        "id": "w9-10-f",
        "type": "scenario",
        "prompt": "You need a list of name lengths while leaving names unchanged. What should you use?",
        "answer": 0,
        "explanation": "map performs a transformation rather than discarding a result or expecting boolean.",
        "hint": "Evaluate the role of the desired return value.",
        "options": [
          "A transformation such as map(String::length), then collect the result",
          "A predicate that returns an integer",
          "A forEach that ignores each result"
        ]
      }
    ]
  },
  {
    "id": "w9-11",
    "week": 9,
    "title": "Sorting through a comparator",
    "concepts": [
      "comparator",
      "stable sorting",
      "named behaviour"
    ],
    "source": "Lambda Expressions.pptx · deck slides 5 and 7 (combined 375, 377)",
    "objective": "Supply a reliable external comparison rule and trace ties.",
    "steps": [
      "A Comparator<T> supplies an ordering independent of the class's natural order. Its compare method takes two arguments and returns a negative number for before, zero for equivalent order, or a positive number for after.",
      "Use Integer.compare or comparingInt for primitive keys. Subtracting two keys can overflow and report the wrong sign, so avoid the subtraction shortcut. Combine comparators if you need a deterministic tie-breaker.",
      "Java's List.sort is stable. Two equal keys retain their relative order unless a tie-breaker distinguishes them. A short lambda suits an obvious rule, while a named method can make complex rules easier to test."
    ],
    "example": {
      "code": "import java.util.ArrayList;\nimport java.util.List;\nclass Main {\n    public static void main(String[] args) {\n        List<String> names = new ArrayList<>(List.of(\"finch\", \"ox\", \"owl\", \"fox\"));\n        names.sort((a, b) -> Integer.compare(a.length(), b.length()));\n        System.out.println(String.join(\",\", names));\n    }\n}",
      "output": "ox,owl,fox,finch",
      "note": "The lambda compares lengths. Owl and fox have equal length, so the stable sort preserves their original order."
    },
    "exercises": [
      {
        "id": "w9-11-a",
        "type": "single",
        "prompt": "What does a negative result of compare(a, b) usually mean for an ascending sort?",
        "answer": 2,
        "explanation": "The comparator contract uses the sign to identify the relative order.",
        "hint": "Interpret a negative value as less than zero.",
        "options": [
          "a should follow b",
          "The values must be identical objects",
          "a should precede b",
          "The comparator must retry"
        ]
      },
      {
        "id": "w9-11-b",
        "type": "blank",
        "prompt": "Compare two integer priorities without overflowing from subtraction.",
        "answer": "Integer.compare",
        "explanation": "Integer.compare determines the sign of the relation without subtracting the operands.",
        "hint": "Use the wrapper type's comparison helper.",
        "code": "Comparator<Task> byPriority = (a, b) -> ____(a.priority(), b.priority());"
      },
      {
        "id": "w9-11-c",
        "type": "truefalse",
        "prompt": "A stable sort preserves the input order among elements for which the comparator returns zero.",
        "answer": true,
        "explanation": "Equal-order elements retain their encounter order in List.sort.",
        "hint": "Stable refers to the order of ties."
      },
      {
        "id": "w9-11-d",
        "type": "output",
        "prompt": "Predict the order after sorting by length only.",
        "answer": "ant,elk,goat",
        "explanation": "ant and elk tie on length and therefore retain their relative positions.",
        "hint": "Order by length before considering alphabetical differences.",
        "code": "List<String> names = new ArrayList<>(List.of(\"ant\", \"goat\", \"elk\"));\nnames.sort(Comparator.comparingInt(String::length));\nSystem.out.println(String.join(\",\", names));"
      },
      {
        "id": "w9-11-e",
        "type": "bug",
        "prompt": "Which comparator can give the wrong sign near the limits of int?",
        "answer": 2,
        "explanation": "Subtraction may overflow when the keys have extreme values.",
        "hint": "A correct result only needs a sign, not a numeric distance.",
        "options": [
          "(a, b) -> Integer.compare(a.size(), b.size())",
          "Comparator.comparingInt(Task::size)",
          "(a, b) -> a.size() - b.size()"
        ]
      },
      {
        "id": "w9-11-f",
        "type": "scenario",
        "prompt": "Order tasks first by deadline and then by name if their deadlines match. Which strategy states the rule clearly?",
        "answer": 0,
        "explanation": "A comparator chain states the exact tie-breaker while preserving the primary ordering.",
        "hint": "Identify primary and secondary comparison keys explicitly.",
        "options": [
          "Compose the deadline comparator and thenComparing by name",
          "Call a comparison with a random result for ties",
          "Sort only by deadline and assume every input uses name order"
        ]
      }
    ]
  },
  {
    "id": "w9-12",
    "week": 9,
    "title": "Passing behaviour into an API",
    "concepts": [
      "strategy",
      "effectively final",
      "delayed invocation"
    ],
    "source": "Lambda Expressions.pptx · deck slides 7–8 (combined 377–378)",
    "objective": "Pass a typed operation as an argument and predict when it executes.",
    "steps": [
      "A method can receive a functional interface parameter to let its caller choose a policy. Its call site supplies a lambda and any other required arguments. The method decides when to invoke the behavior and with which data.",
      "A lambda may read a final or effectively final local variable. Changing that variable after capture prevents compilation. If the captured value is a reference, the object can still be mutable, so shared updates require their own reasoning.",
      "A lambda does not automatically create a thread or make a computation parallel. A straightforward API calls it on the current thread. A worker API may schedule it elsewhere; check that surrounding API's contract."
    ],
    "example": {
      "code": "import java.util.function.IntUnaryOperator;\nclass Main {\n    static int adjust(IntUnaryOperator policy, int points) {\n        return policy.applyAsInt(points);\n    }\n    public static void main(String[] args) {\n        int bonus = 3;\n        System.out.println(adjust(points -> points + bonus, 8));\n    }\n}",
      "output": "11",
      "note": "The local adjustment remains effectively final and is captured by the supplied pricing operation."
    },
    "exercises": [
      {
        "id": "w9-12-a",
        "type": "blank",
        "prompt": "Invoke the supplied integer operation with the base score.",
        "answer": "applyAsInt",
        "explanation": "IntUnaryOperator.applyAsInt supplies one int input and produces one int result.",
        "hint": "Use the named abstract operation of IntUnaryOperator.",
        "code": "return policy.____(baseScore);"
      },
      {
        "id": "w9-12-b",
        "type": "single",
        "prompt": "Which local can be captured directly?",
        "answer": 1,
        "explanation": "Effectively final locals may be captured without the final keyword.",
        "hint": "Look for an assignment that is never followed by reassignment.",
        "options": [
          "A new parameter of an unrelated callback",
          "A local assigned once and left unchanged",
          "A counter reassigned after lambda creation",
          "A variable only declared in a sibling method"
        ]
      },
      {
        "id": "w9-12-c",
        "type": "truefalse",
        "prompt": "Passing a lambda to a method guarantees that its body runs on a different thread.",
        "answer": false,
        "explanation": "The receiving method controls evaluation and scheduling. The lambda declaration does neither.",
        "hint": "Separate behaviour from the mechanism that executes it."
      },
      {
        "id": "w9-12-d",
        "type": "bug",
        "prompt": "Why does the reassignment break this lambda declaration?",
        "answer": 0,
        "explanation": "A captured local must be final or effectively final. The seed = 4 statement violates that rule.",
        "hint": "Check the later assignment to the captured name.",
        "options": [
          "seed is captured but ceases to be effectively final",
          "The arrow only works with reference inputs",
          "Integer addition is not permitted in lambda bodies"
        ],
        "code": "int seed = 1;\nIntUnaryOperator add = x -> x + seed;\nseed = 4;"
      },
      {
        "id": "w9-12-e",
        "type": "output",
        "prompt": "Predict the result for the supplied policy and input.",
        "answer": "9",
        "explanation": "The callee invokes the lambda for 6, and the lambda adds 3.",
        "hint": "Separate the behaviour argument from the amount argument.",
        "code": "System.out.println(adjust(n -> n + 3, 6));"
      },
      {
        "id": "w9-12-f",
        "type": "mixed",
        "prompt": "A generic report pipeline accepts many Number lists and lets callers choose which entries to include. Which combines the right contracts?",
        "answer": 2,
        "explanation": "The input can produce any Number subtype and the Predicate returns a decision for each Number read.",
        "hint": "Choose one abstraction to read broadly and one to return boolean.",
        "options": [
          "List<Double> input and Consumer<Integer> decision",
          "List<Number> input and void callback with no parameters",
          "List<? extends Number> input and Predicate<Number> decision"
        ]
      }
    ]
  }
];
