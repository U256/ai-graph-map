import '@angular/compiler';
import type { ApplicationRef } from '@angular/core';
import { provideZonelessChangeDetection, signal } from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import type { ParcelProps } from 'single-spa';
import type { DetailProps } from '../../shared/parcels';
import { Detail } from './Detail';
import { DetailContext } from './todo-state';

let application: ApplicationRef | undefined;
const context = signal<DetailProps>({ id: '', back: '', navigate: () => {} });

function setContext(props: Partial<DetailProps>) {
    if (!props.id || !props.back || !props.navigate) throw new Error('Не переданы props Angular-карточки');
    context.set({ id: props.id, back: props.back, navigate: props.navigate });
}

/** JIT загружается только вместе с parcel карточки. */
export async function bootstrap() {
    return undefined;
}

/** Host-элемент принадлежит контейнеру parcel, глобальные DOM-слоты не нужны. */
export async function mount(props: ParcelProps & Partial<DetailProps>) {
    setContext(props);
    const host = document.createElement('todo-detail');
    props.domElement.appendChild(host);
    try {
        application = await createApplication({
            providers: [provideZonelessChangeDetection(), { provide: DetailContext, useValue: context.asReadonly() }],
        });
        application.bootstrap(Detail, host);
    } catch (error) {
        application?.destroy();
        application = undefined;
        host.remove();
        throw error;
    }
}

/** React Router обновляет id без пересоздания Angular-приложения. */
export async function update(props: Partial<DetailProps>) {
    setContext(props);
}

/** Destroy освобождает подписки и Angular views при переходе. */
export async function unmount(props: ParcelProps) {
    application?.destroy();
    application = undefined;
    props.domElement.replaceChildren();
}
