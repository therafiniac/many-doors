const log = (line, value) => ({ line, value });
const queue = (line, lane, label, ...actions) => ({ line, lane, label, actions });
const eventExamples = [
  {
    id: 'sync-log',
    title: 'Script, promise, and timer',
    lines: [
      'console.log("start");',
      'setTimeout(() => console.log("timer"), 0);',
      'Promise.resolve().then(() => console.log("promise"));',
      'console.log("end");',
    ],
    order: ['start', 'end', 'promise', 'timer'],
    challenge: 'basic',
    actions: [
      log(1, 'start'), queue(2, 'timers', 'timer', log(2, 'timer')),
      queue(3, 'microtasks', 'promise', log(3, 'promise')), log(4, 'end'),
    ],
  },
  {
    title: 'A microtask schedules another',
    lines: [
      'queueMicrotask(() => {',
      '  console.log("first");',
      '  queueMicrotask(() => console.log("nested"));',
      '});',
      'queueMicrotask(() => console.log("second"));',
    ],
    order: ['first', 'second', 'nested'],
    challenge: 'nested',
    actions: [
      queue(1, 'microtasks', 'first', log(2, 'first'), queue(3, 'microtasks', 'nested', log(3, 'nested'))),
      queue(5, 'microtasks', 'second', log(5, 'second')),
    ],
  },
  {
    title: 'A timer schedules a microtask',
    lines: [
      'setTimeout(() => {',
      '  console.log("first timer");',
      '  queueMicrotask(() => console.log("microtask"));',
      '}, 0);',
      'setTimeout(() => console.log("second timer"), 0);',
    ],
    order: ['first timer', 'microtask', 'second timer'],
    challenge: 'timers',
    actions: [
      queue(1, 'timers', 'first timer', log(2, 'first timer'), queue(3, 'microtasks', 'microtask', log(3, 'microtask'))),
      queue(5, 'timers', 'second timer', log(5, 'second timer')),
    ],
  },
  {
    id: 'deferred-log',
    title: 'Move a log into the promise',
    lines: [
      'console.log("start");',
      'setTimeout(() => console.log("timer"), 0);',
      'Promise.resolve().then(() => {',
      '  console.log("promise");',
      '  console.log("end");',
      '});',
    ],
    order: ['start', 'promise', 'end', 'timer'],
    actions: [
      log(1, 'start'), queue(2, 'timers', 'timer', log(2, 'timer')),
      queue(3, 'microtasks', 'promise', log(4, 'promise'), log(5, 'end')),
    ],
  },
];

function eventFrames({ actions }) {
  const lanes = { stack: ['Global script'], microtasks: [], timers: [], console: [] };
  const frames = [];
  function save(line, lane, message) {
    frames.push({
      line, lane, message,
      lanes: Object.fromEntries(Object.entries(lanes).map(([key, values]) => [
        key, values.map(item => item.label ?? item),
      ])),
    });
  }
  function run(statements) {
    for (const action of statements) {
      if (action.lane) {
        lanes[action.lane].push(action);
        save(action.line, action.lane, `Queued “${action.label}” in the ${action.lane === 'timers' ? 'timer' : 'microtask'} lane.`);
      } else {
        lanes.stack.unshift('console.log');
        lanes.console.push(action.value);
        save(action.line, 'console', `Printed “${action.value}” to the console.`);
        lanes.stack.shift();
      }
    }
  }

  save(0, 'stack', 'The global script is ready. Predict the log order, then step through it.');
  run(actions);
  lanes.stack.pop();
  save(0, 'stack', 'The global script returned. With the stack empty, any queued microtasks run before the next timer.');
  while (lanes.microtasks.length || lanes.timers.length) {
    const isMicrotask = lanes.microtasks.length > 0;
    const callback = (isMicrotask ? lanes.microtasks : lanes.timers).shift();
    lanes.stack.push(callback.label);
    save(callback.line, 'stack', `Running “${callback.label}” from the ${isMicrotask ? 'microtask queue' : 'timer lane'}.`);
    run(callback.actions);
    lanes.stack.pop();
    save(0, 'stack', `“${callback.label}” returned. The stack is empty again.`);
  }
  frames.at(-1).message += ' The trace is complete.';
  return frames;
}

function frames(rows, laneKeys) {
  return rows.map(([line, lane, message, ...values]) => ({
    line, lane, message,
    lanes: Object.fromEntries(laneKeys.map((key, index) => [key, values[index] ?? []])),
  }));
}

const scopeLanes = { local: 'Local scope', outer: 'Outer scope', global: 'Global scope', console: 'Console' };
const referenceLanes = { bindings: 'Variable bindings', objects: 'Objects', console: 'Console' };

export const javascriptTraces = {
  'event-loop': {
    title: 'Event Loop Lab',
    lanes: { stack: 'Call stack', microtasks: 'Microtask queue', timers: 'Timer callbacks', console: 'Console' },
    examples: eventExamples.map(example => ({ ...example, frames: eventFrames(example) })),
  },
  'scope-closures': {
    title: 'Scope & Closures Lab',
    lanes: scopeLanes,
    examples: [
      {
        title: 'Look up a shadowed name',
        lines: [
          'const label = "global";',
          'function outer() {',
          '  const label = "outer";',
          '  function inner() {',
          '    console.log(label);',
          '  }',
          '  inner();',
          '}',
          'outer();',
        ],
        frames: frames([
          [0, 'global', 'Where will JavaScript find label when inner reads it?'],
          [1, 'global', 'The script creates the first label.', [], [], ['label = "global"']],
          [9, 'outer', 'Calling outer opens its local scope.', [], ['outer()'], ['label = "global"']],
          [3, 'outer', 'The label in outer shadows the global label.', [], ['label = "outer"'], ['label = "global"']],
          [7, 'local', 'Calling inner opens another scope. It has no local label.', ['inner()'], ['label = "outer"'], ['label = "global"']],
          [5, 'outer', 'Lookup starts inside inner and stops at the first match, in outer.', ['inner()'], ['label = "outer"'], ['label = "global"'], ['"outer"']],
        ], Object.keys(scopeLanes)),
      },
      {
        id: 'shared-counter',
        title: 'Keep a counter alive',
        lines: [
          'function makeCounter() {',
          '  let count = 0;',
          '  return () => ++count;',
          '}',
          'const next = makeCounter();',
          'console.log(next());',
          'console.log(next());',
        ],
        frames: frames([
          [0, 'global', 'Watch what happens to count after makeCounter returns.'],
          [5, 'outer', 'The call creates a fresh environment for makeCounter.', [], ['makeCounter()']],
          [2, 'outer', 'count starts at zero inside that environment.', [], ['count = 0']],
          [3, 'outer', 'The returned function retains access to count. The call has finished.', [], ['count = 0 · retained'], ['next → returned function']],
          [6, 'outer', 'next looks up and updates the same retained binding.', ['next()'], ['count = 1 · retained'], ['next → returned function'], ['1']],
          [7, 'console', 'Calling next again uses the binding updated by the first call.', ['next()'], ['count = 2 · retained'], ['next → returned function'], ['1', '2']],
        ], Object.keys(scopeLanes)),
      },
      {
        id: 'separate-counters',
        title: 'Create two independent counters',
        lines: [
          'function makeCounter() {',
          '  let count = 0;',
          '  return () => ++count;',
          '}',
          'const first = makeCounter();',
          'const second = makeCounter();',
          'console.log(first());',
          'console.log(first());',
          'console.log(second());',
        ],
        frames: frames([
          [0, 'global', 'Follow the count binding created by each call.'],
          [5, 'outer', 'Calling makeCounter creates the first count binding at zero.', [], ['first: count = 0'], ['first → closure with its own count']],
          [6, 'outer', 'The second call creates a separate count binding at zero.', [], ['first: count = 0', 'second: count = 0'], ['first → first closure', 'second → second closure']],
          [7, 'outer', 'first updates only its own count.', ['first()'], ['first: count = 1', 'second: count = 0'], ['first → first closure', 'second → second closure'], ['1']],
          [8, 'outer', 'Calling first again uses the same binding as before.', ['first()'], ['first: count = 2', 'second: count = 0'], ['first → first closure', 'second → second closure'], ['1', '2']],
          [9, 'console', 'second starts from its own zero and increments it to one.', ['second()'], ['first: count = 2', 'second: count = 1'], ['first → first closure', 'second → second closure'], ['1', '2', '1']],
        ], Object.keys(scopeLanes)),
      },
    ],
  },
  'objects-references': {
    title: 'Objects & References Lab',
    lanes: referenceLanes,
    examples: [
      {
        id: 'shared-object',
        title: 'Mutation and reassignment',
        lines: [
          'const original = { count: 1 };',
          'let alias = original;',
          'alias.count = 2;',
          'console.log(original.count);',
          'alias = { count: 9 };',
          'console.log(original.count, alias.count);',
        ],
        frames: frames([
          [0, 'bindings', 'Follow the arrows from each variable to its object.'],
          [1, 'objects', 'Creating the object gives it an identity, Object A.', ['original → A'], ['A · { count: 1 }']],
          [2, 'bindings', 'Assigning original to alias copies its reference.', ['original → A', 'alias → A'], ['A · { count: 1 }']],
          [3, 'objects', 'The write changes Object A itself. Both variables still point to A.', ['original → A', 'alias → A'], ['A · { count: 2 }']],
          [4, 'console', 'Reading through original sees that same change.', ['original → A', 'alias → A'], ['A · { count: 2 }'], ['2']],
          [5, 'bindings', 'Reassigning alias makes it point to a new object, B.', ['original → A', 'alias → B'], ['A · { count: 2 }', 'B · { count: 9 }'], ['2']],
          [6, 'console', 'The variables now read from different objects.', ['original → A', 'alias → B'], ['A · { count: 2 }', 'B · { count: 9 }'], ['2', '2 9']],
        ], Object.keys(referenceLanes)),
      },
      {
        title: 'A shallow copy shares nested objects',
        lines: [
          'const original = { settings: { dark: false } };',
          'const copy = { ...original };',
          'copy.settings.dark = true;',
          'console.log(original.settings.dark);',
          'console.log(original === copy);',
        ],
        frames: frames([
          [0, 'objects', 'Track the outer objects and their nested settings.'],
          [1, 'objects', 'The original object contains a reference to the nested settings object.', ['original → A'], ['A · settings → B', 'B · { dark: false }']],
          [2, 'bindings', 'Spread creates C. Its settings property points to the same B.', ['original → A', 'copy → C'], ['A · settings → B', 'B · { dark: false }', 'C · settings → B']],
          [3, 'objects', 'Changing copy.settings.dark writes to B.', ['original → A', 'copy → C'], ['A · settings → B', 'B · { dark: true }', 'C · settings → B']],
          [4, 'console', 'Both paths lead to B, so original reads true too.', ['original → A', 'copy → C'], ['A · settings → B', 'B · { dark: true }', 'C · settings → B'], ['true']],
          [5, 'console', 'The outer objects A and C still have different identities.', ['original → A', 'copy → C'], ['A · settings → B', 'B · { dark: true }', 'C · settings → B'], ['true', 'false']],
        ], Object.keys(referenceLanes)),
      },
      {
        id: 'copied-object',
        title: 'Copy the object before changing it',
        lines: [
          'const original = { count: 1 };',
          'let alias = { ...original };',
          'alias.count = 2;',
          'console.log(original.count);',
          'alias = { count: 9 };',
          'console.log(original.count, alias.count);',
        ],
        frames: frames([
          [0, 'bindings', 'See which object each variable points to after the spread.'],
          [1, 'objects', 'original points to Object A.', ['original → A'], ['A · { count: 1 }']],
          [2, 'bindings', 'Spread creates a new Object B and copies the numeric count into it.', ['original → A', 'alias → B'], ['A · { count: 1 }', 'B · { count: 1 }']],
          [3, 'objects', 'Only the count in Object B changes.', ['original → A', 'alias → B'], ['A · { count: 1 }', 'B · { count: 2 }']],
          [4, 'console', 'original still reads the value in Object A.', ['original → A', 'alias → B'], ['A · { count: 1 }', 'B · { count: 2 }'], ['1']],
          [5, 'bindings', 'Reassigning alias points it at a third object.', ['original → A', 'alias → C'], ['A · { count: 1 }', 'C · { count: 9 }'], ['1']],
          [6, 'console', 'The original still prints one. The replacement prints nine.', ['original → A', 'alias → C'], ['A · { count: 1 }', 'C · { count: 9 }'], ['1', '1 9']],
        ], Object.keys(referenceLanes)),
      },
    ],
  },
};

export const runtimeExercises = {
  'event-loop': {
    title: 'Follow the event loop',
    scenarios: [
      {
        example: 'sync-log', prompt: 'Predict where “end” appears while it is logged by the main script.',
        alternatives: [['start', 'promise', 'end', 'timer'], ['start', 'end', 'timer', 'promise']],
      },
      {
        example: 'deferred-log', prompt: 'Move the “end” log inside the promise callback. Predict the new order.',
        alternatives: [['start', 'end', 'promise', 'timer'], ['start', 'timer', 'promise', 'end']],
      },
    ],
  },
  'scope-closures': {
    title: 'Follow a retained variable',
    scenarios: [
      {
        example: 'shared-counter', prompt: 'Predict what two calls to the same counter will print.',
        alternatives: [['1', '1'], ['0', '1']],
      },
      {
        example: 'separate-counters', prompt: 'Create a second counter. Predict what it prints after the first counter has run twice.',
        alternatives: [['1', '2', '3'], ['1', '1', '1']],
      },
    ],
  },
  'objects-references': {
    title: 'Follow an object reference',
    scenarios: [
      {
        example: 'shared-object', prompt: 'Predict what original prints after alias changes count and then points to a new object.',
        alternatives: [['1', '1 9'], ['2', '9 9']],
      },
      {
        example: 'copied-object', prompt: 'Use object spread when assigning alias. Predict whether the original still changes.',
        alternatives: [['2', '2 9'], ['1', '9 9']],
      },
    ],
  },
};
