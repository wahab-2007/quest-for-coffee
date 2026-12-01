export default [
  {
    "id": "w7-01",
    "week": 7,
    "title": "Choosing a Java toolkit",
    "concepts": [
      "ui toolkit",
      "component state"
    ],
    "source": "7_1_swing-basics.pptx · deck slides 1–3 (combined 308–310)",
    "objective": "Choose a Swing control and distinguish it from the operating system window.",
    "steps": [
      "A toolkit supplies the pieces of a graphical interface. Java's AWT offers native windowing primitives. Swing builds on AWT and provides controls written mostly in Java. JavaFX is a separate toolkit with different APIs.",
      "This course uses Swing. A JButton stores properties such as its label and enabled state. You can inspect that state without popping open a window, which makes many component tests possible on a server.",
      "A top-level JFrame is different from an ordinary control. Creating it requires a graphical environment. Importing the wrong Button type also changes the available APIs, so check the class name as well as how the control looks."
    ],
    "example": {
      "code": "import javax.swing.JButton;\nclass Main {\n    public static void main(String[] args) {\n        JButton ticket = new JButton(\"Collect ticket\");\n        System.out.println(ticket.getText());\n    }\n}",
      "output": "Collect ticket",
      "note": "A Swing button can hold and return a text label without being placed in a visible window."
    },
    "exercises": [
      {
        "id": "w7-01-a",
        "type": "single",
        "prompt": "Which toolkit do classes with names such as javax.swing.JList come from?",
        "answer": 2,
        "explanation": "The package prefix javax.swing identifies the Swing API.",
        "hint": "Look at the package before the class name.",
        "options": [
          "AWT",
          "JavaFX",
          "Swing",
          "JDBC"
        ]
      },
      {
        "id": "w7-01-b",
        "type": "multi",
        "prompt": "Select the Swing classes.",
        "answer": [
          2,
          3
        ],
        "explanation": "JButton and JTextField are in javax.swing. Their lookalikes use different APIs.",
        "hint": "Look for the javax.swing package on both selections.",
        "options": [
          "java.awt.Button",
          "javafx.scene.control.Label",
          "javax.swing.JTextField",
          "javax.swing.JButton"
        ],
        "feedback": [
          "Button is in the AWT package.",
          "This Label belongs to JavaFX.",
          "JTextField is Swing’s one-line input.",
          "JButton is Swing’s push button."
        ]
      },
      {
        "id": "w7-01-c",
        "type": "blank",
        "prompt": "Construct the Swing push button for this enrolment screen.",
        "answer": "JButton",
        "explanation": "JButton creates the Swing control imported from javax.swing.",
        "hint": "The lesson's button type starts with J.",
        "code": "import javax.swing.JButton;\n____ enrol = new JButton(\"Enrol\");"
      },
      {
        "id": "w7-01-d",
        "type": "truefalse",
        "prompt": "A JButton's text can be set before the control is made visible.",
        "answer": true,
        "explanation": "The label is component state. Visibility controls display, not when state can be configured.",
        "hint": "Think about properties stored internally."
      },
      {
        "id": "w7-01-e",
        "type": "output",
        "prompt": "Predict the printed label after the second assignment.",
        "answer": "Ready",
        "explanation": "setText updates the label read by getText.",
        "hint": "Read the last assignment to the button's text.",
        "code": "JButton b = new JButton(\"Waiting\");\nb.setText(\"Ready\");\nSystem.out.println(b.getText());"
      },
      {
        "id": "w7-01-f",
        "type": "scenario",
        "prompt": "A build machine has no desktop. What can a test still reliably check directly?",
        "answer": 0,
        "explanation": "A button can expose its text state without a JFrame or a desktop.",
        "hint": "Separate the component's state from actual rendering.",
        "options": [
          "Whether a button object has the expected label",
          "Whether a window is centred on a real screen",
          "Whether the user moved a pointer over a visible frame"
        ]
      }
    ]
  },
  {
    "id": "w7-02",
    "week": 7,
    "title": "Model, view and controller",
    "concepts": [
      "mvc",
      "presentation"
    ],
    "source": "7_1_swing-basics.pptx · deck slide 4 (combined 311)",
    "objective": "Trace how a change in application data reaches a graphical view.",
    "steps": [
      "The model owns application data and rules. The view presents a snapshot of those data. A controller interprets a user action and asks the model to change.",
      "In a room reservation app, the number of available seats belongs to the model. A label formats the count. The callback for Reserve requests one reservation and then refreshes the label.",
      "Storing the only copy of the number in the label forces model code to parse display text. Keep the count separate so another view and ordinary tests can share the same rules."
    ],
    "example": {
      "code": "class Main {\n    static class Room {\n        int seats = 5;\n        void reserve() {\n            if (seats > 0) seats--;\n        }\n    }\n\n    public static void main(String[] args) {\n        Room room = new Room();\n        room.reserve();\n        System.out.println(\"Seats: \" + room.seats);\n    }\n}",
      "output": "Seats: 4",
      "note": "The view formats the same model that the controller updated."
    },
    "exercises": [
      {
        "id": "w7-02-a",
        "type": "match",
        "prompt": "Match each reservation responsibility to its MVC role.",
        "answer": [
          1,
          2,
          0
        ],
        "explanation": "Model keeps state, view presents it, and controller translates an action into a model request.",
        "hint": "Ask which responsibility stores, shows, or acts.",
        "options": [
          "View",
          "Controller",
          "Model"
        ],
        "pairs": [
          "Remaining seat count",
          "Text displayed to the visitor",
          "Reserve button callback"
        ]
      },
      {
        "id": "w7-02-b",
        "type": "single",
        "prompt": "Two screens show the same seat count in different formats. What should they share?",
        "answer": 1,
        "explanation": "Both views can read one authoritative model.",
        "hint": "Two displays still describe the same room.",
        "options": [
          "The fonts of both screens",
          "A single model",
          "A separate counter per screen",
          "Only a label"
        ]
      },
      {
        "id": "w7-02-c",
        "type": "multi",
        "prompt": "Which are model responsibilities?",
        "answer": [
          1,
          2
        ],
        "explanation": "State and capacity rules belong to the model. Font and click interpretation belong elsewhere.",
        "hint": "Look for behaviour that would remain in a command-line version.",
        "options": [
          "Translate a click into a reserve request",
          "Track the number of reservations",
          "Refuse a booking when all seats are taken",
          "Select a font for the seat count"
        ],
        "feedback": [
          "The controller interprets the user’s action.",
          "A reservation count is domain state.",
          "The model enforces the capacity rule.",
          "Typography belongs to the view."
        ]
      },
      {
        "id": "w7-02-d",
        "type": "bug",
        "prompt": "Which line couples domain state to the view?",
        "answer": 1,
        "explanation": "This reads state back from formatted presentation text. The model should own the number.",
        "hint": "Find the line that treats a label as input to a business rule.",
        "options": [
          "String label = \"Seats: \" + room.seats;",
          "room.seats = Integer.parseInt(label.substring(7));",
          "room.reserve();"
        ]
      },
      {
        "id": "w7-02-e",
        "type": "truefalse",
        "prompt": "An application can test booking rules without constructing Swing controls if its model is separate.",
        "answer": true,
        "explanation": "The domain class can be constructed and called independently.",
        "hint": "Consider where the capacity check is implemented."
      },
      {
        "id": "w7-02-f",
        "type": "scenario",
        "prompt": "A booking changes the model successfully but the screen still reports the old count. What is the best next check?",
        "answer": 0,
        "explanation": "A successful domain update must be followed by a bound or explicit view refresh.",
        "hint": "The change already happened; follow its route to the display.",
        "options": [
          "Check whether the view refreshes from the changed model",
          "Increase the reservation count twice",
          "Move the reservation rule into the display string"
        ]
      }
    ]
  },
  {
    "id": "w7-03",
    "week": 7,
    "title": "Swing's component model",
    "concepts": [
      "ui delegate",
      "model notification"
    ],
    "source": "7_1_swing-basics.pptx · deck slides 5 and 10 (combined 312, 317)",
    "objective": "Explain how a Swing list observes its model and why direct state sharing matters.",
    "steps": [
      "Swing frequently gives a component its own data model. The component and its UI delegate supply presentation and interaction behaviour, while the model exposes the data that the component reads.",
      "A JList presents elements supplied by a ListModel. Use a DefaultListModel when you want to add or remove elements after construction. Its changes notify listeners so the list can update.",
      "Replacing the reference in your local variable leaves the component attached to the old model. Change the model that was installed, or explicitly install a new model with setModel."
    ],
    "example": {
      "code": "import javax.swing.DefaultListModel;\nimport javax.swing.JList;\nclass Main {\n    public static void main(String[] args) {\n        DefaultListModel<String> tasks = new DefaultListModel<>();\n        tasks.addElement(\"Email\");\n        JList<String> view = new JList<>(tasks);\n        tasks.addElement(\"Book room\");\n        System.out.println(view.getModel().getSize());\n    }\n}",
      "output": "2",
      "note": "The model remains the shared data source after the list is constructed."
    },
    "exercises": [
      {
        "id": "w7-03-a",
        "type": "single",
        "prompt": "What is the list component's source of elements?",
        "answer": 0,
        "explanation": "JList reads elements from the installed model.",
        "hint": "Look for the object passed into the constructor.",
        "options": [
          "Its ListModel",
          "The nearest JFrame",
          "The current selected index",
          "The UI theme's font"
        ]
      },
      {
        "id": "w7-03-b",
        "type": "blank",
        "prompt": "Install an existing replacement model on the list.",
        "answer": "setModel",
        "explanation": "Use setModel to replace the list's attached model.",
        "hint": "The setter is named after what it installs.",
        "code": "list.____(replacement);"
      },
      {
        "id": "w7-03-c",
        "type": "truefalse",
        "prompt": "Assigning new DefaultListModel<>() to the local variable originally passed to JList updates the list automatically.",
        "answer": false,
        "explanation": "Changing one variable does not change the reference inside JList.",
        "hint": "Draw an arrow for each reference before and after assignment."
      },
      {
        "id": "w7-03-d",
        "type": "output",
        "prompt": "Predict what getElementAt reads after this model update.",
        "answer": "West",
        "explanation": "The installed model now stores West at index zero.",
        "hint": "The set call replaces the first element.",
        "code": "var model = new javax.swing.DefaultListModel<String>();\nmodel.addElement(\"East\");\nvar list = new javax.swing.JList<>(model);\nmodel.set(0, \"West\");\nSystem.out.println(list.getModel().getElementAt(0));"
      },
      {
        "id": "w7-03-e",
        "type": "bug",
        "prompt": "Which attempt edits data through a read-only interface operation?",
        "answer": 2,
        "explanation": "ListModel has read operations and listener methods. addElement belongs to the mutable DefaultListModel.",
        "hint": "Check which operation requires the mutable implementation.",
        "options": [
          "int n = readOnly.getSize();",
          "String s = readOnly.getElementAt(0);",
          "readOnly.addElement(\"Parking\");"
        ],
        "code": "ListModel<String> readOnly = list.getModel();"
      },
      {
        "id": "w7-03-f",
        "type": "scenario",
        "prompt": "A sorted view must show the same mutable model as a plain list. What should the views share?",
        "answer": 2,
        "explanation": "The views should reflect one data source, with an explicit derived arrangement if the ordering differs.",
        "hint": "Keep model coherence separate from sorting and selection.",
        "options": [
          "A selected index unconditionally",
          "A fresh unconstrained string per paint",
          "A model instance or a deliberately derived view of it"
        ]
      }
    ]
  },
  {
    "id": "w7-04",
    "week": 7,
    "title": "Getting onto the EDT",
    "concepts": [
      "event dispatch thread",
      "scheduling"
    ],
    "source": "7_1_swing-basics.pptx · deck slide 6 (combined 313)",
    "objective": "Schedule Swing creation and updates on the event dispatch thread.",
    "steps": [
      "Swing's event dispatch thread, or EDT, delivers events and paints the interface. Schedule GUI creation there with SwingUtilities.invokeLater. The runnable enters the event queue and runs when the EDT reaches it.",
      "Ordinary callbacks already run on the EDT. A long blocking calculation in one of them pauses further input and repaint events. Move expensive work to a background task and return only the short display update to the EDT.",
      "Do not treat invokeLater as a synchronous return value. Code after the call can run before its runnable, so use a later callback when a result depends on the update."
    ],
    "example": {
      "code": "import javax.swing.SwingUtilities;\nclass Main {\n    public static void main(String[] args) throws Exception {\n        SwingUtilities.invokeAndWait(() ->\n            System.out.println(SwingUtilities.isEventDispatchThread()));\n    }\n}",
      "output": "true",
      "note": "The scheduled callback reports that it is running on the EDT."
    },
    "exercises": [
      {
        "id": "w7-04-a",
        "type": "blank",
        "prompt": "Queue the buildWindow method on Swing's event thread.",
        "answer": "invokeLater",
        "explanation": "invokeLater enqueues the method reference for the EDT.",
        "hint": "The method's name describes deferred scheduling.",
        "code": "SwingUtilities.____(Main::buildWindow);"
      },
      {
        "id": "w7-04-b",
        "type": "single",
        "prompt": "Where should a two-second network read run?",
        "answer": 0,
        "explanation": "The worker leaves the EDT free to deliver input and paint.",
        "hint": "The thread that handles the interface must remain available.",
        "options": [
          "On a background worker",
          "Inside paintComponent",
          "Inside the layout manager",
          "In a button callback on the EDT"
        ]
      },
      {
        "id": "w7-04-c",
        "type": "multi",
        "prompt": "Which operations belong on the EDT after a worker finishes?",
        "answer": [
          0,
          2
        ],
        "explanation": "Mutate Swing controls on the EDT. Slow work and waiting can make it unresponsive.",
        "hint": "Select quick mutations to graphical controls.",
        "options": [
          "Set the list's attached model",
          "Sleep until the worker finishes",
          "Change the button text",
          "Read a gigabyte-sized file"
        ],
        "feedback": [
          "Installing a model changes Swing state and belongs on the EDT.",
          "Waiting would leave the dispatcher unable to deliver input and paint events.",
          "The button is a Swing control, so update its label on the EDT.",
          "Reading a large file can block the dispatcher, so it belongs on the worker."
        ]
      },
      {
        "id": "w7-04-d",
        "type": "truefalse",
        "prompt": "Code immediately after invokeLater can rely on the requested callback having already run.",
        "answer": false,
        "explanation": "invokeLater queues work and returns. The callback arrives later, and another thread may run first.",
        "hint": "Queued work has no synchronous result."
      },
      {
        "id": "w7-04-e",
        "type": "bug",
        "prompt": "Which statement can delay a repaint by five seconds when placed in a listener?",
        "answer": 1,
        "explanation": "sleep pauses the current thread. A listener usually runs on the EDT.",
        "hint": "Identify the call that blocks its caller.",
        "options": [
          "status.setText(\"Loading\");",
          "Thread.sleep(5000);",
          "worker.execute();"
        ]
      },
      {
        "id": "w7-04-f",
        "type": "scenario",
        "prompt": "A background worker calculates a total. Which action safely displays it?",
        "answer": 2,
        "explanation": "A queued update publishes the completed result to the GUI-facing code on the EDT.",
        "hint": "Separate the location of computation from the location of display.",
        "options": [
          "Have the worker replace every GUI property directly",
          "Continuously poll the worker from paintComponent",
          "Queue a short label update on the EDT"
        ]
      }
    ]
  },
  {
    "id": "w7-05",
    "week": 7,
    "title": "Building a top-level window",
    "concepts": [
      "frame",
      "window lifecycle"
    ],
    "source": "7_1_swing-basics.pptx · deck slides 6–8 (combined 313–315)",
    "objective": "Construct and show a JFrame with the right layout and close operation.",
    "steps": [
      "A JFrame is the top-level window. Its content pane holds the ordinary controls. Set its layout and close operation, then install components before showing it.",
      "Calling pack sizes the window according to preferred component sizes and the layout rules. Calling setVisible(true) last makes the assembled result appear on screen.",
      "A secondary window should usually use DISPOSE_ON_CLOSE so its native resources are released without exiting the whole application. The main window may use EXIT_ON_CLOSE when closing it is meant to end the process."
    ],
    "example": {
      "code": "import javax.swing.JFrame;\nimport javax.swing.JLabel;\nimport javax.swing.SwingUtilities;\nclass Main {\n    public static void main(String[] args) {\n        SwingUtilities.invokeLater(() -> {\n            JFrame frame = new JFrame(\"Mission status\");\n            frame.setDefaultCloseOperation(JFrame.DISPOSE_ON_CLOSE);\n            frame.getContentPane().add(new JLabel(\"Room open\"));\n            frame.pack();\n            frame.setVisible(true);\n        });\n    }\n}",
      "output": "",
      "note": "Compile this desktop example independently. Open and dismiss the window in a graphical environment.",
      "mode": "compile"
    },
    "exercises": [
      {
        "id": "w7-05-a",
        "type": "order",
        "prompt": "Assemble a new frame before sizing it to the controls and showing it.",
        "answer": [
          1,
          3,
          2,
          0
        ],
        "explanation": "Construct, add the content that will determine dimensions, pack, then show the frame.",
        "hint": "A newly declared frame comes before any method calls.",
        "options": [
          "frame.setVisible(true);",
          "JFrame frame = new JFrame(\"Library\");",
          "frame.pack();",
          "frame.add(searchBox);"
        ]
      },
      {
        "id": "w7-05-b",
        "type": "single",
        "prompt": "Which close operation suits a secondary help window?",
        "answer": 0,
        "explanation": "Disposing releases that window without requesting process exit.",
        "hint": "The rest of the application should stay open.",
        "options": [
          "DISPOSE_ON_CLOSE",
          "PACK_ON_CLOSE",
          "START_ON_CLOSE",
          "EXIT_ON_CLOSE"
        ]
      },
      {
        "id": "w7-05-c",
        "type": "blank",
        "prompt": "Size the display from the preferred sizes of the installed components.",
        "answer": "pack",
        "explanation": "pack uses the layout manager to size the frame around its components.",
        "hint": "It tightly fits the content.",
        "code": "frame.____();"
      },
      {
        "id": "w7-05-d",
        "type": "truefalse",
        "prompt": "A JLabel is itself a top-level operating system window.",
        "answer": false,
        "explanation": "JLabel is an ordinary Swing component placed inside a container.",
        "hint": "Identify which class here creates a frame."
      },
      {
        "id": "w7-05-e",
        "type": "multi",
        "prompt": "Select actions relevant to building a normal JFrame.",
        "answer": [
          1,
          2,
          3
        ],
        "explanation": "The frame needs content and lifecycle policy. setVisible reveals it; monitor notification is unrelated.",
        "hint": "Choose specific window and container operations.",
        "options": [
          "Call notifyAll to reveal it",
          "Choose a close operation",
          "Make it visible",
          "Add controls to its content pane"
        ],
        "feedback": [
          "notifyAll relates to thread monitor waiters and cannot reveal a component.",
          "The close operation defines the window lifecycle.",
          "setVisible(true) displays the completed frame.",
          "The content pane holds the ordinary controls."
        ]
      },
      {
        "id": "w7-05-f",
        "type": "scenario",
        "prompt": "A packed form contains only its title bar because the controls were added after sizing. What change best addresses sizing?",
        "answer": 0,
        "explanation": "Packing after installation allows the layout to include the controls' preferred sizes.",
        "hint": "Ask when the dimensions were calculated.",
        "options": [
          "Call pack after installing controls",
          "Replace the JFrame with a JCheckBox",
          "Remove the close operation"
        ]
      }
    ]
  },
  {
    "id": "w7-06",
    "week": 7,
    "title": "Giving controls a layout",
    "concepts": [
      "layout manager",
      "constraints"
    ],
    "source": "7_1_swing-basics.pptx · deck slide 8 (combined 315)",
    "objective": "Choose a layout and position controls with constraints rather than coordinates.",
    "steps": [
      "A layout manager fits children inside their container when it is sized. FlowLayout arranges controls in rows. BorderLayout has five regions and gives its centre the remaining space.",
      "A common form puts a scroll pane in BorderLayout.CENTER and a panel of actions in PAGE_END. Nesting containers lets the form combine two layouts without hard-coded screen coordinates.",
      "A BorderLayout region is designed for a single child. To put three buttons at the bottom, add a panel there and put the buttons in that panel."
    ],
    "example": {
      "code": "import java.awt.BorderLayout;\nimport javax.swing.JPanel;\nimport javax.swing.JTextField;\nclass Main {\n    public static void main(String[] args) {\n        BorderLayout layout = new BorderLayout();\n        JPanel panel = new JPanel(layout);\n        JTextField search = new JTextField(16);\n        panel.add(search, BorderLayout.NORTH);\n        System.out.println(layout.getLayoutComponent(BorderLayout.NORTH) == search);\n    }\n}",
      "output": "true",
      "note": "The constraint makes the search box the top child without specifying its coordinates."
    },
    "exercises": [
      {
        "id": "w7-06-a",
        "type": "single",
        "prompt": "Where should a BorderLayout put a table that consumes the remaining space?",
        "answer": 0,
        "explanation": "CENTER receives the space remaining after the edge components are allocated.",
        "hint": "Look for the region with no particular edge.",
        "options": [
          "CENTER",
          "WEST",
          "NORTH",
          "SOUTH"
        ]
      },
      {
        "id": "w7-06-b",
        "type": "blank",
        "prompt": "Put the panel of controls after the main content in page order.",
        "answer": "PAGE_END",
        "explanation": "PAGE_END is the trailing edge in the page direction.",
        "hint": "The task names the end of the page rather than a compass direction.",
        "code": "frame.add(buttons, BorderLayout.____);"
      },
      {
        "id": "w7-06-c",
        "type": "truefalse",
        "prompt": "Ordinarily, layout managers can adapt when a container is resized.",
        "answer": true,
        "explanation": "The layout is recalculated using the new container dimensions.",
        "hint": "Think about what happens when a window gets wider."
      },
      {
        "id": "w7-06-d",
        "type": "match",
        "prompt": "Match each layout choice to the job it performs.",
        "answer": [
          2,
          1,
          0
        ],
        "explanation": "FlowLayout groups controls in rows, panels group children, and BorderLayout supplies page regions.",
        "hint": "Start with the one that names five regions.",
        "options": [
          "BorderLayout",
          "Nested JPanel",
          "FlowLayout"
        ],
        "pairs": [
          "Lay controls out in rows",
          "Combine several controls into one child",
          "Give a main component the leftover space"
        ]
      },
      {
        "id": "w7-06-e",
        "type": "scenario",
        "prompt": "Four buttons each need to appear in the SOUTH region. How should you add them?",
        "answer": 1,
        "explanation": "A nested panel occupies one region and arranges the four controls itself.",
        "hint": "One BorderLayout region expects one direct child.",
        "options": [
          "Add the four buttons separately with the same constraint",
          "Add one panel containing all four buttons to SOUTH",
          "Switch the frame to null layout and hard-code pixel offsets"
        ]
      },
      {
        "id": "w7-06-f",
        "type": "output",
        "prompt": "Predict the number of direct children held by outer.",
        "answer": "1",
        "explanation": "Only inner is a direct child. Its button is a grandchild of outer.",
        "hint": "Count the add calls whose receiver is outer.",
        "code": "JPanel outer = new JPanel();\nJPanel inner = new JPanel();\ninner.add(new JButton(\"Save\"));\nouter.add(inner);\nSystem.out.println(outer.getComponentCount());"
      }
    ]
  },
  {
    "id": "w7-07",
    "week": 7,
    "title": "Selecting form controls",
    "concepts": [
      "swing components",
      "enabled state"
    ],
    "source": "7_1_swing-basics.pptx · deck slides 9 and 11 (combined 316, 318)",
    "objective": "Pair control types with the data and actions they represent.",
    "steps": [
      "A JLabel displays text. A JTextField accepts a single line of text. A JCheckBox represents an independent boolean, while radio buttons in a ButtonGroup express a single choice.",
      "Use JComboBox for a compact set of choices. A visible list can show several choices at once. A button represents an action, for example confirming the data already entered.",
      "Enabled means a control can participate in ordinary interaction. Disabling a confirmation button prevents premature clicks without hiding it. It does not erase the underlying model value."
    ],
    "example": {
      "code": "import javax.swing.JButton;\nimport javax.swing.JTextField;\nclass Main {\n    public static void main(String[] args) {\n        JTextField name = new JTextField(\" \");\n        JButton confirm = new JButton(\"Confirm\");\n        confirm.setEnabled(!name.getText().isBlank());\n        System.out.println(confirm.isEnabled());\n    }\n}",
      "output": "false",
      "note": "The confirmation button is visibly unavailable while the form is incomplete."
    },
    "exercises": [
      {
        "id": "w7-07-a",
        "type": "match",
        "prompt": "Match the component to the task.",
        "answer": [
          1,
          2,
          0
        ],
        "explanation": "Each control communicates an expected kind of interaction.",
        "hint": "Which control edits text, which presents text, and which toggles?",
        "options": [
          "JLabel",
          "JCheckBox",
          "JTextField"
        ],
        "pairs": [
          "Type a title",
          "Display a read-only price",
          "Enable a reminder"
        ]
      },
      {
        "id": "w7-07-b",
        "type": "single",
        "prompt": "Which mechanism ensures two radio buttons are mutually exclusive?",
        "answer": 0,
        "explanation": "ButtonGroup coordinates the selected state of its buttons.",
        "hint": "The grouping must be logical rather than visual.",
        "options": [
          "Put both in a ButtonGroup",
          "Give them the same font",
          "Give them identical text",
          "Use one JButton for both"
        ]
      },
      {
        "id": "w7-07-c",
        "type": "blank",
        "prompt": "Keep a control in the layout while preventing normal interaction.",
        "answer": "setEnabled",
        "explanation": "setEnabled(false) changes availability.",
        "hint": "Choose availability over visibility.",
        "code": "submit.____(false);"
      },
      {
        "id": "w7-07-d",
        "type": "truefalse",
        "prompt": "setEnabled(false) makes a JButton invisible and frees its layout space.",
        "answer": false,
        "explanation": "An unavailable button is still rendered and still takes space.",
        "hint": "Enabled and visible are independent properties."
      },
      {
        "id": "w7-07-e",
        "type": "output",
        "prompt": "Predict the text printed after selecting and disabling an option.",
        "answer": "true",
        "explanation": "Disabling the checkbox preserves its selected state.",
        "hint": "Read the property queried by isSelected.",
        "code": "JCheckBox notifications = new JCheckBox(\"Notifications\", true);\nnotifications.setEnabled(false);\nSystem.out.println(notifications.isSelected());"
      },
      {
        "id": "w7-07-f",
        "type": "scenario",
        "prompt": "A form offers nine destinations, of which one can be selected, and has little vertical space. Which fits best?",
        "answer": 0,
        "explanation": "A combo box presents one selected value while keeping the other choices in a drop-down.",
        "hint": "Look for a compact control that expresses a single choice.",
        "options": [
          "JComboBox",
          "JLabel",
          "Nine independent JCheckBoxes"
        ]
      }
    ]
  },
  {
    "id": "w7-08",
    "week": 7,
    "title": "List data and list selection",
    "concepts": [
      "list model",
      "selection model"
    ],
    "source": "7_1_swing-basics.pptx · deck slides 9–10 (combined 316–317)",
    "objective": "Inspect list contents separately from the selected row and handle missing selection.",
    "steps": [
      "A list model answers questions about the data at each index. The selection model answers which rows are selected. Displayed elements can remain unchanged even while selection moves.",
      "A JList with no selection reports a selected index of -1 and a selected value of null. Check for that state before attempting to use the selected row.",
      "DefaultListModel edits emit the appropriate change events. Avoid reading an old index after removal because the same number may identify a different row, or no row at all."
    ],
    "example": {
      "code": "import javax.swing.DefaultListModel;\nimport javax.swing.JList;\nclass Main {\n    public static void main(String[] args) {\n        DefaultListModel<String> model = new DefaultListModel<>();\n        model.addElement(\"Tea\");\n        JList<String> list = new JList<>(model);\n        System.out.println(list.getSelectedIndex());\n        list.setSelectedIndex(0);\n        System.out.println(list.getSelectedValue());\n    }\n}",
      "output": "-1\nTea",
      "note": "The two lines distinguish missing selection from the value after selecting a valid row."
    },
    "exercises": [
      {
        "id": "w7-08-a",
        "type": "single",
        "prompt": "Which method reads the selected object directly?",
        "answer": 1,
        "explanation": "getSelectedValue returns the currently selected element or null.",
        "hint": "The method names the chosen value rather than its position.",
        "options": [
          "getSize()",
          "getSelectedValue()",
          "getElementAt(-1)",
          "getValueIsAdjusting()"
        ]
      },
      {
        "id": "w7-08-b",
        "type": "blank",
        "prompt": "Use the standard sentinel for no selected row.",
        "answer": "-1",
        "explanation": "-1 is outside the valid zero-based index range.",
        "hint": "It is less than the first valid index.",
        "code": "if (list.getSelectedIndex() == ____) showEmptyDetails();"
      },
      {
        "id": "w7-08-c",
        "type": "multi",
        "prompt": "Which changes belong to the list's data model?",
        "answer": [
          1,
          2
        ],
        "explanation": "Insertion and deletion alter stored data. Selection and focus are interaction state.",
        "hint": "Ask whether the contents of the list changed.",
        "options": [
          "Select an existing row",
          "Insert a row",
          "Delete an item",
          "Change focus to the list"
        ],
        "feedback": [
          "The selection model tracks selected row indices.",
          "Insertion alters the data presented by the list.",
          "Deletion removes an entry from the model.",
          "Focus is controlled by Swing’s focus system."
        ]
      },
      {
        "id": "w7-08-d",
        "type": "output",
        "prompt": "Predict the first element after removing the original first row.",
        "answer": "Latte",
        "explanation": "Removing index zero shifts the following elements left.",
        "hint": "The next element becomes index zero.",
        "code": "var model = new javax.swing.DefaultListModel<String>();\nmodel.addElement(\"Mocha\");\nmodel.addElement(\"Latte\");\nmodel.remove(0);\nSystem.out.println(model.getElementAt(0));"
      },
      {
        "id": "w7-08-e",
        "type": "bug",
        "prompt": "Which line can fail when the user cleared selection?",
        "answer": 1,
        "explanation": "i may be -1, which is not a valid index into the data model.",
        "hint": "Look for a call that dereferences the sentinel.",
        "options": [
          "int i = list.getSelectedIndex();",
          "String chosen = model.getElementAt(i);",
          "list.clearSelection();"
        ]
      },
      {
        "id": "w7-08-f",
        "type": "scenario",
        "prompt": "A delete button should work only when a row is selected. What should its view use?",
        "answer": 1,
        "explanation": "A nonempty list may still have no selection. The button state should reflect the specific selection.",
        "hint": "An element can exist without being selected.",
        "options": [
          "Whether the model has any rows alone",
          "Selected index or value to recompute enabled state",
          "Whether the list received keyboard focus"
        ]
      }
    ]
  },
  {
    "id": "w7-09",
    "week": 7,
    "title": "Connecting actions to listeners",
    "concepts": [
      "action event",
      "callback registration"
    ],
    "source": "7_2_swing-events.pptx · deck slides 1–5 (combined 319–323)",
    "objective": "Register a callback and trace an action from event source to model update.",
    "steps": [
      "When a user activates a JButton, the button is the event source. It fires an ActionEvent, which carries information such as a command and the source of the action.",
      "A listener supplies the callback. Implement ActionListener.actionPerformed, then register an instance with addActionListener. Swing will invoke it when the action happens.",
      "Writing the callback alone leaves the button inert. Check both creation and registration when the labelled control appears but the click has no effect."
    ],
    "example": {
      "code": "import javax.swing.JButton;\nimport javax.swing.SwingUtilities;\nclass Main {\n    public static void main(String[] args) throws Exception {\n        SwingUtilities.invokeAndWait(() -> {\n            JButton print = new JButton(\"Print badge\");\n            print.addActionListener(event -> System.out.println(\"Badge printed\"));\n            print.doClick(0);\n        });\n    }\n}",
      "output": "Badge printed",
      "note": "The simulated button activation runs the registered callback on the EDT."
    },
    "exercises": [
      {
        "id": "w7-09-a",
        "type": "single",
        "prompt": "What does getSource identify on an ActionEvent fired by a button?",
        "answer": 2,
        "explanation": "The source is the object that generated the event.",
        "hint": "Source means origin rather than recipient.",
        "options": [
          "The registered listener",
          "A model that may change",
          "The button that fired it",
          "The background worker"
        ]
      },
      {
        "id": "w7-09-b",
        "type": "blank",
        "prompt": "Register the callback object on a button.",
        "answer": "addActionListener",
        "explanation": "An ActionListener receives ActionEvent notifications.",
        "hint": "The method adds the listener.",
        "code": "reserve.____(callback);"
      },
      {
        "id": "w7-09-c",
        "type": "order",
        "prompt": "Arrange setup followed by an ordinary button event.",
        "answer": [
          2,
          1,
          0
        ],
        "explanation": "Create the source, register its handler, and then activate it.",
        "hint": "The listener must be connected before the action happens.",
        "options": [
          "button.doClick(0);",
          "button.addActionListener(handler);",
          "JButton button = new JButton(\"Reserve\");"
        ]
      },
      {
        "id": "w7-09-d",
        "type": "truefalse",
        "prompt": "One listener object can be registered for more than one event source.",
        "answer": true,
        "explanation": "Several sources can call the same listener. The event source distinguishes them when needed.",
        "hint": "The listener is an object reference passed during registration."
      },
      {
        "id": "w7-09-e",
        "type": "output",
        "prompt": "Predict the line printed when the button is activated.",
        "answer": "archive",
        "explanation": "The explicitly set action command is carried by the event.",
        "hint": "getActionCommand reads the command, which need not match the label.",
        "code": "JButton b = new JButton(\"Save a copy\");\nb.setActionCommand(\"archive\");\nb.addActionListener(e -> System.out.println(e.getActionCommand()));\nb.doClick(0);"
      },
      {
        "id": "w7-09-f",
        "type": "bug",
        "prompt": "Which part is missing when handleReserve is never called?",
        "answer": 2,
        "explanation": "A constructed listener receives nothing until the source is told about it.",
        "hint": "Distinguish declaring behaviour from wiring it to an event.",
        "options": [
          "A visible JButton exists",
          "A correct ActionListener is constructed",
          "The listener is connected with addActionListener"
        ]
      }
    ]
  },
  {
    "id": "w7-10",
    "week": 7,
    "title": "Picking the right listener",
    "concepts": [
      "selection event",
      "event interfaces"
    ],
    "source": "7_2_swing-events.pptx · deck slide 6 (combined 324)",
    "objective": "Match event kinds to listeners and treat intermediate list changes as intermediate.",
    "steps": [
      "A button fires actions, a list changes selection, and a window can open or close. Each has a listener interface for that event family. Choose the event that describes the transition you need.",
      "When dragging a selection, Swing can send a sequence of events. getValueIsAdjusting is true for intermediate values. Check it before doing expensive work that is only needed for a settled selection.",
      "One final selection can be empty. Always look at the selected value after the event instead of assuming that the event proves a row was selected."
    ],
    "example": {
      "code": "import javax.swing.JButton;\nimport javax.swing.SwingUtilities;\nclass Main {\n    public static void main(String[] args) throws Exception {\n        SwingUtilities.invokeAndWait(() -> {\n            JButton button = new JButton(\"Audit\");\n            button.addActionListener(e -> System.out.println(e.getClass().getSimpleName()));\n            button.doClick(0);\n        });\n    }\n}",
      "output": "ActionEvent",
      "note": "The class name printed by the listener confirms which event family the button produces."
    },
    "exercises": [
      {
        "id": "w7-10-a",
        "type": "match",
        "prompt": "Pair the callback interface with the event it receives.",
        "answer": [
          1,
          2,
          0
        ],
        "explanation": "Actions, window lifecycle, and list selection use different callback interfaces.",
        "hint": "Listen for the semantic event rather than guessing a physical input gesture.",
        "options": [
          "WindowListener",
          "ListSelectionListener",
          "ActionListener"
        ],
        "pairs": [
          "A button action",
          "A window opened",
          "A list row selection changed"
        ]
      },
      {
        "id": "w7-10-b",
        "type": "single",
        "prompt": "What does getValueIsAdjusting returning true tell a listener?",
        "answer": 0,
        "explanation": "An adjusting event can be part of an ongoing series.",
        "hint": "Think of a pointer dragging through several rows.",
        "options": [
          "More intermediate selection changes may be coming",
          "The callback is running on a worker",
          "Swing has disabled the component",
          "The selected value is guaranteed non-null"
        ]
      },
      {
        "id": "w7-10-c",
        "type": "blank",
        "prompt": "Skip intermediate selection events before updating the details panel.",
        "answer": "getValueIsAdjusting",
        "explanation": "The predicate reports the intermediate selection state of this event.",
        "hint": "The method queries whether the value is still adjusting.",
        "code": "if (event.____()) return;"
      },
      {
        "id": "w7-10-d",
        "type": "truefalse",
        "prompt": "The user can activate an accessible Swing button without a mouse.",
        "answer": true,
        "explanation": "A button action can be triggered from the keyboard as well as with a pointer.",
        "hint": "A semantic action is independent of a particular device."
      },
      {
        "id": "w7-10-e",
        "type": "scenario",
        "prompt": "You want to save the file when the window is closing. Which listener matches the intent?",
        "answer": 0,
        "explanation": "A close event is part of the window lifecycle. A click listener would miss keyboard or system-triggered closure.",
        "hint": "Choose a listener for the thing that changes.",
        "options": [
          "WindowListener",
          "MouseInputListener",
          "ListSelectionListener"
        ]
      },
      {
        "id": "w7-10-f",
        "type": "bug",
        "prompt": "Which assumption risks a null dereference in a list listener?",
        "answer": 1,
        "explanation": "An event says the selection changed; the new selection can be empty.",
        "hint": "Try deselecting the last selected row.",
        "options": [
          "A list event can represent clearing the selection",
          "The selected value must be non-null because an event fired",
          "getValueIsAdjusting is information about timing"
        ]
      }
    ]
  },
  {
    "id": "w7-11",
    "week": 7,
    "title": "Keyboard actions and focus",
    "concepts": [
      "key binding",
      "focus scope"
    ],
    "source": "7_2_swing-events.pptx · deck slides 6–7 (combined 324–325)",
    "objective": "Choose a Swing binding scope so a shortcut works in the intended part of the window.",
    "steps": [
      "A KeyListener receives low-level key events for its focused component. For a named action such as refreshing a panel, a key binding describes the key combination and the action separately.",
      "Bind a KeyStroke to an action key in an InputMap. Store the corresponding Swing Action in the ActionMap. Use WHEN_IN_FOCUSED_WINDOW for a shortcut meant to apply throughout that focused window.",
      "A focused text field already interprets normal typing and editing keys. Prefer a deliberate shortcut and test which binding wins when two controls use the same keystroke."
    ],
    "example": {
      "code": "import javax.swing.JComponent;\nimport javax.swing.JPanel;\nimport javax.swing.KeyStroke;\nclass Main {\n    public static void main(String[] args) {\n        JPanel panel = new JPanel();\n        KeyStroke key = KeyStroke.getKeyStroke(\"control R\");\n        panel.getInputMap(JComponent.WHEN_IN_FOCUSED_WINDOW).put(key, \"refresh\");\n        System.out.println(panel.getInputMap(JComponent.WHEN_IN_FOCUSED_WINDOW).get(key));\n    }\n}",
      "output": "refresh",
      "note": "The input map can translate a named keystroke into an action key."
    },
    "exercises": [
      {
        "id": "w7-11-a",
        "type": "single",
        "prompt": "Which map connects a KeyStroke to an action key?",
        "answer": 3,
        "explanation": "InputMap maps physical key combinations to identifiers for the actions.",
        "hint": "Follow the map that handles input.",
        "options": [
          "ActionMap",
          "HashSet",
          "ListModel",
          "InputMap"
        ]
      },
      {
        "id": "w7-11-b",
        "type": "blank",
        "prompt": "Attach a shortcut that can also work while a sibling owns focus in the same window.",
        "answer": "WHEN_IN_FOCUSED_WINDOW",
        "explanation": "That scope applies while the containing window is focused.",
        "hint": "The named constant mentions the window instead of only the component.",
        "code": "panel.getInputMap(JComponent.____).put(key, \"find\");"
      },
      {
        "id": "w7-11-c",
        "type": "multi",
        "prompt": "What must a usable named key binding contain?",
        "answer": [
          2,
          3
        ],
        "explanation": "The key map and the action map complete the binding.",
        "hint": "Think of two links from keystroke to behaviour.",
        "options": [
          "A new Java process",
          "A MouseInputListener",
          "A KeyStroke binding",
          "An installed Action for the same action key"
        ],
        "feedback": [
          "A Swing shortcut can run in the current application process.",
          "Mouse input is independent of a keyboard binding.",
          "The keystroke is the lookup key of an InputMap binding.",
          "The associated key needs an ActionMap entry to supply behaviour."
        ]
      },
      {
        "id": "w7-11-d",
        "type": "truefalse",
        "prompt": "A local KeyListener attached to one text field receives every key event in every application window.",
        "answer": false,
        "explanation": "The low-level listener follows focus and cannot observe unrelated windows.",
        "hint": "Check who owns keyboard focus."
      },
      {
        "id": "w7-11-e",
        "type": "bug",
        "prompt": "Why might registering only panel.getInputMap().put(key, \"show\") have no effect?",
        "answer": 0,
        "explanation": "The name identifies behaviour but does not implement it. Install a Swing Action under that name.",
        "hint": "Look for the second half of the binding.",
        "options": [
          "The action identifier still needs a corresponding Action",
          "The panel name is too short",
          "InputMap rejects all keys"
        ]
      },
      {
        "id": "w7-11-f",
        "type": "scenario",
        "prompt": "Two panels define the same window-level hotkey. What is the simplest robust design?",
        "answer": 1,
        "explanation": "A single owner prevents ambiguous routing within the same window.",
        "hint": "Remove competition rather than relying on lookup order.",
        "options": [
          "Register many more overlapping hotkeys",
          "Give ownership to a single root component with an explicit Action",
          "Depend on Swing picking the same winner on every launch"
        ]
      }
    ]
  },
  {
    "id": "w7-12",
    "week": 7,
    "title": "A responsive study dashboard",
    "concepts": [
      "ui integration",
      "view update"
    ],
    "source": "7_2_swing-events.pptx · deck slides 5–7 (combined 323–325)",
    "objective": "Trace the whole action-to-model-to-view path and keep the interface responsive.",
    "steps": [
      "Create the data model, controls and callbacks, then attach and show the interface. For a study queue, a selection callback updates the details view, while a load action starts work on a separate thread.",
      "Treat each refresh as a complete rendering of current state. Clear the title and disable row-specific buttons if selection disappears. When a newer request supersedes a stale worker result, ignore the stale result.",
      "A fast-looking happy path can miss empty selection or a delayed load. Test the state transitions independently and reserve the EDT for small updates and event delivery."
    ],
    "example": {
      "code": "import javax.swing.JLabel;\nimport javax.swing.SwingUtilities;\nclass Main {\n    static void refresh(JLabel details, String selected) {\n        details.setText(selected == null ? \"Choose a document\" : selected);\n    }\n    public static void main(String[] args) throws Exception {\n        SwingUtilities.invokeAndWait(() -> {\n            JLabel label = new JLabel();\n            refresh(label, \"Revision notes\");\n            System.out.println(label.getText());\n            refresh(label, null);\n            System.out.println(label.getText());\n        });\n    }\n}",
      "output": "Revision notes\nChoose a document",
      "note": "The same refresh function renders both selected and empty state."
    },
    "exercises": [
      {
        "id": "w7-12-a",
        "type": "mixed",
        "prompt": "A repository load takes ten seconds and changes the list. Which design respects state ownership and EDT timing?",
        "answer": 2,
        "explanation": "Slow reads belong on a worker. The current result is applied quickly on the event thread.",
        "hint": "Separate work that blocks from work that touches controls.",
        "options": [
          "Read on the EDT and then repaint twice",
          "Mutate Swing inside a long render operation",
          "Read on a worker and apply current results on the EDT"
        ]
      },
      {
        "id": "w7-12-b",
        "type": "trace",
        "prompt": "After the listener handles a deselection, what should details show?",
        "answer": 1,
        "explanation": "At the final step the selection is empty, so the view must clear stale details.",
        "hint": "Use the selection at the current step.",
        "options": [
          "Old document title",
          "Choose a document",
          "The first document, regardless of selection"
        ],
        "steps": [
          {
            "label": "Initial row",
            "state": "selected = Notes",
            "output": "Notes"
          },
          {
            "label": "Clear selection",
            "state": "selected = null"
          },
          {
            "label": "Refresh view",
            "state": "selected = null"
          }
        ]
      },
      {
        "id": "w7-12-c",
        "type": "multi",
        "prompt": "Which cases make good tests for a row-specific action?",
        "answer": [
          1,
          2,
          3
        ],
        "explanation": "These state transitions can separate what the controls show from what is actually selected.",
        "hint": "Test anything that may change selection or what it identifies.",
        "options": [
          "Check a colour with no requirement",
          "Clear the selected row",
          "Select a valid row",
          "Load a newly sorted list"
        ],
        "feedback": [
          "An unrelated colour check cannot exercise the action’s selection dependency.",
          "Clearing selection should disable the row-specific action and clear details.",
          "A valid selection should enable the action for that row.",
          "A reorder can move or invalidate the selected row, so stale details should be checked."
        ]
      },
      {
        "id": "w7-12-d",
        "type": "blank",
        "prompt": "Render the latest model after a reservation is committed.",
        "answer": "refresh",
        "explanation": "After the model changes, refresh should render the new state.",
        "hint": "The available method is void refresh().",
        "code": "room.reserve(selected);\n____();"
      },
      {
        "id": "w7-12-e",
        "type": "truefalse",
        "prompt": "A short EDT callback can publish an already calculated result without blocking on another task.",
        "answer": true,
        "explanation": "Updating ready state and returning immediately is appropriate on the EDT.",
        "hint": "Compare displaying a result with waiting for one."
      },
      {
        "id": "w7-12-f",
        "type": "scenario",
        "prompt": "Two asynchronous searches return out of order. Which result should update the visible list?",
        "answer": 0,
        "explanation": "A request token or equivalent check protects the display from late stale results.",
        "hint": "Track the user's latest intent instead of completion order.",
        "options": [
          "The result tied to the most recent still-active request",
          "Any result followed by a repaint",
          "The slowest result"
        ]
      }
    ]
  }
];
