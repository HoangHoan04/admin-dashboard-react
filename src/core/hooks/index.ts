import { useCallback, useSyncExternalStore } from 'react';
import { getDashboardService } from '../services/dashboard.service';
import { translateService } from '../services/translate.service';
import type { BehaviorSubject } from '../utils/subject';

/** Binds a framework-agnostic BehaviorSubject to React (like `subject$ | async`). */
export function useSubject<T>(subject: BehaviorSubject<T>): T {
  return useSyncExternalStore(subject.listen, subject.getValue, subject.getValue);
}

/** Current dashboard settings (`ds.settings$`). */
export function useSettings() {
  return useSubject(getDashboardService().settings$);
}

/** `translate` pipe equivalent: re-renders when the language / translations change. */
export function useTranslate() {
  const state = useSubject(translateService.state$);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useCallback(
    (key: string, params?: Record<string, unknown>) => translateService.instant(key, params),
    [state],
  );
}
