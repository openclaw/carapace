function dialogMotion(dialog, opening) {
  if (typeof dialog.animate !== "function") return null;
  const reduced = dialog.ownerDocument?.defaultView
    ?.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return dialog.animate(
    opening
      ? [
          { opacity: 0, transform: reduced ? "none" : "scale(0.9)" },
          { opacity: 1, transform: "scale(1)" },
        ]
      : [
          { opacity: 1, transform: "scale(1)" },
          { opacity: 0, transform: reduced ? "none" : "scale(0.9)" },
        ],
    {
      duration: reduced ? 100 : 150,
      easing: "cubic-bezier(0.2, 0, 0, 1)",
    },
  );
}

export function openDialog(dialog) {
  dialog.showModal();
  dialogMotion(dialog, true);
}

export async function closeDialog(dialog) {
  if (!dialog.open || dialog.dataset.closing === "true") return;
  dialog.dataset.closing = "true";
  const animation = dialogMotion(dialog, false);
  if (animation) await animation.finished;
  delete dialog.dataset.closing;
  dialog.close();
}

export function bindDialogs(root = document) {
  const components = [...root.querySelectorAll("[data-dialog]")];

  for (const component of components) {
    const dialog = component.querySelector("dialog");
    const trigger = component.querySelector("[data-dialog-open]");
    if (!dialog || !trigger) continue;

    trigger.addEventListener("click", () => {
      openDialog(dialog);
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog || event.target.closest("[data-dialog-close]")) closeDialog(dialog);
    });
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeDialog(dialog);
    });
    dialog.addEventListener("close", () => trigger.focus());
  }

  return components.length;
}
