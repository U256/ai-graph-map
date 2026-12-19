import { Suspense, useState } from 'react';
import { AboutContent } from './components/AboutContent';
import { AboutDataBoundary } from './components/AboutDataBoundary';
import { loadAboutData } from './utils';

/** Promise стабилен между попытками рендера suspending-компонента. */
export function AboutPage() {
    const [request, setRequest] = useState(() => ({ id: 0, resource: loadAboutData(false) }));
    function reload(fail: boolean) {
        setRequest({ id: request.id + 1, resource: loadAboutData(fail) });
    }
    return (
        <section className="card about-card">
            <div className="section-heading">
                <div>
                    <span className="framework react">REACT + SUSPENSE</span>
                    <h2>
                        Разные технологии.
                        <br />
                        Общее дело.
                    </h2>
                </div>
            </div>
            <p className="muted">Данные — статический JSON. Задержка намеренная: наблюдайте Suspense без API и SSR.</p>
            <AboutDataBoundary key={request.id}>
                <Suspense
                    fallback={
                        <div className="loading" role="status">
                            <span className="spinner" /> Загружаем историю команды…
                        </div>
                    }
                >
                    <AboutContent resource={request.resource} />
                </Suspense>
            </AboutDataBoundary>
            <div className="about-actions">
                <button type="button" onClick={() => reload(false)}>
                    Загрузить снова
                </button>
                <button type="button" onClick={() => reload(true)}>
                    Проверить ошибку
                </button>
            </div>
        </section>
    );
}
