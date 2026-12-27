import { readFileSync } from "node:fs";
import { relative } from "node:path";
import ts from "typescript";

const root = "src/index.ts";
const hostExamples = ["playground/connection.tsx", "playground/usage.tsx"];

function original(path) {
  if (path === "src/components/solid/picker.tsx") return "ui/src/components/select-picker-view.tsx";
  if (
    /^src\/components\/solid\/settings-(row|section|feedback|action-rows|segmented|secret-input)\.tsx$/.test(
      path,
    )
  ) {
    return "ui/src/components/solid/settings-ui.tsx";
  }
  if (path.startsWith("src/components/solid/") || path === "src/components/agent-select.tsx") {
    return "ui/" + path;
  }
  return null;
}

function parameters(symbol, checker, node) {
  const signature = checker.getTypeOfSymbolAtLocation(symbol, node).getCallSignatures()[0];
  const inputs = signature?.getDeclaration()?.parameters ?? [];
  const types = new Set();
  function collect(type) {
    if (!type) return;
    if (ts.isIntersectionTypeNode(type)) return type.types.forEach(collect);
    if (!ts.isTypeReferenceNode(type)) return;
    let ref = checker.getSymbolAtLocation(type.typeName);
    if (ref?.flags & ts.SymbolFlags.Alias) ref = checker.getAliasedSymbol(ref);
    const definition = ref?.declarations?.[0];
    if (!definition || definition.getSourceFile().isDeclarationFile) return;
    const text = definition.getText();
    if (types.has(text)) return;
    types.add(text);
    if (ts.isTypeAliasDeclaration(definition)) collect(definition.type);
  }
  for (const input of inputs) collect(input.type);
  return [inputs.map((p) => p.getText()).join(", "), ...types].filter(Boolean).join("\n\n");
}

export function contracts() {
  const scenes = JSON.parse(readFileSync("playground/scenes.json", "utf8"));
  const config = ts.readConfigFile("tsconfig.json", ts.sys.readFile);
  const { options } = ts.parseJsonConfigFileContent(config.config, ts.sys, process.cwd());
  const program = ts.createProgram([root, ...hostExamples], options);
  const checker = program.getTypeChecker();
  const entries = new Map();
  for (const path of [root, ...hostExamples]) {
    const module = checker.getSymbolAtLocation(program.getSourceFile(path));
    for (const ref of checker.getExportsOfModule(module)) {
      const symbol = ref.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(ref) : ref;
      if (!symbol.valueDeclaration || entries.has(ref.name)) continue;
      entries.set(ref.name, symbol);
    }
  }
  const result = {};
  for (const { api } of scenes) {
    const symbol = entries.get(api);
    const node = symbol?.valueDeclaration;
    if (!node) throw new Error(`Missing Playground API: ${api}`);
    const file = node.getSourceFile();
    const path = relative(process.cwd(), file.fileName).replaceAll("\\", "/");
    const statement = ts.isVariableDeclaration(node) ? node.parent.parent : node;
    result[api] = {
      file: path,
      line: file.getLineAndCharacterOfPosition(statement.getStart()).line + 1,
      origin: original(path),
      declaration: parameters(symbol, checker, node),
      body: statement.getText(),
    };
  }
  return result;
}
