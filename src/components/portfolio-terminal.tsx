"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { site } from "@site";
import styles from "./three-portfolio.module.css";

const { terminal, developerArtifact } = site;
const stats = [developerArtifact.terminalLabel, ...developerArtifact.terminalLines];
const directories = new Map<string, readonly string[]>([
  ["/", ["projects/", "about/", "contact/", "README.md"]],
  ["/projects", site.projects.map(({ slug }) => slug + "/")],
  ["/about", ["README.md"]],
  ["/contact", ["README.md"]],
]);
const files = new Map<string, readonly string[]>([
  ["/readme.md", [terminal.readme]],
  ["/about/readme.md", site.about.paragraphs],
  ["/contact/readme.md", [site.profile.email, site.profile.github, site.profile.linkedin]],
  ["/projects/agrinexus/evaluation.txt", stats],
]);

for (const project of site.projects) {
  const path = "/projects/" + project.slug;
  directories.set(path, project.slug === "agrinexus" ? ["README.md", "evaluation.txt"] : ["README.md"]);
  files.set(path + "/readme.md", [project.title, project.summary, project.evidence]);
}

type CommandOutput = { directory: string; lines: readonly string[] };
type Entry = CommandOutput & { id: number; command: string };
const initialEntry: Entry = { id: 0, directory: "/", command: "git stats", lines: stats };
const maxHistory = 50;

function resolvePath(directory: string, value: string) {
  const path = value.replace(/^~(?=\/|$)/, "/");
  const parts = path.startsWith("/") ? [] : directory.split("/").filter(Boolean);
  for (const part of path.split("/")) {
    if (part === "..") parts.pop();
    else if (part && part !== ".") parts.push(part);
  }
  return "/" + parts.join("/");
}

function runCommand(command: string, directory: string): CommandOutput {
  const [name, ...args] = command.toLowerCase().split(/\s+/);
  const argument = args.join(" ");
  const path = resolvePath(directory, argument);

  switch (name) {
    case "help":
    case "?":
      return { directory, lines: terminal.help };
    case "ls": {
      const entries = directories.get(path);
      return { directory, lines: [entries?.join("  ") ?? terminal.missingDirectory] };
    }
    case "cd": {
      const next = resolvePath(directory, argument || "/");
      return directories.has(next)
        ? { directory: next, lines: [next, terminal.moved] }
        : { directory, lines: [terminal.missingDirectory] };
    }
    case "pwd":
      return { directory, lines: [directory] };
    case "cat":
      return { directory, lines: files.get(path) ?? [terminal.missingFile] };
    case "stats":
      return { directory, lines: stats };
    case "git":
      if (argument === "stats") return { directory, lines: stats };
      if (argument === "status") return { directory, lines: [terminal.gitStatus] };
      return { directory, lines: [terminal.unknown] };
    case "whoami":
      return { directory, lines: [site.profile.fullName, site.profile.location] };
    case "sudo":
      return { directory, lines: [terminal.sudo] };
    default:
      return { directory, lines: [terminal.unknown] };
  }
}

export function PortfolioTerminal() {
  const [input, setInput] = useState("");
  const [session, setSession] = useState({ directory: "/", entries: [initialEntry] });
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const history = useRef<string[]>([]);
  const historyIndex = useRef<number | null>(null);
  const draft = useRef("");

  useLayoutEffect(() => {
    const log = logRef.current;
    log?.scrollTo({ top: log.scrollHeight, behavior: "instant" });
  }, [session.entries]);

  function submit(value: string, focusInput: boolean) {
    const command = value.trim();
    if (!command) return;
    history.current = [...history.current.slice(1 - maxHistory), command];
    historyIndex.current = null;
    setInput("");
    if (focusInput) inputRef.current?.focus({ preventScroll: true });

    setSession(({ directory, entries }) => {
      if (command.toLowerCase() === "clear") return { directory, entries: [] };
      const output = runCommand(command, directory);
      const entry = { id: (entries.at(-1)?.id ?? 0) + 1, directory, command, lines: output.lines };
      return { directory: output.directory, entries: [...entries.slice(1 - maxHistory), entry] };
    });
  }

  function recall(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    const commands = history.current;
    if (!commands.length) return;
    event.preventDefault();

    const previousIndex = historyIndex.current ?? commands.length;
    if (historyIndex.current === null) draft.current = input;
    const index = Math.max(0, Math.min(commands.length, previousIndex + (event.key === "ArrowUp" ? -1 : 1)));
    historyIndex.current = index === commands.length ? null : index;
    setInput(commands[index] ?? draft.current);
  }

  return (
    <div className={styles.terminal}>
      <div className={styles.terminalTop}><strong>{terminal.title}</strong><span>{terminal.status}</span></div>
      <div
        className={styles.terminalLog}
        ref={logRef}
        role="log"
        aria-label={terminal.outputLabel}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
          if (event.key !== "Home" && event.key !== "End") return;
          event.preventDefault();
          const log = event.currentTarget;
          log.scrollTo({ top: event.key === "Home" ? 0 : log.scrollHeight, behavior: "instant" });
        }}
      >
        {session.entries.map((entry) => (
          <div className={styles.terminalEntry} key={entry.id}>
            <div className={styles.terminalCommand}>{entry.directory} $ {entry.command}</div>
            {entry.lines.map((line, index) => <div key={index}>{line}</div>)}
          </div>
        ))}
      </div>
      <div className={styles.terminalShortcuts}>
        {terminal.shortcuts.map(({ label, command }) => (
          <button type="button" key={command} onClick={() => submit(command, false)}>{label}</button>
        ))}
      </div>
      <form className={styles.terminalForm} onSubmit={(event) => { event.preventDefault(); submit(input, true); }}>
        <span className={styles.terminalPrompt} aria-hidden="true">$</span>
        <input
          ref={inputRef}
          type="text"
          aria-label={terminal.inputLabel}
          placeholder={terminal.placeholder}
          value={input}
          onChange={(event) => { setInput(event.target.value); historyIndex.current = null; }}
          onKeyDown={recall}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="send"
          maxLength={120}
        />
        <button type="submit">{terminal.runLabel}</button>
      </form>
    </div>
  );
}
