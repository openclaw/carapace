import "@openclaw/carapace/styles.css";
import { render } from "@solidjs/web";
import { applyTheme, createPhoneSheetLayout } from "@openclaw/carapace";
import { readScenario } from "./scenario.ts";
import { FormScene } from "./forms.tsx";
import { ProductScene } from "./products.tsx";
import "./canvas.css";
import "./context.css";
const s = readScenario(location.search);
applyTheme(document.documentElement, s.palette, s.mode);
document.documentElement.dataset.motion = s.motion ? "normal" : "reduce";
const settingsPage =
  [8, 11, 12, 37, 42, 44, 46].includes(s.id) ||
  (s.id === 36 && s.state > 0) ||
  (s.id === 1 && s.state === 4) ||
  (s.state === 0 && [1, 6, 7, 9, 10, 13].includes(s.id));
render(() => {
  const phone = createPhoneSheetLayout();
  return (
    <div class={{ "shell--settings": settingsPage, "shell--mobile-nav": phone() }}>
      <main
        class={[
          "specimen",
          { content: settingsPage && !(s.id === 8 && phone()) },
          { "shell--mobile-nav shell--floating-header": s.id === 8 && phone() },
          {
            "shell--settings": [1, 2, 6, 7, 8, 9, 10, 11, 12, 13, 37, 39, 40, 42, 44, 46].includes(
              s.id,
            ),
          },
        ]}
        data-id={s.id}
        data-embedded={
          s.id === 38 && new URLSearchParams(location.search).has("embedded") ? "" : undefined
        }
      >
        <div class="specimen-inner">
          {s.id <= 18 ? <FormScene s={s} /> : <ProductScene s={s} />}
        </div>
      </main>
    </div>
  );
}, document.getElementById("root")!);
document.addEventListener("keydown", (e) => {
  if (
    e.key === "Escape" &&
    !e.defaultPrevented &&
    !document.querySelector("[popover]:popover-open, dialog[open]")
  )
    parent.postMessage({ kind: "cp-escape" }, "*");
});
