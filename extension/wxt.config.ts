import { defineConfig } from "wxt";

export default defineConfig({
  srcDir: "src",
  modules: ["@wxt-dev/module-react"],
  manifest: {
    name: "AutopilotFocus",
    description: "Spots distractions and gets you back to work.",
    permissions: ["scripting", "storage", "favicon"], // cover a page, remember blocked sites, read their logos
    host_permissions: ["<all_urls>"], // any site can turn out to be a distraction
    web_accessible_resources: [{ resources: ["overlay.html"], matches: ["<all_urls>"] }],
    action: { default_title: "Open AutopilotFocus" },
  },
});
