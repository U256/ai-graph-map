const base = import.meta.env.BASE_URL.replace(/\/$/, '');
/** Внешний фреймворк получает ссылку с тем же base, что и React Router. */
function href(path: string) {
    return `${base}${path}`;
}

const Navigation = { href };
export default Navigation;
