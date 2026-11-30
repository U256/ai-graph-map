import { navigateToUrl } from 'single-spa';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
/** Production-префикс одинаков для ссылок и активации. */
export function href(path: string) {
    return `${base}${path}`;
}
/** Корень — псевдоним списка без нового history entry. */
export function route() {
    return window.location.pathname.slice(base.length).replace(/\/$/, '') || '/todos';
}
/** Модификаторы оставляют стандартное открытие ссылки в новой вкладке. */
export function follow(
    event: {
        button: number;
        metaKey: boolean;
        ctrlKey: boolean;
        shiftKey: boolean;
        altKey: boolean;
        preventDefault(): void;
    },
    path: string,
) {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigateToUrl(href(path));
}
