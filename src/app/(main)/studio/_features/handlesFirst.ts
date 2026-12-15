import { events } from "@react-three/fiber";
import type { EventManager, RootStore } from "@react-three/fiber";

/** The viewer's pointer events, with posing handles first: they show through the cloth (X-ray), so they win over it. */
export function handlesFirst(store: RootStore): EventManager<HTMLElement> {
  return {
    ...events(store),
    filter: (items) => {
      const handles = items.filter((item) => item.object.userData.isJointHandle === true);
      return handles.length > 0 ? handles : items;
    },
  };
}
