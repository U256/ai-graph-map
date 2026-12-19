import { lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Shell } from './shared/react/shell';

const TodosPage = lazy(() => import('./pages/todos/TodosPage').then((m) => ({ default: m.TodosPage })));
const DetailPage = lazy(() => import('./pages/detail/DetailPage').then((m) => ({ default: m.DetailPage })));
const AboutPage = lazy(() => import('./pages/about/AboutPage').then((m) => ({ default: m.AboutPage })));
const NotFoundPage = lazy(() => import('./pages/not-found/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

/** React единолично выбирает страницы; single-spa управляет только вложенными parcels. */
export function App() {
    return (
        <Routes>
            <Route element={<Shell />}>
                <Route index element={<TodosPage />} />
                <Route path="todos" element={<TodosPage />} />
                <Route path="todos/:id" element={<DetailPage />} />
                <Route path="about" element={<AboutPage />} />
                <Route path="*" element={<NotFoundPage />} />
            </Route>
        </Routes>
    );
}
