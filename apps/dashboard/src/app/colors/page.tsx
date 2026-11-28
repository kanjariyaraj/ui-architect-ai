import { ResourceBrowser } from '@/components/resources/ResourceBrowser';

export default function Page() {
  return (
    <ResourceBrowser
      title="Colors"
      description="Browse palette generators, contrast tools, and color systems."
      defaultCategory="Color"
    />
  );
}
