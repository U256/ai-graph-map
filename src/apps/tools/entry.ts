import singleSpaVue from 'single-spa-vue';
import { createApp, h, onUnmounted, ref, shallowRef } from 'vue';
import type { Filter } from '../../shared/store';
import { addTodo, getSnapshot, setFilter, subscribe } from '../../shared/store';

const Tools = {
    setup() {
        const state = shallowRef(getSnapshot());
        const title = ref('');
        onUnmounted(
            subscribe(() => {
                state.value = getSnapshot();
            }),
        );
        const filters: [Filter, string][] = [
            ['all', 'Все'],
            ['active', 'В работе'],
            ['done', 'Готово'],
        ];
        return () =>
            h('section', { class: 'card tools-card' }, [
                h('div', { class: 'section-heading' }, [
                    h('div', [h('span', { class: 'framework vue' }, 'VUE'), h('h2', 'Начнём с нового')]),
                    h('span', { class: 'muted' }, 'создание и фильтры'),
                ]),
                h(
                    'form',
                    {
                        class: 'add-form',
                        onSubmit: (event: Event) => {
                            event.preventDefault();
                            addTodo(title.value);
                            title.value = '';
                        },
                    },
                    [
                        h('input', {
                            'aria-label': 'Название новой задачи',
                            placeholder: 'Что хотите сделать?',
                            maxlength: 160,
                            required: true,
                            value: title.value,
                            onInput: (event: Event) => {
                                title.value = (event.target as HTMLInputElement).value;
                            },
                        }),
                        h('button', { type: 'submit', class: 'primary' }, '+ Добавить'),
                    ],
                ),
                h('div', { class: 'tools-bottom' }, [
                    h(
                        'div',
                        { class: 'filters', 'aria-label': 'Фильтры' },
                        filters.map(([value, label]) =>
                            h(
                                'button',
                                {
                                    type: 'button',
                                    'aria-pressed': state.value.filter === value,
                                    onClick: () => setFilter(value),
                                },
                                label,
                            ),
                        ),
                    ),
                    h(
                        'span',
                        { class: 'muted', 'data-testid': 'vue-stats' },
                        `${state.value.todos.filter((todo) => todo.done).length} из ${state.value.todos.length} выполнено`,
                    ),
                ]),
            ]);
    },
};
/** Render-функция не требует отдельного компилятора Vue-шаблонов. */
export const { bootstrap, mount, unmount } = singleSpaVue({
    createApp,
    appOptions: { el: '#tools', render: () => h(Tools) },
});
