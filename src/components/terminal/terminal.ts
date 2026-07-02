/**
 * <console-terminal> — the signature feature (§7). A real, keyboard-driven,
 * screen-reader-usable terminal built as a vanilla-TS custom element. Boots a
 * short banner, then hands control to a blinking prompt. Data comes from a
 * build-time JSON payload (#terminal-data) so it never drifts from the site.
 */
import type { Command, TerminalData, TerminalIO } from './types';
import { commands } from './registry';

const REDUCE = matchMedia('(prefers-reduced-motion: reduce)');
function saveData(): boolean {
  const c = (navigator as unknown as { connection?: { saveData?: boolean } }).connection;
  return Boolean(c && c.saveData);
}

const FALLBACK: TerminalData = {
  identity: { name: 'Tumpreet Singh', handle: 'tumpreet', user: 'singh', host: 'console', role: 'Engineer', thesis: '' },
  links: { email: '', github: '', linkedin: '', x: '' },
  systems: [],
  posts: [],
  skills: [],
  themes: ['deep-space'],
  status: { region: '', uptime: '', project: '', version: '0' },
};

const escapeHTML = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function colorizeJSON(value: unknown): string {
  const json = escapeHTML(JSON.stringify(value, null, 2));
  return json.replace(
    /("(?:\\.|[^"\\])*"(\s*:)?)|\b(true|false)\b|\bnull\b|-?\d+(?:\.\d+)?(?:[eE][+\-]?\d+)?/g,
    (m, str, colon) => {
      let cls = 'j-num';
      if (str) cls = colon ? 'j-key' : 'j-str';
      else if (m === 'true' || m === 'false') cls = 'j-bool';
      else if (m === 'null') cls = 'j-null';
      return `<span class="${cls}">${m}</span>`;
    }
  );
}

function lcp(strings: string[]): string {
  if (!strings.length) return '';
  let p = strings[0];
  for (const s of strings) {
    while (!s.startsWith(p)) p = p.slice(0, -1);
    if (!p) break;
  }
  return p;
}

class ConsoleTerminal extends HTMLElement {
  private data: TerminalData = FALLBACK;
  private map = new Map<string, Command>();
  private out!: HTMLElement;
  private typed!: HTMLElement;
  private input!: HTMLInputElement;
  private well!: HTMLElement;
  private prompt = 'singh@console:~$';
  private history: string[] = [];
  private histIdx = 0;
  private busy = false;
  private abort: AbortController | null = null;
  private io!: TerminalIO;

  connectedCallback() {
    this.data = this.readData();
    this.prompt = `${this.data.identity.user}@${this.data.identity.host}:~$`;
    for (const c of commands) this.map.set(c.name, c);
    try {
      this.history = JSON.parse(localStorage.getItem('console-history') || '[]').slice(-50);
    } catch {
      /* ignore */
    }
    this.histIdx = this.history.length;
    this.render();
    this.io = this.makeIO();
    this.bind();
    void this.boot();
  }

  private readData(): TerminalData {
    const node = document.getElementById('terminal-data');
    if (!node?.textContent) return FALLBACK;
    try {
      return { ...FALLBACK, ...(JSON.parse(node.textContent) as TerminalData) };
    } catch {
      return FALLBACK;
    }
  }

  private render() {
    const id = this.data.identity;
    this.innerHTML = '';
    const term = document.createElement('div');
    term.className = 'term';
    term.innerHTML = `
      <div class="term__chrome">
        <span class="term__dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="term__title">${escapeHTML(id.user)}@${escapeHTML(id.host)} — /home/${escapeHTML(id.handle)}</span>
        <span class="term__hint" aria-hidden="true">type 'help' ↵</span>
      </div>
      <div class="term__well">
        <div class="term__output" role="log" aria-live="polite" aria-label="Console output"></div>
        <div class="term__line">
          <span class="term__prompt" aria-hidden="true">${escapeHTML(this.prompt)}</span>
          <span class="term__mirror"><span class="term__typed" aria-hidden="true"></span><span class="term__cursor" aria-hidden="true"></span></span>
          <input class="term__input" type="text" aria-label="Console input — type help and press enter"
                 autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" />
        </div>
      </div>`;
    this.appendChild(term);
    this.well = term.querySelector('.term__well')!;
    this.out = term.querySelector('.term__output')!;
    this.typed = term.querySelector('.term__typed')!;
    this.input = term.querySelector('.term__input')!;
    if (saveData()) term.classList.add('is-lowpower');
  }

  // ---- IO --------------------------------------------------------------
  private row(className?: string): HTMLElement {
    const r = document.createElement('div');
    r.className = 'term__row' + (className ? ' ' + className : '');
    return r;
  }
  private pushRow(node: Node) {
    this.out.appendChild(node);
    this.well.scrollTop = this.well.scrollHeight;
  }

  private makeIO(): TerminalIO {
    const self = this;
    return {
      print(text = '', className) {
        const r = self.row(className);
        r.textContent = text;
        self.pushRow(r);
      },
      printHTML(html, className) {
        const r = self.row(className);
        r.innerHTML = html;
        self.pushRow(r);
      },
      link(href, label, external) {
        const r = self.row();
        const a = document.createElement('a');
        a.href = href;
        a.textContent = label ?? href;
        if (external) {
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
        }
        r.appendChild(a);
        self.pushRow(r);
      },
      node(el) {
        self.pushRow(el);
      },
      table(rows, gap = 2) {
        const w = rows.reduce((m, r) => Math.max(m, r[0].length), 0);
        for (const [a, b] of rows) {
          const r = self.row();
          const c1 = document.createElement('span');
          c1.className = 'acc';
          c1.textContent = a.padEnd(w);
          const c2 = document.createElement('span');
          c2.textContent = ' '.repeat(gap) + b;
          r.append(c1, c2);
          self.pushRow(r);
        }
      },
      json(value) {
        const pre = document.createElement('pre');
        pre.className = 'term__json';
        pre.innerHTML = colorizeJSON(value);
        self.pushRow(pre);
      },
      clear() {
        self.out.innerHTML = '';
      },
      navigate(path) {
        location.assign(path);
      },
      async copy(text) {
        try {
          await navigator.clipboard.writeText(text);
          return true;
        } catch {
          return false;
        }
      },
      setTheme(name) {
        return window.__console?.setTheme(name) ?? false;
      },
      data: this.data,
      get history() {
        return self.history;
      },
      signal: new AbortController().signal,
    };
  }

  // ---- boot ------------------------------------------------------------
  private async boot() {
    const instant = REDUCE.matches || saveData();
    const lines: Array<[string, string]> = [
      [`console v${this.data.status.version} — deep-space link established`, 'dim'],
      [`auth: ${this.data.identity.name} · ${this.data.identity.role}`, 'dim'],
      [`modules: ${this.data.systems.length} systems online · status NOMINAL`, 'dim'],
    ];
    for (const [t, c] of lines) {
      this.io.print(t, c);
      if (!instant) await this.sleep(90);
    }
    // banner
    commands.find((c) => c.name === 'banner')?.run([], this.io);
    this.io.print();
    this.io.print("type 'help' to list commands · try 'projects', 'skills' or 'curl /api/status'", 'dim');
  }

  private sleep(ms: number) {
    return new Promise<void>((r) => setTimeout(r, ms));
  }

  // ---- events ----------------------------------------------------------
  private bind() {
    this.well.addEventListener('mousedown', (e) => {
      // don't steal focus mid text-selection
      if ((e.target as HTMLElement).closest('a')) return;
      if (window.getSelection()?.toString()) return;
      // let the click land, then focus
      setTimeout(() => this.input.focus(), 0);
    });
    this.input.addEventListener('input', () => {
      this.typed.textContent = this.input.value;
    });
    this.input.addEventListener('keydown', (e) => this.onKey(e));
    this.input.addEventListener('focus', () => this.querySelector('.term')?.classList.add('is-focused'));
    this.input.addEventListener('blur', () => this.querySelector('.term')?.classList.remove('is-focused'));
  }

  private setInput(v: string) {
    this.input.value = v;
    this.typed.textContent = v;
    const n = v.length;
    requestAnimationFrame(() => this.input.setSelectionRange(n, n));
  }

  private onKey(e: KeyboardEvent) {
    if (this.busy) {
      if (e.ctrlKey && e.key.toLowerCase() === 'c') {
        e.preventDefault();
        this.abort?.abort();
        this.io.print('^C', 'dim');
      }
      return;
    }
    if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      this.io.clear();
      return;
    }
    if (e.ctrlKey && e.key.toLowerCase() === 'u') {
      e.preventDefault();
      this.setInput('');
      return;
    }
    if (e.ctrlKey && e.key.toLowerCase() === 'c') {
      e.preventDefault();
      this.echo(this.input.value + ' ^C');
      this.setInput('');
      return;
    }
    switch (e.key) {
      case 'Enter':
        e.preventDefault();
        void this.submit(this.input.value);
        break;
      case 'ArrowUp':
        e.preventDefault();
        this.historyNav(-1);
        break;
      case 'ArrowDown':
        e.preventDefault();
        this.historyNav(1);
        break;
      case 'Tab':
        e.preventDefault();
        this.complete();
        break;
    }
  }

  private historyNav(dir: number) {
    if (!this.history.length) return;
    this.histIdx = Math.max(0, Math.min(this.history.length, this.histIdx + dir));
    this.setInput(this.history[this.histIdx] ?? '');
  }

  private complete() {
    const value = this.input.value;
    const parts = value.split(/\s+/);
    const visible = commands.filter((c) => !c.hidden);
    if (parts.length <= 1) {
      const pre = parts[0] ?? '';
      const matches = visible.map((c) => c.name).filter((n) => n.startsWith(pre));
      this.applyCompletion(pre, matches, (m) => this.setInput(m + ' '));
    } else {
      const cmd = this.map.get(parts[0].toLowerCase());
      const argPre = parts[parts.length - 1];
      const opts = cmd?.complete?.(this.io) ?? [];
      const matches = opts.filter((o) => o.startsWith(argPre));
      this.applyCompletion(argPre, matches, (m) => this.setInput(parts.slice(0, -1).join(' ') + ' ' + m));
    }
  }

  private applyCompletion(pre: string, matches: string[], set: (m: string) => void) {
    if (matches.length === 1) {
      set(matches[0]);
    } else if (matches.length > 1) {
      const common = lcp(matches);
      if (common && common.length > pre.length) set(common);
      this.io.print(matches.join('   '), 'dim');
    }
  }

  private echo(line: string) {
    const r = this.row('term__echo');
    const p = document.createElement('span');
    p.className = 'faint';
    p.textContent = this.prompt + ' ';
    r.append(p, document.createTextNode(line));
    this.pushRow(r);
  }

  private async submit(raw: string) {
    this.echo(raw);
    this.setInput('');
    const cmd = raw.trim();
    if (cmd) {
      if (this.history[this.history.length - 1] !== cmd) this.history.push(cmd);
      this.history = this.history.slice(-50);
      try {
        localStorage.setItem('console-history', JSON.stringify(this.history));
      } catch {
        /* ignore */
      }
    }
    this.histIdx = this.history.length;
    if (!cmd) return;

    const [name, ...args] = cmd.split(/\s+/);
    const command = this.map.get(name.toLowerCase());
    if (!command) {
      this.io.print(`command not found: ${name} — try 'help'`, 'warn');
      return;
    }
    this.busy = true;
    this.querySelector('.term')?.classList.add('is-busy');
    this.abort = new AbortController();
    this.io.signal = this.abort.signal;
    try {
      await command.run(args, this.io);
    } catch (err) {
      this.io.print(`error: ${(err as Error)?.message ?? String(err)}`, 'warn');
    } finally {
      this.busy = false;
      this.abort = null;
      this.querySelector('.term')?.classList.remove('is-busy');
      this.input.focus();
      this.well.scrollTop = this.well.scrollHeight;
    }
  }
}

if (!customElements.get('console-terminal')) {
  customElements.define('console-terminal', ConsoleTerminal);
}

export {};
