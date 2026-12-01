import { lazy, Suspense, useCallback, useState } from 'react';
import { Link, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import * as SingleSpa from 'single-spa';
import Parcel from 'single-spa-react/parcel';
import { Shell } from './apps/shell/entry';
import { Todos } from './apps/todos/entry';
import Navigation from './shared/navigation';
import ParcelList from './shared/parcels';

const AboutPage = lazy(() => import('./apps/about/entry').then((module) => ({ default: module.About })));

function ToolsPage() {
    const [error, setError] = useState<Error>();
    return (
        <>
            {error && <p role="alert">Не удалось загрузить Vue: {error.message}</p>}
            <Parcel config={ParcelList.tools} mountParcel={SingleSpa.mountRootParcel} handleError={setError} />
            <Todos />
        </>
    );
}

function DetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const back = useCallback(() => {
        navigate('/todos');
    }, [navigate]);
    const [error, setError] = useState<Error>();
    return (
        <>
            {error && <p role="alert">Не удалось загрузить Angular: {error.message}</p>}
            <Parcel
                config={ParcelList.detail}
                mountParcel={SingleSpa.mountRootParcel}
                id={id}
                back={Navigation.href('/todos')}
                navigate={back}
                handleError={setError}
            />
        </>
    );
}

function NotFound() {
    return (
        <section className="card">
            <h2>Страница не найдена</h2>
            <Link to="/todos">Вернуться к задачам</Link>
        </section>
    );
}

/** React единолично выбирает страницы; single-spa управляет только вложенными parcels. */
export function App() {
    return (
        <Routes>
            <Route element={<Shell />}>
                <Route index element={<ToolsPage />} />
                <Route path="todos" element={<ToolsPage />} />
                <Route path="todos/:id" element={<DetailPage />} />
                <Route
                    path="about"
                    element={
                        <Suspense fallback={<p role="status">Загружаем страницу…</p>}>
                            <AboutPage />
                        </Suspense>
                    }
                />
                <Route path="*" element={<NotFound />} />
            </Route>
        </Routes>
    );
}
