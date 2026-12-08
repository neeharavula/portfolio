/* True on the client after hydration, false during SSR. Avoids the
   setState-in-useEffect "mounted" pattern. */

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

export const useMounted = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
