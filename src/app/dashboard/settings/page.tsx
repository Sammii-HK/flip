import { ApiKeyManager } from "@/components/api-key-manager";
import { SdkSnippet } from "@/components/sdk-snippet";
export default function SettingsPage() {
  return (
    <>
      <p className="eyebrow">Integration</p>
      <h1 className="hero-heading">Add Flip to your site.</h1>
      <p className="mt-5 mb-8 max-w-xl leading-relaxed text-muted-fg">
        Load the browser SDK, get a variant and track the goal.
      </p>
      <ApiKeyManager />
      <section className="mt-8">
        <h2 className="mb-4 text-xl font-medium">Browser SDK</h2>
        <SdkSnippet />
      </section>
    </>
  );
}
