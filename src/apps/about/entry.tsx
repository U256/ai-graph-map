import type { ReactNode } from 'react';
import { Component, Suspense, use, useState } from 'react';
import { reactLifecycle } from '../../shared/react-lifecycle';

interface AboutData {
    title: string;
    description: string;
    principles: string[];
}
function loadData(fail: boolean): Promise<AboutData> {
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
function Content({ resource }: { resource: Promise<AboutData> }) {
    const data = use(resource);
    return (
        <div className="about-content">
            <h3>{data.title}</h3>
            <p>{data.description}</p>
            <div className="principles">
                {data.principles.map((text, index) => (
                    <div key={text}>
                        <span>0{index + 1}</span>
                        <p>{text}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
class DataBoundary extends Component<{ children: ReactNode }, { error: boolean }> {
    constructor(props: { children: ReactNode }) {
        super(props);
        this.state = { error: false };
    }

    static getDerivedStateFromError() {
        return { error: true };
    }

    render() {
        const { error } = this.state;
        const { children } = this.props;
        return error ? <p role="alert">Не удалось загрузить данные. Нажмите «Загрузить снова».</p> : children;
    }
}
function About() {
    const [request, setRequest] = useState(() => ({ id: 0, resource: loadData(false) }));
    function reload(fail: boolean) {
        setRequest({ id: request.id + 1, resource: loadData(fail) });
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
            <DataBoundary key={request.id}>
                <Suspense
                    fallback={
                        <div className="loading" role="status">
                            <span className="spinner" /> Загружаем историю команды…
                        </div>
                    }
                >
                    <Content resource={request.resource} />
                </Suspense>
            </DataBoundary>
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
/** Promise создаётся вне suspending-компонента и стабилен между его попытками рендера. */
export const { bootstrap, mount, unmount } = reactLifecycle(About, 'page');
