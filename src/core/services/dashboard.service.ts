import { BehaviorSubject } from '../utils/subject';
import { translateService } from './translate.service';

export interface TabItem {
  id: string;
  path: string;
  translationKey: string;
}

export interface DashboardSettings {
  language: 'vi' | 'en';
  dynamicTitle: boolean;
  backToTop: boolean;
  watermark: boolean;
  watermarkText: string;
  theme: 'light' | 'dark' | 'system';
  colorBlind: boolean;
  grayscale: boolean;
  borderRadius: number;
  fontFamily: string;
  fontWeight: 'light' | 'normal' | 'medium' | 'semibold';
  titleSize: number;
  bodySize: number;
  boldText: boolean;
  italicText: boolean;
  uppercaseText: boolean;
  primaryColor: string;
  navbarColorType: 'solid' | 'gradient';
  navbarColorLight: string;
  navbarColorDark: string;
  sidebarColorType: 'solid' | 'gradient';
  sidebarColorLight: string;
  sidebarColorDark: string;
  layoutMode: string;
  sidebarPosition: 'left' | 'right' | 'top';
  configPosition: 'left' | 'right';
  showSidebar: boolean;
  collapseSidebar: boolean;
  sidebarWidth: number;
  sidebarCollapsedWidth: number;
  accordionMenu: boolean;
  showTabs: boolean;
  persistTabs: boolean;
  dragTabs: boolean;
  showTabIcons: boolean;
  showMaximizeTab: boolean;
  tabStyle: 'chrome' | 'card' | 'icon' | 'simple';
  maxTabs: number;
  pageProgress: boolean;
  pageLoader: boolean;
  pageTransition: boolean;
  transitionEffect: string;
  showFooter: boolean;
  fixedFooter: boolean;
  companyName: string;
  companyWebsite: string;
  copyrightYear: string;
  icpNumber: string;
  icpLink: string;
}

const STORAGE_KEY = 'admin-dashboard-settings';
export const DEFAULT_SETTINGS: DashboardSettings = {
  language: 'vi',
  dynamicTitle: true,
  backToTop: true,
  watermark: false,
  watermarkText: 'ADMIN DASHBOARD',
  theme: 'light',
  colorBlind: false,
  grayscale: false,
  borderRadius: 8,
  fontFamily: 'Inter',
  fontWeight: 'normal',
  titleSize: 20,
  bodySize: 13,
  boldText: false,
  italicText: false,
  uppercaseText: false,
  primaryColor: '#3b82f6',
  navbarColorType: 'solid',
  navbarColorLight: '#ffffff',
  navbarColorDark: '#000000',
  sidebarColorType: 'solid',
  sidebarColorLight: '#ffffff',
  sidebarColorDark: '#000000',
  layoutMode: 'modern',
  sidebarPosition: 'left',
  configPosition: 'right',
  showSidebar: true,
  collapseSidebar: false,
  sidebarWidth: 260,
  sidebarCollapsedWidth: 70,
  accordionMenu: true,
  showTabs: true,
  persistTabs: true,
  dragTabs: true,
  showTabIcons: true,
  showMaximizeTab: true,
  tabStyle: 'chrome',
  maxTabs: 10,
  pageProgress: true,
  pageLoader: false,
  pageTransition: true,
  transitionEffect: 'fade-up',
  showFooter: true,
  fixedFooter: false,
  companyName: 'HOANG HOAN TECHNOLOGY',
  companyWebsite: 'https://hoanghoantechnology.ai',
  copyrightYear: '2026',
  icpNumber: 'ICP-VN-20260707',
  icpLink: 'https://icp.hoanghoantechnology.ai',
};

function loadSettings(): DashboardSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULT_SETTINGS };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings(s: DashboardSettings): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
}

export function isDarkTheme(theme: DashboardSettings['theme']): boolean {
  return (
    theme === 'dark' ||
    (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  );
}

const HOME_TAB: TabItem = { id: 'HOME', path: '/', translationKey: 'routes.home' };

/** Port of the Angular `DashboardService` (same state, same DOM side effects). */
class DashboardService {
  readonly settings$ = new BehaviorSubject<DashboardSettings>(loadSettings());
  readonly configOpen$ = new BehaviorSubject<boolean>(false);
  readonly openTabs$ = new BehaviorSubject<TabItem[]>([{ ...HOME_TAB }]);
  readonly activeTabId$ = new BehaviorSubject<string>('HOME');
  readonly isMaximized$ = new BehaviorSubject<boolean>(false);

  get isConfigOpen(): boolean {
    return this.configOpen$.value;
  }
  get openTabs(): TabItem[] {
    return this.openTabs$.value;
  }
  get activeTabId(): string {
    return this.activeTabId$.value;
  }
  get isMaximized(): boolean {
    return this.isMaximized$.value;
  }
  get snapshot(): DashboardSettings {
    return this.settings$.value;
  }

  constructor() {
    this.applyTheme(this.snapshot);
  }

  updateSettings(partial: Partial<DashboardSettings>): void {
    const next = { ...this.settings$.value, ...partial };
    this.settings$.next(next);
    saveSettings(next);
    this.applyTheme(next);
    if (partial.language) {
      translateService.use(partial.language);
    }
  }

  resetSettings(): void {
    this.settings$.next({ ...DEFAULT_SETTINGS });
    saveSettings({ ...DEFAULT_SETTINGS });
    this.applyTheme(DEFAULT_SETTINGS);
  }

  setConfigOpen(open: boolean): void {
    this.configOpen$.next(open);
  }

  addTab(tab: TabItem): void {
    const tabs = this.openTabs;
    const exists = tabs.find((t) => t.id === tab.id);
    if (exists) {
      this.setActiveTabId(tab.id);
      return;
    }
    const settings = this.snapshot;
    const updated = [...tabs];
    if (updated.length >= settings.maxTabs) {
      if (updated.length > 1) updated.splice(1, 1);
      else updated.shift();
    }
    updated.push(tab);
    this.openTabs$.next(updated);
    this.setActiveTabId(tab.id);
  }

  removeTab(id: string): void {
    const tabs = this.openTabs;
    if (tabs.length <= 1) return;
    const filtered = tabs.filter((t) => t.id !== id);
    let nextActive = this.activeTabId;
    if (this.activeTabId === id) {
      const index = tabs.findIndex((t) => t.id === id);
      const nextTab = filtered[index] || filtered[index - 1];
      nextActive = nextTab ? nextTab.id : filtered[0].id;
    }
    this.openTabs$.next(filtered);
    this.activeTabId$.next(nextActive);
  }

  setActiveTabId(id: string): void {
    this.activeTabId$.next(id);
  }

  setOpenTabs(tabs: TabItem[]): void {
    this.openTabs$.next(tabs);
  }

  clearTabs(): void {
    this.openTabs$.next([{ ...HOME_TAB }]);
    this.activeTabId$.next('HOME');
  }

  setMaximized(val: boolean): void {
    this.isMaximized$.next(val);
    document.documentElement.classList.toggle('s-maximized', val);
  }

  private applyTheme(s: DashboardSettings): void {
    const root = document.documentElement;
    const isDark = isDarkTheme(s.theme);

    root.classList.toggle('dark', isDark);
    root.setAttribute('data-layout', s.layoutMode);
    root.setAttribute('data-sidebar-position', s.sidebarPosition);
    root.setAttribute('data-config-position', s.configPosition);

    if (s.grayscale) root.style.setProperty('filter', 'grayscale(100%)');
    else if (s.colorBlind)
      root.style.setProperty('filter', 'contrast(120%) saturate(130%) sepia(20%)');
    else root.style.removeProperty('filter');

    root.style.setProperty('--primary', s.primaryColor);
    root.style.setProperty('--color-primary', s.primaryColor);
    root.style.setProperty('--radius', `${s.borderRadius}px`);
    root.style.setProperty('--sidebar-width', `${s.sidebarWidth}px`);
    root.style.setProperty('--sidebar-collapsed-width', `${s.sidebarCollapsedWidth}px`);
    root.style.setProperty('--navbar-height', '64px');
    root.style.setProperty('--footer-height', '56px');
    if (s.fontFamily) root.style.setProperty('--font-family', s.fontFamily);
    root.style.setProperty('--title-size', `${s.titleSize}px`);
    root.style.setProperty('--body-size', `${s.bodySize}px`);
    const body = document.body;
    root.style.fontSize = `${s.bodySize}px`;
    root.style.fontFamily = s.fontFamily;
    if (body) {
      body.style.fontSize = `${s.bodySize}px`;
      body.style.fontFamily = s.fontFamily;
    }

    const w =
      s.fontWeight === 'light'
        ? '300'
        : s.fontWeight === 'normal'
          ? '400'
          : s.fontWeight === 'medium'
            ? '500'
            : '600';
    const fw = s.boldText ? '700' : w;
    root.style.fontWeight = fw;
    if (body) body.style.fontWeight = fw;
    if (s.italicText) {
      root.style.fontStyle = 'italic';
      if (body) body.style.fontStyle = 'italic';
    } else {
      root.style.fontStyle = 'normal';
      if (body) body.style.fontStyle = 'normal';
    }

    const navbarColor = isDark ? s.navbarColorDark : s.navbarColorLight;
    const sidebarColor = isDark ? s.sidebarColorDark : s.sidebarColorLight;
    root.style.setProperty('--navbar-bg', navbarColor);
    root.style.setProperty('--sidebar-bg', sidebarColor);
    root.setAttribute('data-navbar-color-type', s.navbarColorType);
    root.setAttribute('data-sidebar-color-type', s.sidebarColorType);

    root.classList.toggle('s-uppercase', s.uppercaseText);
    root.classList.toggle('s-show-footer', s.showFooter);
    root.classList.toggle('s-fixed-footer', s.fixedFooter);
    root.classList.toggle('s-show-sidebar', s.showSidebar);
    root.classList.toggle('s-collapse-sidebar', s.collapseSidebar);
    root.classList.toggle('s-show-tabs', s.showTabs);
    root.classList.toggle('s-watermark', s.watermark);
  }
}

let instance: DashboardService | null = null;

/** Lazily created singleton (like Angular `providedIn: 'root'`) - safe for SSR imports. */
export function getDashboardService(): DashboardService {
  if (!instance) instance = new DashboardService();
  return instance;
}

export type { DashboardService };
