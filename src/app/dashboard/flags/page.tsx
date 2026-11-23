import { FlagList } from "@/components/flag-list";
export default function FlagsPage() {
  return (
    <>
      <p className="eyebrow">Small switches, deliberate changes</p>
      <h1 className="hero-heading">Feature flags.</h1>
      <p className="mt-5 max-w-xl text-muted-fg leading-relaxed">
        Turn a feature on or off without a deploy. In the sample, switches
        reset when you reload.
      </p>
      <FlagList />
    </>
  );
}
