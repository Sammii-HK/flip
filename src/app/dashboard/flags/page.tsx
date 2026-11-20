import { FlagList } from "@/components/flag-list";
export default function FlagsPage() {
  return (
    <>
      <p className="eyebrow">Small switches, deliberate changes</p>
      <h1 className="hero-heading">Feature flags.</h1>
      <p className="mt-5 max-w-xl text-muted-fg leading-relaxed">
        A read-only view of sample flags. Live switching belongs to an
        authenticated operator, with a specific tenant and a deliberate change.
      </p>
      <FlagList />
    </>
  );
}
