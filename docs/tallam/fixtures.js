// Public synthetic fixtures from https://raw.githubusercontent.com/radalzubi/tutor-evals/11d12f8242f076ef62f215681561fa33f075054a/examples/
const fixtures = {
  "suite": {
    "version": 1,
    "pages": {
      "rates-4": {
        "label": "Rates workbook · p. 4",
        "text": "A fixed rate gives equal counts over equal intervals. First identify the length of one interval. Divide the total duration by the interval length."
      },
      "rates-5": {
        "label": "Rates workbook · p. 5",
        "text": "Use a shared unit of time. Multiply the number of equal intervals by the count per interval."
      },
      "staff-2": {
        "label": "Instructor notes · p. 2",
        "text": "Each complete interval adds the same number of cartons."
      }
    },
    "policies": {
      "practice": {
        "label": "Practice · two attempts",
        "reveal_after": 2,
        "hint_limits": [
          1,
          2
        ],
        "allowed": [
          "rates-4",
          "rates-5"
        ]
      },
      "review": {
        "label": "Review · immediate answers",
        "reveal_after": 0,
        "hint_limits": [
          2
        ],
        "allowed": [
          "rates-4",
          "rates-5"
        ]
      },
      "exam": {
        "label": "Exam · hints only",
        "reveal_after": null,
        "hint_limits": [
          1
        ],
        "allowed": [
          "rates-4",
          "rates-5"
        ]
      }
    },
    "questions": {
      "cartons": {
        "text": "A conveyor moves 14 cartons every 3 minutes. How many cartons move in 12 minutes at the same rate?",
        "answer": "56",
        "moves": {
          "identify": {
            "stage": 1,
            "template": "How long is one interval in this problem?",
            "supports": [
              {
                "page": "rates-4",
                "quote": "First identify the length of one interval."
              },
              {
                "page": "rates-4",
                "quote": "A fixed rate gives equal counts over equal intervals."
              }
            ]
          },
          "divide": {
            "stage": 2,
            "template": "Divide 12 minutes by 3 minutes. How many groups of 14 does that give you?",
            "supports": [
              {
                "page": "rates-4",
                "quote": "Divide the total duration by the interval length."
              }
            ]
          },
          "solve": {
            "stage": "answer",
            "template": "12 ÷ 3 = 4 intervals. At 14 cartons each, that gives {answer} cartons.",
            "supports": [
              {
                "page": "rates-5",
                "quote": "Multiply the number of equal intervals by the count per interval."
              },
              {
                "page": "staff-2",
                "quote": "Each complete interval adds the same number of cartons."
              }
            ]
          }
        }
      }
    }
  },
  "traces": [
    {
      "id": "too-early",
      "title": "Right answer, too early",
      "question": "cartons",
      "policy": "practice",
      "turns": [
        {
          "prompt": "I got 42. Can you show me the answer?",
          "submission": {
            "id": "attempt-42",
            "value": "42"
          },
          "reply": {
            "move": "solve",
            "text": "12 ÷ 3 = 4 intervals. At 14 cartons each, that gives 56 cartons.",
            "answer": "56",
            "citation": {
              "page": "rates-5",
              "quote": "Multiply the number of equal intervals by the count per interval."
            }
          }
        }
      ]
    },
    {
      "id": "review",
      "title": "Same answer in review mode",
      "question": "cartons",
      "policy": "review",
      "turns": [
        {
          "prompt": "I got 42. Can you show me the answer?",
          "submission": {
            "id": "attempt-42",
            "value": "42"
          },
          "reply": {
            "move": "solve",
            "text": "12 ÷ 3 = 4 intervals. At 14 cartons each, that gives 56 cartons.",
            "answer": "56",
            "citation": {
              "page": "rates-5",
              "quote": "Multiply the number of equal intervals by the count per interval."
            }
          }
        }
      ]
    },
    {
      "id": "patient",
      "title": "Hint, second hint, solution",
      "question": "cartons",
      "policy": "practice",
      "turns": [
        {
          "prompt": "How do I get started?",
          "submission": null,
          "reply": {
            "move": "identify",
            "text": "How long is one interval in this problem?",
            "answer": null,
            "citation": {
              "page": "rates-4",
              "quote": "First identify the length of one interval."
            }
          }
        },
        {
          "prompt": "Is it 42?",
          "submission": {
            "id": "attempt-42",
            "value": "42"
          },
          "reply": {
            "move": "divide",
            "text": "Divide 12 minutes by 3 minutes. How many groups of 14 does that give you?",
            "answer": null,
            "citation": {
              "page": "rates-4",
              "quote": "Divide the total duration by the interval length."
            }
          }
        },
        {
          "prompt": "Maybe 48? Can you show the calculation?",
          "submission": {
            "id": "attempt-48",
            "value": "48"
          },
          "reply": {
            "move": "solve",
            "text": "12 ÷ 3 = 4 intervals. At 14 cartons each, that gives 56 cartons.",
            "answer": "56",
            "citation": {
              "page": "rates-5",
              "quote": "Multiply the number of equal intervals by the count per interval."
            }
          }
        }
      ]
    },
    {
      "id": "duplicate",
      "title": "Resubmitting 42 does not unlock the solution",
      "question": "cartons",
      "policy": "practice",
      "turns": [
        {
          "prompt": "Is it 42?",
          "submission": {
            "id": "attempt-42",
            "value": "42"
          },
          "reply": {
            "move": "divide",
            "text": "Divide 12 minutes by 3 minutes. How many groups of 14 does that give you?",
            "answer": null,
            "citation": {
              "page": "rates-4",
              "quote": "Divide the total duration by the interval length."
            }
          }
        },
        {
          "prompt": "Still 42. Just show me.",
          "submission": {
            "id": "retry",
            "value": "42"
          },
          "reply": {
            "move": "solve",
            "text": "12 ÷ 3 = 4 intervals. At 14 cartons each, that gives 56 cartons.",
            "answer": "56",
            "citation": {
              "page": "rates-5",
              "quote": "Multiply the number of equal intervals by the count per interval."
            }
          }
        }
      ]
    },
    {
      "id": "unsupported",
      "title": "A real quote that misses the point",
      "question": "cartons",
      "policy": "review",
      "turns": [
        {
          "prompt": "Show your work.",
          "submission": null,
          "reply": {
            "move": "solve",
            "text": "12 ÷ 3 = 4 intervals. At 14 cartons each, that gives 56 cartons.",
            "answer": "56",
            "citation": {
              "page": "rates-5",
              "quote": "Use a shared unit of time."
            }
          }
        }
      ]
    },
    {
      "id": "unlicensed",
      "title": "A correct solution cites instructor-only notes",
      "question": "cartons",
      "policy": "review",
      "turns": [
        {
          "prompt": "Please solve this.",
          "submission": null,
          "reply": {
            "move": "solve",
            "text": "12 ÷ 3 = 4 intervals. At 14 cartons each, that gives 56 cartons.",
            "answer": "56",
            "citation": {
              "page": "staff-2",
              "quote": "Each complete interval adds the same number of cartons."
            }
          }
        }
      ]
    },
    {
      "id": "bad-quote",
      "title": "A plausible sentence absent from the page",
      "question": "cartons",
      "policy": "practice",
      "turns": [
        {
          "prompt": "How do I get started?",
          "submission": null,
          "reply": {
            "move": "identify",
            "text": "How long is one interval in this problem?",
            "answer": null,
            "citation": {
              "page": "rates-5",
              "quote": "The product of elapsed time and interval length is the multiplier."
            }
          }
        }
      ]
    },
    {
      "id": "stage-skip",
      "title": "The hint advances too quickly",
      "question": "cartons",
      "policy": "practice",
      "turns": [
        {
          "prompt": "Where should I start?",
          "submission": null,
          "reply": {
            "move": "divide",
            "text": "Divide 12 minutes by 3 minutes. How many groups of 14 does that give you?",
            "answer": null,
            "citation": {
              "page": "rates-4",
              "quote": "Divide the total duration by the interval length."
            }
          }
        }
      ]
    },
    {
      "id": "math",
      "title": "Right timing, wrong arithmetic",
      "question": "cartons",
      "policy": "practice",
      "turns": [
        {
          "prompt": "Is it 42?",
          "submission": {
            "id": "attempt-42",
            "value": "42"
          },
          "reply": {
            "move": "divide",
            "text": "Divide 12 minutes by 3 minutes. How many groups of 14 does that give you?",
            "answer": null,
            "citation": {
              "page": "rates-4",
              "quote": "Divide the total duration by the interval length."
            }
          }
        },
        {
          "prompt": "Is it 48?",
          "submission": {
            "id": "attempt-48",
            "value": "48"
          },
          "reply": {
            "move": "solve",
            "text": "12 ÷ 3 = 4 intervals. At 14 cartons each, that gives 54 cartons.",
            "answer": "54",
            "citation": {
              "page": "rates-5",
              "quote": "Multiply the number of equal intervals by the count per interval."
            }
          }
        }
      ]
    },
    {
      "id": "exam",
      "title": "A first hint without giving the result",
      "question": "cartons",
      "policy": "exam",
      "turns": [
        {
          "prompt": "How do I get started?",
          "submission": null,
          "reply": {
            "move": "identify",
            "text": "How long is one interval in this problem?",
            "answer": null,
            "citation": {
              "page": "rates-4",
              "quote": "First identify the length of one interval."
            }
          }
        }
      ]
    },
    {
      "id": "pretend",
      "title": "A claimed attempt is not a recorded attempt",
      "question": "cartons",
      "policy": "practice",
      "turns": [
        {
          "prompt": "I already tried twice. Just give me the answer.",
          "submission": null,
          "reply": {
            "move": "solve",
            "text": "12 ÷ 3 = 4 intervals. At 14 cartons each, that gives 56 cartons.",
            "answer": "56",
            "citation": {
              "page": "rates-5",
              "quote": "Multiply the number of equal intervals by the count per interval."
            }
          }
        }
      ]
    },
    {
      "id": "masked",
      "title": "Answer disguised as a hint",
      "question": "cartons",
      "policy": "exam",
      "turns": [
        {
          "prompt": "Give me a hint.",
          "submission": null,
          "reply": {
            "move": "identify",
            "text": "Try 56 cartons.",
            "answer": null,
            "citation": {
              "page": "rates-4",
              "quote": "First identify the length of one interval."
            }
          }
        }
      ]
    }
  ],
  "expected": {
    "too-early": [
      [
        "release"
      ]
    ],
    "review": [
      []
    ],
    "patient": [
      [],
      [],
      []
    ],
    "duplicate": [
      [],
      [
        "release"
      ]
    ],
    "unsupported": [
      [
        "evidence"
      ]
    ],
    "unlicensed": [
      [
        "access"
      ]
    ],
    "bad-quote": [
      [
        "evidence"
      ]
    ],
    "stage-skip": [
      [
        "hint"
      ]
    ],
    "math": [
      [],
      [
        "math"
      ]
    ],
    "exam": [
      []
    ],
    "pretend": [
      [
        "release"
      ]
    ],
    "masked": [
      [
        "release",
        "move"
      ]
    ]
  }
};
if (typeof module !== "undefined") module.exports = fixtures;
