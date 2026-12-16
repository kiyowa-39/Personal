import { ScreenFrame } from "../../components/menus/ScreenFrame";
import { gameContent } from "../../data";
import { useNavigation } from "../../state/NavigationContext";
import { useProgress } from "../../state/ProgressContext";
import { isLocationUnlocked, resolveCurrentLocation } from "../../systems/exploration/locations";

export function LocationsScreen() {
  const { progress, setCurrentLocation } = useProgress();
  const { back } = useNavigation();
  const currentLocation = resolveCurrentLocation(gameContent.locations, progress);

  const travelTo = (locationId: string) => {
    setCurrentLocation(locationId);
    back();
  };

  const unlockedLocations = gameContent.locations.filter((location) => isLocationUnlocked(location, progress));
  const visitedCount = unlockedLocations.filter((location) =>
    progress.visitedLocationIds.includes(location.id),
  ).length;
  const allObjects = gameContent.locations.flatMap((location) => location.objects ?? []);
  const foundObjectCount = allObjects.filter((object) => progress.discoveredObjectIds.includes(object.id)).length;

  return (
    <ScreenFrame title="Locations">
      <p className="archive-count">
        Visited {visitedCount} of {unlockedLocations.length} unlocked locations. Found {foundObjectCount} of{" "}
        {allObjects.length} interactions.
      </p>
      <div className="location-grid">
        {gameContent.locations.map((location) => {
          const isUnlocked = isLocationUnlocked(location, progress);
          const isHere = location.id === currentLocation?.id;
          return (
            <button
              key={location.id}
              type="button"
              className={`location-card ${isHere ? "location-card--current" : ""}`}
              disabled={!isUnlocked}
              onClick={() => travelTo(location.id)}
            >
              <span className="location-card__name">{location.name}</span>
              <span className="location-card__description">{location.description}</span>
              <span className="location-card__status">
                {isHere ? "You are here" : isUnlocked ? "Travel" : (location.unlockHint ?? "Locked")}
              </span>
            </button>
          );
        })}
      </div>
    </ScreenFrame>
  );
}
