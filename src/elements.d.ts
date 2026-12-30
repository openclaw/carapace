import "@solidjs/web";

declare module "@solidjs/web" {
  namespace JSX {
    interface IntrinsicElements {
      "openclaw-workboard-session-status": HTMLAttributes<HTMLElement>;
      "openclaw-modal-dialog": HTMLAttributes<HTMLElement>;
      "openclaw-modal-actions": HTMLAttributes<HTMLElement>;
      "openclaw-custodian-surface": HTMLAttributes<HTMLElement>;
      "openclaw-connection-page": HTMLAttributes<HTMLElement>;
      "openclaw-agent-select": HTMLAttributes<HTMLElement>;
      "openclaw-cron-page": HTMLAttributes<HTMLElement>;
      "openclaw-sessions-page": HTMLAttributes<HTMLElement>;
      "openclaw-projects-page": HTMLAttributes<HTMLElement>;
      "openclaw-session-owner-chip": HTMLAttributes<HTMLElement>;
      "openclaw-select-picker": HTMLAttributes<HTMLElement>;
      "openclaw-panel-empty-state": HTMLAttributes<HTMLElement>;
      "openclaw-panel-loading-skeleton": HTMLAttributes<HTMLElement> & {
        compact?: string;
        overlay?: string;
      };
    }
  }
}
