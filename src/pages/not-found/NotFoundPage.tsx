import { Link } from 'react-router-dom';

/** Позволяет вернуться к списку после открытия неизвестного URL. */
export function NotFoundPage() {
    return (
        <section className="card">
            <h2>Страница не найдена</h2>
            <Link to="/todos">Вернуться к задачам</Link>
        </section>
    );
}
