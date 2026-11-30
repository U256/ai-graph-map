import singleSpaVue from 'single-spa-vue';
import { createApp, h } from 'vue';
import Tools from './Tools.vue';

/** Single-spa управляет приложением, SFC остаётся обычным Vue-компонентом. */
export const { bootstrap, mount, unmount } = singleSpaVue({
    createApp,
    appOptions: { el: '#tools', render: () => h(Tools) },
});
