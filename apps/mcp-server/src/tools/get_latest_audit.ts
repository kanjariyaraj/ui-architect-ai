import * as fs from 'fs';
import * as path from 'path';

export async function get_latest_audit() {
  const reportPath = path.resolve(__dirname, "../../../auto-discovery/reports/gap-analysis.md");
  if (fs.existsSync(reportPath)) {
    const content = fs.readFileSync(reportPath, 'utf8');
    return { content: [{ type: "text", text: content }] };
  }
  return { content: [{ type: "text", text: "No audit reports found. Run auto-discovery first." }] };
}
