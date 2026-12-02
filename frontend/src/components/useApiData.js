import { useEffect, useState } from 'react';
import { api } from '../api';

// Puslapiai vienodai gauna duomenis, rodo krovimą ir klaidas.
export function useApiData(path) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    // version pakeitimas leidžia iš naujo gauti duomenis nekeičiant API adreso.
    const [version, setVersion] = useState(0);

    // Duomenys gaunami atidarius puslapį arba pasikeitus path ar version.
    useEffect(() => {
        let active = true;
        setLoading(true);
        setError('');
        async function loadData() {
            try {
                const result = await api(path);
                if (active) setData(result);
            } catch (error) {
                if (active) setError(error.message);
            } finally {
                if (active) setLoading(false);
            }
        }
        loadData();

        // Pasikeitus puslapiui ar filtrui, seno atsakymo neberodome.
        return () => { active = false; };
    }, [path, version]);

    function reload() {
        setVersion(value => value + 1);
    }
    return { data, loading, error, reload };
}
