import 'dotenv/config';
import app from './app.js';
import { expireOverdueOrders } from './utils/orderExpiry.js';

const port = process.env.PORT || 5000;
app.listen(port, () => {
    console.log(`Server jalan di http://localhost:${port}`);
});

// Jalankan pemeriksaan kedaluwarsa berkala setiap 60 detik saat berjalan sebagai server lokal/persisten
const expiryTimer = setInterval(() => {
    expireOverdueOrders().catch((err) => {
        console.error('Gagal memeriksa pesanan kedaluwarsa:', err.message);
    });
}, 60 * 1000);
expiryTimer.unref?.();