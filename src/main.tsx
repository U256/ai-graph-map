import { addErrorHandler, getAppNames, getAppStatus, registerApplication, start } from 'single-spa';
import './index.css';
import { route } from './shared/navigation';
import { log } from './shared/store';

const applications = [
    {
        name: 'react-shell', //
        app: () => import('./apps/shell/entry'),
        activeWhen: () => true,
    },
    {
        name: 'react-todos', //
        app: () => import('./apps/todos/entry'),
        activeWhen: () => route() === '/todos',
    },
    {
        name: 'vue-tools', //
        app: () => import('./apps/tools/entry'),
        activeWhen: () => route() === '/todos',
    },
    {
        name: 'angular-detail', //

        app: () => import('./apps/detail/entry'),
        activeWhen: () => /^\/todos\/[^/]+$/.test(route()),
    },
    {
        name: 'react-about', //
        app: () => import('./apps/about/entry'),
        activeWhen: () => route() === '/about',
    },
];
applications.forEach((application) => registerApplication(application));
addErrorHandler((error) => log(`Ошибка single-spa: ${error.message}`));
window.addEventListener('single-spa:app-change', () => {
    getAppNames().forEach((name) => log(`${name}: ${getAppStatus(name)}`));
});
start({ urlRerouteOnly: true });
