import '@angular/compiler';
import type { ApplicationRef } from '@angular/core';
import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { follow, href, route } from '../../shared/navigation';
import { getSnapshot, subscribe, updateTodo } from '../../shared/store';

function findTodo() {
    return getSnapshot().todos.find((todo) => todo.id === route().split('/')[2]);
}

class Detail {
    todo = signal(findTodo());

    saved = signal(false);

    backPath = '/todos';

    back = href(this.backPath);

    refresh = () => {
        this.todo.set(findTodo());
        this.saved.set(false);
    };

    stop = subscribe(this.refresh);

    constructor() {
        window.addEventListener('single-spa:routing-event', this.refresh);
    }

    ngOnDestroy() {
        this.stop();
        window.removeEventListener('single-spa:routing-event', this.refresh);
    }

    navigate(event: MouseEvent) {
        follow(event, this.backPath);
    }

    save(event: Event, title: string, description: string, done: boolean) {
        event.preventDefault();
        const todo = this.todo();
        if (!todo || !title.trim()) return;
        updateTodo(todo.id, { title: title.trim(), description, done }, 'Angular');
        this.saved.set(true);
    }
}
Component({
    selector: 'todo-detail',
    standalone: true,
    template: `<section class="card detail-card">
        <a class="back-link" [href]="back" (click)="navigate($event)">← К списку задач</a>
        <div class="section-heading"><div><span class="framework angular">ANGULAR</span><h2>Детали имеют значение</h2></div></div>
        @if (todo(); as item) {
            <form (submit)="save($event, title.value, description.value, done.checked)">
                <label>Название<input #title [value]="item.title" required maxlength="160" /></label>
                <label>Описание<textarea #description [value]="item.description" rows="5"></textarea></label>
                <label class="checkbox-label"><input #done type="checkbox" [checked]="item.done" /> Задача выполнена</label>
                <button class="primary" type="submit">Сохранить изменения</button>
                @if (saved()) { <p role="status" class="saved">Сохранено. React и Vue увидят изменения при возвращении.</p> }
            </form>
        } @else { <p>Задача не найдена. Возможно, она была удалена.</p> }
        <div class="card-note">Angular загружен по требованию. Кнопки «Назад» и «Вперёд» работают без перезагрузки.</div>
    </section>`,
})(Detail);
let application: ApplicationRef | undefined;
/** JIT нужен только учебной standalone-карточке, без CLI и SSR. */
export async function bootstrap() {
    // Компилятор уже загружен вместе с ленивым модулем, дополнительных ресурсов нет.
    return undefined;
}
/** Single-spa владеет контейнером, Angular — только своим host-элементом. */
export async function mount() {
    document.getElementById('page')!.appendChild(document.createElement('todo-detail'));
    application = await bootstrapApplication(Detail, { providers: [provideZonelessChangeDetection()] });
}
/** Destroy освобождает подписки и Angular views при переходе. */
export async function unmount() {
    application?.destroy();
    application = undefined;
    document.getElementById('page')!.replaceChildren();
}
