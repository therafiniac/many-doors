const aliases = {
  'az-900': 'az900 azure fundamentals microsoft certification practice exam',
  javascript: 'js learn javascript programming coding beginner',
  'event-loop': 'js asynchronous async promises event loop call stack microtask task queue timer timeout',
  'dom-events': 'javascript js dom click event listener event propagation bubbling capture target currenttarget stoppropagation',
  'scope-closures': 'js javascript closures lexical scope scope chain variable shadowing lookup',
  'objects-references': 'js javascript object reference mutation reassignment shallow copy spread alias',
  'batch-image': 'bulk batch resize convert many multiple photos images jpeg jpg png webp',
  'blur-image': 'blur part image photo face pixelate soften area rectangle',
  'bill-splitter': 'split dinner restaurant check split costs with friends share evenly pay tip',
  'budget-planner': 'monthly spending budget plan income money',
  'calendar-exporter': 'ics appointment meeting calendar event outlook google apple',
  'checklist-builder': 'to do list tasks packing list print printable checklist',
  'color-contrast': 'accessible colors accessibility wcag contrast text background',
  'color-converter': 'hex rgb hsl colour convert',
  'compress-pdf': 'reduce shrink pdf file size mb optimize scanned document',
  'crop-image': 'crop cut trim photo picture jpeg jpg png webp pixels',
  'csv-viewer': 'spreadsheet rows columns table open csv tsv',
  'csv-cleaner': 'clean csv tsv spreadsheet remove duplicate blank rows columns trim whitespace',
  'date-calculator': 'count days between dates day difference calendar weeks',
  'digital-storage': 'bytes megabytes gigabytes terabytes mb gb download size',
  'discount-calculator': 'sale price percent off checkout sales tax shopping',
  'expense-tracker': 'track money spending receipts export expenses',
  'focus-timer': 'pomodoro study timer focus session work break',
  'flashcard-maker': 'study cards revision memorize quiz',
  'file-checksum': 'file hash checksum verify integrity sha256 sha384 sha512 sha-256 sha-384 sha-512 compare digest',
  'grade-planner': 'grades final exam marks weighted average needed score',
  'image-converter': 'convert image photo picture change format jpeg jpg png webp',
  'image-contact-sheet': 'contact sheet photo collage montage thumbnail grid printable image proof photos',
  'image-palette': 'image picture photo extract colors hex dominant color palette generator swatch',
  'image-to-base64': 'image png jpg jpeg webp to base64 image data uri data url encode inline',
  'images-to-pdf': 'jpg jpeg png webp photo picture image images pdf combine convert',
  'image-resizer': 'reduce photo size shrink compress image resize picture change pixels jpeg jpg png webp',
  'json-csv-converter': 'spreadsheet export rows to json convert excel csv',
  'json-workbench': 'json formatter prettify validate syntax minify',
  'number-base': 'binary decimal hexadecimal octal hex',
  'number-pdf': 'number pdf add page numbers paginate numbering pages footer header',
  'merge-pdf': 'join combine multiple pdfs documents concatenate pdf',
  'paint-estimator': 'how much paint wall room area coats',
  'password-generator': 'generate create strong random secure password',
  'pdf-to-images': 'pdf jpg jpeg png images photo picture convert export render pages',
  'pdf-ocr': 'ocr pdf optical character recognition scanned scan extract text image document convert to txt',
  'searchable-pdf': 'ocr searchable pdf make scanned pdf searchable add selectable text layer scan into searchable document',
  'extract-pdf-text': 'extract selectable text pdf to txt copy content digital document',
  'fill-pdf-form': 'fillable pdf fill edit form acroform form fields checkbox dropdown flatten filled pdf',
  'pdf-toolbox': 'pdf extract keep remove delete select reorder rearrange sort pages document organize file',
  'percentage-calculator': 'percent percentage increase decrease change calculator',
  'qr-code-maker': 'qr qrcode generator create barcode link wifi password share network',
  'qr-code-reader': 'qr qrcode reader scanner scan decode read qr code image photo screenshot barcode',
  'random-picker': 'choose random name raffle winner draw',
  'recipe-scaler': 'change serving portions ingredients cooking baking',
  'rotate-image': 'rotate turn flip mirror image photo picture clockwise horizontal vertical',
  'rotate-pdf': 'rotate pdf pages orientation straighten turn clockwise counterclockwise portrait landscape',
  'split-pdf': 'split separate extract pdf pages individual file ranges',
  'statistics-playground': 'mean median standard deviation distribution average outlier',
  'strip-image-metadata': 'remove strip delete photo image metadata exif gps location iptc camera',
  'text-encoding': 'base64 encode decode url percent escape',
  'text-workbench': 'word counter count words character counter characters change case clean lines',
  'text-diff': 'compare two text files differences text diff added removed lines versions line comparison',
  'time-zone-planner': 'timezone meeting time world clock city compare',
  'trip-cost': 'fuel gas petrol cost road trip mileage distance',
  'trim-audio': 'trim audio cut mp3 wav audio clip crop sound song slice music recording',
  'unit-converter': 'units length volume weight temperature kilometers miles pounds kilograms celsius fahrenheit inches centimeters litres',
  'unit-price': 'grocery compare price per unit best value price per gram',
  'utm-builder': 'utm link url generator builder ga analytics digital marketing campaign tracking parameters',
  'uuid-generator': 'generate random uuid guid v4 universal unique identifier bulk',
  'watermark-image': 'watermark add text stamp to image photo batch png jpg webp',
  'watermark-pdf': 'watermark add stamp words text diagonal draft confidential pdf',
  'work-hours': 'timesheet shift hours breaks work duration overtime',
};

const conversionPhrases = {
  'images-to-pdf': ['jpg', 'jpeg', 'png', 'webp', 'image', 'images', 'photo'].map(format => format + ' to pdf'),
  'pdf-to-images': ['jpg', 'jpeg', 'png', 'image', 'images'].map(format => 'pdf to ' + format),
  'image-to-base64': ['jpg', 'jpeg', 'png', 'webp', 'image'].map(format => format + ' to base64'),
  'extract-pdf-text': ['pdf to txt', 'pdf to text'],
  'image-converter': ['jpg', 'jpeg', 'png', 'webp'].flatMap(from =>
    ['jpg', 'jpeg', 'png', 'webp'].map(to => from + ' to ' + to)),
};

const commonWords = new Set('a an and are as at be by can do for from get how i in is it me my of on or the to use using want what which with would you'.split(' '));

function words(value) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').match(/[\p{L}\p{N}]+/gu) ?? [];
}

function nearWord(term, word) {
  if (term.length < 4 || Math.abs(term.length - word.length) > 1) return false;
  const [shorter, longer] = term.length > word.length ? [word, term] : [term, word];
  let index = 0;
  while (index < shorter.length && shorter[index] === longer[index]) index++;
  if (shorter.length !== longer.length) return shorter.slice(index) === longer.slice(index + 1);
  return shorter.slice(index + 1) === longer.slice(index + 1) ||
    (shorter[index] === longer[index + 1] && shorter[index + 1] === longer[index] &&
      shorter.slice(index + 2) === longer.slice(index + 2));
}

export function createSearchIndex(cards) {
  return cards.map(card => {
    const title = words(card.querySelector('h3').textContent);
    const kind = card.dataset.type ?? card.dataset.kind;
    return {
      card,
      title,
      conversions: conversionPhrases[card.dataset.id] ?? [],
      shortcuts: words(card.dataset.id + ' ' + (aliases[card.dataset.id] ?? '')),
      details: words(card.dataset.category + ' ' + card.querySelector('.card-content p').textContent + ' ' + kind),
    };
  });
}

function termScore(term, entry) {
  if (entry.title.includes(term)) return 12;
  if (entry.shortcuts.includes(term)) return 9;
  if (entry.details.includes(term)) return 5;
  if (entry.title.some(word => word.startsWith(term))) return 7;
  if (entry.shortcuts.some(word => word.startsWith(term))) return 5;
  if (entry.details.some(word => word.startsWith(term))) return 3;
  if (entry.title.some(word => nearWord(term, word)) || entry.shortcuts.some(word => nearWord(term, word))) return 2;
  return 0;
}

export function searchCatalog(index, input) {
  const tokens = words(input);
  const relevant = tokens.filter(term => !commonWords.has(term));
  const terms = [...new Set(relevant.length ? relevant : tokens)];
  if (!terms.length) return [];

  const phrase = terms.join(' ');
  const query = ' ' + tokens.join(' ') + ' ';
  const matches = [];
  for (const entry of index) {
    const scores = terms.map(term => termScore(term, entry));
    const found = scores.filter(Boolean).length;
    if (found === 0 || (found < terms.length && (found < 2 || found / terms.length < .6))) continue;
    const title = entry.title.join(' ');
    const conversionScore = entry.conversions.some(conversion => query.includes(' ' + conversion + ' ')) ? 40 : 0;
    const phraseScore = title === phrase ? 30 : title.startsWith(phrase) ? 15 : 0;
    matches.push({
      card: entry.card,
      complete: found === terms.length,
      score: scores.reduce((sum, score) => sum + score, 0) + phraseScore + conversionScore,
      titleLength: entry.title.length,
    });
  }
  return matches.sort((first, second) => Number(second.complete) - Number(first.complete) || second.score - first.score || first.titleLength - second.titleLength)
    .map(match => match.card);
}
