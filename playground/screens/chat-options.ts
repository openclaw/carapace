import type { ModelOption, CommandOption } from "@openclaw/carapace";
import codex from "../../dist/playground-assets/webui/ProviderIcon-codex.svg?inline";
import claude from "../../dist/playground-assets/webui/ProviderIcon-claude.svg?inline";
import gemini from "../../dist/playground-assets/webui/ProviderIcon-gemini.svg?inline";
import router from "../../dist/playground-assets/webui/ProviderIcon-openrouter.svg?inline";

export const models: ModelOption[] = [
  { value: "a1", label: "Sonnet", provider: "Anthropic", symbol: "claude", providerIcon: claude },
  {
    value: "mini",
    label: "GPT-5 Mini",
    short: "5 Mini",
    provider: "OpenAI",
    access: "Subscription",
    context: "200k",
    symbol: "codex",
    providerIcon: codex,
  },
  {
    value: "gpt",
    label: "GPT-5",
    short: "5",
    provider: "OpenAI",
    symbol: "codex",
    providerIcon: codex,
  },
  {
    value: "o",
    label: "GPT-4o",
    short: "4o",
    provider: "OpenAI",
    symbol: "codex",
    providerIcon: codex,
  },
  {
    value: "routing",
    label: "Auto",
    provider: "OpenRouter",
    symbol: "openrouter",
    providerIcon: router,
  },
  {
    value: "g1",
    label: "Gemini Flash",
    provider: "Google AI Studio",
    symbol: "gemini",
    providerIcon: gemini,
  },
];
export const commands: CommandOption[] = [
  { value: "/stop", label: "Stop", icon: "square", description: "Stop the current run" },
  { value: "/reset", label: "Reset", icon: "rotateCcw", description: "Reset the current session" },
  { value: "/new", label: "New session", icon: "plus", description: "Start a new session" },
  {
    value: "/compact",
    label: "Compact",
    icon: "sparkles",
    description: "Compact the session context",
  },
  {
    value: "/fork",
    label: "Fork session",
    icon: "copy",
    description: "Fork this conversation into a separate thread",
  },
  {
    value: "/rename",
    label: "Rename session",
    icon: "edit",
    description: "Rename the current session",
  },
  { value: "/clear", icon: "trash", description: "Clear this conversation" },
  { value: "/session", description: "Manage conversation bindings and session lifecycle" },
  { value: "/help", label: "Help", description: "Available commands" },
  { value: "/status", label: "Status", description: "Session information" },
];
