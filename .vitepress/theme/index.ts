// https://vitepress.dev/guide/custom-theme
import { defineComponent, h } from "vue";
import { useData, type Theme } from "vitepress";
import DefaultTheme from "vitepress/theme-without-fonts";
import CopyOrDownloadAsMarkdownButtons from "vitepress-plugin-llms/vitepress-components/CopyOrDownloadAsMarkdownButtons.vue";
import "./style.css";
import "./fonts.css";

const TradersMarkdownButtons = defineComponent({
  name: "TradersMarkdownButtons",
  setup() {
    const { page } = useData();
    return () => {
      if (!page.value.relativePath.startsWith("traders/")) return null;
      return h("div", { class: "traders-llms-bar" }, [
        h(CopyOrDownloadAsMarkdownButtons, {
          key: page.value.relativePath,
        }),
      ]);
    };
  },
});

export default {
  extends: DefaultTheme,
  Layout: () => {
    return h(DefaultTheme.Layout, null, {
      "doc-before": () => h(TradersMarkdownButtons),
    });
  },
  enhanceApp({ app, router, siteData }) {
    // ...
  },
} satisfies Theme;
