import { ResourceBrowser } from '@/components/resources/ResourceBrowser';

export default function Page() {
  return (
    <ResourceBrowser
      title="Inspiration"
      description="Explore interface galleries, UX research, and design references."
      defaultCategory="Inspiration"
    />
  );
}
