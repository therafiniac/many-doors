const guide = 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide';

const domains = [
  { id: 'values', title: 'Values and variables', description: 'Store values and see how numbers and strings behave differently.', icon: 'layers' },
  { id: 'logic', title: 'Decisions', description: 'Evaluate comparisons and choose which branch of code runs.', icon: 'target' },
  { id: 'collections', title: 'Arrays', description: 'Work with ordered lists and transform the values inside them.', icon: 'book' },
  { id: 'runtime', title: 'How JavaScript runs', description: 'Trace callbacks, retained variables, and shared objects one step at a time.', icon: 'play' },
];

const groups = [
  ['values', 'Numbers, strings, and variables',
    'A small shop asks you to display the cost of a basket and a label that includes the quantity.',
    'Change the inputs to see how addition and string concatenation differ.', 'js-values', [
      ['types', 'Numbers and strings', 'A numeric value such as 7 can be used in arithmetic. A quoted value such as "7" is a string. In JavaScript, the + operator adds two numbers and concatenates when one operand is a string.', 'What is the result of "7" + 3?', '"73"', '10', '"10"'],
      ['const', 'Constant bindings', 'Declare a binding with const when you do not plan to assign a new value to that name. A const binding must be initialized and cannot be reassigned.', 'Which declaration prevents reassigning the name price?', 'const price = 7;', 'let price = 7;', 'var price = 7;'],
      ['let', 'Changing values', 'Use let for a block-scoped binding when the value will be reassigned. For example, let quantity = 1; quantity = 2; leaves quantity holding 2.', 'After let count = 1; count = 5; what does count hold?', '5', '1', 'undefined'],
    ]],
  ['logic', 'Comparisons and conditions',
    'The shop gives free delivery to orders whose subtotal reaches 30. The checkout must display the correct delivery message.',
    'Adjust the subtotal and test what happens exactly at the threshold.', 'js-logic', [
      ['strict-equality', 'Strict equality', 'The === operator compares two values without converting their types. For example, 3 === "3" is false because one operand is a number and the other is a string.', 'What does 5 === "5" return?', 'false', 'true', '5'],
      ['threshold', 'Inclusive comparisons', 'The >= operator means greater than or equal to. It includes the boundary. The > operator excludes the boundary.', 'Which condition includes orders whose subtotal is exactly 30?', 'subtotal >= 30', 'subtotal > 30', 'subtotal < 30'],
      ['branches', 'If and else', 'JavaScript runs the if block when the condition is truthy. If the condition is falsy and an else block is present, JavaScript runs that block instead.', 'With a subtotal of 20, which block runs in if (subtotal >= 30) { … } else { … }?', 'The else block', 'The if block', 'Both blocks'],
    ]],
  ['collections', 'Arrays, map, and filter',
    'The shop has a list of prices. It needs a second list with each price doubled, and another list that leaves out small orders.',
    'Compare the effect of selecting an item, mapping a list, and filtering it.', 'js-arrays', [
      ['index', 'Array indexes', 'An array stores values in order. JavaScript arrays start at index 0, so prices[0] reads the first element.', 'What is [8, 13, 21][0]?', '8', '13', '21'],
      ['map', 'Transforming with map', 'The map method calls a function for each element and returns a new array containing the results. The result has the same length as the original array.', 'What does [2, 4, 6].map(n => n * 2) return?', '[4, 8, 12]', '[2, 4, 6]', '[12]'],
      ['filter', 'Selecting with filter', 'The filter method returns a new array containing the original elements that pass a test. It keeps their original order.', 'What does [2, 4, 6].filter(n => n >= 4) return?', '[4, 6]', '[2, 4, 6]', '[6, 4]'],
    ]],
  ['runtime', 'How JavaScript Runs',
    'A shop’s receipt screen prints messages out of order, keeps counters between clicks, and updates shared settings. Trace each behavior to see where it comes from.',
    'Predict what the console will print. Step through the highlighted lines, then try the variation and explain what changed.', 'js-runtime', [
      ['runtime-microtasks', 'When callbacks run', 'The current script runs to completion before queued promise callbacks run. The browser drains microtasks before it starts the next ready timer callback.', 'A script logs A, schedules a zero-delay timer that logs B, then schedules a promise callback that logs C. What order does the console show?', 'A → C → B', 'A → B → C', 'C → A → B'],
      ['runtime-closure', 'What a closure retains', 'A returned function can still use the bindings from the scope where it was created. Calling the outer function again creates a separate set of bindings.', 'Two counters come from separate calls to makeCounter(). Calling the first counter twice prints 1, then 2. What does the second print on its first call?', '1', '2', '3'],
      ['runtime-reference', 'When objects are shared', 'Assigning one object variable to another copies its reference. Both variables can access the same object until one is reassigned to a different object.', 'Given const a = { count: 1 }; const b = a; b.count = 4; what is a.count?', '4', '1', 'undefined'],
    ], 'how-javascript-runs'],
];

const missions = groups.map(([domain, title, scenario, task, simulation, entries, id = domain]) => ({
  id, domain, title, scenario, task, simulation,
  objectives: entries.map(([id, title, explanation, prompt, ...options]) => ({ id, title, explanation, prompt, options })),
}));

const questions = missions.flatMap(mission => mission.objectives.map(question => ({
  ...question, mission: mission.id, domain: mission.domain,
})));
const questionBank = questions.map(question => ({ ...question, objectiveId: question.id }));

export default {
  id: 'javascript', title: 'JavaScript Fundamentals', label: 'JAVASCRIPT',
  eyebrow: 'PROGRAMMING FOUNDATIONS',
  headline: ['Learn JavaScript', 'by trying it'],
  summary: 'Practice values, decisions, and arrays, then trace how JavaScript runs code behind the scenes.',
  skillLabel: 'Skills practiced', domainLabel: 'topics', namedGuide: 'MDN JavaScript Guide',
  guide, domains, missions, questions, questionBank,
  assessments: {
    diagnostic: { title: 'Quick check', counts: [1, 1, 1, 1], minutes: null },
    exam: { title: 'Timed practice', counts: [2, 2, 2, 2], minutes: 11 },
  },
};
