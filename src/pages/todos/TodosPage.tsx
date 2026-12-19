import { useState } from 'react';
import * as SingleSpa from 'single-spa';
import Parcel from 'single-spa-react/parcel';
import { Todos } from '../../apps/todos/entry';
import ParcelList from '../../shared/parcels';

/** Список React остаётся доступен, даже если панель Vue не загрузилась. */
export function TodosPage() {
    const [error, setError] = useState<Error>();
    return (
        <>
            {error && <p role="alert">Не удалось загрузить Vue: {error.message}</p>}
            <Parcel config={ParcelList.tools} mountParcel={SingleSpa.mountRootParcel} handleError={setError} />
            <Todos />
        </>
    );
}
