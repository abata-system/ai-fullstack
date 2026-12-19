const base = 'http://localhost:5000/api';
const json = { 'Content-Type': 'application/json' };
const call = async (label, path, opts = {}) => {
  const res = await fetch(`${base}${path}`, opts);
  const body = await res.json();
  const text = JSON.stringify(body);
  console.log(label, res.status, text.length > 170 ? text.slice(0, 170) + '...' : text);
  return body;
};

const { data } = await call('1. login          ', '/admin/login', {
  method: 'POST', headers: json, body: JSON.stringify({ username: 'admin', password: 'admin123' }),
});
const auth = { ...json, Authorization: `Bearer ${data.token}` };

await call('2. tanpa token    ', '/admin/menu');
await call('3. daftar menu    ', '/admin/menu', { headers: auth });

const created = await call('4. buat (kategori baru)', '/admin/menu', {
  method: 'POST', headers: auth,
  body: JSON.stringify({ name: 'Es Teh', price: 5000, category: 'Minuman' }),
});
const id = created.data.id;
await call('5. ubah sebagian  ', `/admin/menu/${id}`, {
  method: 'PUT', headers: auth, body: JSON.stringify({ isAvailable: false }),
});
await call('6. data salah     ', '/admin/menu', {
  method: 'POST', headers: auth,
  body: JSON.stringify({ name: '', price: -5, category: 'X', image: 'http://luar.com/a.png' }),
});
await call('7. id bukan angka ', '/admin/menu/abc', { method: 'PUT', headers: auth, body: JSON.stringify({ isAvailable: true }) });
await call('8. hapus (baru)   ', `/admin/menu/${id}`, { method: 'DELETE', headers: auth });
await call('9. hapus lagi     ', `/admin/menu/${id}`, { method: 'DELETE', headers: auth });