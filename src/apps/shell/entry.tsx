import { Suspense, useSyncExternalStore } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import Diagnostics from '../../shared/diagnostics';
import Navigation from '../../shared/navigation';
import { useTodos } from '../../shared/use-todos';

/** Оболочка остаётся смонтированной, React Router меняет только Outlet. */
export function Shell() {
    const state = useTodos();
    const events = useSyncExternalStore(Diagnostics.subscribeEvents, Diagnostics.getEvents);
    const { pathname: path } = useLocation();
    const parcels = useSyncExternalStore(Diagnostics.subscribeEvents, Diagnostics.getParcels);
    return (
        <>
            <header className="topbar">
                <Link className="brand" to="/todos">
                    <span className="brand-icon">✓</span> микрозадачи
                    <span className="brand-note">/ single-spa lab</span>
                </Link>
                <nav aria-label="Основная навигация">
                    <Link aria-current={path === '/' || path.startsWith('/todos') ? 'page' : undefined} to="/todos">
                        Задачи <span className="count">{state.todos.length}</span>
                    </Link>
                    <Link aria-current={path === '/about' ? 'page' : undefined} to="/about">
                        О нас ↗
                    </Link>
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
                <h2>React-host и parcels</h2>
                <code className="current-route">{Navigation.href(path)}</code>
                <div className="app-statuses">
                    {Object.entries(parcels).map(([name, status]) => (
                        <div key={name}>
                            <span>{name}</span>
                            <small className={status === 'MOUNTED' ? 'mounted' : ''}>{status}</small>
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
                <div className="inspector-footer">● React Router → React → single-spa parcel</div>
            </aside>
            <main id="workspace">
                <Suspense fallback={<p role="status">Загружаем страницу…</p>}>
                    <Outlet />
                </Suspense>
            </main>
            <footer className="footer">
                Создано для любопытства. <span>React + Vue + Angular / только клиент</span>
            </footer>
        </>
    );
}
