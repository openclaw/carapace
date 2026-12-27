import "@solidjs/web";
import type { TooltipElement } from "./components/tooltip.ts";

declare module "@solidjs/web" {
  namespace JSX {
    interface IntrinsicElements {
      "openclaw-tooltip": HTMLAttributes<TooltipElement> & {
        [K in keyof TooltipElement as K extends string ? `prop:${K}` : never]?: TooltipElement[K];
      };
    }
  }
}
