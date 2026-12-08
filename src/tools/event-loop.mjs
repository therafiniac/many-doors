import { mountJavascriptTrace } from '../app/javascript-trace-ui.mjs';
import { reportChallenge } from '../app/challenge-ui.mjs';

const correct = new Set();
reportChallenge({ correct: [] });
mountJavascriptTrace(document.querySelector('[data-js-trace]'), {
  onPrediction(example) {
    correct.add(example);
    reportChallenge({ correct: [...correct] });
  },
});
