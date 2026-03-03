import { builtInWidgetDefinitions } from '@/lib/widget-system/registry';
import fs from 'fs/promises';
import path from 'path';

export async function GET() {
  const widgets = [...builtInWidgetDefinitions];

  // Load custom widgets from _registry.json
  try {
    const registryPath = path.join(process.cwd(), 'src/components/widgets/custom/_registry.json');
    const content = await fs.readFile(registryPath, 'utf-8');
    const customWidgets = JSON.parse(content);
    widgets.push(...customWidgets);
  } catch {
    // No custom widgets or file doesn't exist
  }

  return Response.json(widgets);
}
