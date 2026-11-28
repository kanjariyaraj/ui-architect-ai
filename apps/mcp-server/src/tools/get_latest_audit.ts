import * as fs from 'fs';
import * as path from 'path';

export async function get_latest_audit() {
  // __dirname is apps/mcp-server/dist (or src in dev); reports live in
  // apps/auto-discovery/reports.
  const reportPath = path.resolve(__dirname, "../../auto-discovery/reports/gap-analysis.md");
  if (fs.existsSync(reportPath)) {
    const content = fs.readFileSync(reportPath, 'utf8');
    return { content: [{ type: "text", text: content }] };
  }
  return {
    content: [
      {
        type: "text",
        text: "No audit reports found. Run `npm run start --workspace @ui-architect/auto-discovery -- run` (or `uia-discovery run`) to generate one.",
      },
    ],
  };
}
