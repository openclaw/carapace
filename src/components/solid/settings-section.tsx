import { type JSX } from "@solidjs/web";
import { children, onSettled, Show } from "solid-js";
import { buildExternalLinkRel, EXTERNAL_LINK_TARGET } from "../../lib/external-link.ts";

export function SettingsPage(props: {
  children?: JSX.Element;
  wide?: boolean;
  carapace?: boolean;
  busy?: boolean;
}) {
  return (

      <div
        aria-busy={props.busy ? "true" : undefined}
        class={[
          "settings-page",
          { "settings-page--wide": props.wide, "oc-app-surface": props.carapace },
        ]}
      >
        {props.children}
      </div>

  );
}

export function DocsLink(props: { url: string; children: JSX.Element }) {
  return (
    <a href={props.url} target={EXTERNAL_LINK_TARGET} rel={buildExternalLinkRel()}>
      {props.children}
    </a>
  );
}

export function LearnMoreLink(props: { url: string }) {
  return (
    <a
      class="learn-more-link"
      href={props.url}
      target={EXTERNAL_LINK_TARGET}
      rel={buildExternalLinkRel()}
    >
      {"Learn more"}
    </a>
  );
}

export function SettingsPageHeader(props: {
  registerHeading?: (heading: HTMLHeadingElement) => () => void;
  title: JSX.Element;
  subtitle?: JSX.Element;
  actions?: JSX.Element;
  stacked?: boolean;
}) {
  let heading!: HTMLHeadingElement;
  const actions = children(() => props.actions);
  const subtitle = children(() => props.subtitle);
  onSettled(() => props.registerHeading?.(heading));
  return (

      <section
        class={[
          "content-header content-header--settings",
          {
            "content-header--stacked": props.stacked,
            "content-header--intro": Boolean(subtitle()),
          },
        ]}
      >
        <div>
          <h1 class="page-title" ref={(element) => (heading = element)}>
            {props.title}
          </h1>
          <Show when={subtitle()}>
            <div class="page-subtitle">{subtitle()}</div>
          </Show>
        </div>
        <Show when={actions()}>
          <div class="page-header-actions">{actions()}</div>
        </Show>
      </section>

  );
}

type SettingsSectionHeaderProps = {
  title?: JSX.Element;
  description?: JSX.Element;
  actions?: JSX.Element;
  count?: number;
  carapace?: boolean;
};

export function SettingsSectionHeader(props: SettingsSectionHeaderProps) {
  return (
    <Show when={props.title || props.description || props.actions}>
      <div class={["settings-section__header", { "oc-settings-section-header": props.carapace }]}>
        <Show when={props.title || props.description}>
          <div
            class={["settings-section__copy", { "oc-settings-section-heading": props.carapace }]}
          >
            <Show when={props.title}>
              <h2
                class={[
                  "settings-section__heading",
                  { "oc-settings-section-title": props.carapace },
                ]}
              >
                {props.title}
                <Show when={props.count !== undefined}>
                  {" "}
                  <span class="settings-count">{props.count}</span>
                </Show>
              </h2>
            </Show>
            <Show when={props.description}>
              <p class="settings-section__desc">{props.description}</p>
            </Show>
          </div>
        </Show>
        <Show when={props.actions}>
          <div class="settings-section__actions">{props.actions}</div>
        </Show>
      </div>
    </Show>
  );
}

export function SettingsSection(
  props: SettingsSectionHeaderProps & {
    notice?: JSX.Element;
    danger?: boolean;
    children?: JSX.Element;
  },
) {
  return (
    <section class={["settings-section", { "oc-settings-section": props.carapace }]}>
      <SettingsSectionHeader {...props} />
      {props.notice}
      <SettingsGroup carapace={props.carapace}>{props.children}</SettingsGroup>
    </section>
  );
}

export function SettingsGroup(props: { children?: JSX.Element; carapace?: boolean }) {
  return (
    <div class={["settings-group", { "oc-settings-group": props.carapace }]}>{props.children}</div>
  );
}
