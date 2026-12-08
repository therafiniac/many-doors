export const brand = {
  name: 'Many Doors',
  support: 'https://ko-fi.com/therafiniac',
  supportWidgetId: 'Q3C02B5R99',
};

export const catalog = [
  {
    id: 'az-900', title: 'AZ-900 Mission Lab', kind: 'course', category: 'Cloud computing',
    description: 'Run a fictional store on Azure and prepare for the fundamentals exam through realistic missions.',
    meta: '14 missions', theme: 'azure',
  },
  {
    id: 'javascript', title: 'JavaScript Fundamentals', kind: 'course', category: 'Programming',
    description: 'Start with values, conditions, and arrays. Change a few inputs and see what your code does.',
    meta: '3 starter missions', theme: 'javascript',
  },
  {
    id: 'color-contrast', title: 'Color Contrast Lab', kind: 'tool', playground: true, category: 'Design',
    description: 'Mix colors, measure their contrast, and see how the same palette reads at different text sizes.',
    meta: 'Live playground', theme: 'contrast',
  },
  {
    id: 'css-layout', title: 'CSS Layout Lab', kind: 'tool', playground: true, category: 'Web design',
    description: 'Adjust alignment, spacing, and width, then see the Flexbox or Grid code behind the layout.',
    meta: 'Live playground', theme: 'layout',
  },
  {
    id: 'probability', title: 'Probability Lab', kind: 'tool', playground: true, category: 'Mathematics',
    description: 'Predict a coin-toss result and compare experimental frequencies with a fair coin’s expected 50%.',
    meta: 'Live playground', theme: 'probability',
  },
  {
    id: 'statistics-playground', title: 'Statistics Playground', kind: 'tool', playground: true, category: 'Mathematics',
    description: 'Edit a sample, predict what an extreme value will change, and compare the mean, median, and spread.',
    meta: 'Interactive experiment', theme: 'probability',
  },
  {
    id: 'git-branching', title: 'Git Branching Lab', kind: 'tool', playground: true, category: 'Developer tools',
    description: 'Make commits on two branches and see how fast-forward and merge commits change the history.',
    meta: 'Live playground', theme: 'git',
  },
  {
    id: 'rhythm-grid', title: 'Rhythm Grid', kind: 'tool', playground: true, category: 'Music',
    description: 'Build a short drum loop, listen to the pattern, and change its tempo.',
    meta: 'Live playground', theme: 'rhythm',
  },
  {
    id: 'map-scale', title: 'Map Scale Lab', kind: 'tool', playground: true, category: 'Geography',
    description: 'Measure a distance on a sample map and convert it to a real-world distance.',
    meta: 'Live playground', theme: 'map',
  },
  {
    id: 'event-loop', title: 'JavaScript Event Loop Lab', kind: 'tool', playground: true, category: 'Programming',
    description: 'Predict what prints first, then step through synchronous code, microtasks, and timers.',
    meta: 'Live playground', theme: 'event',
  },
  {
    id: 'bill-splitter', title: 'Split a Bill', kind: 'tool', category: 'Everyday tools',
    description: 'Split a shared bill with an optional tip and see exactly who pays any leftover cents.',
    meta: 'Browser tool', theme: 'receipt',
  },
  {
    id: 'paint-estimator', title: 'Paint Estimator', kind: 'tool', category: 'Everyday tools',
    description: 'Estimate paint for a room from its measurements, coats, and the coverage on the label.',
    meta: 'Browser tool', theme: 'paint',
  },
  {
    id: 'recipe-scaler', title: 'Recipe Scaler', kind: 'tool', category: 'Everyday tools',
    description: 'Scale a recipe to the number of people you’re feeding. Add your own ingredients and enter fractions like 3/4.',
    meta: 'Browser tool', theme: 'recipe',
  },
  {
    id: 'unit-converter', title: 'Unit Converter', kind: 'tool', category: 'Converters',
    description: 'Convert length, weight, temperature, and kitchen volume, with comparison values as you type.',
    meta: 'Browser tool', theme: 'units',
  },
  {
    id: 'memory-match', title: 'Memory Match', kind: 'tool', playground: true, category: 'Games',
    description: 'Reveal hidden pairs, try larger boards, and beat your personal best.',
    meta: 'Live playground', theme: 'memory',
  },
  {
    id: 'discount-calculator', title: 'Discount & Tax Calculator', kind: 'tool', category: 'Everyday tools',
    description: 'See the final checkout price after a discount and tax, and compare it with paying full price.',
    meta: 'Browser tool', theme: 'receipt',
  },
  {
    id: 'budget-planner', title: 'Monthly Budget Planner', kind: 'tool', category: 'Everyday tools',
    description: 'List income and expenses, then see what is left and where your spending goes.',
    meta: 'Browser tool', theme: 'planning',
  },
  {
    id: 'trip-cost', title: 'Trip Fuel Cost', kind: 'tool', category: 'Everyday tools',
    description: 'Estimate fuel for a drive, compare one way with a return trip, and split the total.',
    meta: 'Browser tool', theme: 'map',
  },
  {
    id: 'time-zone-planner', title: 'Time Zone Planner', kind: 'tool', category: 'Planning',
    description: 'Pick a meeting time and compare dates and local times across cities.',
    meta: 'Browser tool', theme: 'time',
  },
  {
    id: 'focus-timer', title: 'Focus Timer', kind: 'tool', category: 'Productivity',
    description: 'Run a focus session, pause when needed, and follow it with a planned break.',
    meta: 'Browser tool', theme: 'time',
  },
  {
    id: 'decision-matrix', title: 'Decision Matrix', kind: 'tool', category: 'Planning',
    description: 'Compare options against criteria you choose, then see how changing priorities affects the ranking.',
    meta: 'Browser tool', theme: 'planning',
  },
  {
    id: 'checklist-builder', title: 'Checklist Builder', kind: 'tool', category: 'Productivity',
    description: 'Make a checklist, track what is done, and print it when you need a paper copy.',
    meta: 'Browser tool', theme: 'checklist',
  },
  {
    id: 'text-workbench', title: 'Text Workbench', kind: 'tool', category: 'Productivity',
    description: 'Count words and characters, clean up lines, change case, or remove duplicates.',
    meta: 'Browser tool', theme: 'recipe',
  },
  {
    id: 'random-picker', title: 'Random Picker', kind: 'tool', category: 'Everyday tools',
    description: 'Draw from your own list of names or choices, with an option to avoid repeats.',
    meta: 'Browser tool', theme: 'probability',
  },
  {
    id: 'flashcard-maker', title: 'Flashcard Maker', kind: 'tool', category: 'Learning',
    description: 'Create your own cards, recall before revealing, and bring missed cards back for another pass.',
    meta: 'Browser tool', theme: 'checklist',
  },
  {
    id: 'typing-sprint', title: 'Typing Sprint', kind: 'tool', playground: true, category: 'Games',
    description: 'Type a short passage against the clock and track accuracy and speed.',
    meta: 'Live playground', theme: 'keyboard',
  },
  {
    id: 'number-target', title: 'Number Target', kind: 'tool', playground: true, category: 'Games',
    description: 'Combine number tiles with arithmetic to reach a target in three puzzle levels.',
    meta: 'Live playground', theme: 'number',
  },
  {
    id: 'date-calculator', title: 'Date Calculator', kind: 'tool', category: 'Planning',
    description: 'Count calendar days between dates or move an appointment forward or backward by days and weeks.',
    meta: 'Browser tool', theme: 'time',
  },
  {
    id: 'work-hours', title: 'Work Hours Calculator', kind: 'tool', category: 'Everyday tools',
    description: 'Total up to 14 shifts, subtract breaks, and handle shifts that cross midnight.',
    meta: 'Browser tool', theme: 'time',
  },
  {
    id: 'unit-price', title: 'Unit Price Compare', kind: 'tool', category: 'Everyday tools',
    description: 'Compare packages by weight, volume, or count to see which costs less per unit.',
    meta: 'Browser tool', theme: 'receipt',
  },
  {
    id: 'savings-goal', title: 'Savings Goal Planner', kind: 'tool', category: 'Everyday tools',
    description: 'Work out the amount to set aside each month or the number of months to reach a target.',
    meta: 'Browser tool', theme: 'planning',
  },
  {
    id: 'percentage-calculator', title: 'Percentage Calculator', kind: 'tool', category: 'Everyday tools',
    description: 'Find a percentage of a number, find the percentage one number represents, or measure percentage change.',
    meta: 'Browser tool', theme: 'number',
  },
  {
    id: 'grade-planner', title: 'Grade Planner', kind: 'tool', category: 'Learning',
    description: 'Calculate a weighted grade and see what score would reach your target on the remaining work.',
    meta: 'Browser tool', theme: 'checklist',
  },
  {
    id: 'aspect-ratio', title: 'Aspect Ratio Calculator', kind: 'tool', category: 'Design',
    description: 'Find an image’s aspect ratio and resize its dimensions while keeping the same proportions.',
    meta: 'Browser tool', theme: 'layout',
  },
  {
    id: 'json-workbench', title: 'JSON Workbench', kind: 'tool', category: 'Developer tools',
    description: 'Check JSON syntax and format or minify your data in your browser.',
    meta: 'Browser tool', theme: 'event',
  },
  {
    id: 'csv-viewer', title: 'CSV Table Viewer', kind: 'tool', category: 'Productivity',
    description: 'Open or paste a CSV, TSV, or semicolon-delimited file and search it as a table.',
    meta: 'Browser tool', theme: 'layout',
  },
  {
    id: 'image-resizer', title: 'Image Resizer & Compressor', kind: 'tool', category: 'Image tools',
    description: 'Resize or compress an image, compare the previews and file sizes, then export PNG, JPEG, or WebP.',
    meta: 'Browser tool', theme: 'contrast',
  },
  {
    id: 'pdf-toolbox', title: 'PDF Toolbox', kind: 'tool', category: 'PDF tools',
    description: 'Reorder PDF pages, select the pages you need, and download a new PDF in your browser.',
    meta: 'Browser tool', theme: 'checklist',
  },
  {
    id: 'merge-pdf', title: 'Merge PDF', kind: 'tool', category: 'PDF tools',
    description: 'Combine multiple PDFs into one file with the documents in the order you choose.',
    meta: 'Browser tool', theme: 'checklist',
  },
  {
    id: 'split-pdf', title: 'Split PDF', kind: 'tool', category: 'PDF tools',
    description: 'Split a PDF into individual pages or save selected page ranges as separate PDF files.',
    meta: 'Browser tool', theme: 'layout',
  },
  {
    id: 'compress-pdf', title: 'Compress PDF', kind: 'tool', category: 'PDF tools',
    description: 'Make scans and photo-heavy PDFs smaller by reducing the resolution of their pages.',
    meta: 'Browser tool', theme: 'planning',
  },
  {
    id: 'images-to-pdf', title: 'JPG to PDF', kind: 'tool', category: 'PDF tools',
    description: 'Combine JPG, PNG, and WebP images into one PDF with options for A4, US Letter, or image-sized pages.',
    meta: 'Browser tool', theme: 'contrast',
  },
  {
    id: 'pdf-to-images', title: 'PDF to JPG & PNG', kind: 'tool', category: 'PDF tools',
    description: 'Convert PDF pages to JPG or PNG images and choose which pages and resolution to export.',
    meta: 'Browser tool', theme: 'layout',
  },
  {
    id: 'crop-image', title: 'Crop Image', kind: 'tool', category: 'Image tools',
    description: 'Drag a crop rectangle or enter exact pixel coordinates, then save your crop as PNG, JPG, or WebP.',
    meta: 'Browser tool', theme: 'layout',
  },
  {
    id: 'rotate-image', title: 'Rotate & Flip Image', kind: 'tool', category: 'Image tools',
    description: 'Turn photos in 90-degree steps or flip them horizontally or vertically.',
    meta: 'Browser tool', theme: 'contrast',
  },
  {
    id: 'image-converter', title: 'Image Format Converter', kind: 'tool', category: 'Image tools',
    description: 'Convert between PNG, JPG, and WebP, adjust quality, and compare file sizes.',
    meta: 'Browser tool', theme: 'contrast',
  },
  {
    id: 'password-generator', title: 'Password Generator', kind: 'tool', category: 'Everyday tools',
    description: 'Generate a random password in your browser and choose its length, letters, numbers, and symbols.',
    meta: 'Browser tool', theme: 'memory',
  },
  {
    id: 'qr-code-maker', title: 'QR Code Maker', kind: 'tool', category: 'Everyday tools',
    description: 'Create a QR code for a link, plain text, or Wi-Fi network, then download the PNG.',
    meta: 'Browser tool', theme: 'memory',
  },
  {
    id: 'number-base', title: 'Number Base Converter', kind: 'tool', category: 'Converters',
    description: 'Convert whole numbers between binary, octal, decimal, and hexadecimal with exact integer arithmetic.',
    meta: 'Browser tool', theme: 'number',
  },
  {
    id: 'digital-storage', title: 'Digital Storage Converter', kind: 'tool', category: 'Converters',
    description: 'Convert bits, bytes, and decimal or binary storage units, then estimate transfer time.',
    meta: 'Browser tool', theme: 'planning',
  },
  {
    id: 'time-converter', title: 'Time Unit Converter', kind: 'tool', category: 'Converters',
    description: 'Convert fractions of seconds, minutes, hours, days, or weeks, with a clock-style result.',
    meta: 'Browser tool', theme: 'time',
  },
  {
    id: 'timestamp-converter', title: 'Unix Timestamp Converter', kind: 'tool', category: 'Converters',
    description: 'Convert Unix seconds or milliseconds to a UTC date and back.',
    meta: 'Browser tool', theme: 'time',
  },
  {
    id: 'color-converter', title: 'Color Converter', kind: 'tool', category: 'Converters',
    description: 'Convert HEX, RGB, and HSL colors, including transparency, and preview the result.',
    meta: 'Browser tool', theme: 'contrast',
  },
  {
    id: 'text-encoding', title: 'Text Encoding Converter', kind: 'tool', category: 'Converters',
    description: 'Encode and decode Unicode text as Base64, Base64URL, or URL components.',
    meta: 'Browser tool', theme: 'event',
  },
  {
    id: 'roman-numerals', title: 'Roman Numeral Converter', kind: 'tool', category: 'Converters',
    description: 'Convert whole numbers from 1 to 3,999 to canonical Roman numerals and back.',
    meta: 'Browser tool', theme: 'number',
  },
  {
    id: 'json-csv-converter', title: 'JSON ↔ CSV Converter', kind: 'tool', category: 'Converters',
    description: 'Convert flat JSON records to CSV or a CSV header and rows to JSON.',
    meta: 'Browser tool', theme: 'layout',
  },
  {
    id: 'calendar-exporter', title: 'Calendar Event Exporter', kind: 'tool', category: 'Planning',
    description: 'Create a calendar event file with a title, dates, duration, and location.',
    meta: 'Browser tool', theme: 'time',
  },
  {
    id: 'expense-tracker', title: 'Expense Tracker', kind: 'tool', category: 'Everyday tools',
    description: 'Record expenses, filter by month or category, and download a CSV summary.',
    meta: 'Browser tool', theme: 'receipt',
  },
];

export const catalogFamilies = [
  { id: 'everyday', label: 'Everyday tools', categories: ['Everyday tools'] },
  { id: 'converters', label: 'Converters', categories: ['Converters'] },
  { id: 'files', label: 'PDF & image tools', categories: ['PDF tools', 'Image tools'] },
  { id: 'planning', label: 'Planning & productivity', categories: ['Planning', 'Productivity'] },
  { id: 'learning', label: 'Courses & learning', courses: true, categories: ['Cloud computing', 'Learning', 'Mathematics', 'Geography'] },
  { id: 'building', label: 'Design & development', categories: ['Design', 'Developer tools', 'Programming', 'Web design'] },
  { id: 'play', label: 'Games & music', categories: ['Games', 'Music'] },
];
