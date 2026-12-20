import * as AntIcons from '@ant-design/icons';
import type { CSSProperties, MouseEventHandler } from 'react';

interface NzIconProps {
  /** ng-zorro `nzType`, e.g. `menu-fold`, `fullscreen-exit` */
  type: string;
  /** ng-zorro `nzTheme` */
  theme?: 'outline' | 'fill' | 'twotone';
  spin?: boolean;
  className?: string;
  style?: CSSProperties;
  onClick?: MouseEventHandler<HTMLSpanElement>;
}

const toPascal = (s: string) =>
  s
    .split('-')
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join('');

/**
 * Equivalent of ng-zorro `<span nz-icon nzType="..." nzTheme="...">`.
 * Unknown icon names render nothing (same as ng-zorro).
 */
export function NzIcon({ type, theme = 'outline', ...rest }: NzIconProps) {
  const suffix = theme === 'fill' ? 'Filled' : theme === 'twotone' ? 'TwoTone' : 'Outlined';
  const Comp = (AntIcons as unknown as Record<string, React.ComponentType<Record<string, unknown>>>)[
    toPascal(type) + suffix
  ];
  if (!Comp) return null;
  return <Comp {...rest} />;
}
