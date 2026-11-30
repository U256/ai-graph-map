import type { FunctionComponent } from 'react';
import React from 'react';
import * as ReactDOMClient from 'react-dom/client';
import singleSpaReact from 'single-spa-react';

/** Общая обвязка делает lifecycle-точки входа явными и небольшими. */
export function reactLifecycle(component: FunctionComponent, slot: string) {
    return singleSpaReact({
        React,
        ReactDOMClient,
        rootComponent: component,
        domElementGetter: () => document.getElementById(slot)!,
        errorBoundary: (error) => React.createElement('p', { role: 'alert' }, `Ошибка приложения: ${String(error)}`),
    });
}
