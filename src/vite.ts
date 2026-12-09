import { unplugin } from "./index.js";

const vite: typeof unplugin.vite = unplugin.vite;
export default vite;
export { vite as "module.exports" };
