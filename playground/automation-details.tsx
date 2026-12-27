import { createSignal, Show } from "solid-js";
import {
  Button,
  Icon,
  IconButton,
  Menu,
  Switch,
  SettingsSectionHeader,
  type ScheduleDraft,
} from "@openclaw/carapace";

const checkTime = new Date("2026-12-13T12:00:00Z");
const nextRun = new Date(checkTime.getTime() + 28 * 60000);
const lastRun = new Date(checkTime.getTime() - 120000);
const time = (instant: Date) =>
  instant.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
export function AutomationDetails(p: {
  initial: ScheduleDraft;
  failed: boolean;
  completed: boolean;
  onComplete: () => void;
  onEdit: (job: ScheduleDraft) => void;
  onToggle: (job: ScheduleDraft) => void;
}) {
  const [enabled, set] = createSignal(p.initial.enabled);
  const [waiting, wait] = createSignal(false);
  const [running, run] = createSignal(false);
  const [expanded, open] = createSignal(false);
  const [view, review] = createSignal(false);
  const [filters, filter] = createSignal(false);
  const [term, query] = createSignal("");
  const label = () => (enabled() ? "Active" : "Paused");
  const when = () => p.initial.interval + " " + p.initial.unit.toLowerCase();
  const issue = () => p.failed && !p.completed;
  const body = () => (issue() ? "The last run failed." : "Completed in this preview.");
  const visible = () =>
    (p.failed || p.completed) &&
    (!filters() || body().toLowerCase().includes(term().trim().toLowerCase()));
  let entry: HTMLButtonElement | undefined;
  const details = () => {
    review(true);
    entry?.focus();
    entry?.scrollIntoView({ block: "nearest" });
  };
  const edit = () => p.onEdit({ ...p.initial, enabled: enabled() });
  function change(next: boolean) {
    if (waiting()) return false;
    wait(true);
    setTimeout(() => {
      set(next);
      p.onToggle({ ...p.initial, enabled: next });
      wait(false);
    }, 360);
    return false;
  }
  function retry() {
    if (running()) return;
    run(true);
    setTimeout(() => {
      run(false);
      p.onComplete();
      open(false);
      review(false);
      query("");
    }, 600);
  }
  return (
    <section class="cron-page cron-page--detail" data-panel-mode="job" data-view="detail">
      <div class="settings-page">
        <div class="cron-detail-header">
          <div class="cron-detail-header__copy">
            <h1 class="cron-detail-title">Morning news</h1>
            <div class="cron-detail-meta">
              <span class="cron-detail-sub">
                Every {when()} · {enabled() ? "Next in 28m" : "Paused"}
              </span>
            </div>
            <div class="cron-detail-description">A summary of the latest headlines.</div>
          </div>
          <div class="cron-detail-actions">
            <span class="cron-enabled-toggle">
              <Switch
                checked={enabled()}
                saving={waiting()}
                disabled={running()}
                ariaLabel={label()}
                onChange={change}
              />
              <span class="cron-detail-sub">{label()}</span>
            </span>
            <Button size="sm" class="cron-run-now" icon="play" busy={running()} onClick={retry}>
              {running() ? "Running…" : "Run now"}
            </Button>
            <Menu
              id="cron-details-actions"
              label="More actions for Morning news"
              class="cron-job-menu"
              triggerClass="oc-icon-button oc-icon-button--28 oc-icon-button--row-glyph cron-job-menu__trigger"
              placement="bottom-end"
              trigger={<Icon name="moreHorizontal" />}
              items={[
                { id: "edit", label: "Edit", icon: <Icon name="pencil" /> },
                {
                  id: "toggle",
                  label: enabled() ? "Pause" : "Resume",
                  disabled: waiting() || running(),
                  icon: <Icon name={enabled() ? "pause" : "play"} />,
                },
              ]}
              onSelect={(item) => {
                if (item.id === "edit") edit();
                else change(!enabled());
              }}
            />
          </div>
        </div>
        <div class="cron-tab-panel">
          <div class="cron-prompt">
            <div class="cron-prompt__sheet">
              <div class="cron-prompt__saved-text" role="region" aria-label="Prompt preview">
                {p.initial.prompt}
              </div>
            </div>
            <div class="cron-prompt__tray">
              <div class="cron-prompt__controls">
                <span class="cron-prompt__clock" aria-hidden="true">
                  <Icon name="clock" />
                </span>
                <span class="cron-prompt__facts">
                  Every {p.initial.interval}
                  {p.initial.unit.toLowerCase().slice(0, 1)} ·{" "}
                  {p.initial.model === "model-small · example" ? "Default" : p.initial.model} ·{" "}
                  {p.initial.send}
                </span>
                <Button class="cron-prompt__edit" size="sm" onClick={edit} icon="pencil">
                  Edit
                </Button>
              </div>
            </div>
          </div>
          <Show when={issue()}>
            <div class="cron-failure-details" role="alert">
              <div class="cron-failure-details__line">
                <span class="cron-failure-details__dot" aria-hidden="true" />
                <span class="cron-failure-details__copy">
                  <strong>Last run failed</strong>
                  <span class="cron-failure-details__outcome">
                    {" "}
                    ·{" "}
                    {enabled()
                      ? "Next run is scheduled for " +
                        nextRun.toLocaleDateString("en-US") +
                        ", " +
                        time(nextRun) +
                        "."
                      : "Paused"}
                  </span>{" "}
                  <button
                    class="settings-row__desc-action"
                    type="button"
                    onClick={() => {
                      query("");
                      requestAnimationFrame(details);
                    }}
                  >
                    Review run
                  </button>
                </span>
                <button
                  class="cron-failure-details__toggle"
                  type="button"
                  aria-expanded={expanded() ? "true" : "false"}
                  aria-controls="automation-failure"
                  onClick={() => open((v) => !v)}
                >
                  Error details
                  <Icon name="chevronDown" />
                </button>
              </div>
              <Show when={expanded()}>
                <pre id="automation-failure" class="cron-error-details__text">
                  {body()}
                </pre>
              </Show>
            </div>
          </Show>
          <section class="settings-section cron-history">
            <SettingsSectionHeader
              title="Activity history"
              actions={
                <IconButton
                  size={28}
                  glyph="row"
                  icon="listFilter"
                  label="Filters"
                  tooltip={false}
                  aria-expanded={filters() ? "true" : "false"}
                  aria-controls="history-search"
                  onClick={() => filter((v) => !v)}
                />
              }
            />
            <div class="cron-runs" aria-busy={running() ? "true" : "false"}>
              <div id="history-search" class="cron-run-filters" hidden={!filters()}>
                <label class="cron-search-box cron-run-filter-search">
                  <span class="cron-search-box__icon" aria-hidden="true">
                    <Icon name="search" />
                  </span>
                  <input
                    type="search"
                    aria-label="Search activity"
                    class="settings-input"
                    value={term()}
                    placeholder="Search activity"
                    onInput={(e) => query(e.currentTarget.value)}
                  />
                </label>
              </div>
              <Show
                when={visible()}
                fallback={
                  <div class="cron-empty-state">
                    <div class="cron-empty-state__title">
                      {filters() && term() ? "No matching activity." : "No activity yet."}
                    </div>
                  </div>
                }
              >
                <div class="cron-runs__list">
                  <div class="cron-run-entry" data-tone={issue() ? "danger" : "ok"}>
                    <button
                      class="cron-run-entry__header"
                      type="button"
                      ref={(el) => (entry = el)}
                      aria-expanded={view() ? "true" : "false"}
                      aria-controls="run-info"
                      onClick={() => review((v) => !v)}
                    >
                      <span class="cron-run-entry__dot" aria-hidden="true" />
                      <span class="cron-run-entry__title">
                        <span class="cron-run-entry__status">
                          {issue() ? "Error" : "Completed"}
                        </span>
                      </span>
                      <span class="cron-run-entry__facts">8s · No delivery requested</span>
                      <span class="cron-run-entry__time">
                        {time(issue() ? lastRun : checkTime)}
                      </span>
                    </button>
                    <div class="cron-run-entry__body">
                      <div class={issue() ? "cron-run-entry__error" : "cron-run-entry__summary"}>
                        <div class="muted" title={body()}>
                          {body()}
                        </div>
                      </div>
                    </div>
                    <div id="run-info" class="cron-run-entry__details" hidden={!view()}>
                      <div class="cron-run-entry__meta">
                        <span>
                          Started at{" "}
                          {time(new Date((issue() ? lastRun : checkTime).getTime() - 8000))}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </Show>
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}
