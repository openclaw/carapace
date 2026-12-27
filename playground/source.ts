import type { Example } from "./catalog.ts";
import contracts from "virtual:carapace-contracts";

export const info = (e: Example) => contracts[e.api];
export const origin = (e: Example) =>
  e.host
    ? "Fronteira da WebUI"
    : info(e)?.origin
      ? "Origem na Control UI"
      : "Composição do Carapace";
