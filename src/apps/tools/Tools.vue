<script setup lang="ts">
import { computed, ref } from 'vue';
import type { Filter } from '../../shared/store';
import { addTodo, setFilter } from '../../shared/store';
import { useTodos } from './use-todos';

const state = useTodos();
const title = ref('');
const completed = computed(() => state.value.todos.filter((todo) => todo.done).length);
const filters: { value: Filter; label: string }[] = [
    { value: 'all', label: 'Все' },
    { value: 'active', label: 'В работе' },
    { value: 'done', label: 'Готово' },
];

function submit() {
    addTodo(title.value);
    title.value = '';
}
</script>

<template>
    <section class="card tools-card">
        <div class="section-heading">
            <div>
                <span class="framework vue">VUE</span>
                <h2>Начнём с нового</h2>
            </div>
            <span class="muted">создание и фильтры</span>
        </div>
        <form class="add-form" @submit.prevent="submit">
            <input
                v-model="title"
                aria-label="Название новой задачи"
                placeholder="Что хотите сделать?"
                maxlength="160"
                required
            />
            <button type="submit" class="primary">+ Добавить</button>
        </form>
        <div class="tools-bottom">
            <div class="filters" aria-label="Фильтры">
                <button
                    v-for="filter in filters"
                    :key="filter.value"
                    type="button"
                    :aria-pressed="state.filter === filter.value"
                    @click="setFilter(filter.value)"
                >
                    {{ filter.label }}
                </button>
            </div>
            <span class="muted" data-testid="vue-stats">{{ completed }} из {{ state.todos.length }} выполнено</span>
        </div>
    </section>
</template>
