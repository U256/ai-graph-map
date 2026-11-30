import { Component, inject, signal } from '@angular/core';
import { follow, href } from '../../shared/navigation';
import template from './detail.html?raw';
import { TodoState } from './todo-state';

/** Обычный standalone-компонент не знает, кто монтирует Angular-приложение. */
@Component({ selector: 'todo-detail', standalone: true, providers: [TodoState], template })
export class Detail {
    private state = inject(TodoState);

    todo = this.state.todo;

    savedTodo = signal<ReturnType<typeof this.todo> | undefined>(undefined);

    backPath = '/todos';

    back = href(this.backPath);

    navigate(event: MouseEvent) {
        follow(event, this.backPath);
    }

    save(event: Event, title: string, description: string, done: boolean) {
        event.preventDefault();
        if (!title.trim()) return;
        this.state.save({ title: title.trim(), description, done });
        this.savedTodo.set(this.todo());
    }
}
