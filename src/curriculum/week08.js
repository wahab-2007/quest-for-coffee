export default [
  {
    "id": "w8-01",
    "week": 8,
    "title": "Processes, threads and overlapping work",
    "concepts": [
      "process",
      "thread",
      "concurrency",
      "Amdahl’s law"
    ],
    "source": "8_1_threads.pptx · deck slides 1–5 (combined 326–330)",
    "objective": "Explain what threads share and estimate how serial work limits speed-up.",
    "steps": [
      "A process owns a running program's resources and address space. Each thread has its own path of execution and stack. Threads in the same process can hold references to the same heap objects.",
      "Concurrency means tasks can make progress during overlapping time periods. A single CPU core can switch between them. Parallelism means work actually runs at the same instant. Amdahl’s law estimates an ideal speed-up of 1 / (p + (1 − p) / n) when proportion p is serial and the remaining work is split over n workers.",
      "Concurrency can keep a GUI responsive during slow I/O, but shared access introduces safety and progress problems. When a task owns its data, another thread cannot accidentally change that data through a shared reference."
    ],
    "example": {
      "code": "class Main {\n    public static void main(String[] args) throws InterruptedException {\n        StringBuilder notes = new StringBuilder(\"schedule\");\n        Thread caller = Thread.currentThread();\n        Thread worker = new Thread(() -> {\n            System.out.println(notes.toString().equals(\"schedule\"));\n            System.out.println(Thread.currentThread() != caller);\n        });\n        worker.start();\n        worker.join();\n    }\n}",
      "output": "true\ntrue",
      "note": "A worker accesses the same heap object through a reference while still being a distinct Thread."
    },
    "exercises": [
      {
        "id": "w8-01-a",
        "type": "single",
        "prompt": "Which resource can two Java threads in one process access in common?",
        "answer": 3,
        "explanation": "Threads can share a heap object while each keeps its own stack and instruction position.",
        "hint": "Separate object storage from call frames.",
        "options": [
          "Method-local stacks",
          "The exact same instruction pointer",
          "Thread identifiers",
          "A heap object referenced by both"
        ]
      },
      {
        "id": "w8-01-b",
        "type": "truefalse",
        "prompt": "A single CPU core can run concurrent tasks by switching between them.",
        "answer": true,
        "explanation": "Time slicing gives tasks overlapping progress even when they do not execute simultaneously.",
        "hint": "Concurrency and parallelism answer different questions."
      },
      {
        "id": "w8-01-c",
        "type": "match",
        "prompt": "Match each case to its classification.",
        "answer": [
          2,
          0,
          1
        ],
        "explanation": "Wrong shared data violates safety; tasks that cannot move forward violate liveness; simultaneous execution is parallel.",
        "hint": "Identify whether the problem concerns results or progress.",
        "options": [
          "Parallelism",
          "Safety failure",
          "Liveness failure"
        ],
        "pairs": [
          "A corrupted bank balance",
          "Workers never finish",
          "Two calculations run at the same instant"
        ]
      },
      {
        "id": "w8-01-d",
        "type": "blank",
        "prompt": "Get the Thread object for the code that is currently executing.",
        "answer": "currentThread",
        "explanation": "Thread.currentThread provides the executing thread.",
        "hint": "This method asks for the current one.",
        "code": "Thread worker = Thread.____();"
      },
      {
        "id": "w8-01-e",
        "type": "multi",
        "prompt": "When can concurrency be useful?",
        "answer": [
          0,
          3
        ],
        "explanation": "Overlapping independent tasks or I/O can help responsiveness. Shared updates and scheduling still need care.",
        "hint": "Pick concrete performance or responsiveness goals.",
        "options": [
          "Run independent tasks at overlapping times",
          "Guarantee an arbitrary shared counter is correct",
          "Eliminate scheduling uncertainty",
          "Keep a UI responsive during slow I/O"
        ],
        "feedback": [
          "Independent tasks may overlap execution or wait for different resources concurrently.",
          "A shared counter needs an additional correctness mechanism.",
          "Concurrent scheduling allows more legal interleavings.",
          "Moving blocking I/O off the interface thread lets it respond to input."
        ]
      },
      {
        "id": "w8-01-f",
        "type": "scenario",
        "prompt": "Half of a report must run serially. The other half splits perfectly among four workers. How much speed-up can Amdahl’s law predict at best?",
        "answer": 2,
        "explanation": "Relative time is 0.5 + 0.5 / 4 = 0.625, whose reciprocal is 1.6. Scheduling and coordination overhead can lower real speed-up.",
        "hint": "Only the parallel half gets divided by four.",
        "options": [
          "2×",
          "4×",
          "1.6×"
        ]
      }
    ]
  },
  {
    "id": "w8-02",
    "week": 8,
    "title": "Starting a task on a thread",
    "concepts": [
      "runnable",
      "thread start"
    ],
    "source": "8_1_threads.pptx · deck slides 5–6 (combined 330–331)",
    "objective": "Distinguish a Runnable from its executor and predict where direct run executes.",
    "steps": [
      "Runnable describes a task through its run method. A Thread can execute that task, and an executor can schedule the same kind of task. Keeping the task separate makes it easy to choose how to run it.",
      "Calling thread.start arranges for a new thread to invoke the task. Calling thread.run directly executes on the current caller, like any ordinary method call.",
      "Start a Thread instance only once. If a task must run again, create a new Thread or submit the task to an executor again rather than restarting a terminated instance."
    ],
    "example": {
      "code": "class Main {\n    public static void main(String[] args) throws InterruptedException {\n        Thread original = Thread.currentThread();\n        Runnable task = () -> System.out.println(Thread.currentThread() == original);\n        task.run();\n        Thread worker = new Thread(task);\n        worker.start();\n        worker.join();\n    }\n}",
      "output": "true\nfalse",
      "note": "The task first checks its caller when invoked directly, then checks it from a new thread."
    },
    "exercises": [
      {
        "id": "w8-02-a",
        "type": "single",
        "prompt": "Which operation asks the JVM to execute a Runnable on a new Thread instance?",
        "answer": 3,
        "explanation": "Thread.start schedules the new execution path that invokes run.",
        "hint": "Choose the method that starts the new thread rather than just calling task code.",
        "options": [
          "Calling join before constructing it",
          "Calling sleep in main",
          "Calling run on the Runnable",
          "Calling start on the Thread"
        ]
      },
      {
        "id": "w8-02-b",
        "type": "blank",
        "prompt": "Start this worker on its own thread.",
        "answer": "start",
        "explanation": "start begins the new thread. run would stay on the caller.",
        "hint": "This call initiates execution.",
        "code": "Thread worker = new Thread(task);\nworker.____();"
      },
      {
        "id": "w8-02-c",
        "type": "truefalse",
        "prompt": "A Runnable creates an operating system thread when it is instantiated.",
        "answer": false,
        "explanation": "Runnable specifies behaviour, and the caller decides how to execute it.",
        "hint": "Look for a scheduling operation after construction."
      },
      {
        "id": "w8-02-d",
        "type": "order",
        "prompt": "Arrange the statements to create, start, and wait for this worker.",
        "answer": [
          2,
          1,
          0
        ],
        "explanation": "Create the Thread, start it, then wait for its termination.",
        "hint": "Creation must come before any references to worker.",
        "options": [
          "worker.join();",
          "worker.start();",
          "Thread worker = new Thread(task);"
        ]
      },
      {
        "id": "w8-02-e",
        "type": "output",
        "prompt": "Predict the identity check printed by direct invocation.",
        "answer": "true",
        "explanation": "Calling run directly stays on the current caller. The captured caller and current thread are the same object.",
        "hint": "Look for a start call before deciding which thread will run.",
        "code": "Thread caller = Thread.currentThread();\nThread t = new Thread(() -> System.out.println(Thread.currentThread() == caller));\nt.run();"
      },
      {
        "id": "w8-02-f",
        "type": "bug",
        "prompt": "Which operation fails after a thread already ran to completion?",
        "answer": 1,
        "explanation": "A Thread cannot be started twice. Calling start on the completed instance throws IllegalThreadStateException.",
        "hint": "Identify which operation tries to reuse a single-use instance.",
        "options": [
          "Create a new Thread around the same reusable task",
          "Call worker.start() again on the old Thread",
          "Check worker.isAlive()"
        ]
      }
    ]
  },
  {
    "id": "w8-03",
    "week": 8,
    "title": "Cooperating with cancellation",
    "concepts": [
      "interrupt",
      "sleep",
      "cancellation"
    ],
    "source": "8_1_threads.pptx · deck slides 7–9 (combined 332–334)",
    "objective": "Use interruption to request cancellation and decide how a worker should respond.",
    "steps": [
      "Interrupt is a request, not a forced stop. A worker in Thread.sleep, join, or another interruptible blocking operation can respond through InterruptedException.",
      "A CPU-bound worker should check its interruption status between units of work. isInterrupted reads the status of a known thread. Thread.interrupted reads and clears the current thread's status.",
      "When a catch cannot finish cancellation at its layer, reassert interruption with Thread.currentThread().interrupt() or let the checked exception propagate. Do not use sleep to prove that another thread has finished or released a lock."
    ],
    "example": {
      "code": "class Main {\n    public static void main(String[] args) throws InterruptedException {\n        Thread worker = new Thread(() -> {\n            try {\n                Thread.sleep(60_000);\n            } catch (InterruptedException stop) {\n                System.out.println(\"cancelled\");\n            }\n        });\n        worker.start();\n        worker.interrupt();\n        worker.join();\n    }\n}",
      "output": "cancelled",
      "note": "The interrupt can arrive just before or during the sleep. Either way the checked exception ends the worker task."
    },
    "exercises": [
      {
        "id": "w8-03-a",
        "type": "blank",
        "prompt": "Set a cooperative cancellation request on the worker.",
        "answer": "interrupt",
        "explanation": "interrupt requests cancellation from the target worker.",
        "hint": "The request is made on that Thread object.",
        "code": "worker.____();"
      },
      {
        "id": "w8-03-b",
        "type": "single",
        "prompt": "Which operation reads a worker's status without clearing it?",
        "answer": 2,
        "explanation": "isInterrupted reads the target thread's flag. Thread.interrupted acts on the current thread and clears it.",
        "hint": "Look for the non-static enquiry that names the flag.",
        "options": [
          "worker.join()",
          "Thread.interrupted()",
          "worker.isInterrupted()",
          "Thread.sleep(1)"
        ]
      },
      {
        "id": "w8-03-c",
        "type": "multi",
        "prompt": "Which statements about Thread.sleep are true?",
        "answer": [
          0,
          2,
          3
        ],
        "explanation": "Sleep pauses the caller and can be interrupted. It does not surrender owned monitors.",
        "hint": "Consider timing and ownership independently.",
        "options": [
          "It pauses its caller",
          "It releases all monitors held by its caller",
          "It can throw InterruptedException",
          "Its duration is approximate"
        ],
        "feedback": [
          "Thread.sleep acts on the current thread.",
          "A sleeping thread still holds its monitors.",
          "An interrupt can cause InterruptedException.",
          "Scheduling and timer resolution affect the actual duration."
        ]
      },
      {
        "id": "w8-03-d",
        "type": "truefalse",
        "prompt": "Calling interrupt guarantees immediate termination even when worker code never checks interruption.",
        "answer": false,
        "explanation": "Interruption is cooperative. CPU-bound code must make checking part of its loop.",
        "hint": "Look for a place where worker code observes the request."
      },
      {
        "id": "w8-03-e",
        "type": "output",
        "prompt": "Predict the two values in a fresh thread running these statements.",
        "answer": "true\nfalse",
        "explanation": "The first call to interrupted observes and clears the flag. The second sees it clear.",
        "hint": "The static status method has a side effect.",
        "code": "Thread.currentThread().interrupt();\nSystem.out.println(Thread.interrupted());\nSystem.out.println(Thread.interrupted());"
      },
      {
        "id": "w8-03-f",
        "type": "fix",
        "prompt": "Edit the catch body so the outer task can observe the interrupted status. Keep the catch clause.",
        "answer": "catch (InterruptedException e) { Thread.currentThread().interrupt(); }",
        "explanation": "Reasserting the interrupt restores the flag after InterruptedException cleared it.",
        "hint": "Interrupt the current thread from its own catch block.",
        "code": "catch (InterruptedException e) { /* replace the body */ }"
      }
    ]
  },
  {
    "id": "w8-04",
    "week": 8,
    "title": "Waiting for thread completion",
    "concepts": [
      "join",
      "termination ordering"
    ],
    "source": "8_1_threads.pptx · deck slides 10–11 (combined 335–336)",
    "objective": "Use join for a real completion dependency and handle interruption of the waiting thread.",
    "steps": [
      "When a caller needs a worker's result, join waits for that worker to terminate. A successful untimed join supplies a visibility guarantee for what the worker wrote before termination.",
      "Joining a thread that has already terminated returns immediately. A timed join may return before termination, so test isAlive if completion matters after the timeout.",
      "Join interrupts the dependency chain only when the waiting thread receives an interrupt. If your caller catches that interruption, do not proceed as if the worker was proven finished."
    ],
    "example": {
      "code": "class Main {\n    public static void main(String[] args) throws InterruptedException {\n        int[] result = {0};\n        Thread worker = new Thread(() -> result[0] = 6 * 7);\n        worker.start();\n        worker.join();\n        System.out.println(result[0]);\n    }\n}",
      "output": "42",
      "note": "After join returns, the caller can safely read the result written by the worker."
    },
    "exercises": [
      {
        "id": "w8-04-a",
        "type": "blank",
        "prompt": "Wait until this worker terminates without choosing an arbitrary delay.",
        "answer": "join",
        "explanation": "A successful untimed join proves the target thread has terminated.",
        "hint": "Use the operation that waits for a thread, rather than sleeping the caller.",
        "code": "worker.start();\nworker.____();\nshowResult();"
      },
      {
        "id": "w8-04-b",
        "type": "truefalse",
        "prompt": "Thread.sleep(100) guarantees a quick worker has terminated.",
        "answer": false,
        "explanation": "Scheduling may delay the worker and sleep does not test its state.",
        "hint": "Time passing is different from observing a state transition."
      },
      {
        "id": "w8-04-c",
        "type": "single",
        "prompt": "Which thread receives InterruptedException when another thread interrupts a caller that is waiting inside join?",
        "answer": 0,
        "explanation": "The waiting caller receives the checked exception. The worker is not automatically stopped.",
        "hint": "The exception is thrown by the method the caller is executing.",
        "options": [
          "The joining caller",
          "Every thread in the process",
          "The garbage collector",
          "The joined worker"
        ]
      },
      {
        "id": "w8-04-d",
        "type": "output",
        "prompt": "Predict the value read after successful termination.",
        "answer": "15",
        "explanation": "The worker's write is visible following successful join.",
        "hint": "Look up the single assignment inside the worker.",
        "code": "int[] n = {3};\nThread t = new Thread(() -> n[0] *= 5);\nt.start();\nt.join();\nSystem.out.println(n[0]);"
      },
      {
        "id": "w8-04-e",
        "type": "bug",
        "prompt": "Why is showing the result unconditionally after join(10) unsafe?",
        "answer": 0,
        "explanation": "Timed join may return before termination. Check isAlive before consuming completion-dependent results.",
        "hint": "A timeout is an alternative reason for returning.",
        "options": [
          "The worker may still be alive after the timeout",
          "A timed join always writes zero",
          "The timeout prohibits worker execution"
        ]
      },
      {
        "id": "w8-04-f",
        "type": "scenario",
        "prompt": "The GUI needs a report eventually. Which waiting arrangement keeps it responsive?",
        "answer": 2,
        "explanation": "A background coordinator can wait without freezing the event dispatcher.",
        "hint": "Think about which thread is free to repaint.",
        "options": [
          "Loop on isAlive in the button listener",
          "Join in the render callback",
          "Wait on a background coordinator, then enqueue a result update"
        ]
      }
    ]
  },
  {
    "id": "w8-05",
    "week": 8,
    "title": "Tracing a lost update",
    "concepts": [
      "interleaving",
      "lost update"
    ],
    "source": "8_2_thread-interference.pptx · deck slides 1–4 and 9 (combined 337–340, 345)",
    "objective": "Trace counter updates that interleave into a wrong result.",
    "steps": [
      "An increment of shared mutable state has a read, calculation and write. Those parts can overlap another thread's read or write when there is no suitable coordination.",
      "Suppose A and B both read 10. Each calculates 11 and each stores 11. Two increment requests produced only one visible increment because neither read the other's write.",
      "Deterministic teaching traces use a stated schedule. Running an unsynchronised Java example cannot promise one particular outcome, even if one schedule is easy to demonstrate."
    ],
    "example": {
      "code": "class Main {\n    public static void main(String[] args) {\n        int shared = 10;\n        int savedA = shared;\n        int savedB = shared;\n        shared = savedA + 1;\n        shared = savedB + 1;\n        System.out.println(shared);\n    }\n}",
      "output": "11",
      "note": "The two saved local values explicitly model a particular interleaving, without depending on thread timing."
    },
    "exercises": [
      {
        "id": "w8-05-a",
        "type": "trace",
        "prompt": "Under the shown schedule, what value does B store?",
        "answer": 1,
        "explanation": "B adds one to its own saved 8, independent of A's write.",
        "hint": "Use B's saved value instead of whatever is in shared now.",
        "options": [
          "8",
          "9",
          "10"
        ],
        "steps": [
          {
            "label": "A reads",
            "state": "A = 8, shared = 8"
          },
          {
            "label": "B reads",
            "state": "A = 8, B = 8, shared = 8"
          },
          {
            "label": "A writes",
            "state": "A = 8, B = 8, shared = 9"
          },
          {
            "label": "B writes",
            "state": "B adds 1 to its saved value"
          }
        ]
      },
      {
        "id": "w8-05-b",
        "type": "single",
        "prompt": "Why does writing an int atomically still allow this bug?",
        "answer": 1,
        "explanation": "The separate read and write are not a single indivisible operation.",
        "hint": "Count the actions inside the expression.",
        "options": [
          "Integers always overflow when two threads exist",
          "The read and write can be interrupted by another operation between them",
          "Each thread stores a duplicate heap object",
          "A write itself prints extra output"
        ]
      },
      {
        "id": "w8-05-c",
        "type": "blank",
        "prompt": "This simulates A's write using its earlier saved read. Fill the missing variable.",
        "answer": "savedA",
        "explanation": "The simulation writes from A's old local copy rather than reading shared again.",
        "hint": "Use the value read by A.",
        "code": "int savedA = shared;\nint savedB = shared;\nshared = ____ + 1;"
      },
      {
        "id": "w8-05-d",
        "type": "multi",
        "prompt": "Which changes can make a standalone shared increment atomic?",
        "answer": [
          1,
          3
        ],
        "explanation": "Mutual exclusion or a genuine atomic read-modify-write fixes the lost update. Volatile alone does not.",
        "hint": "Look for protection spanning the read and write.",
        "options": [
          "Add a log statement after the update",
          "Acquire one shared monitor around the full update",
          "Mark int volatile and keep ++",
          "Use AtomicInteger.incrementAndGet()"
        ],
        "feedback": [
          "Logging may change timing without constraining the necessary interleaving.",
          "Using the same monitor on each update excludes other participants for the full operation.",
          "volatile alone cannot make a read-modify-write expression indivisible.",
          "incrementAndGet combines read, addition, and write as an atomic operation."
        ]
      },
      {
        "id": "w8-05-e",
        "type": "output",
        "prompt": "Predict the final store for this explicit schedule.",
        "answer": "18",
        "explanation": "B subtracts two from its original read of twenty, overwriting A's 25.",
        "hint": "Follow the values stored in a and b.",
        "code": "int shared = 20;\nint a = shared, b = shared;\nshared = a + 5;\nshared = b - 2;\nSystem.out.println(shared);"
      },
      {
        "id": "w8-05-f",
        "type": "scenario",
        "prompt": "A counter test passes 99 times with no lock. Which conclusion is valid?",
        "answer": 2,
        "explanation": "Testing samples schedules. A concurrency argument must cover the legal ones.",
        "hint": "One passing run cannot rule out another allowed interleaving.",
        "options": [
          "The counter is guaranteed correct",
          "A time delay must have made increment atomic",
          "The observed schedules did not expose an error every time"
        ]
      }
    ]
  },
  {
    "id": "w8-06",
    "week": 8,
    "title": "Visibility and happens-before",
    "concepts": [
      "happens-before",
      "volatile"
    ],
    "source": "8_2_thread-interference.pptx · deck slides 5 and 9 (combined 341, 345)",
    "objective": "Build a visibility argument using start, join, volatile, or a common lock.",
    "steps": [
      "Happens-before is a Java memory-model relation. If a write happens-before a read of the same variable and no competing write intervenes, the read must observe the published value.",
      "Actions before starting a thread happen-before its actions. Its actions happen-before another thread returns successfully from joining it. Releasing a monitor and later acquiring the same monitor can also publish state.",
      "A volatile flag can publish preceding writes to a reader that observes the flag. Volatile does not make check-then-act or ++ atomic. Pick operations that protect the entire invariant."
    ],
    "example": {
      "code": "class Main {\n    static int value;\n    public static void main(String[] args) throws InterruptedException {\n        value = 4;\n        Thread worker = new Thread(() -> value *= value);\n        worker.start();\n        worker.join();\n        System.out.println(value);\n    }\n}",
      "output": "16",
      "note": "The caller publishes 4 before start; the worker publishes 16 before join completes."
    },
    "exercises": [
      {
        "id": "w8-06-a",
        "type": "multi",
        "prompt": "Which actions can establish a suitable happens-before edge?",
        "answer": [
          0,
          1,
          2
        ],
        "explanation": "Start, join, and common monitor operations have specified ordering effects. Sleep does not.",
        "hint": "Choose documented memory-model edges.",
        "options": [
          "Write before Thread.start followed by the started thread's read",
          "Termination followed by a successful join on that same worker",
          "Release a monitor followed by acquisition of the same monitor",
          "Pause for a second in both threads"
        ],
        "feedback": [
          "The call to start safely publishes its earlier actions to the worker.",
          "Successful join establishes ordering from all actions of the finished thread.",
          "A release followed by acquisition of the same monitor establishes ordering.",
          "Sleep has no specified publication relationship."
        ]
      },
      {
        "id": "w8-06-b",
        "type": "blank",
        "prompt": "Make this standalone stop flag visible across threads.",
        "answer": "volatile",
        "explanation": "A volatile flag read observes the relevant published update.",
        "hint": "The modifier provides visibility, while keeping it an ordinary field.",
        "code": "private ____ boolean stop;"
      },
      {
        "id": "w8-06-c",
        "type": "truefalse",
        "prompt": "A volatile int guarantees count++ is atomic.",
        "answer": false,
        "explanation": "The expression still reads, adds and writes. Other threads can interleave between those steps.",
        "hint": "Distinguish visibility from compound atomicity."
      },
      {
        "id": "w8-06-d",
        "type": "single",
        "prompt": "What should a reading worker do before reading data published behind a flag?",
        "answer": 3,
        "explanation": "A read observing the volatile publication makes earlier writes visible through the happens-before relation.",
        "hint": "The ready flag is the synchronization edge.",
        "options": [
          "Synchronise on a fresh monitor every time",
          "Read the plain data field first and never check the flag",
          "Sleep exactly one millisecond",
          "Observe the volatile ready flag as true"
        ]
      },
      {
        "id": "w8-06-e",
        "type": "output",
        "prompt": "Predict the value printed by the worker.",
        "answer": "7",
        "explanation": "The caller's write occurs before start, establishing visibility in the started worker.",
        "hint": "Find the assignment before the thread begins.",
        "code": "int[] data = {7};\nThread worker = new Thread(() -> System.out.println(data[0]));\nworker.start();\nworker.join();"
      },
      {
        "id": "w8-06-f",
        "type": "scenario",
        "prompt": "Two related fields must satisfy an invariant on every read. What should protect the update and read together?",
        "answer": 1,
        "explanation": "Using one lock for the entire invariant provides a consistent combined state.",
        "hint": "A read of two values must observe a coherent pair.",
        "options": [
          "Two unrelated sleeps",
          "A shared lock covering both fields",
          "Two volatile fields with uncontrolled independent reads"
        ]
      }
    ]
  },
  {
    "id": "w8-07",
    "week": 8,
    "title": "Protecting invariants with monitors",
    "concepts": [
      "synchronized",
      "intrinsic lock",
      "reentrancy"
    ],
    "source": "8_2_thread-interference.pptx · deck slides 6–8 (combined 342–344)",
    "objective": "Choose the shared monitor and identify which accesses it actually protects.",
    "steps": [
      "Every Java object can serve as an intrinsic monitor. A synchronized instance method holds its receiver's monitor, while a static synchronized method holds the monitor of the declaring Class object.",
      "A thread can acquire its own monitor again without waiting. Other threads trying that monitor wait until it is fully released. A synchronized block can use a separate private, final monitor to define the protection scope.",
      "Every access to one protected invariant must coordinate on the same monitor. Two separately synchronised methods can still race if they lock different objects around the same shared resource."
    ],
    "example": {
      "code": "class Main {\n    static class Visits {\n        private int count;\n        synchronized void add() { count++; }\n        synchronized int total() { return count; }\n    }\n    public static void main(String[] args) throws InterruptedException {\n        Visits visits = new Visits();\n        Thread first = new Thread(visits::add);\n        Thread second = new Thread(visits::add);\n        first.start();\n        second.start();\n        first.join();\n        second.join();\n        System.out.println(visits.total());\n    }\n}",
      "output": "2",
      "note": "Both threads increment one receiver using the same monitor, so both changes survive."
    },
    "exercises": [
      {
        "id": "w8-07-a",
        "type": "match",
        "prompt": "Pair the synchronized form with its monitor.",
        "answer": [
          1,
          0,
          2
        ],
        "explanation": "Receiver, declaring class and explicit gate are distinct monitor choices.",
        "hint": "Look for where the monitor is implied in each syntax.",
        "options": [
          "The class object",
          "The receiver",
          "The supplied gate object"
        ],
        "pairs": [
          "synchronized instance method",
          "synchronized static method",
          "synchronized (gate) block"
        ]
      },
      {
        "id": "w8-07-b",
        "type": "blank",
        "prompt": "Use one monitor for every update to this private store.",
        "answer": "synchronized",
        "explanation": "A synchronized block acquires and releases the given monitor.",
        "hint": "The construct names mutual exclusion.",
        "code": "____ (gate) { inventory.put(id, item); }"
      },
      {
        "id": "w8-07-c",
        "type": "truefalse",
        "prompt": "A thread already holding a monitor can enter another block guarded by that same monitor.",
        "answer": true,
        "explanation": "Intrinsic locks are reentrant. The current owner can acquire again.",
        "hint": "Ask whether the caller itself already owns the lock."
      },
      {
        "id": "w8-07-d",
        "type": "single",
        "prompt": "Which declaration supplies a stable private monitor for an instance?",
        "answer": 1,
        "explanation": "A private final reference remains stable for the lifetime of the object and hides the lock identity.",
        "hint": "Every guarded call needs the same existing object.",
        "options": [
          "public int gate;",
          "private final Object gate = new Object();",
          "Object gate = null;",
          "Object gate = new Object(); inside every update"
        ]
      },
      {
        "id": "w8-07-e",
        "type": "bug",
        "prompt": "Which change breaks a guard around shared state?",
        "answer": 1,
        "explanation": "Fresh gates are unrelated monitors and do not exclude concurrent access.",
        "hint": "Locking only works when the participants request the same monitor.",
        "options": [
          "Make every method use the existing gate",
          "Allocate a fresh gate inside each update before entering synchronized",
          "Keep lock duration short without fragmenting an invariant"
        ]
      },
      {
        "id": "w8-07-f",
        "type": "scenario",
        "prompt": "The code protects a static count with synchronized instance methods on separate instances. What should change?",
        "answer": 1,
        "explanation": "All these instances share the static count, so they must share a protecting monitor.",
        "hint": "Match lock scope to data scope.",
        "options": [
          "Add one more independent instance",
          "Use a shared class-level or static gate for that shared count",
          "Replace synchronization with a comment"
        ]
      }
    ]
  },
  {
    "id": "w8-08",
    "week": 8,
    "title": "Diagnosing liveness failures",
    "concepts": [
      "deadlock",
      "starvation",
      "livelock",
      "lock ordering"
    ],
    "source": "8_2_thread-interference.pptx · deck slides 10–12 (combined 346–348)",
    "objective": "Recognise a wait-for cycle and use a consistent lock order.",
    "steps": [
      "Deadlock can occur when each thread holds a lock the other needs. Starvation means a task is repeatedly denied a resource. In livelock, tasks keep reacting while failing to accomplish useful work.",
      "For two related resources, give each a unique rank. Every operation must acquire the smaller rank first and larger rank second, no matter which object is the operation's source.",
      "Lock order removes cycles only if all relevant code follows it. Where the invariant permits, avoid holding multiple locks altogether. Delaying threads changes timing without removing the cycle."
    ],
    "example": {
      "code": "class Main {\n    record Room(int rank, String label) {}\n    static String first(Room a, Room b) {\n        return (a.rank() < b.rank() ? a : b).label();\n    }\n    public static void main(String[] args) {\n        Room cafe = new Room(1, \"cafe\"), lab = new Room(2, \"lab\");\n        String before = first(lab, cafe);\n        String after = before.equals(\"cafe\") ? lab.label() : cafe.label();\n        if (!first(cafe, lab).equals(before)) throw new AssertionError();\n        System.out.println(before + \", \" + after);\n    }\n}",
      "output": "cafe, lab",
      "note": "Both request directions use the same resource order."
    },
    "exercises": [
      {
        "id": "w8-08-a",
        "type": "match",
        "prompt": "Classify the failure in each case.",
        "answer": [
          1,
          2,
          0
        ],
        "explanation": "Deadlock is a waiting cycle, starvation is repeated denial, and livelock is fruitless activity.",
        "hint": "Ask whether threads are blocked, denied, or continuously reacting.",
        "options": [
          "Starvation",
          "Livelock",
          "Deadlock"
        ],
        "pairs": [
          "Each worker holds the monitor needed by the other",
          "A runnable worker is never given a turn",
          "Workers repeatedly back off at exactly the same time"
        ]
      },
      {
        "id": "w8-08-b",
        "type": "single",
        "prompt": "Which lock order makes both directions of a two-resource operation consistent?",
        "answer": 0,
        "explanation": "A direction-independent total order removes opposite acquisition cycles.",
        "hint": "Choose a rule that gives the same answer when inputs swap.",
        "options": [
          "Always lock by increasing stable unique resource ID",
          "Use whichever lock is closer in the source file",
          "Lock the prettier object first",
          "Always lock source then destination"
        ]
      },
      {
        "id": "w8-08-c",
        "type": "truefalse",
        "prompt": "Adding a brief sleep after the first lock guarantees the removal of deadlock.",
        "answer": false,
        "explanation": "A delay changes timing but the wait cycle remains a valid schedule.",
        "hint": "Ask what each thread still holds while waiting."
      },
      {
        "id": "w8-08-d",
        "type": "diagram",
        "prompt": "Which lock finishes the wait-for cycle shown?",
        "answer": 1,
        "explanation": "A waits for R owned by B, and B waits for L owned by A. The two dependencies close the cycle.",
        "hint": "Follow the arrows from A across the locks back to A.",
        "options": [
          "A's request for lock R",
          "B's request for lock L",
          "There is no cycle"
        ],
        "diagram": "A holds L, waits for R.\nB holds R, tries for L."
      },
      {
        "id": "w8-08-e",
        "type": "blank",
        "prompt": "Choose the resource with the smaller rank for the first lock.",
        "answer": "left.rank < right.rank",
        "explanation": "Comparing fixed ranks avoids a decision that depends on which caller is requesting the transfer.",
        "hint": "The output must reverse in the other case.",
        "code": "Resource first = ____ ? left : right;"
      },
      {
        "id": "w8-08-f",
        "type": "scenario",
        "prompt": "All transfers acquire the smaller rank first, but an inspection method locks in reverse order. What should change?",
        "answer": 1,
        "explanation": "The inspection still participates in the wait graph. Every lock path must obey the same rule.",
        "hint": "A reader also holds the monitor it acquired.",
        "options": [
          "Ignore inspection because it is read-only",
          "Make inspection use the same global order",
          "Increase the thread pool size"
        ]
      }
    ]
  },
  {
    "id": "w8-09",
    "week": 8,
    "title": "Explicit locks and safe release",
    "concepts": [
      "reentrant lock",
      "tryLock",
      "lock cancellation"
    ],
    "source": "8_3_concurrency-2.pptx · deck slides 1–5 (combined 349–353)",
    "objective": "Protect a critical section with Lock and release it after a successful acquisition.",
    "steps": [
      "A ReentrantLock is an explicit mutual exclusion object. Unlike an intrinsic synchronized block, it offers a non-blocking tryLock, a timed tryLock and interruptible acquisition.",
      "With lock(), acquire first, enter a try block, and call unlock in finally. With tryLock(), enter the protected block only if acquisition returned true. A failed acquisition does not grant ownership.",
      "Use a timeout or interruption where a caller needs to abandon the attempt. Releasing held locks before retry matters. A timeout by itself does not guarantee fair progress."
    ],
    "example": {
      "code": "import java.util.concurrent.locks.Lock;\nimport java.util.concurrent.locks.ReentrantLock;\nclass Main {\n    public static void main(String[] args) {\n        Lock gate = new ReentrantLock();\n        int tally = 0;\n        gate.lock();\n        try {\n            tally += 3;\n        } finally {\n            gate.unlock();\n        }\n        System.out.println(tally);\n    }\n}",
      "output": "3",
      "note": "The finally block releases after the update even if an exception occurs in the protected code."
    },
    "exercises": [
      {
        "id": "w8-09-a",
        "type": "order",
        "prompt": "Place acquisition, update, and release in safe order.",
        "answer": [
          1,
          2,
          0
        ],
        "explanation": "Acquire first and release in finally after successful entry.",
        "hint": "Release should still happen if the protected work throws.",
        "options": [
          "} finally { gate.unlock(); }",
          "gate.lock();",
          "try { tally += 3;"
        ]
      },
      {
        "id": "w8-09-b",
        "type": "blank",
        "prompt": "Attempt acquisition without waiting for a busy gate.",
        "answer": "tryLock",
        "explanation": "tryLock reports whether it acquired the lock.",
        "hint": "Choose the method with a boolean result.",
        "code": "if (gate.____()) { try { update(); } finally { gate.unlock(); } }"
      },
      {
        "id": "w8-09-c",
        "type": "single",
        "prompt": "Which operation allows interruption while waiting to acquire a lock?",
        "answer": 3,
        "explanation": "lockInterruptibly can abandon acquisition on interruption.",
        "hint": "The method name describes how waiting can end.",
        "options": [
          "unlock()",
          "newCondition()",
          "notifyAll()",
          "lockInterruptibly()"
        ]
      },
      {
        "id": "w8-09-d",
        "type": "truefalse",
        "prompt": "A failed tryLock authorises calling unlock on that lock anyway.",
        "answer": false,
        "explanation": "The failed attempt gives no ownership, so this calling path must skip release.",
        "hint": "Release only a lock this path actually acquired."
      },
      {
        "id": "w8-09-e",
        "type": "fix",
        "prompt": "Add the release call in finally following a successful gate.lock(). Preserve the update.",
        "answer": "try { update(); } finally { gate.unlock(); }",
        "explanation": "unlock releases the gate owned by the current thread.",
        "hint": "Use the counterpart of lock() on the same variable.",
        "code": "try { update(); } finally { /* release gate */ }"
      },
      {
        "id": "w8-09-f",
        "type": "scenario",
        "prompt": "A worker holds one lock and cannot immediately acquire a second. It must retry without blocking competitors indefinitely. What should it do?",
        "answer": 0,
        "explanation": "Giving up ownership clears its hold-and-wait dependency. Consistent ordering is easier to reason about.",
        "hint": "Ask what other workers need while this path retries.",
        "options": [
          "Release its first lock and use a consistent order or bounded retry policy",
          "Keep the first lock while spinning for the second",
          "Ignore ownership and release the second lock"
        ]
      }
    ]
  },
  {
    "id": "w8-10",
    "week": 8,
    "title": "Waiting on a condition",
    "concepts": [
      "condition",
      "predicate loop",
      "signalling"
    ],
    "source": "8_3_concurrency-2.pptx · deck slide 6 (combined 354)",
    "objective": "Wait for a state predicate while correctly sharing its associated lock.",
    "steps": [
      "A condition lets a thread wait until a particular state may have changed. Obtain it from a Lock with newCondition. To wait, acquire that lock and test the predicate first.",
      "The await call releases the associated lock while waiting and reacquires it before return. Use while to test the predicate again because another task might have consumed the state or the wake-up may be spurious.",
      "A producer changes the predicate under the same lock and signals after changing it. Signals do not queue data for future waiters; the predicate is the reliable record."
    ],
    "example": {
      "code": "import java.util.ArrayDeque;\nimport java.util.Queue;\nimport java.util.concurrent.locks.Condition;\nimport java.util.concurrent.locks.ReentrantLock;\nclass Main {\n    public static void main(String[] args) throws InterruptedException {\n        ReentrantLock gate = new ReentrantLock();\n        Condition available = gate.newCondition();\n        Queue<String> tickets = new ArrayDeque<>();\n        Thread producer = new Thread(() -> {\n            gate.lock();\n            try {\n                tickets.add(\"ticket\");\n                available.signal();\n            } finally {\n                gate.unlock();\n            }\n        });\n\n        gate.lock();\n        try {\n            producer.start();\n            while (tickets.isEmpty()) available.await();\n            System.out.println(tickets.remove());\n        } finally {\n            gate.unlock();\n        }\n        producer.join();\n    }\n}",
      "output": "ticket",
      "note": "The producer obtains the same lock only after the waiting consumer releases it in await. The loop then sees the newly available ticket."
    },
    "exercises": [
      {
        "id": "w8-10-a",
        "type": "single",
        "prompt": "What happens to the associated lock while a thread waits in await?",
        "answer": 2,
        "explanation": "Releasing allows a producer to acquire the lock and change the predicate.",
        "hint": "A waiter cannot prevent the producer from doing the work it needs.",
        "options": [
          "It stays held throughout the wait",
          "It is released permanently, even after return",
          "It is released during the wait and reacquired before returning"
        ]
      },
      {
        "id": "w8-10-b",
        "type": "blank",
        "prompt": "Retest the shared predicate after each wake-up.",
        "answer": "while",
        "explanation": "A while loop checks it before every wait and again after the wait returns.",
        "hint": "A one-time test would accept a spurious wake-up.",
        "code": "____ (tickets.isEmpty()) available.await();"
      },
      {
        "id": "w8-10-c",
        "type": "truefalse",
        "prompt": "A signal made while no one waits is retained and counted for later await calls.",
        "answer": false,
        "explanation": "The shared predicate records the state. A condition notification is not a queue of past events.",
        "hint": "Think about a producer that completed before a consumer arrived."
      },
      {
        "id": "w8-10-d",
        "type": "multi",
        "prompt": "Which operations require the associated lock in this ReentrantLock protocol?",
        "answer": [
          0,
          1,
          3
        ],
        "explanation": "Access the protected state and wait or signal while using the same lock.",
        "hint": "Select operations participating in coordination.",
        "options": [
          "Calling signal on the Condition",
          "Calling await on the Condition",
          "Formatting an unrelated status string",
          "Testing the guarded predicate"
        ],
        "feedback": [
          "Calling signal under the lock pairs notification with the protected state transition.",
          "A ReentrantLock condition requires the associated lock around await.",
          "The unrelated string is outside this coordination protocol.",
          "The lock makes the associated state check coherent with a producer’s update."
        ]
      },
      {
        "id": "w8-10-e",
        "type": "trace",
        "prompt": "The first consumer wakes but another consumer removes the only ticket before it reacquires the lock. What does it do next?",
        "answer": 0,
        "explanation": "It must verify the predicate after acquiring the lock again.",
        "hint": "Do not treat a wake-up itself as permission to consume.",
        "options": [
          "Wait again if the queue is still empty",
          "Remove a nonexistent ticket",
          "Assume the producer never signalled"
        ],
        "steps": [
          {
            "label": "Wait",
            "state": "predicate false"
          },
          {
            "label": "Produce",
            "state": "one ticket; signal"
          },
          {
            "label": "Competing consumer",
            "state": "takes ticket; empty queue"
          },
          {
            "label": "Resume",
            "state": "test queue under the lock"
          }
        ]
      },
      {
        "id": "w8-10-f",
        "type": "scenario",
        "prompt": "Two different predicates share a lock, one for data and one for space. How can separate wake-ups be expressed?",
        "answer": 1,
        "explanation": "One lock may own multiple Conditions for different state transitions.",
        "hint": "Keep the shared invariant under one lock.",
        "options": [
          "Use an unrelated monitor for signal",
          "Create a different Condition from the same lock for each predicate",
          "Replace the predicates with Thread.sleep calls"
        ]
      }
    ]
  },
  {
    "id": "w8-11",
    "week": 8,
    "title": "Atomic state updates",
    "concepts": [
      "atomic integer",
      "compare and set"
    ],
    "source": "8_3_concurrency-2.pptx · deck slides 7–8 (combined 355–356)",
    "objective": "Perform a single atomic read-modify-write and identify when a shared lock is needed instead.",
    "steps": [
      "AtomicInteger supplies indivisible updates on one number. incrementAndGet returns the new number. getAndIncrement returns the old number while doing the same increment.",
      "compareAndSet compares the current value to an expected value, and changes it only if they match. The comparison and write are atomic as a unit.",
      "Two independent atomic counters still cannot represent a coherent pair on every read. Use one locked operation for a multi-value invariant or publish an immutable aggregate through an atomic reference."
    ],
    "example": {
      "code": "import java.util.concurrent.atomic.AtomicInteger;\nclass Main {\n    public static void main(String[] args) {\n        AtomicInteger points = new AtomicInteger(3);\n        System.out.println(points.compareAndSet(3, 6));\n        System.out.println(points.getAndAdd(2));\n    }\n}",
      "output": "true\n6",
      "note": "The update succeeds only while the expected value is current. getAndAdd returns the previous total."
    },
    "exercises": [
      {
        "id": "w8-11-a",
        "type": "blank",
        "prompt": "Increment atomically and return the new value.",
        "answer": "incrementAndGet",
        "explanation": "This method performs the update before supplying the result.",
        "hint": "Read the two operations in method-name order.",
        "code": "int current = score.____();"
      },
      {
        "id": "w8-11-b",
        "type": "output",
        "prompt": "Predict the two results.",
        "answer": "4\n9",
        "explanation": "getAndAdd returns 4 but also stores 9. The subsequent get reads 9.",
        "hint": "Separate each operation's return value from its side effect.",
        "code": "AtomicInteger total = new AtomicInteger(4);\nSystem.out.println(total.getAndAdd(5));\nSystem.out.println(total.get());"
      },
      {
        "id": "w8-11-c",
        "type": "truefalse",
        "prompt": "Replacing an int with AtomicInteger makes total.set(total.get() + 1) a single atomic increment.",
        "answer": false,
        "explanation": "The read and write are individual calls. Another thread may update between them.",
        "hint": "Look for a single method that covers the full operation."
      },
      {
        "id": "w8-11-d",
        "type": "single",
        "prompt": "What does compareAndSet(7, 9) return when the current value is 8?",
        "answer": 2,
        "explanation": "The expected value 7 does not match 8 so the operation changes nothing.",
        "hint": "Check the comparison before considering the replacement.",
        "options": [
          "true and leaves 8",
          "false and resets to 7",
          "false and leaves 8",
          "true and writes 9"
        ]
      },
      {
        "id": "w8-11-e",
        "type": "multi",
        "prompt": "Which APIs provide a one-step conditional or compound update?",
        "answer": [
          0,
          1
        ],
        "explanation": "The first two operations cover the whole state transition atomically.",
        "hint": "Choose one named operation per update.",
        "options": [
          "incrementAndGet()",
          "compareAndSet(expected, update)",
          "Thread.sleep(1) then set(value)",
          "get() then set(value + 1)"
        ],
        "feedback": [
          "incrementAndGet performs one atomic read-modify-write.",
          "compareAndSet combines the comparison and possible write.",
          "A delay does not coordinate this write with another thread.",
          "Another thread can update between the separate get and set calls."
        ]
      },
      {
        "id": "w8-11-f",
        "type": "scenario",
        "prompt": "An inventory removes from stock while adding the same quantity to reserved items. What provides a coherent read of both?",
        "answer": 1,
        "explanation": "The two variables form an invariant that the same synchronization boundary should cover.",
        "hint": "Atomicity of each field is weaker than atomicity of both together.",
        "options": [
          "Pause one millisecond before reading",
          "Use one appropriately locked update and read over the pair",
          "Use two independent increments and hope readers wait"
        ]
      }
    ]
  },
  {
    "id": "w8-12",
    "week": 8,
    "title": "Choosing a concurrency utility",
    "concepts": [
      "executor",
      "blocking queue",
      "concurrent map",
      "parallel reduction"
    ],
    "source": "8_3_concurrency-2.pptx · deck slide 9 (combined 357)",
    "objective": "Choose a utility for worker ownership, bounded task hand-off, or safe concurrent updates.",
    "steps": [
      "An executor manages worker threads and schedules tasks. Shut it down intentionally when its owner no longer needs it. A BlockingQueue can hand items to workers while applying back pressure when full.",
      "ConcurrentMap supports operations that combine a lookup and update, such as putIfAbsent. Separate get and put calls can still race. For sorted keys with nearest-match queries, a concurrent navigable map adds ordered access.",
      "For a parallel stream, prefer a reduction that has no unsafe shared updates. A parallel stream does not fix a non-thread-safe ArrayList mutated by several stream workers."
    ],
    "example": {
      "code": "import java.util.concurrent.ExecutorService;\nimport java.util.concurrent.Executors;\nclass Main {\n    public static void main(String[] args) throws Exception {\n        ExecutorService queue = Executors.newSingleThreadExecutor();\n        try {\n            System.out.println(queue.submit(() -> 3 * 4).get());\n        } finally {\n            queue.shutdown();\n        }\n    }\n}",
      "output": "12",
      "note": "An executor owns scheduling, a Future carries completion, and finally closes the pool."
    },
    "exercises": [
      {
        "id": "w8-12-a",
        "type": "match",
        "prompt": "Match each coordination need to the Java utility that fits.",
        "answer": [
          1,
          0,
          2
        ],
        "explanation": "An executor owns workers, a queue owns hand-off, and the navigable map owns ordered concurrent lookups.",
        "hint": "Identify who owns workers, pending items, and ordered keys.",
        "options": [
          "BlockingQueue",
          "ExecutorService",
          "ConcurrentNavigableMap"
        ],
        "pairs": [
          "Schedule tasks on a worker pool",
          "Wait for an item while an empty queue fills",
          "Find the nearest key in a concurrent sorted structure"
        ]
      },
      {
        "id": "w8-12-b",
        "type": "blank",
        "prompt": "Install the first value for a key without overwriting a value already inserted by a competing worker.",
        "answer": "putIfAbsent",
        "explanation": "ConcurrentMap.putIfAbsent combines the check and insertion atomically.",
        "hint": "Choose the operation that names the absence condition.",
        "code": "cache.____(key, result);"
      },
      {
        "id": "w8-12-c",
        "type": "multi",
        "prompt": "Which actions support safe concurrency?",
        "answer": [
          1,
          2,
          3
        ],
        "explanation": "Lifecycle, bounded hand-off and reduction avoid common coordination failures. Direct shared ArrayList mutation is unsafe.",
        "hint": "Choose tools that own resources or avoid unsafe shared effects.",
        "options": [
          "Add items in parallel to one ordinary ArrayList",
          "Use a stream reduction for an associative sum",
          "Shut down a private executor when its life ends",
          "Use a bounded queue to apply back pressure"
        ],
        "feedback": [
          "An ordinary ArrayList does not support concurrent unsynchronised adds.",
          "An associative sum can use reduction with independent partial results.",
          "Shutdown prevents a private pool from continuing to own workers unnecessarily.",
          "A bounded queue can keep a producer from overwhelming its consumers."
        ]
      },
      {
        "id": "w8-12-d",
        "type": "truefalse",
        "prompt": "Creating a parallel stream makes an arbitrary mutable source or side effect thread-safe.",
        "answer": false,
        "explanation": "Parallel evaluation requires safe operations and suitable data access. It does not change the behaviour of mutable data structures.",
        "hint": "Consider an ArrayList receiving simultaneous add calls."
      },
      {
        "id": "w8-12-e",
        "type": "output",
        "prompt": "Predict the stored value printed by this code.",
        "answer": "open",
        "explanation": "putIfAbsent leaves the existing value open untouched.",
        "hint": "Check whether the first put already supplied an entry.",
        "code": "ConcurrentMap<String, String> status = new ConcurrentHashMap<>();\nstatus.put(\"lab\", \"open\");\nstatus.putIfAbsent(\"lab\", \"closed\");\nSystem.out.println(status.get(\"lab\"));"
      },
      {
        "id": "w8-12-f",
        "type": "mixed",
        "prompt": "An interactive window sends work to a bounded pool. The model needs a thread-safe total covering two related fields. Which combination fits?",
        "answer": 1,
        "explanation": "Offloading protects responsiveness, a shared lock protects the invariant, and the EDT updates Swing.",
        "hint": "Name the owner of scheduling, data consistency, and rendering.",
        "options": [
          "Block the EDT on every Future and directly update both fields from workers",
          "Offload work, lock both fields together, and post a short EDT refresh",
          "Add a sleep before two unguarded writes"
        ]
      }
    ]
  }
];
