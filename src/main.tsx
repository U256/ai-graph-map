import * as ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import './index.css';
import Diagnostics from './shared/diagnostics';

const stopDiagnostics = Diagnostics.observeStore();
const root = ReactDOM.createRoot(document.getElementById('root')!);
root.render(
    <BrowserRouter basename={import.meta.env.BASE_URL}>
        <App />
    </BrowserRouter>,
);
import.meta.hot?.dispose(() => {
    stopDiagnostics();
    root.unmount();
});
