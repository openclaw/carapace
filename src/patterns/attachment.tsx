import compactLight from "../assets/files/compact/light/md.svg";
import compactDark from "../assets/files/compact/dark/md.svg";
import { Show, createSignal } from "solid-js";
import { Icon } from "../components/solid/icon.tsx";
import light from "../assets/files/large/shell-light.svg";
import dark from "../assets/files/large/shell-dark.svg";
import markdown from "../assets/files/overlays/markdown.svg";

export type AttachmentFile = {
  label: string;
  size: string;
  href: string;
  image?: boolean;
  type?: string;
  overlay?: string;
  accent?: string;
};
export function Attachment(p: {
  file: AttachmentFile;
  onOpen: () => void;
  onRetry?: () => void;
  failed?: boolean;
  failureReason?: string;
  onCopyImage?: () => Promise<void>;
}) {
  const [result, show] = createSignal("");
  const [broken, fail] = createSignal<string>();
  const failed = () => p.failed || broken() === p.file.href;
  const download = () => "Download " + p.file.label;
  const open = () => "Open " + p.file.label + " in the side panel";
  function downloadImage() {
    const link = document.createElement("a");
    link.href = p.file.href;
    link.download = p.file.label;
    link.click();
  }
  async function copy() {
    try {
      await p.onCopyImage?.();
      show("Image copied");
    } catch {
      show("Could not copy image");
    }
  }
  return (
    <Show
      when={p.file.image && !failed()}
      fallback={
        <div class="chat-assistant-attachments">
          <div
            class={[
              "chat-assistant-attachment-card",
              {
                "chat-assistant-attachment-card--compact": !failed(),
                "chat-assistant-attachment-card--blocked": failed(),
                "chat-assistant-attachment-card--recoverable": failed() && !!p.onRetry,
                "chat-assistant-attachment-card--definitive": failed() && !p.onRetry,
              },
            ]}
            data-openable={failed() ? undefined : ""}
          >
            <div class="chat-assistant-attachment-card__header">
              <div class="chat-assistant-attachment-card__identity">
                <span
                  aria-hidden="true"
                  data-family={p.file.type === "MD" ? "markdown" : undefined}
                  data-mode={failed() ? "preview-with-favicon" : "large-placeholder"}
                  class={[
                    "chat-attachment-file-icon",
                    { "chat-attachment-file-icon--unavailable": failed() },
                  ]}
                  style={{
                    width: failed() ? "20px" : "44px",
                    height: failed() ? "20px" : "44px",
                    "--chat-file-icon-light": `url("${failed() && p.file.type === "MD" ? compactLight : light}")`,
                    "--chat-file-icon-dark": `url("${failed() && p.file.type === "MD" ? compactDark : dark}")`,
                    "--chat-file-icon-overlay": `url("${p.file.overlay ?? markdown}")`,
                    "--chat-file-icon-accent": p.file.accent ?? "#5B7FD6",
                  }}
                >
                  <Show when={!failed()}>
                    <span class="chat-attachment-file-icon__overlay" />
                  </Show>
                </span>
                <span class="chat-assistant-attachment-card__details">
                  <span class="chat-assistant-attachment-card__title" title={p.file.label}>
                    {p.file.label}
                  </span>
                  <Show
                    when={!failed()}
                    fallback={
                      <span class="chat-assistant-attachment-card__meta chat-assistant-attachment-card__status-meta">
                        <span class="chat-assistant-attachment-card__status-badge">
                          Unavailable
                        </span>{" "}
                        <span
                          class="chat-assistant-attachment-card__status-separator"
                          aria-hidden="true"
                        >
                          ·
                        </span>{" "}
                        <span class="chat-assistant-attachment-card__status-reason">
                          {p.failureReason ?? "download failed"}
                        </span>
                      </span>
                    }
                  >
                    <span class="chat-assistant-attachment-card__meta">
                      {[p.file.type, p.file.size].filter(Boolean).join(" · ")}
                    </span>
                  </Show>
                </span>
              </div>
              <Show
                when={!failed()}
                fallback={
                  <Show when={p.onRetry}>
                    <button
                      type="button"
                      title="Retry"
                      aria-label="Retry"
                      class="chat-assistant-attachment-card__action chat-assistant-attachment-card__action--labeled chat-assistant-attachment-card__retry"
                      onClick={() => {
                        fail(undefined);
                        p.onRetry?.();
                      }}
                    >
                      <Icon name="refresh" />
                      <span class="chat-assistant-attachment-card__action-label">Retry</span>
                    </button>
                  </Show>
                }
              >
                <span class="chat-assistant-attachment-card__actions">
                  <a
                    role="link"
                    class="chat-assistant-attachment-card__action chat-assistant-attachment-card__download chat-assistant-attachment-card__download--ghost chat-assistant-attachment-card__action--labeled"
                    href={p.file.href}
                    download={p.file.label}
                    aria-label={download()}
                    title={download()}
                  >
                    <span class="chat-assistant-attachment-card__action-label">Download</span>
                    <Icon
                      name="download"
                      class="chat-assistant-attachment-card__mobile-action-icon"
                    />
                  </a>
                  <button
                    type="button"
                    class="chat-assistant-attachment-card__action chat-assistant-attachment-card__expand chat-assistant-attachment-card__action--labeled"
                    aria-label={open()}
                    title={open()}
                    onClick={() => p.onOpen()}
                  >
                    <span class="chat-assistant-attachment-card__action-label">Open</span>
                    <Icon
                      name="chevronRight"
                      class="chat-assistant-attachment-card__mobile-action-icon"
                    />
                  </button>
                </span>
              </Show>
            </div>
          </div>
        </div>
      }
    >
      <div class="chat-message-images chat-message-images--single">
        <span
          class="chat-image-frame chat-image-frame--image"
          aria-busy="false"
          style={{ "--chat-image-width": "400px", "--chat-image-ratio": "400 / 266.6666666666667" }}
        >
          <span class="chat-image-surface">
            <button
              class="chat-message-image-button"
              type="button"
              aria-label={"Open image " + p.file.label}
              onClick={() => p.onOpen()}
            >
              <img
                class="chat-message-image"
                decoding="async"
                src={p.file.href}
                alt={p.file.label}
                onError={() => fail(p.file.href)}
              />
            </button>
          </span>
          <span class="chat-image-actions chat-image-actions--overlay">
            <button
              class="chat-image-action"
              type="button"
              title="Download image"
              aria-label="Download image"
              onClick={downloadImage}
            >
              <Icon name="download" />
            </button>
            <Show when={p.onCopyImage}>
              <button
                class="chat-image-action"
                type="button"
                title="Copy image"
                aria-label="Copy image"
                onClick={() => void copy()}
              >
                <Icon name="copy" />
              </button>
            </Show>
          </span>
        </span>
        <span class="sr-only" role="status">
          {result()}
        </span>
      </div>
    </Show>
  );
}
