import { useState } from 'react';

const CopyButton = ({ text }) => {
    const [label, setLabel] = useState('Salin kode');

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(text);
            setLabel('Tersalin ✓');
        } catch {
            setLabel('Gagal, salin manual');
        }
    };

    return (
        <button onClick={copy} className="mt-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-[#F36F21]">
            {label}
        </button>
    );
};

export default CopyButton;