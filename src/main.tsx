import { addErrorHandler, registerApplication, start } from 'single-spa';
import './index.css';
import { log, observeApplications } from './shared/diagnostics';
import { route } from './shared/navigation';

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
const stopDiagnostics = observeApplications();
import.meta.hot?.dispose(stopDiagnostics);
start({ urlRerouteOnly: true });
