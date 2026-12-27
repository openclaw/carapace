declare module "virtual:carapace-contracts" {
  type ExampleSource = {
    file: string;
    line: number;
    origin: string | null;
    declaration: string;
    body: string;
  };
  const entries: Record<string, ExampleSource>;
  export default entries;
}
