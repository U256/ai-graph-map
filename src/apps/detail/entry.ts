import '@angular/compiler';
import type { ApplicationRef } from '@angular/core';
import { provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { Detail } from './Detail';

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
