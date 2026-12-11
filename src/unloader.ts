import { unplugin } from "./index.js";

const unloader: typeof unplugin.farm = unplugin.farm;
export default unloader;
export { unloader as "module.exports" };
