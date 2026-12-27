import { Show, createSignal } from "solid-js";
import {
  Button,
  Menu,
  Icon,
  ProjectList,
  SessionSearch,
  Dialog,
  Field,
  SettingsRow,
  createPhoneSheetLayout,
  type ProjectEntry,
  type ProjectAction,
} from "@openclaw/carapace";
import { projects, worktrees } from "./screens/samples.ts";
import { roster } from "./roster.ts";
import { longTitle } from "./data.ts";
export function ProjectsExample(p: { trees: boolean; empty: boolean; long: boolean }) {
  const phone = createPhoneSheetLayout();
  const [q, search] = createSignal("");
  const [repo, setRepos] = createSignal<ProjectEntry[]>(
    p.empty
      ? []
      : projects.map((x, i) => ({
          ...x,
          title: p.long && i === 0 ? longTitle : x.title,
          id: x.title,
          owner: roster.find((a) => a.label === x.facts[0])?.person,
        })),
  );
  const [trees, setTrees] = createSignal<ProjectEntry[]>(
    worktrees.map((x, i) => ({ ...x, id: x.title, removed: i >= 6 })),
  );
  type Mode = ProjectAction | "browse" | "clone" | "new" | "cleanup";
  const [mode, show] = createSignal<Mode>();
  const [selection, select] = createSignal<ProjectEntry>();
  const [name, edit] = createSignal("");
  const visible = () =>
    repo().filter((item) =>
      [item.title, ...item.facts].join(" ").toLowerCase().includes(q().trim().toLowerCase()),
    );
  function start(action: Mode, entry?: ProjectEntry) {
    if (action === "restore" && entry) {
      setTrees((all) => all.map((t) => (t === entry ? { ...t, removed: false, state: "now" } : t)));
      return;
    }
    select(entry);
    edit(
      action === "rename"
        ? (entry?.title ?? "")
        : action === "clone"
          ? "example/project"
          : action === "browse"
            ? "~/Code/my-project"
            : "",
    );
    show(action);
  }
  const close = () => show(undefined);
  const label = () =>
    ({
      details: selection()?.title ?? "Details",
      rename: "Rename project",
      remove: p.trees ? "Delete worktree" : "Remove project",
      restore: "Restore worktree",
      new: "New worktree",
      clone: "Clone from GitHub",
      browse: "Browse folders on this computer",
      cleanup: "Clean up now",
    })[mode() ?? "details"];
  const needsName = () => ["new", "clone", "browse", "rename"].includes(mode() ?? "");
  function apply() {
    const input = name().trim();
    const title = input.split("/").filter(Boolean).pop();
    if (needsName() && !title) return;
    const id = selection()?.id;
    if (mode() === "rename" && title)
      setRepos((all) => all.map((x) => (x.id === id ? { ...x, title } : x)));
    if (mode() === "remove") {
      if (p.trees) setTrees((all) => all.map((t) => (t.id === id ? { ...t, removed: true } : t)));
      else setRepos((all) => all.filter((x) => x.id !== id));
    }
    if (mode() === "cleanup")
      setTrees((all) => all.map((x) => (x.error ? { ...x, error: undefined, removed: true } : x)));
    if (title && mode() === "new")
      setTrees((all) => [
        { id: crypto.randomUUID(), title, facts: [input, "openclaw"], state: "now" },
        ...all,
      ]);
    if (title && (mode() === "clone" || mode() === "browse")) {
      setRepos((all) => [
        {
          id: crypto.randomUUID(),
          title,
          facts: mode() === "clone" ? [input, "Cloned", "~/.openclaw/projects/" + title] : [input],
        },
        ...all,
      ]);
      search("");
    }
    close();
  }
  return (
    <openclaw-projects-page style={{ display: "contents" }}>
      <section class="sessions-hub" aria-label={p.trees ? "Worktrees" : "Projects"}>
        <div class="sessions-controls">
          <Show when={!p.trees}>
            <SessionSearch label="Search projects…" value={q()} onInput={search} />
          </Show>
          <span class="sessions-controls__fill" />
          <Show
            when={p.trees}
            fallback={
              <Menu
                id="projects-register"
                lazy
                label="Register project"
                placement="bottom-end"
                triggerClass="btn primary projects-register"
                trigger={
                  <>
                    <Icon name="plus" />
                    <Show when={!phone()}>
                      <span class="projects-register__label">
                        Register project
                        <Icon name="chevronDown" />
                      </span>
                    </Show>
                  </>
                }
                items={[
                  {
                    id: "browse",
                    label: "Browse folders on this computer",
                    icon: <Icon name="folder" />,
                  },
                  { id: "clone", label: "Clone from GitHub", icon: <Icon name="github" /> },
                ]}
                onSelect={(item) => start(item.id === "clone" ? "clone" : "browse")}
              />
            }
          >
            <Button onClick={() => start("cleanup")}>Clean up now</Button>
            <Button class="worktrees-new" kind="primary" icon="plus" onClick={() => start("new")}>
              New worktree
            </Button>
          </Show>
        </div>
        <div class="session-list">
          <Show
            when={p.trees}
            fallback={
              <>
                <ProjectList
                  title="Repositories"
                  items={visible().filter((x) => !x.owner)}
                  onAction={start}
                />
                <ProjectList
                  title="Agent workspaces"
                  items={visible().filter((x) => x.owner)}
                  onAction={start}
                />
                <Show when={!visible().length}>
                  <div class="sessions-empty" role="status">
                    <div class="sessions-empty__message">
                      {q() ? "No projects match your search." : "No projects yet."}
                    </div>
                  </div>
                </Show>
              </>
            }
          >
            <ProjectList
              title="Active"
              items={trees().filter((x) => !x.removed)}
              worktrees
              onAction={start}
            />
            <ProjectList
              title="Restorable"
              items={trees().filter((x) => x.removed)}
              worktrees
              onAction={start}
            />
          </Show>
        </div>
        <Show when={mode()}>
          <Dialog
            title={label()}
            onClose={close}
            onSubmit={apply}
            input={needsName()}
            actions={
              <>
                <Button onClick={close}>{mode() === "details" ? "Done" : "Cancel"}</Button>
                <Show when={mode() !== "details"}>
                  <Button
                    kind={mode() === "remove" ? "danger" : "primary"}
                    type="submit"
                    disabled={needsName() && !name().trim().replaceAll("/", "")}
                  >
                    {mode() === "remove"
                      ? p.trees
                        ? "Delete"
                        : "Remove"
                      : mode() === "cleanup"
                        ? "Clean up"
                        : "Save"}
                  </Button>
                </Show>
              </>
            }
          >
            <Show
              when={needsName()}
              fallback={
                <Show
                  when={mode() !== "cleanup"}
                  fallback={
                    <p>
                      {trees().some((x) => x.error)
                        ? "Move the stopped worktree to Restorable in this preview."
                        : "No stopped worktrees to clean up."}
                    </p>
                  }
                >
                  <SettingsRow
                    title={selection()?.title ?? ""}
                    description={selection()?.facts.join(" · ")}
                  />
                </Show>
              }
            >
              <Field
                label={
                  mode() === "clone" ? "Repository" : mode() === "browse" ? "Sample folder" : "Name"
                }
                value={name()}
                onInput={(e) => edit(e.currentTarget.value)}
              />
            </Show>
          </Dialog>
        </Show>
      </section>
    </openclaw-projects-page>
  );
}
