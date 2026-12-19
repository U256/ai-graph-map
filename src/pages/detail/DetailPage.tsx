import { useCallback, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import * as SingleSpa from 'single-spa';
import Parcel from 'single-spa-react/parcel';
import Navigation from '../../shared/navigation';
import ParcelList from '../../shared/parcels';

/** Передаёт параметры маршрута через props, чтобы Angular не зависел от React Router. */
export function DetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const back = useCallback(() => {
        navigate('/todos');
    }, [navigate]);
    const [error, setError] = useState<Error>();
    return (
        <>
            {error && <p role="alert">Не удалось загрузить Angular: {error.message}</p>}
            <Parcel
                config={ParcelList.detail}
                mountParcel={SingleSpa.mountRootParcel}
                id={id}
                back={Navigation.href('/todos')}
                navigate={back}
                handleError={setError}
            />
        </>
    );
}
