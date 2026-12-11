import { unplugin } from "./index.js";

const bun: typeof unplugin.bun = unplugin.bun;
export default bun;
export { bun as "module.exports" };
