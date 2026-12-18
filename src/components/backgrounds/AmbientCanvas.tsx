/**
 * Project SEKAI-inspired airy canvas decoration. Sits between the location artwork and
 * the clickable world so the diagonal grid, floating prisms and soft light flares frame
 * the stage without ever blocking a character or object.
 */
export function AmbientCanvas() {
  return (
    <div className="ambient-canvas" aria-hidden="true">
      <span className="ambient-canvas__grid" />
      <span className="ambient-shape ambient-shape--triangle ambient-shape--1" />
      <span className="ambient-shape ambient-shape--diamond ambient-shape--2" />
      <span className="ambient-shape ambient-shape--triangle ambient-shape--3" />
      <span className="ambient-shape ambient-shape--diamond ambient-shape--4" />
      <span className="ambient-shape ambient-shape--triangle ambient-shape--5" />
      <span className="ambient-shape ambient-shape--diamond ambient-shape--6" />
      <span className="ambient-shape ambient-shape--outline ambient-shape--7" />
      <span className="ambient-shape ambient-shape--outline ambient-shape--8" />
      <span className="ambient-flare ambient-flare--cyan" />
      <span className="ambient-flare ambient-flare--pink" />
      <span className="ambient-flare ambient-flare--mint" />
    </div>
  );
}
