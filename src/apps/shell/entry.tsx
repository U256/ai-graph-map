import { useEffect, useState, useSyncExternalStore } from 'react';
import { getAppNames, getAppStatus } from 'single-spa';
import { follow, href, route } from '../../shared/navigation';
import { reactLifecycle } from '../../shared/react-lifecycle';
import { getEvents, getSnapshot, subscribe, subscribeEvents } from '../../shared/store';

function Shell() {
    const state = useSyncExternalStore(subscribe, getSnapshot);
    const events = useSyncExternalStore(subscribeEvents, getEvents);
    const [path, setPath] = useState(route());
    useEffect(() => {
        const update = () => setPath(route());
        window.addEventListener('single-spa:routing-event', update);
        return () => window.removeEventListener('single-spa:routing-event', update);
    }, []);
    const unknown = path !== '/todos' && path !== '/about' && !/^\/todos\/[^/]+$/.test(path);
    return (
        <>
            <header className="topbar">
                <a className="brand" href={href('/todos')} onClick={(event) => follow(event, '/todos')}>
                    <span className="brand-icon">✓</span> микрозадачи
                    <span className="brand-note">/ single-spa lab</span>
                </a>
                <nav aria-label="Основная навигация">
                    <a
                        aria-current={path.startsWith('/todos') ? 'page' : undefined}
                        href={href('/todos')}
                        onClick={(event) => follow(event, '/todos')}
                    >
                        Задачи <span className="count">{state.todos.length}</span>
                    </a>
                    <a
                        aria-current={path === '/about' ? 'page' : undefined}
                        href={href('/about')}
                        onClick={(event) => follow(event, '/about')}
                    >
                        О нас ↗
                    </a>
                </nav>
                <span className="live-dot">SPA · без перезагрузок</span>
            </header>
            <section className="intro">
                <p className="eyebrow">ТРИ ФРЕЙМВОРКА. ОДИН БРАУЗЕР.</p>
                <h1>
                    Маленькие задачи.
                    <br />
                    <span>Большая связность.</span>
                </h1>
                <p>
                    React, Vue и Angular работают независимо.
                    <br />
                    Попробуйте изменить задачу — и проследите путь события.
                </p>
            </section>
            <aside className="inspector">
                <div className="inspector-head">
                    <span className="eyebrow">ПОД КАПОТОМ</span>
                    <span className="live-dot">live</span>
                </div>
                <h2>Оркестр приложений</h2>
                <code className="current-route">{href(path)}</code>
                <div className="app-statuses">
                    {getAppNames().map((name) => (
                        <div key={name}>
                            <span>{name}</span>
                            <small className={getAppStatus(name) === 'MOUNTED' ? 'mounted' : ''}>
                                {getAppStatus(name)}
                            </small>
                        </div>
                    ))}
                </div>
                <h3>Журнал взаимодействий</h3>
                <p className="muted">Новые события сверху. Состояние общее, UI независим.</p>
                <ol className="event-log" aria-label="Журнал событий">
                    {events.map((event, index) => (
                        <li key={`${events.length - index}-${event}`}>{event}</li>
                    ))}
                </ol>
                <div className="inspector-footer">● браузер → single-spa → приложение</div>
            </aside>
            {unknown && (
                <section className="not-found">
                    <h2>Страница не найдена</h2>
                    <a href={href('/todos')} onClick={(event) => follow(event, '/todos')}>
                        Вернуться к задачам
                    </a>
                </section>
            )}
        </>
    );
}
/** Оболочка остаётся смонтированной при переходах. */
export const { bootstrap, mount, unmount } = reactLifecycle(Shell, 'shell');
