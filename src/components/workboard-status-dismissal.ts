import { listen } from "../lib/reactive/listener.ts";
type StatusDismissal = {
  outside: (event: Event) => void;
  scroll: (event: Event) => void;
  escape: (event: KeyboardEvent) => void;
};
type PopoverEnvironment = {
  positions: Set<() => void>;
  statuses: Set<StatusDismissal>;
  stopPositions?: () => void;
  stopStatuses?: () => void;
};
const environments = new WeakMap<Document, PopoverEnvironment>();

function environmentFor(doc: Document): PopoverEnvironment {
  let environment = environments.get(doc);
  if (!environment) {
    environment = { positions: new Set(), statuses: new Set() };
    environments.set(doc, environment);
  }
  return environment;
}

function notifyEnvironment<T>(entries: Set<T>, deliver: (entry: T) => void) {
  const delivery = [...entries];
  for (const entry of delivery) {
    if (entries.has(entry)) {
      try {
        deliver(entry);
      } catch (error) {
        reportError(error);
      }
    }
  }
}

export function observeWorkboardStatusDismissal(
  doc: Document,
  status: StatusDismissal,
): () => void {
  const environment = environmentFor(doc);
  if (!environment.statuses.size) {
    const stopScroll = listen(
      doc,
      "scroll",
      (event) => {
        notifyEnvironment(environment.statuses, (entry) => entry.scroll(event));
      },
      true,
    );
    const stopPointer = listen(
      doc,
      "pointerdown",
      (event) => {
        notifyEnvironment(environment.statuses, (entry) => entry.outside(event));
      },
      true,
    );
    const stopKey = listen(
      doc,
      "keydown",
      (event) => {
        notifyEnvironment(environment.statuses, (entry) => entry.escape(event));
      },
      true,
    );
    environment.stopStatuses = () => {
      stopScroll();
      stopPointer();
      stopKey();
    };
  }
  environment.statuses.add(status);
  return () => {
    if (!environment.statuses.delete(status)) {
      return;
    }
    if (!environment.statuses.size) {
      environment.stopStatuses?.();
      environment.stopStatuses = undefined;
    }
    if (!environment.positions.size && !environment.statuses.size) {
      environments.delete(doc);
    }
  };
}
