export const collectionTopics = [
  { id: 'pdf-workflows', title: 'PDF workflows' },
  { id: 'image-workflows', title: 'Images and sharing' },
  { id: 'data-workflows', title: 'Text and data' },
  { id: 'everyday-workflows', title: 'Everyday planning' },
  { id: 'learning-workflows', title: 'Learning and building' },
];

export const collections = [
  {
    id: 'pdf', topic: 'pdf-workflows', title: 'Assemble a PDF packet',
    summary: 'Combine documents, arrange the pages, and add page numbers for a handout or report.',
    tools: ['merge-pdf', 'pdf-toolbox', 'number-pdf', 'watermark-pdf'],
  },
  {
    id: 'scanned-documents', topic: 'pdf-workflows', title: 'Make scans searchable',
    summary: 'Shrink a large scan if needed, then add selectable English text or save a text copy.',
    tools: ['compress-pdf', 'searchable-pdf', 'extract-pdf-text', 'pdf-ocr'],
  },
  {
    id: 'forms', topic: 'pdf-workflows', title: 'Fill and share a form',
    summary: 'Fill a PDF form, add any supporting pages, and mark the packet if needed.',
    tools: ['fill-pdf-form', 'merge-pdf', 'watermark-pdf'],
  },
  {
    id: 'pdf-pages', topic: 'pdf-workflows', title: 'Reuse pages from a PDF',
    summary: 'Fix page orientation and save the pages you need as PDFs or images.',
    tools: ['rotate-pdf', 'split-pdf', 'pdf-to-images'],
  },
  {
    id: 'images', topic: 'image-workflows', title: 'Prepare images for the web',
    summary: 'Crop an image, resize and convert a batch, or encode a small image for embedding.',
    tools: ['crop-image', 'batch-image', 'image-to-base64'],
  },
  {
    id: 'share-photos', topic: 'image-workflows', title: 'Prepare photos for sharing',
    summary: 'Blur an area of an image, add a watermark, or remove photo metadata.',
    tools: ['blur-image', 'watermark-image', 'strip-image-metadata'],
  },
  {
    id: 'contact-sheets', topic: 'image-workflows', title: 'Make a printable photo sheet',
    summary: 'Arrange a set of photos in a grid and turn the sheet into a PDF.',
    tools: ['image-contact-sheet', 'images-to-pdf'],
  },
  {
    id: 'campaigns', topic: 'image-workflows', title: 'Put a campaign link on print',
    summary: 'Build a campaign URL, make a QR code, and scan it before sharing.',
    tools: ['utm-builder', 'qr-code-maker', 'qr-code-reader'],
  },
  {
    id: 'files', topic: 'data-workflows', title: 'Clean a spreadsheet export',
    summary: 'Inspect a CSV, remove duplicate rows and blank columns, then convert the result if needed.',
    tools: ['csv-viewer', 'csv-cleaner', 'json-csv-converter', 'json-workbench'],
  },
  {
    id: 'revise-text', topic: 'data-workflows', title: 'Compare and tidy a draft',
    summary: 'See what changed between two versions and clean up the remaining text.',
    tools: ['text-diff', 'text-workbench'],
  },
  {
    id: 'transfer-files', topic: 'data-workflows', title: 'Verify a file transfer',
    summary: 'Estimate how long a transfer will take and check that the downloaded file matches.',
    tools: ['digital-storage', 'file-checksum'],
  },
  {
    id: 'trip', topic: 'everyday-workflows', title: 'Plan a road trip',
    summary: 'Pick dates, estimate fuel costs, check local times, and put together a packing list.',
    tools: ['date-calculator', 'trip-cost', 'time-zone-planner', 'checklist-builder'],
  },
  {
    id: 'shopping', topic: 'everyday-workflows', title: 'Compare shopping costs',
    summary: 'Compare unit prices, calculate a discount, and record what you spent.',
    tools: ['unit-price', 'discount-calculator', 'expense-tracker'],
  },
  {
    id: 'budget', topic: 'everyday-workflows', title: 'Plan a monthly budget',
    summary: 'Plan spending, track expenses, and work out how much to save each month.',
    tools: ['budget-planner', 'expense-tracker', 'savings-goal'],
  },
  {
    id: 'schedule-meeting', topic: 'everyday-workflows', title: 'Schedule across time zones',
    summary: 'Find a time that works in different cities and export an event for your calendar.',
    tools: ['time-zone-planner', 'calendar-exporter'],
  },
  {
    id: 'study', topic: 'learning-workflows', title: 'Prepare for an exam',
    summary: 'Practice recall, schedule focused study, and check your target grade.',
    tools: ['flashcard-maker', 'focus-timer', 'grade-planner'],
  },
  {
    id: 'javascript', topic: 'learning-workflows', title: 'See how JavaScript runs',
    summary: 'Trace callbacks, scope, and object references, then watch a click propagate through the DOM.',
    tools: ['javascript', 'event-loop', 'scope-closures', 'objects-references', 'dom-events'],
  },
  {
    id: 'web-layout', topic: 'learning-workflows', title: 'Prototype an accessible layout',
    summary: 'Try a layout, find a palette, and check contrast for text and backgrounds.',
    tools: ['css-layout', 'image-palette', 'color-contrast'],
  },
];
