/**
 * Quiet, always-on atmosphere for the workspace. The layers are decorative
 * only; they never sit above content or intercept pointer events. CSS owns the
 * animation so the browser can pause it for reduced-motion and background tabs.
 */
export function AmbientBackdrop() {
  return <div aria-hidden="true" className="ambient-backdrop pointer-events-none fixed inset-0 z-0 overflow-hidden">
    <div className="ambient-orb ambient-orb-one" />
    <div className="ambient-orb ambient-orb-two" />
    <div className="ambient-orb ambient-orb-three" />
    <div className="ambient-objects">
      <span className="ambient-object ambient-ring" />
      <span className="ambient-object ambient-diamond" />
      <span className="ambient-object ambient-cube" />
      <span className="ambient-object ambient-beam" />
    </div>
    <div className="ambient-grid" />
    <div className="ambient-vignette" />
  </div>;
}
