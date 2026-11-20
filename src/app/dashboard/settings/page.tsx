import { ApiKeyManager } from "@/components/api-key-manager";
import { SdkSnippet } from "@/components/sdk-snippet";
export default function SettingsPage() {
  return (
    <>
      <p className="eyebrow">Connect with intention</p>
      <h1 className="hero-heading">Integration, with clear boundaries.</h1>
      <p className="mt-5 mb-8 max-w-xl leading-relaxed text-muted-fg">
        Explore the SDK contract and what access means. No production
        credentials are shown or requested in this sample.
      </p>
      <ApiKeyManager />
      <section className="mt-8">
        <h2 className="mb-4 text-xl font-medium">Browser SDK</h2>
        <SdkSnippet />
      </section>
    </>
  );
}
