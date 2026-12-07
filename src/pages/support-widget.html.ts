import { brand } from '../catalog.mjs';
import widget from '../components/support-widget.html?raw';

export function GET() {
  const html = widget.replace('{{SUPPORT}}', brand.support).replace('{{SUPPORT_WIDGET_ID}}', brand.supportWidgetId);
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
