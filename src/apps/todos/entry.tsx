import { useSyncExternalStore } from 'react';
import { follow, href } from '../../shared/navigation';
import { reactLifecycle } from '../../shared/react-lifecycle';
import { getSnapshot, removeTodo, subscribe, updateTodo } from '../../shared/store';

function Todos() {
    const { todos, filter } = useSyncExternalStore(subscribe, getSnapshot);
    const visible = todos.filter((todo) => filter === 'all' || (filter === 'done' ? todo.done : !todo.done));
    return (
        <section className="card todo-card">
            <div className="section-heading">
                <div>
                    <span className="framework react">REACT</span>
                    <h2>
                        Ваши задачи <span className="muted">/ {visible.length.toString().padStart(2, '0')}</span>
                    </h2>
                </div>
                <span className="muted">список и действия</span>
            </div>
            <div className="todo-list">
                {visible.map((todo) => (
                    <article className={`todo-row ${todo.done ? 'completed' : ''}`} key={todo.id}>
                        <input
                            aria-label={`Выполнено: ${todo.title}`}
                            type="checkbox"
                            checked={todo.done}
                            onChange={() => updateTodo(todo.id, { done: !todo.done }, 'React')}
                        />
                        <a href={href(`/todos/${todo.id}`)} onClick={(event) => follow(event, `/todos/${todo.id}`)}>
                            <strong>{todo.title}</strong>
                            <span>{todo.description || 'Добавьте описание в карточке Angular'}</span>
                        </a>
                        <button
                            className="icon-button"
                            type="button"
                            aria-label={`Удалить: ${todo.title}`}
                            onClick={() => removeTodo(todo.id)}
                        >
                            ×
                        </button>
                        <span className="row-arrow">↗</span>
                    </article>
                ))}
            </div>
            {!visible.length && <p className="empty">Здесь пока пусто. Создайте задачу или измените фильтр.</p>}
            <div className="card-note">
                <span>↗</span> Откройте задачу — управление перейдёт Angular. React и Vue размонтируются.
            </div>
        </section>
    );
}
/** Список активен только на общем экране с Vue. */
export const { bootstrap, mount, unmount } = reactLifecycle(Todos, 'page');
