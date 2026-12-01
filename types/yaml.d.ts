// *.yaml files are imported as plain text (see turbopack rule in next.config.ts)
declare module "*.yaml" {
  const content: string;
  export default content;
}
