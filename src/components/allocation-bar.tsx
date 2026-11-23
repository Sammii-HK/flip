export function AllocationBar({
  variants,
  className = "",
}: {
  variants: readonly { key: string; name: string; weight: number }[];
  className?: string;
}) {
  return (
    <div
      role="img"
      aria-label={`Traffic split: ${variants.map((v) => `${v.name} ${v.weight}%`).join(", ")}`}
      className={`flex h-2 gap-0.5 overflow-hidden rounded-full ${className}`}
    >
      {variants.map((variant, index) => (
        <div
          key={variant.key}
          className={index === 0 ? "bg-chart-control" : "bg-accent"}
          style={{
            width: `${variant.weight}%`,
            opacity: index === 0 ? 1 : 1 - (index - 1) * 0.3,
          }}
        />
      ))}
    </div>
  );
}
