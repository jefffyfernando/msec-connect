/**
 * Feathered translucent side panels that frame the campus entrance without
 * visible grid or seam lines, swinging outward in 3D when opening.
 */
export function GatePortal({ opening }: { opening: boolean }) {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
      style={{ perspective: "1800px" }}
      aria-hidden="true"
    >
      {(["left", "right"] as const).map((side) => {
        const isLeft = side === "left";
        return (
          <div
            key={side}
            className={`absolute top-0 h-full w-1/2 will-change-transform ${
              isLeft
                ? `left-0 ${opening ? "animate-gate-wing-left" : ""}`
                : `right-0 ${opening ? "animate-gate-wing-right" : ""}`
            }`}
            style={{
              transformOrigin: isLeft ? "left center" : "right center",
              transformStyle: "preserve-3d",
              backfaceVisibility: "hidden",
              backgroundImage: isLeft
                ? "linear-gradient(90deg, oklch(0.14 0.06 265 / 0.55) 0%, oklch(0.14 0.06 265 / 0.18) 65%, transparent 100%)"
                : "linear-gradient(270deg, oklch(0.14 0.06 265 / 0.55) 0%, oklch(0.14 0.06 265 / 0.18) 65%, transparent 100%)",
            }}
          />
        );
      })}
    </div>
  );
}
