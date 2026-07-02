/** Shared terminal types — imported by the client element, the registry, and the
 *  build-time data assembler. Type-only, no runtime. */

export interface TDSystem {
  slug: string;
  name: string;
  codename: string;
  tag: string;
  category: string;
  summary: string;
  stack: string[];
  metric?: string;
  status: string;
  repo?: string;
  demo?: string;
}

export interface TDPost {
  slug: string;
  title: string;
  date: string;
}

export interface TDSkillGroup {
  group: string;
  items: string[];
}

export interface TerminalData {
  identity: {
    name: string;
    handle: string;
    user: string;
    host: string;
    role: string;
    thesis: string;
  };
  links: { email: string; github: string; linkedin: string; x: string };
  systems: TDSystem[];
  posts: TDPost[];
  skills: TDSkillGroup[];
  themes: string[];
  status: { region: string; uptime: string; project: string; version: string };
}

/** IO surface handed to every command. All output goes through here. */
export interface TerminalIO {
  /** Print a plain text line (escaped — safe for any string). */
  print(text?: string, className?: string): void;
  /** Print trusted HTML we construct ourselves (banner, tables). Never user input. */
  printHTML(html: string, className?: string): void;
  /** Print a line that is a link. */
  link(href: string, label?: string, external?: boolean): void;
  /** Append an arbitrary node. */
  node(el: Node): void;
  /** Print aligned two-column rows (help, skills). */
  table(rows: Array<[string, string]>, gap?: number): void;
  /** Pretty-print a JSON value with syntax colors. */
  json(value: unknown): void;
  clear(): void;
  navigate(path: string): void;
  copy(text: string): Promise<boolean>;
  setTheme(name: string): boolean;
  data: TerminalData;
  /** Recent command lines (newest last) — for the `history` command. */
  history: readonly string[];
  /** Aborts when the user hits Ctrl+C during a long-running command. */
  signal: AbortSignal;
}

export interface Command {
  name: string;
  desc: string;
  usage?: string;
  /** Completions for the first argument (tab-complete). */
  complete?: (io: TerminalIO) => string[];
  run: (args: string[], io: TerminalIO) => void | Promise<void>;
  /** Hidden from `help` (easter eggs). */
  hidden?: boolean;
}
