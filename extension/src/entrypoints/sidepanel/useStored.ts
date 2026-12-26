import { useEffect, useState } from "react";
import { browser } from "wxt/browser";

/** A value kept in the extension's storage. Reads it again whenever the storage or `key` changes. */
export function useStored<T>(read: () => Promise<T>, initial: T, key?: unknown): T {
  const [value, setValue] = useState(initial);
  useEffect(() => {
    if (!browser?.storage) return; // page opened outside the extension
    let latest = 0;
    const update = async () => {
      const request = ++latest, next = await read();
      if (request === latest) setValue(next);
    };
    void update();
    browser.storage.onChanged.addListener(update);
    return () => { latest = -1; browser.storage.onChanged.removeListener(update); };
  }, [key]);
  return value;
}
