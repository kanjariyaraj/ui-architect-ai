import { ResourceBrowser } from '@/components/resources/ResourceBrowser';

export default function Page() {
  return (
    <ResourceBrowser
      title="Components"
      description="Browse component libraries and UI kits across React, Vue, Tailwind, and more."
      defaultCategory="Component"
    />
  );
}
