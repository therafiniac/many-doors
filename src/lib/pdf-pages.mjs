import { PDFBool, PDFName, PDFRef } from 'pdf-lib';

export function flattenPdfForm(source) {
  const form = source.getForm();
  if (form.acroForm.dict.lookup(PDFName.of('NeedAppearances')) === PDFBool.True) {
    for (const field of form.getFields()) form.markFieldAsDirty(field.ref);
  }
  form.flatten();
  for (const page of source.getPages()) {
    const annotations = page.node.Annots();
    if (!annotations) continue;
    // Some form widgets leave a reference to an object deleted during flattening.
    for (let index = annotations.size() - 1; index >= 0; index--) {
      const annotation = annotations.get(index);
      if (annotation instanceof PDFRef && !source.context.lookup(annotation)) annotations.remove(index);
    }
    if (!annotations.size()) page.node.delete(PDFName.of('Annots'));
  }
}

export function parsePdfRanges(text, count, maxGroups = count) {
  if (!text.trim()) return [Array.from({ length: count }, (_, index) => index)];
  const groups = text.split(',');
  if (groups.length > maxGroups) throw new Error('Enter at most ' + maxGroups + ' pages or ranges.');
  const included = new Set();
  return groups.map(group => {
    const match = group.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    const start = Number(match?.[1]);
    const end = Number(match?.[2] ?? start);
    if (!Number.isInteger(start) || start < 1 || end < start || end > count) {
      throw new Error('Enter page numbers or ranges from 1 to ' + count + ', such as 1 or 2-4.');
    }
    return Array.from({ length: end - start + 1 }, (_, offset) => {
      const index = start + offset - 1;
      if (included.has(index)) throw new Error('Each page can appear in only one range.');
      included.add(index);
      return index;
    });
  });
}
