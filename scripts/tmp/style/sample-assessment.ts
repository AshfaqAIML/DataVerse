  assessment: [
    {
      id: "h-as-1",
      prompt: "What does 'Hello ' || NULL return in PostgreSQL?",
      options: [
        { text: "NULL — a single NULL operand makes the entire || expression NULL", correct: true, feedback: "Correct — || is all-or-nothing: one missing piece erases the whole string." },
        { text: "The text 'Hello '", correct: false, feedback: "That is concat() behavior — it blanks the NULL and keeps the rest." },
        { text: "An empty string", correct: false, feedback: "Neither half survives as '' — the expression has no value at all." },
        { text: "An error, NULL is not allowed with ||", correct: false, feedback: "It is perfectly legal — which is exactly why it slips into reports unnoticed." },
      ],
      explanation: "|| propagates NULL across the whole chain. concat() substitutes an empty string; concat_ws() skips the NULL entirely — choose the behavior on purpose.",
    },
    {
      id: "h-as-2",
      prompt: "You need 'FIRST MIDDLE LAST' with a possibly-NULL middle name, and no stray double spaces when it is missing. Which call?",
      options: [
        { text: "concat_ws(' ', first, middle, last)", correct: true, feedback: "Correct — the separator appears only between pieces that actually exist." },
        { text: "first || ' ' || middle || ' ' || last", correct: false, feedback: "A NULL middle wipes out the entire name — the || trap." },
        { text: "concat(first, ' ', middle, ' ', last)", correct: false, feedback: "concat blanks the NULL but keeps both separators: 'First  Last' with two spaces." },
        { text: "upper(first || middle || last)", correct: false, feedback: "Same NULL trap as ||, plus it destroys the casing and the spaces you wanted." },
      ],
      explanation: "concat_ws places its separator only between non-NULL arguments, so the label reads naturally whether the middle name is there or not.",
    },
    {
      id: "h-as-3",
      prompt: "split_part('marcus.chen@example.com', '@', 2) returns",
      options: [
        { text: "'example.com' — fields count from 1, and field 2 is after the first @", correct: true, feedback: "Correct — the delimiter is consumed and the second field handed back." },
        { text: "'marcus.chen'", correct: false, feedback: "That is field 1 — counting starts at 1 on the left of the delimiter." },
        { text: "An error, because the delimiter appears only once", correct: false, feedback: "One delimiter makes exactly two fields — no error, no NULL." },
        { text: "NULL", correct: false, feedback: "NULL only comes from NULL input; a missing field would be the empty string ''." },
      ],
      explanation: "split_part numbers fields from 1: everything before the delimiter is field 1, everything after is field 2 — the email-splitting move.",
    },
    {
      id: "h-as-4",
      prompt: "Which LIKE pattern matches names whose SECOND character is 'o'?",
      options: [
        { text: "'_o%'", correct: true, feedback: "Correct — _ consumes exactly one character, o must be next, % swallows the rest." },
        { text: "'%o%'", correct: false, feedback: "That matches an o anywhere in the string, not specifically in second place." },
        { text: "'o%'", correct: false, feedback: "That demands o as the FIRST character of the name." },
        { text: "'_o'", correct: false, feedback: "Almost — but with no %, this matches only two-character names." },
      ],
      explanation: "Read patterns left to right: _ is exactly one character, % is any run (including none). To pin a letter in second place, spend one _ before it.",
    },
    {
