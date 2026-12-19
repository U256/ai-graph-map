import type { AboutData } from './types';

/** Задержка делает состояние загрузки заметным даже при быстром ответе. */
export function loadAboutData(fail: boolean): Promise<AboutData> {
    return Promise.all([
        fetch(`${import.meta.env.BASE_URL}about.json`).then((response) => {
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return response.json() as Promise<AboutData>;
        }),
        new Promise((resolve) => {
            setTimeout(resolve, 1400);
        }),
    ]).then(([data]) => {
        if (fail) throw new Error('Демонстрационная ошибка загрузки');
        return data;
    });
}
