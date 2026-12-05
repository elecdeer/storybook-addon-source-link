// TypeScript 6+ enables `noUncheckedSideEffectImports` by default, so side-effect CSS imports need a declaration.
// `vite/client` is not referenced because `vite` is not a direct dependency of this package.
declare module "*.css";
