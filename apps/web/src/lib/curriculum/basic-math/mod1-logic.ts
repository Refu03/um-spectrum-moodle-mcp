import type { TopicLesson } from "../types";

export const BM_MOD1_TOPICS: TopicLesson[] = [
  {
    slug: "logic-truth-tables",
    number: "1.1",
    title: "Symbolic Logic, Truth Tables & Logical Equivalence",
    shortTitle: "Logic & Truth Tables",
    chapterId: "bm-mod1",
    stewartRef: "Part I · Ch 1a–1b · Week 1",
    lectureRef: "Dr. Chng Slides 1a–1b · Epp Ch 2",
    tutorialRef: "Part I Tutorial 1 & 2 (Q1–Q4)",
    estimatedMinutes: 25,
    summary:
      "Master propositions, truth tables, conditional & biconditional traps (converse, inverse, contrapositive), tautologies, contradictions, and algebraic laws of logical equivalence.",
    prerequisites: ["Basic arithmetic and algebra"],
    hook: {
      question: "Why is 'If pigs fly, then 2 + 2 = 5' considered MATHEMATICALLY TRUE?",
      story:
        "Imagine a lecturer promises: 'If you score at least 90 on Test 1, I will buy you coffee.' Suppose you score 75 and they don't buy you coffee — did they break their promise? Of course not! What if you score 75 and they still buy you coffee? Still not a broken promise! The ONLY scenario where the promise $p \\to q$ is broken (False) is when the condition $p$ is True AND the promise $q$ is False. That single insight unlocks every truth table and proof in university mathematics.",
    },
    visuals: [
      {
        kind: "bm-logic-truth-gates",
        title: "Interactive Truth-Region & Connective Explorer",
        caption:
          "Toggle propositions p and q on/off and switch between connectives (AND, OR, Implication, Contrapositive, Converse, De Morgan) to watch which regions of the truth universe light up gold.",
        tryPrompts: [
          "Select Implication (p → q) and set p = False, q = False — watch it stay TRUE (vacuous truth)!",
          "Compare p → q with Contrapositive (¬q → ¬p): notice their glowing regions and truth tables are 100% identical.",
          "Switch to Converse (q → p) and test p = False, q = True to see why Converse is NOT equivalent to p → q.",
        ],
      },
    ],
    blocks: [
      {
        type: "definition",
        title: "Proposition (Statement) & Compound Connectives",
        source: "SIM1001 Part I Ch 1a · Epp §2.1",
        body:
          "A **proposition (statement)** is a declarative sentence that is unambiguously either True ($T$) or False ($F$), but never both. Questions ('Is $x > 0$?'), commands ('Do not sleep here'), opinions ('Chocolate is tastier'), and open sentences containing an unbound variable ('$x$ is rational') are **not** statements.",
        formula:
          "\\neg p \\text{ (not)}, \\quad p \\land q \\text{ (and)}, \\quad p \\lor q \\text{ (or)}, \\quad p \\to q \\text{ (if } p \\text{ then } q\\text{)}, \\quad p \\leftrightarrow q \\text{ (iff)}",
        note:
          "In English, 'neither $p$ nor $q$' translates to $\\neg p \\land \\neg q$ (or $\\neg(p \\lor q)$). The word 'but' in logic means AND ($\\land$).",
      },
      {
        type: "intuition",
        title: "The Four Conditional Cousins & Necessary vs. Sufficient",
        body:
          "Starting from $p \\to q$ ('if $p$, then $q$'): its **contrapositive** $\\neg q \\to \\neg p$ is ALWAYS logically equivalent to $p \\to q$. Its **converse** $q \\to p$ and **inverse** $\\neg p \\to \\neg q$ are equivalent to *each other*, NOT to $p \\to q$. Meanwhile, '$p$ only if $q$', '$p$ is sufficient for $q$', and '$q$ is necessary for $p$' ALL mean $p \\to q$! And '$q$ unless $r$' means $\\neg r \\to q$ (equivalently $q \\lor r$).",
      },
      {
        type: "formula-grid",
        heading: "Essential Algebraic Laws of Logical Equivalence (Ch 1b)",
        items: [
          {
            name: "Implication Law",
            formula: "p \\to q \\equiv \\neg p \\lor q",
            meaning: "Rewrites any arrow into pure OR/NOT so De Morgan and Distributive laws apply.",
          },
          {
            name: "Negation of Implication",
            formula: "\\neg(p \\to q) \\equiv p \\land \\neg q",
            meaning: "The ONLY way an implication fails is $p$ true and $q$ false — never another arrow!",
          },
          {
            name: "De Morgan's Laws",
            formula: "\\neg(p \\land q) \\equiv \\neg p \\lor \\neg q, \\quad \\neg(p \\lor q) \\equiv \\neg p \\land \\neg q",
            meaning: "Distributing negation flips $\\land$ into $\\lor$ and vice versa.",
          },
          {
            name: "Biconditional Law",
            formula: "p \\leftrightarrow q \\equiv (p \\to q) \\land (q \\to p)",
            meaning: "True when $p$ and $q$ have the exact same truth value.",
          },
          {
            name: "Distributive Laws",
            formula: "p \\land (q \\lor r) \\equiv (p \\land q) \\lor (p \\land r)",
            meaning: "Works in BOTH directions (OR also distributes over AND!).",
          },
          {
            name: "Absorption & Identity",
            formula: "p \\lor (p \\land q) \\equiv p, \\quad p \\land T \\equiv p, \\quad p \\lor F \\equiv p",
            meaning: "Collapses redundant compound clauses in algebraic simplification proofs.",
          },
        ],
      },
      {
        type: "definition",
        title: "Tautology, Contradiction & Logical Equivalence",
        source: "SIM1001 Part I Ch 1a–1b",
        body:
          "A compound proposition is a **tautology** ($\\mathbf{t}$) if its truth column is $T$ in every single row (e.g., $p \\lor \\neg p$). It is a **contradiction** ($\\mathbf{c}$) if its truth column is $F$ in every row (e.g., $p \\land \\neg p$). Two propositions $P$ and $Q$ are **logically equivalent** ($P \\equiv Q$) iff $P \\leftrightarrow Q$ is a tautology.",
      },
    ],
    misconceptions: [
      {
        trap: "Thinking the negation of 'If $p$, then $q$' is 'If $p$, then not $q$'.",
        whyItHappens: "In casual speech we negate the consequence, forgetting that an 'if-then' statement is a promise.",
        correction:
          "The negation of $p \\to q$ is NEVER an implication — it is the conjunction $p \\land \\neg q$. For example, negating 'If $a=17$, then $a$ is prime' gives '$a=17$ AND $a$ is not prime'.",
      },
      {
        trap: "Translating '$p$ only if $q$' backwards as $q \\to p$.",
        whyItHappens: "People see the word 'if' right before $q$ and reflexively put $q$ on the left of the arrow.",
        correction:
          "'$p$ ONLY IF $q$' means $p$ cannot happen without $q$ — so whenever $p$ holds, $q$ MUST hold: $p \\to q$. (Contrast: '$p$ if $q$' IS $q \\to p$.)",
      },
      {
        trap: "Assuming 'The real number $x$ is rational' is a proposition.",
        whyItHappens: "It looks like a clean mathematical sentence.",
        correction:
          "Because $x$ is unspecified (a free variable), its truth value depends on $x$ ($T$ for $x=2$, $F$ for $x=\\sqrt{2}$). It is a **predicate** $P(x)$, not a proposition — until you bind $x$ with a value or quantifier!",
      },
    ],
    workedExamples: [
      {
        title: "Translating 'Only If', 'Unless', 'Necessary' & 'Sufficient'",
        source: "SIM1001 Part I Tutorial 2, Q1",
        difficulty: "Standard",
        problem:
          "Rewrite each statement in clean 'if $p$, then $q$' form: (a) '111111 is prime only if it is not a multiple of 4.' (b) 'Receipt will not be issued unless you clear your balance.' (c) 'Being divisible by 3 is a necessary condition for $n$ to be divisible by 9.'",
        strategy:
          "Apply the three canonical translation rules: '$A$ only if $B$' $\\mapsto A \\to B$; '$A$ unless $B$' $\\mapsto \\neg B \\to A$; '$B$ is necessary for $A$' $\\mapsto A \\to B$.",
        steps: [
          {
            label: "Translate 'only if'",
            math: "\\text{111111 is prime} \\to \\text{111111 is not a multiple of 4}",
            why: "'$A$ only if $B$' always keeps the same order $A \\to B$.",
          },
          {
            label: "Translate 'unless'",
            math: "\\neg(\\text{clear balance}) \\to \\text{receipt will not be issued}",
            why: "'$A$ unless $B$' means 'if NOT $B$, then $A$': If you do not clear your balance, then a receipt will not be issued.",
          },
          {
            label: "Translate 'necessary condition'",
            math: "\\text{$n$ is divisible by 9} \\to \\text{$n$ is divisible by 3}",
            why: "A necessary condition sits on the RIGHT of the arrow (every multiple of 9 is necessarily divisible by 3, though not vice versa).",
          },
        ],
        finalAnswer:
          "(a) If 111111 is prime, then it is not a multiple of 4. (b) If you do not clear your balance, then a receipt will not be issued. (c) If $n$ is divisible by 9, then $n$ is divisible by 3.",
      },
      {
        title: "Algebraic Proof of Logical Equivalence (Currying Law)",
        source: "SIM1001 Part I Tutorial 2, Q4",
        difficulty: "Exam-Level",
        problem:
          "Using the laws of logical equivalence (without truth tables), prove that $(p \\to (q \\to r)) \\equiv ((p \\land q) \\to r)$.",
        strategy:
          "Eliminate every $\\to$ using $A \\to B \\equiv \\neg A \\lor B$, regroup with Associative Law, and factor $\\neg$ back out using De Morgan's Law.",
        steps: [
          {
            label: "Eliminate both implications on the LHS",
            math: "p \\to (q \\to r) \\equiv \\neg p \\lor (\\neg q \\lor r)",
            why: "Apply the Implication Law $A \\to B \\equiv \\neg A \\lor B$ twice.",
          },
          {
            label: "Regroup with Associative Law",
            math: "\\equiv (\\neg p \\lor \\neg q) \\lor r",
            why: "Disjunction $\\lor$ is associative.",
          },
          {
            label: "Factor negation via De Morgan's Law",
            math: "\\equiv \\neg(p \\land q) \\lor r",
            why: "By De Morgan's Law, $\\neg p \\lor \\neg q \\equiv \\neg(p \\land q)$.",
          },
          {
            label: "Restore the implication arrow",
            math: "\\equiv (p \\land q) \\to r",
            why: "Apply the Implication Law in reverse.",
          },
        ],
        finalAnswer:
          "$p \\to (q \\to r) \\equiv (p \\land q) \\to r$ proved in 4 algebraic law steps.",
      },
    ],
    quickChecks: [
      {
        id: "bm-1-1-q1",
        prompt: "What is the negation of the statement: 'If $a \\neq 1$ and $a \\neq 0$, then $a^2 \\neq a$'?",
        options: [
          "$a \\neq 1$ and $a \\neq 0$, and $a^2 = a$",
          "If $a \\neq 1$ and $a \\neq 0$, then $a^2 = a$",
          "If $a = 1$ or $a = 0$, then $a^2 = a$",
          "$a = 1$ or $a = 0$, and $a^2 = a$",
        ],
        correctIndex: 0,
        hint: "Recall $\\neg(P \\to Q) \\equiv P \\land \\neg Q$. Keep the hypothesis intact and negate the conclusion!",
        explanation:
          "Let $P$ be '$a \\neq 1 \\land a \\neq 0$' and $Q$ be '$a^2 \\neq a$'. Then $\\neg(P \\to Q) \\equiv P \\land \\neg Q$, which is '$a \\neq 1$ and $a \\neq 0$, and $a^2 = a$'.",
      },
      {
        id: "bm-1-1-q2",
        prompt: "Which statement is ALWAYS logically equivalent to $p \\to q$?",
        options: [
          "Converse: $q \\to p$",
          "Inverse: $\\neg p \\to \\neg q$",
          "Contrapositive: $\\neg q \\to \\neg p$",
          "Conjunction: $p \\land q$",
        ],
        correctIndex: 2,
        hint: "Rewrite $\\neg q \\to \\neg p$ using the Implication Law.",
        explanation:
          "$\\neg q \\to \\neg p \\equiv \\neg(\\neg q) \\lor \\neg p \\equiv q \\lor \\neg p \\equiv \\neg p \\lor q \\equiv p \\to q$.",
      },
    ],
    keyTakeaways: [
      "An implication $p \\to q$ is False ONLY when $p = T$ and $q = F$; its negation is $p \\land \\neg q$.",
      "Contrapositive ($\\neg q \\to \\neg p$) $\\equiv p \\to q$, whereas Converse ($q \\to p$) $\\equiv$ Inverse ($\\neg p \\to \\neg q$).",
      "For algebraic equivalence proofs, convert all $\\to$ and $\\leftrightarrow$ into $\\neg, \\land, \\lor$ first.",
    ],
  },

  {
    slug: "quantifiers-inference-proofs",
    number: "1.2",
    title: "Predicates, Quantifiers, Rules of Inference & Formal Proof",
    shortTitle: "Quantifiers & Proofs",
    chapterId: "bm-mod1",
    stewartRef: "Part I · Ch 1b–1c · Week 2",
    lectureRef: "Dr. Chng Slides 1b–1c · Formal Proof.pdf",
    tutorialRef: "Part I Tutorial 2 (Q5–Q7)",
    estimatedMinutes: 25,
    summary:
      "Turn predicates into quantified statements ($\\forall, \\exists$), negate nested quantifiers cleanly, test argument validity via truth tables and rules of inference, and master Direct, Contrapositive, and Contradiction proofs.",
    prerequisites: ["1.1 Symbolic Logic & Logical Equivalence"],
    hook: {
      question: "Why does swapping the order of 'for all' and 'there exists' completely change the universe?",
      story:
        "Compare two sentences over all real numbers: (1) '$\\forall x \\in \\mathbb{R},\\; \\exists y \\in \\mathbb{R}$ such that $x + y = 0$' — TRUE (pick $y = -x$, which can adapt to each $x$). (2) '$\\exists y \\in \\mathbb{R}$ such that $\\forall x \\in \\mathbb{R},\\; x + y = 0$' — FALSE (no single magic number $y$ cancels every $x$ simultaneously!). Quantifier order is like a two-player game: whoever moves second gets to see the first player's choice.",
    },
    visuals: [
      {
        kind: "bm-logic-truth-gates",
        title: "Validity & Implication Check Lab",
        caption:
          "Test valid inference patterns (Modus Ponens, Modus Tollens) vs. classic fallacies (Converse Error / Inverse Error) by checking whether ALL premises can be True while the conclusion is False.",
        tryPrompts: [
          "Inspect Modus Tollens: when (p → q) is True and q is False, check what truth value p is forced to take.",
          "Inspect the Inverse Error (Tutorial 2 Q6ii): when p = False and q = True, notice p → q is True and ¬p is True, yet ¬q is FALSE — a counterexample row!",
        ],
      },
    ],
    blocks: [
      {
        type: "definition",
        title: "Universal & Existential Quantifiers and Their Negations",
        source: "SIM1001 Part I Ch 1b · Epp §3.1–3.2",
        body:
          "A **predicate** $P(x)$ becomes a proposition once bound by a quantifier over a domain $D$: the **universal quantifier** $\\forall x \\in D, P(x)$ ('for every $x$, $P(x)$ holds') and the **existential quantifier** $\\exists x \\in D, P(x)$ ('there exists at least one $x$ such that $P(x)$ holds'). Negating a quantifier flips $\\forall \\leftrightarrow \\exists$ and pushes $\\neg$ inside.",
        formula:
          "\\neg(\\forall x \\in D,\\, P(x)) \\equiv \\exists x \\in D,\\, \\neg P(x) \\qquad \\neg(\\exists x \\in D,\\, P(x)) \\equiv \\forall x \\in D,\\, \\neg P(x)",
        note:
          "For universal conditionals: $\\neg(\\forall x,\\; P(x) \\to Q(x)) \\equiv \\exists x,\\; (P(x) \\land \\neg Q(x))$ — a SINGLE counterexample disproves a 'for all' claim!",
      },
      {
        type: "formula-grid",
        heading: "Core Rules of Inference (Valid Argument Forms — Ch 1c)",
        items: [
          {
            name: "Modus Ponens",
            formula: "p \\to q,\\; p \\;\\vdash\\; q",
            meaning: "If the rule holds and the trigger happens, the consequence MUST follow.",
          },
          {
            name: "Modus Tollens",
            formula: "p \\to q,\\; \\neg q \\;\\vdash\\; \\neg p",
            meaning: "If the consequence did NOT happen, the trigger could NOT have happened.",
          },
          {
            name: "Hypothetical Syllogism",
            formula: "p \\to q,\\; q \\to r \\;\\vdash\\; p \\to r",
            meaning: "Chaining implications transitively.",
          },
          {
            name: "Disjunctive Syllogism",
            formula: "p \\lor q,\\; \\neg p \\;\\vdash\\; q",
            meaning: "Process of elimination: if one of two options holds and the first is ruled out, the second holds.",
          },
          {
            name: "Converse Error (INVALID!)",
            formula: "p \\to q,\\; q \\;\\not\\vdash\\; p",
            meaning: "Classic fallacy: $q$ can be true for other reasons even when $p$ is false.",
          },
          {
            name: "Inverse Error (INVALID!)",
            formula: "p \\to q,\\; \\neg p \\;\\not\\vdash\\; \\neg q",
            meaning: "Classic fallacy: Tutorial 2 Q6(ii) — $x=2, y=3$ are neither divisible by 6, yet $xy=6$ IS!",
          },
        ],
      },
      {
        type: "theorem",
        title: "The Three Fundamental Proof Architectures",
        source: "SIM1001 Formal Proof.pdf · Devlin Ch 2",
        statement:
          "To prove a universal implication $\\forall x \\in D,\\; P(x) \\to Q(x)$, choose one of three airtight skeletons:",
        formula:
          "\\text{Direct: } P \\Rightarrow Q \\quad|\\quad \\text{Contrapositive: } \\neg Q \\Rightarrow \\neg P \\quad|\\quad \\text{Contradiction: } (P \\land \\neg Q) \\Rightarrow \\mathbf{c}",
        proofTitle: "Example: Proving 'If $n^2$ is even, then $n$ is even' via Contrapositive",
        proofSteps: [
          "State the contrapositive: 'If $n$ is odd, then $n^2$ is odd.' (Logically equivalent to the original claim.)",
          "Assume $n$ is odd, so $n = 2k + 1$ for some integer $k \\in \\mathbb{Z}$.",
          "Compute $n^2 = (2k+1)^2 = 4k^2 + 4k + 1 = 2(2k^2 + 2k) + 1$.",
          "Since $m = 2k^2 + 2k \\in \\mathbb{Z}$, $n^2 = 2m + 1$ is odd. By contraposition, if $n^2$ is even then $n$ is even. $\\blacksquare$",
        ],
      },
    ],
    misconceptions: [
      {
        trap: "Confusing a VALID argument with a TRUE conclusion.",
        whyItHappens: "Students check whether the final sentence sounds true in real life instead of testing the logical structure.",
        correction:
          "An argument $P_1, P_2, \\dots, P_n \\vdash C$ is **valid** iff there is NO **critical row** where all premises are True and the conclusion is False. You can have a valid argument with false premises, or an invalid argument with a true conclusion!",
      },
      {
        trap: "Trying to prove a $\\forall x$ statement by testing 3 or 4 numerical examples.",
        whyItHappens: "Checking examples builds intuition, so it feels convincing.",
        correction:
          "Examples can DISPROVE a $\\forall$ statement (one counterexample suffices) or PROVE an $\\exists$ statement — but to PROVE $\\forall x$, you must let $x$ be an *arbitrary* element of the domain.",
      },
    ],
    workedExamples: [
      {
        title: "Formal Deduction with Rules of Inference",
        source: "SIM1001 Part I Tutorial 2, Q6(i)",
        difficulty: "Standard",
        problem:
          "Determine whether the following argument is valid and prove it step by step: (1) If A is in Team X, then B is in Team Y. (2) If C is in Team X, then A is in Team X. (3) B is not in Team Y. Therefore, C is not in Team X.",
        strategy:
          "Assign atomic variables $p, q, r$ and apply Hypothetical Syllogism + Modus Tollens (or Modus Tollens twice).",
        steps: [
          {
            label: "Symbolize the premises and conclusion",
            math: "p: \\text{A in X},\\; q: \\text{B in Y},\\; r: \\text{C in X}. \\quad \\text{Premises: } (1)\\; p \\to q,\\; (2)\\; r \\to p,\\; (3)\\; \\neg q. \\quad \\text{Goal: } \\neg r.",
            why: "Stripping away English words exposes the pure logical skeleton.",
          },
          {
            label: "Apply Modus Tollens to (1) and (3)",
            math: "p \\to q,\\; \\neg q \\;\\vdash\\; \\neg p",
            why: "Since B is not in Team Y, A cannot be in Team X.",
          },
          {
            label: "Apply Modus Tollens to (2) and $\\neg p$",
            math: "r \\to p,\\; \\neg p \\;\\vdash\\; \\neg r",
            why: "Since A is not in Team X, C cannot be in Team X.",
          },
        ],
        finalAnswer: "The argument is **VALID** (by two applications of Modus Tollens).",
      },
      {
        title: "Negating Quantified Statements",
        source: "SIM1001 Part I Tutorial 2, Q5(iii)–(iv)",
        difficulty: "Foundation",
        problem:
          "Write the negation of: (a) $\\forall x \\in \\mathbb{R},\\; \\text{if } x > 3 \\text{ then } x^2 > 9$. (b) $\\exists x \\in \\mathbb{R},\\; (x > 0 \\land x \\text{ is even})$.",
        strategy:
          "Flip the quantifier ($\\forall \\leftrightarrow \\exists$) and apply $\\neg(P \\to Q) \\equiv P \\land \\neg Q$ or De Morgan's Law to the inner predicate.",
        steps: [
          {
            label: "Negate (a)",
            math: "\\neg(\\forall x \\in \\mathbb{R},\\; x > 3 \\to x^2 > 9) \\equiv \\exists x \\in \\mathbb{R},\\; (x > 3 \\land x^2 \\le 9)",
            why: "Flip $\\forall$ to $\\exists$, keep $x > 3$, and negate $x^2 > 9$ to $x^2 \\le 9$.",
          },
          {
            label: "Negate (b)",
            math: "\\neg(\\exists x \\in \\mathbb{R},\\; x > 0 \\land x \\text{ is even}) \\equiv \\forall x \\in \\mathbb{R},\\; (x \\le 0 \\lor x \\text{ is not even})",
            why: "Flip $\\exists$ to $\\forall$ and apply De Morgan's Law to the conjunction.",
          },
        ],
        finalAnswer:
          "(a) $\\exists x \\in \\mathbb{R},\\; x > 3 \\land x^2 \\le 9$. (b) $\\forall x \\in \\mathbb{R},\\; x \\le 0 \\lor x \\text{ is not even}$.",
      },
    ],
    quickChecks: [
      {
        id: "bm-1-2-q1",
        prompt:
          "Evaluate the argument: 'If $x$ or $y$ is divisible by 6, then $xy$ is divisible by 6. Neither $x$ nor $y$ is divisible by 6. Therefore $xy$ is not divisible by 6.'",
        options: [
          "Valid by Modus Tollens",
          "Invalid — Inverse Error (counterexample: $x = 2, y = 3$)",
          "Valid by Disjunctive Syllogism",
          "Invalid — Converse Error",
        ],
        correctIndex: 1,
        hint: "Check the form: $p \\to q,\\; \\neg p \\vdash \\neg q$. Can $xy$ be divisible by 6 even if neither $x$ nor $y$ is?",
        explanation:
          "This is the Inverse Error ($p \\to q, \\neg p \\not\\vdash \\neg q$). With $x=2, y=3$, neither is divisible by 6, yet $xy=6$ IS divisible by 6!",
      },
      {
        id: "bm-1-2-q2",
        prompt: "What is the negation of $\\forall x \\in \\mathbb{R},\\; \\exists y \\in \\mathbb{R},\\; x + y = 0$?",
        options: [
          "$\\exists x \\in \\mathbb{R},\\; \\forall y \\in \\mathbb{R},\\; x + y \\neq 0$",
          "$\\exists x \\in \\mathbb{R},\\; \\exists y \\in \\mathbb{R},\\; x + y \\neq 0$",
          "$\\forall x \\in \\mathbb{R},\\; \\forall y \\in \\mathbb{R},\\; x + y \\neq 0$",
          "$\\forall x \\in \\mathbb{R},\\; \\exists y \\in \\mathbb{R},\\; x + y \\neq 0$",
        ],
        correctIndex: 0,
        hint: "Flip EVERY quantifier from left to right as $\\neg$ passes through it.",
        explanation:
          "$\\neg(\\forall x \\exists y\\; P) \\equiv \\exists x \\neg(\\exists y\\; P) \\equiv \\exists x \\forall y\\; \\neg P$, giving $\\exists x \\in \\mathbb{R}, \\forall y \\in \\mathbb{R},\\; x+y \\neq 0$.",
      },
    ],
    keyTakeaways: [
      "Negating a quantifier flips $\\forall \\leftrightarrow \\exists$ and negates the predicate inside.",
      "An argument is valid iff no truth assignment makes all premises True and the conclusion False.",
      "Choose Contrapositive when $\\neg Q$ gives an algebraic handle (like 'odd'), and Contradiction for irrationality or uniqueness proofs.",
    ],
  },

  {
    slug: "induction-binomial-theorem",
    number: "1.3",
    title: "Mathematical Induction & the Binomial Theorem",
    shortTitle: "Induction & Binomial",
    chapterId: "bm-mod1",
    stewartRef: "Part I · Ch 1d–1e · Week 2",
    lectureRef: "Dr. Chng Slides 1d–1e",
    tutorialRef: "Part I Tutorial 2 (Q8–Q9)",
    estimatedMinutes: 28,
    summary:
      "Prove infinite families of identities, inequalities, and divisibility claims with Mathematical Induction, and expand powers or extract specific coefficients with the Binomial Theorem.",
    prerequisites: ["1.2 Formal Proof & Quantifiers"],
    hook: {
      question: "How can a 5-line proof verify infinitely many equations $n = 1, 2, 3, \\dots, 10^{100}, \\dots$ all at once?",
      story:
        "Picture an infinite line of glowing dominoes numbered $1, 2, 3, \\dots$. You do NOT need to push each domino by hand! You only need TWO guarantees: (1) You knock over the first domino $P(1)$ (the **Base Case**), and (2) every domino is spaced close enough that *if* domino $k$ falls, it ALWAYS knocks down domino $k+1$ (the **Inductive Step**). Remove either guarantee and the chain dies!",
    },
    visuals: [
      {
        kind: "bm-induction-dominoes",
        title: "Domino Induction Chain & Pascal's Binomial Explorer",
        caption:
          "Play the domino cascade for Σi = n(n+1)/2, break the base case or create a gap at domino k to see why BOTH hypotheses are essential, or switch to Pascal's Triangle to inspect Binomial Theorem rows.",
        tryPrompts: [
          "Press Play with both Base Case and Inductive Step valid — watch the wave topple every domino.",
          "Toggle 'Break Base Case' — even though every domino is spaced properly, NOTHING falls!",
          "Switch to the 'Binomial Theorem' tab and drag n = 0..7 to see how C(n, r) builds the symmetric Pascal bell.",
        ],
      },
    ],
    blocks: [
      {
        type: "theorem",
        title: "Principle of Mathematical Induction (PMI)",
        source: "SIM1001 Part I Ch 1d · Epp §5.2",
        statement:
          "Let $P(n)$ be a predicate defined for all integers $n \\ge n_0$. If BOTH of the following hold, then $P(n)$ is true for EVERY integer $n \\ge n_0$:",
        formula:
          "\\text{(1) Base Case: } P(n_0) \\text{ is true.} \\qquad \\text{(2) Inductive Step: } \\forall k \\ge n_0,\\; P(k) \\implies P(k+1).",
        note:
          "Assuming $P(k)$ in Step 2 is NOT circular reasoning! You are proving the *conditional* 'IF $P(k)$, THEN $P(k+1)$' — i.e., verifying the domino spacing.",
      },
      {
        type: "prose",
        heading: "The Three Classic SIM1001 Induction Templates",
        paragraphs: [
          "**1. Summation Identities** (e.g., $\\sum_{i=1}^{n} i^2 = \\frac{n(n+1)(2n+1)}{6}$): Write the $(k+1)$-sum by peeling off the last term: $\\sum_{i=1}^{k+1} a_i = \\left(\\sum_{i=1}^k a_i\\right) + a_{k+1}$, substitute the Inductive Hypothesis (IH), and factor cleanly.",
          "**2. Divisibility Proofs** (e.g., $7 \\mid (3^{2n} - 2^n)$): Assume $3^{2k} - 2^k = 7m$ for some $m \\in \\mathbb{Z}$. Rewrite $3^{2(k+1)} - 2^{k+1} = 9 \\cdot 3^{2k} - 2 \\cdot 2^k = 9(7m + 2^k) - 2 \\cdot 2^k = 63m + 7 \\cdot 2^k = 7(9m + 2^k)$!",
          "**3. Inequalities** (e.g., $2^n > n^2$ for $n \\ge 5$): Start from the LHS for $k+1$, substitute the IH inequality, and bound the gap cleanly using $k \\ge n_0$.",
        ],
      },
      {
        type: "theorem",
        title: "The Binomial Theorem & General Term Formula",
        source: "SIM1001 Part I Ch 1e",
        statement:
          "For any real or complex numbers $a, b$ and any non-negative integer $n \\in \\mathbb{Z}_{\\ge 0}$:",
        formula:
          "(a + b)^n = \\sum_{r=0}^{n} \\binom{n}{r} a^{n-r} b^r, \\qquad \\binom{n}{r} = \\frac{n!}{r!(n-r)!}, \\qquad T_{r+1} = \\binom{n}{r} a^{n-r} b^r",
        proofTitle: "Why Pascal's Identity Powers the Inductive Proof",
        proofSteps: [
          "Base case $n=0$: $(a+b)^0 = 1 = \\binom{0}{0} a^0 b^0$.",
          "Multiply $(a+b)^k$ by $(a+b)$ and match powers $a^{k+1-r} b^r$ from $a \\cdot \\binom{k}{r}a^{k-r}b^r$ and $b \\cdot \\binom{k}{r-1}a^{k+1-r}b^{r-1}$.",
          "Apply **Pascal's Identity**: $\\binom{k}{r} + \\binom{k}{r-1} = \\binom{k+1}{r}$ to collapse the sum into $\\sum_{r=0}^{k+1} \\binom{k+1}{r} a^{k+1-r} b^r$. $\\blacksquare$",
        ],
      },
    ],
    misconceptions: [
      {
        trap: "Writing 'Assume $P(k)$ is true for ALL $k$' in the Inductive Hypothesis.",
        whyItHappens: "Students slip 'for all' into the assumption — which literally assumes what you're trying to prove!",
        correction:
          "Always write: 'Assume $P(k)$ is true for **some arbitrary fixed integer** $k \\ge n_0$.' Then deduce $P(k+1)$.",
      },
      {
        trap: "Thinking the $(r)$-th term of $(a+b)^n$ uses $\\binom{n}{r}$.",
        whyItHappens: "Indexing starts at $r = 0$, not $r = 1$!",
        correction:
          "The **$(r+1)$-th term** is $T_{r+1} = \\binom{n}{r} a^{n-r} b^r$. So the 5th term uses $r = 4$, not $r = 5$!",
      },
    ],
    workedExamples: [
      {
        title: "Divisibility Proof by Mathematical Induction",
        source: "SIM1001 Part I Ch 1d / Tutorial 2 Q8 Style",
        difficulty: "Exam-Level",
        problem: "Prove by mathematical induction that $8^n - 3^n$ is divisible by $5$ for all integers $n \\ge 1$.",
        strategy: "Express the Inductive Hypothesis as an equation $8^k - 3^k = 5m$ ($m \\in \\mathbb{Z}$), isolate $8^k = 5m + 3^k$, and substitute into $8^{k+1} - 3^{k+1}$.",
        steps: [
          {
            label: "Base Case ($n = 1$)",
            math: "8^1 - 3^1 = 5 = 5(1)",
            why: "$5$ divides $5$, so $P(1)$ is true.",
          },
          {
            label: "Inductive Hypothesis (IH)",
            math: "\\text{Assume } 8^k - 3^k = 5m \\text{ for some } m \\in \\mathbb{Z} \\implies 8^k = 5m + 3^k",
            why: "Fix an arbitrary integer $k \\ge 1$.",
          },
          {
            label: "Inductive Step ($n = k + 1$)",
            math: "8^{k+1} - 3^{k+1} = 8(8^k) - 3(3^k) = 8(5m + 3^k) - 3(3^k) = 40m + 5 \\cdot 3^k = 5(8m + 3^k)",
            why: "Substituting $8^k = 5m + 3^k$ makes the common factor of $5$ pop out automatically!",
          },
        ],
        finalAnswer:
          "Since $8m + 3^k \\in \\mathbb{Z}$, $5 \\mid (8^{k+1} - 3^{k+1})$. By PMI, $5 \\mid (8^n - 3^n)$ for all $n \\ge 1$.",
      },
      {
        title: "Finding the Constant Term Using the Binomial Theorem",
        source: "SIM1001 Part I Tutorial 2, Q9(iii) Style",
        difficulty: "Standard",
        problem: "Without fully expanding, find the term independent of $x$ (the constant term) in $\\left(2x^2 - \\frac{1}{x}\\right)^9$.",
        strategy: "Write the general term $T_{r+1}$, collect the exponent of $x$, and solve exponent $= 0$ for $r$.",
        steps: [
          {
            label: "Write the general term $T_{r+1}$",
            math: "T_{r+1} = \\binom{9}{r}(2x^2)^{9-r}\\left(-x^{-1}\\right)^r = \\binom{9}{r} 2^{9-r}(-1)^r x^{18 - 3r}",
            why: "Separate numerical coefficients from the combined power $x^{2(9-r) - r} = x^{18-3r}$.",
          },
          {
            label: "Set the $x$-exponent to $0$",
            math: "18 - 3r = 0 \\implies r = 6",
            why: "Since $r = 6$ is an integer with $0 \\le 6 \\le 9$, a constant term exists (the 7th term).",
          },
          {
            label: "Evaluate the coefficient at $r = 6$",
            math: "T_7 = \\binom{9}{6} 2^{3}(-1)^6 = 84 \\times 8 \\times 1 = 672",
            why: "$\\binom{9}{6} = \\binom{9}{3} = \\frac{9\\cdot 8\\cdot 7}{6} = 84$.",
          },
        ],
        finalAnswer: "The constant term is **$672$** (at $r = 6$, the 7th term).",
      },
    ],
    quickChecks: [
      {
        id: "bm-1-3-q1",
        prompt: "What is the famous flaw in the 'all horses are the same colour' induction proof?",
        options: [
          "The base case $n = 1$ is false",
          "The inductive step $P(k) \\implies P(k+1)$ fails specifically at $k = 1 \\to 2$ because the two subsets of size 1 do not overlap",
          "Induction cannot be used on finite sets",
          "It needs strong induction instead",
        ],
        correctIndex: 1,
        hint: "When $k+1 = 2$, removing the first horse leaves $\\{h_2\\}$ and removing the last leaves $\\{h_1\\}$ — do they share a middle horse?",
        explanation:
          "The overlap argument requires $k + 1 \\ge 3$! At $k = 1 \\to 2$, the two 1-horse subsets are disjoint, breaking the chain right after domino 1.",
      },
      {
        id: "bm-1-3-q2",
        prompt: "What is the coefficient of $x^3$ in $(1 + 2x)^5$?",
        options: ["$10$", "$40$", "$80$", "$160$"],
        correctIndex: 2,
        hint: "Use $\\binom{5}{3}(1)^2(2)^3$.",
        explanation: "$\\binom{5}{3} \\cdot 2^3 = 10 \\times 8 = 80$.",
      },
    ],
    keyTakeaways: [
      "Mathematical Induction ALWAYS needs both a verified Base Case AND a valid Inductive Step $P(k) \\implies P(k+1)$ for all $k \\ge n_0$.",
      "For divisibility induction, express the IH as $E(k) = d \\cdot m$ and substitute the highest-base exponential into $E(k+1)$.",
      "General term of $(a+b)^n$ is $T_{r+1} = \\binom{n}{r} a^{n-r} b^r$; solve the $x$-exponent equation to pinpoint any term instantly.",
    ],
  },
];
