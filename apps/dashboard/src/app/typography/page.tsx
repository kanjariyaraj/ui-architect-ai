import { ResourceBrowser } from '@/components/resources/ResourceBrowser';

export default function Page() {
  return (
    <ResourceBrowser
      title="Typography"
      description="Browse fonts, type scales, and typography tooling."
      defaultCategory="Typography"
    />
  );
}
