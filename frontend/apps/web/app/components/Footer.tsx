import type { Dictionary } from "../i18n/getDictionary";

// EN: Footer component.
// ZH: 页脚组件。

export function Footer({ dict }: { dict: Dictionary }) {
  return (
    <footer className="border-t border-slate-200/40 bg-slate-950/80">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-6 text-xs text-slate-300">
        <span>© {new Date().getFullYear()} RBJT Global.</span>
        <span>{dict.footer_rights}</span>
      </div>
    </footer>
  );
}
