import { dateTimeFormat } from "./format";
import type { SavedDescription } from "./model";
import { savedDescriptionName } from "./project-description";

/** Profile section listing the candidate's Zapisane opisy projektów, newest first. */
export function SavedDescriptionsSection({ items }: { items: SavedDescription[] }) {
  if (!items.length) return null;
  return (
    <section
      className="prototype-panel mt-6 saved-descriptions"
      aria-labelledby="saved-descriptions-title"
    >
      <h2 id="saved-descriptions-title">Zapisane opisy projektów</h2>
      <p className="application-help">
        Opisy zapisane podczas aplikowania. Możesz ich użyć w kolejnych aplikacjach.
      </p>
      <ul className="saved-descriptions-list">
        {items.map((item) => (
          <li key={item.id}>
            <strong>{savedDescriptionName(item.description)}</strong>
            <span>
              Zapisano:{" "}
              <time dateTime={item.savedAt}>{dateTimeFormat.format(new Date(item.savedAt))}</time>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
