const base = 'http://localhost:5000/api';
const json = { 'Content-Type': 'application/json' };
const call = async (label, path, method = 'GET', body, headers = json) => {
  const res = await fetch(`${base}${path}`, {
    method, headers, body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  const text = JSON.stringify(data);
  console.log(label, res.status, text.length > 230 ? text.slice(0, 230) + '...' : text);
  return data;
};

const valid = {
  customerName: 'Budi', phone: '081234567890', pickupMethod: 'ojek_online',
  address: 'Jl. Melati No. 10, Surabaya', note: 'sambal dipisah',
  providerQris: 'DANA',
  items: [{ menuId: '1', qty: 2 }, { menuId: '11', qty: 1 }],
};

const created = await call('1. buat pesanan   ', '/orders', 'POST', valid);
const code = created.data.orderCode;
await call('2. lacak (huruf kecil)', `/orders/track/${code.toLowerCase()}`);
await call('3. data salah      ', '/orders', 'POST', { ...valid, phone: '123', items: [] });
await call('4. menu tidak ada  ', '/orders', 'POST', { ...valid, items: [{ menuId: '999', qty: 1 }] });
await call('5. id menu bukan angka', '/orders', 'POST', { ...valid, items: [{ menuId: 'KB001', qty: 1 }] });
await call('6. kode tidak ada  ', '/orders/track/ABT-XXXXXX');

// Menu yang pernah dipesan harus dinonaktifkan, bukan dihapus
const login = await call('7. login admin     ', '/admin/login', 'POST', { username: 'admin', password: 'admin123' });
const auth = { ...json, Authorization: `Bearer ${login.data.token}` };
await call('8. hapus menu yang pernah dipesan', '/admin/menu/1', 'DELETE', undefined, auth);
await call('9. buat pesanan menu nonaktif', '/orders', 'POST', { ...valid, items: [{ menuId: '1', qty: 1 }] });
await call('10. aktifkan lagi   ', '/admin/menu/1', 'PUT', { isAvailable: true }, auth);