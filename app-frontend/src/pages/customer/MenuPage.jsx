import { useCallback, useEffect, useMemo, useState } from "react";
import MenuCard from '../../components/customer/MenuCard';
import { getMenu } from '../../services/customerApi';

let cachedMenus = null;

const PREFERRED_CATEGORIES = [
    'Paket Nasi Kebuli',
    'Paket Nasi Putih',
    'Add On',
];

const MenuPage = () => {
    const [menus, setMenus] = useState(cachedMenus || []);
    const [loading, setLoading] = useState(!cachedMenus);
    const [error, setError] = useState('');

    const fetchMenu = useCallback(async () => {
        setError('');
        try {
            const data = await getMenu();
            cachedMenus = data;
            setMenus(data);
        } catch (err) {
            if (!cachedMenus) setError(err.message || 'Gagal mengambil data menu. Silakan coba kembali.');
            console.error('Error mengambil menu:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchMenu();
    }, [fetchMenu]);

    const categories = useMemo(() => {
        const present = [...new Set(menus.map((m) => m.category).filter(Boolean))];
        const preferred = PREFERRED_CATEGORIES.filter((c) => present.includes(c));
        const extra = present.filter((c) => !PREFERRED_CATEGORIES.includes(c));
        return [...preferred, ...extra];
    }, [menus]);

    if (loading) {
        return (
            <div className="flex min-h-60 items-center justify-center">
                <p className="text-sm font-medium text-gray-500">
                    Memuat menu...
                </p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex min-h-60 flex-col items-center justify-center gap-3 px-4">
                <p className="text-center text-sm text-red-500">
                    {error}
                </p>
                <button
                    type="button"
                    onClick={() => {
                        setLoading(true);
                        fetchMenu();
                    }}
                    className="rounded-lg bg-[#F36F21] px-4 py-2 text-sm font-semibold text-white"
                >
                    Coba lagi
                </button>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-[#FFF0DF]">
            <section
                className="relative flex min-h-48 items-center overflow-hidden bg-cover bg-center px-5 py-10 text-white md:min-h-80 lg:min-h-96"
                style={{backgroundImage: "linear-gradient(to right, rgba(0,0,0,0.55), rgba(0,0,0,0.05)), url('/images/banner/abata-banner.png')"}}
            >
                <div className="relative z-10 max-w-md">
                    <h1 className="text-2xl font-bold leading-snug md:text-4xl lg:text-5xl">
                        Nikmatnya Abata Fried Chicken
                    </h1>
                    <p className="mt-1 text-base md:text-xl lg:text-2xl">
                        di Setiap Gigitannya
                    </p>
                </div>
            </section>

            <section className="px-4 py-6 md:px-6">
                {categories.map((category) => {
                    const categoryMenus = menus.filter(
                        (menu) => menu.category === category
                    );

                    if (categoryMenus.length === 0) {
                        return null;
                    }

                    return (
                        <div key={category} className="mb-8">
                            <h2 className="mb-3 text-lg font-bold text-orange-600 md:text-xl">
                                {category}
                            </h2>

                            <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-3 snap-x snap-mandatory scroll-pl-4 scroll-smooth md:-mx-6 md:gap-4 md:px-6 md:scroll-pl-6 [&::-webkit-scrollbar]:hidden scrollbar-none">
                                {categoryMenus.map((menu) => (
                                    <div
                                        key={menu.id}
                                        className="w-35 shrink-0 snap-start sm:w-55 lg:w-70"
                                    >
                                        <MenuCard menu={menu} />
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </section>
        </main>
    );
};

export default MenuPage;