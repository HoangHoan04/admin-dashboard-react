import { BehaviorSubject } from '../utils/subject';

/** Port of the Angular `SidebarService`. */
class SidebarService {
  readonly collapsed$ = new BehaviorSubject<boolean>(false);

  toggle(): void {
    this.collapsed$.next(!this.collapsed$.value);
  }

  setCollapsed(value: boolean): void {
    this.collapsed$.next(value);
  }
}

export const sidebarService = new SidebarService();
