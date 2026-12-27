export const screenNames = { sessions: "Sessões", chat: "Chat", labs: "Configurações / Labs" };
export type Screen = keyof typeof screenNames;
export const screens: Screen[] = ["sessions", "chat", "labs"];
export const scenarios = {
  sessions: { default: "Lista de sessões", empty: "Sem sessões", offline: "Falha ao carregar" },
  chat: {
    default: "Conversa",
    file: "Anexo e ferramenta",
    stream: "Resposta em andamento",
    error: "Falha no envio",
    readonly: "Somente leitura",
  },
  labs: {
    default: "Configurações",
    loading: "Carregamento inicial",
    reject: "Falha ao salvar",
    readonly: "Somente leitura",
  },
};
export type LocationState = {
  screen: Screen;
  scenario: string;
  session: string;
  mode: "light" | "dark";
};
export function readRoute(hash: string): LocationState {
  const query = new URLSearchParams(hash.replace(/^#/, ""));
  const screen = screens.find((key) => key === query.get("screen")) ?? "sessions";
  const selected = query.get("case") ?? "default";
  return {
    screen,
    scenario: Object.hasOwn(scenarios[screen], selected) ? selected : "default",
    session: query.get("session") || "",
    mode: query.get("mode") === "dark" ? "dark" : "light",
  };
}
export function routeFor(route: LocationState) {
  const query = new URLSearchParams({ screen: route.screen });
  if (route.scenario !== "default") query.set("case", route.scenario);
  if (route.session) query.set("session", route.session);
  if (route.mode === "dark") query.set("mode", "dark");
  return "#" + query.toString();
}
export function sameWindowOrigin(event: MessageEvent) {
  return (
    event.origin === location.origin || (location.protocol === "file:" && event.origin === "null")
  );
}
