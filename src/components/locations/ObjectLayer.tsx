import type { CSSProperties } from "react";
import type { InteractiveObject } from "../../types";

interface ObjectLayerProps {
  objects: InteractiveObject[];
  discoveredIds: string[];
  onSelect: (object: InteractiveObject) => void;
}

/** Clickable areas of the current location. Undiscovered, non-hidden ones show a sparkle. */
export function ObjectLayer({ objects, discoveredIds, onSelect }: ObjectLayerProps) {
  return (
    <div className="object-layer">
      {objects.map((object) => {
        const showSparkle = !object.hidden && !discoveredIds.includes(object.id);
        const style: CSSProperties = {
          left: `${object.position.x}%`,
          top: `${object.position.y}%`,
          width: `${object.size.width}%`,
          height: `${object.size.height}%`,
        };
        return (
          <button
            key={object.id}
            type="button"
            className="world-object"
            style={style}
            aria-label={`Inspect ${object.name}`}
            onClick={() => onSelect(object)}
          >
            {showSparkle && <span className="world-object__sparkle" />}
          </button>
        );
      })}
    </div>
  );
}
