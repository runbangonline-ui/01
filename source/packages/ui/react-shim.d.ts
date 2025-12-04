declare module "react" {
  export type ReactNode = any;
  export type ComponentType<P = any> = (props: P) => any;
  export function useEffect(...args: any[]): any;
  export function useMemo<T = any>(...args: any[]): T;
  export function useState<T = any>(
    initial?: T | (() => T),
  ): [T, (value: T | ((prev: T) => T)) => void];
  export function createElement(type: any, props: any, ...children: any[]): any;
  const React: {
    createElement: typeof createElement;
  };
  export default React;
}

declare module "react/jsx-runtime" {
  export const jsx: any;
  export const jsxs: any;
  export const Fragment: any;
}

declare module "next/navigation" {
  export function usePathname(): string;
}

declare module "next/link" {
  const Link: any;
  export default Link;
}

declare namespace JSX {
  interface IntrinsicElements {
    [elemName: string]: any;
  }
}
