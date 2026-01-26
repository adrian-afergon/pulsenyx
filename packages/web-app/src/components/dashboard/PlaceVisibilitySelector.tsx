import { PlaceVisibility } from "@/domain/PlaceVisibility";
import styles from "./PlaceVisibilitySelector.module.css";

interface PlaceVisibilitySelectorProps {
  value: PlaceVisibility;
  onChange: (visibility: PlaceVisibility) => void;
}

/**
 * PlaceVisibilitySelector Component
 * Radio button selector for Public/Private visibility
 * Defaults to Public with accessible labels
 */
export function PlaceVisibilitySelector({ value, onChange }: PlaceVisibilitySelectorProps) {
  return (
    <fieldset className={styles.fieldset}>
      <legend className={styles.legend}>Visibility</legend>
      <div className={styles.options}>
        <div className={styles.option}>
          <input
            type="radio"
            id="visibility-public"
            name="visibility"
            value={PlaceVisibility.PUBLIC}
            checked={value === PlaceVisibility.PUBLIC}
            onChange={(e) => onChange(e.target.value as PlaceVisibility)}
            className={styles.input}
          />
          <label htmlFor="visibility-public" className={styles.label}>
            Public
          </label>
          <span className={styles.description}>Anyone can see this place</span>
        </div>

        <div className={styles.option}>
          <input
            type="radio"
            id="visibility-private"
            name="visibility"
            value={PlaceVisibility.PRIVATE}
            checked={value === PlaceVisibility.PRIVATE}
            onChange={(e) => onChange(e.target.value as PlaceVisibility)}
            className={styles.input}
          />
          <label htmlFor="visibility-private" className={styles.label}>
            Private
          </label>
          <span className={styles.description}>Only you can see this place</span>
        </div>
      </div>
    </fieldset>
  );
}
