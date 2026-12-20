export interface RouteConfig {
  key: string;
  label: string;
  translationKey: string;
  path: string;
  icon?: string;
  isShow?: boolean;
  children?: Record<string, RouteConfig>;
}

export interface SidebarMenuItem {
  key: string;
  label: string;
  translationKey: string;
  path: string;
  icon?: string;
  isShow?: boolean;
  children?: SidebarMenuItem[];
}

export const ROUTES_CONFIG = {
  HOME: {
    key: 'HOME',
    label: 'routes.home',
    translationKey: 'routes.home',
    path: '/',
    icon: 'home',
  },

  COMPONENTS: {
    key: 'COMPONENTS',
    label: 'routes.components',
    translationKey: 'routes.components',
    icon: 'box',
    path: '/components',
    children: {
      TABLE_CUSTOM: {
        key: 'TABLE_CUSTOM',
        label: 'routes.table',
        translationKey: 'routes.table',
        icon: 'table',
        path: '/components/table',
      },
      FILTER_CUSTOM: {
        key: 'FILTER_CUSTOM',
        label: 'routes.filter',
        translationKey: 'routes.filter',
        icon: 'filter',
        path: '/components/filter',
      },
    },
  },
} as const satisfies Record<string, RouteConfig>;

export function getRouteByPath(path: string): RouteConfig | undefined {
  const routes = ROUTES_CONFIG as unknown as Record<string, RouteConfig>;
  let bestMatch: RouteConfig | undefined = undefined;

  const traverse = (routeList: Record<string, RouteConfig>) => {
    for (const key of Object.keys(routeList)) {
      const r = routeList[key];
      if (path === r.path) {
        bestMatch = r;
        return;
      }
      if (r.path !== '/' && path.startsWith(r.path + '/')) {
        if (!bestMatch || r.path.length > bestMatch.path.length) {
          bestMatch = r;
        }
      }
      if (r.children) {
        traverse(r.children as Record<string, RouteConfig>);
      }
    }
  };

  traverse(routes);
  return bestMatch;
}

export function getRouteByKey(key: string): RouteConfig | undefined {
  const routes = ROUTES_CONFIG as unknown as Record<string, RouteConfig>;
  let foundRoute: RouteConfig | undefined = undefined;

  const traverse = (routeList: Record<string, RouteConfig>) => {
    for (const k of Object.keys(routeList)) {
      if (foundRoute) return;
      const r = routeList[k];
      if (r.key === key) {
        foundRoute = r;
        return;
      }
      if (r.children) {
        traverse(r.children as Record<string, RouteConfig>);
      }
    }
  };

  traverse(routes);
  return foundRoute;
}

export function convertRoutesToMenuItems(routes: Record<string, RouteConfig>): SidebarMenuItem[] {
  const items: SidebarMenuItem[] = [];
  const home = routes['HOME'];
  if (home && home.isShow !== false) {
    items.push({
      key: home.key,
      label: home.label,
      translationKey: home.translationKey,
      path: home.path,
      icon: home.icon,
      isShow: home.isShow,
    });
  }
  for (const key of Object.keys(routes)) {
    if (key === 'HOME') continue;
    const route = routes[key];
    if (route.isShow === false) continue;

    const item: SidebarMenuItem = {
      key: route.key,
      label: route.label,
      translationKey: route.translationKey,
      path: route.path,
      icon: route.icon,
      isShow: route.isShow,
    };
    if (route.children) {
      item.children = Object.keys(route.children)
        .map((childKey) => route.children![childKey])
        .filter((child) => child.isShow !== false)
        .map((child) => ({
          key: child.key,
          label: child.label,
          translationKey: child.translationKey,
          path: child.path,
          icon: child.icon,
          isShow: child.isShow,
        }));
    }
    items.push(item);
  }
  return items;
}
