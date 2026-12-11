export function StatusTag({ status }: { status: string }) {
  const tone =
    status === "Award-winning prototype" ? "bg-signal text-white"
    : status === "Working prototype" || status === "Available" ? "bg-accent text-white"
    : "border border-line text-muted";
  return <span className={`label rounded-full px-3 py-1.5 ${tone}`}>{status}</span>;
}
