import type { ParcelConfig, ParcelProps } from 'single-spa';
import Diagnostics from './diagnostics';

/** Контракт карточки не связывает Angular с React Router. */
export interface DetailProps {
    id: string;
    back: string;
    navigate: () => void;
}

type Lifecycle = (props: ParcelProps & Partial<DetailProps>) => Promise<unknown>;
interface Module {
    bootstrap: Lifecycle;
    mount: Lifecycle;
    unmount: Lifecycle;
    update?: Lifecycle;
}

function stage(name: 'vue-tools' | 'angular-detail', run: Lifecycle, pending: string, complete: string): Lifecycle {
    return async (props) => {
        Diagnostics.setParcelStatus(name, pending);
        try {
            await run(props);
            Diagnostics.setParcelStatus(name, complete);
        } catch (error) {
            Diagnostics.setParcelStatus(name, 'SKIP_BECAUSE_BROKEN');
            throw error;
        }
    };
}

function loader(
    name: 'vue-tools' | 'angular-detail',
    load: () => Promise<Module>,
): ParcelConfig<ParcelProps & Partial<DetailProps>> {
    return async () => {
        Diagnostics.setParcelStatus(name, 'LOADING_SOURCE_CODE');
        try {
            const module = await load();
            return {
                name,
                bootstrap: stage(name, module.bootstrap, 'BOOTSTRAPPING', 'NOT_MOUNTED'),
                mount: stage(name, module.mount, 'MOUNTING', 'MOUNTED'),
                unmount: stage(name, module.unmount, 'UNMOUNTING', 'NOT_MOUNTED'),
                ...(module.update ? { update: stage(name, module.update, 'UPDATING', 'MOUNTED') } : {}),
            };
        } catch (error) {
            Diagnostics.setParcelStatus(name, 'LOAD_ERROR');
            throw error;
        }
    };
}

const Parcels = {
    tools: loader('vue-tools', () => import('../apps/tools/entry')),
    detail: loader('angular-detail', () => import('../apps/detail/entry')),
};
export default Parcels;
