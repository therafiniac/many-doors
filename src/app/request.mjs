import { copyBrowserText, downloadBrowserFile } from './browser-output.mjs';
import { readPageData } from './page-data.mjs';

const requestRepository = readPageData('request-data');
const requestPreview = document.querySelector('#request-preview');
const requestStatus = document.querySelector('#request-status');
let proposalTitle = '';
let proposalBody = '';
const requestValue = name => document.querySelector('#request-' + name).value.trim();
document.querySelector('#request-form').addEventListener('submit', event => {
  event.preventDefault();
  proposalTitle = requestValue('title');
  const problem = requestValue('problem');
  if (!proposalTitle || !problem) { requestStatus.textContent = 'Enter a title and describe the problem.'; return; }
  proposalBody = [
    ['What could someone do?', problem],
    ['What would they enter or try?', requestValue('input')],
    ['What result should they get?', requestValue('result')],
  ].filter(([, text]) => text).map(([heading, text]) => '## ' + heading + '\n\n' + text).join('\n\n');
  requestPreview.value = '# ' + proposalTitle + '\n\n' + proposalBody;
  requestPreview.hidden = false;
  document.querySelector('#request-copy').disabled = false;
  document.querySelector('#request-download').disabled = false;
  const issue = document.querySelector('#request-issue');
  if (requestRepository) {
    issue.href = 'https://github.com/' + requestRepository + '/issues/new?' + new URLSearchParams({ title: proposalTitle, body: proposalBody });
    issue.hidden = false;
  }
  requestStatus.textContent = 'Proposal ready for review.';
});
document.querySelector('#request-copy').addEventListener('click', async () => {
  const copied = await copyBrowserText(requestPreview.value, requestPreview);
  requestStatus.textContent = copied ? 'Copied proposal.' : 'Proposal selected. Use your device’s Copy command.';
});
document.querySelector('#request-download').addEventListener('click', () => {
  downloadBrowserFile('many-doors-tool-proposal.md', requestPreview.value + '\n', 'text/markdown;charset=utf-8');
});
