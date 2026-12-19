const base = 'http://localhost:5000/api';
const json = { 'Content-Type': 'application/json' };
const call = async (label, path, opts = {}) => {
  const res = await fetch(`${base}${path}`, opts);
  const body = await res.json();
  const text = JSON.stringify(body);
  console.log(label, res.status, text.length > 160 ? text.slice(0, 160) + '...' : text);
  return body;
};

await call('1. login salah     ', '/admin/login', {
  method: 'POST', headers: json, body: JSON.stringify({ username: 'admin', password: 'salah' }),
});
const { data } = await call('2. login benar     ', '/admin/login', {
  method: 'POST', headers: json, body: JSON.stringify({ username: 'admin', password: 'admin123' }),
});
const auth = { ...json, Authorization: `Bearer ${data.token}` };

await call('3. tanpa token     ', '/admin/menu');
await call('4. daftar menu     ', '/admin/menu', { headers: auth });

const created = await call('5. buat menu       ', '/admin/menu', {
  method: 'POST', headers: auth,
  body: JSON.stringify({ name: 'Es Teh', price: 5000, category: 'Minuman' }),
});
await call('6. ubah sebagian   ', `/admin/menu/${created.data.id}`, {
  method: 'PUT', headers: auth, body: JSON.stringify({ isAvailable: false }),
});
await call('7. harga salah     ', '/admin/menu', {
  method: 'POST', headers: auth,
  body: JSON.stringify({ name: '', price: -5, category: 'X', image: 'http://luar.com/a.png' }),
});
await call('8. hapus (baru)    ', `/admin/menu/${created.data.id}`, { method: 'DELETE', headers: auth });

await call('9. buat pesanan    ', '/orders', {
  method: 'POST', headers: json,
  body: JSON.stringify({
    customerName: 'Budi', phone: '081234567890', pickupMethod: 'ambil_sendiri',
    items: [{ menuId: 'KB005', qty: 1 }],
  }),
});
await call('10. hapus (dipesan)', '/admin/menu/KB005', { method: 'DELETE', headers: auth });