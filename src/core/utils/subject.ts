/**
 * Minimal BehaviorSubject (framework-agnostic) - mirrors the RxJS BehaviorSubjects
 * used by the Angular services so every framework port shares the same state logic.
 */
export type Listener<T> = (value: T) => void;

export class BehaviorSubject<T> {
  private listeners = new Set<Listener<T>>();

  constructor(private current: T) {}

  get value(): T {
    return this.current;
  }

  getValue = (): T => this.current;

  next(value: T): void {
    this.current = value;
    this.listeners.forEach((l) => l(value));
  }

  /** RxJS semantics: emits the current value immediately, then every change. */
  subscribe(listener: Listener<T>): () => void {
    this.listeners.add(listener);
    listener(this.current);
    return () => this.listeners.delete(listener);
  }

  /** Subscribe to future changes only (used by useSyncExternalStore / Vue refs). */
  listen = (listener: Listener<T> | (() => void)): (() => void) => {
    this.listeners.add(listener as Listener<T>);
    return () => {
      this.listeners.delete(listener as Listener<T>);
    };
  };
}
