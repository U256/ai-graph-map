import type { ReactNode } from 'react';
import { Component } from 'react';

/** Изолирует ошибку загрузки, чтобы кнопка повтора оставалась доступной. */
export class AboutDataBoundary extends Component<{ children: ReactNode }, { error: boolean }> {
    constructor(props: { children: ReactNode }) {
        super(props);
        this.state = { error: false };
    }

    static getDerivedStateFromError() {
        return { error: true };
    }

    render() {
        const { error } = this.state;
        const { children } = this.props;
        return error ? <p role="alert">Не удалось загрузить данные. Нажмите «Загрузить снова».</p> : children;
    }
}
