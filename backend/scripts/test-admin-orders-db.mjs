const base = 'http://localhost:5000/api';
const json = { 'Content-Type': 'application/json' };
let auth = json;

const call = async (label, path, method = 'GET', body, useAuth = true) => {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: useAuth ? auth : json,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  const text = JSON.stringify(data);
  console.log(label, res.status, text.length > 150 ? text.slice(0, 150) + '...' : text);
  return data;
};

const login = await call('1. login               ', '/admin/login', 'POST',
  { username: 'admin', password: 'admin123' }, false);
auth = { ...json, Authorization: `Bearer ${login.data.token}` };

await call('2. tanpa token          ', '/admin/orders', 'GET', undefined, false);

const o = await call('3. buat pesanan publik  ', '/orders', 'POST', {
  customerName: 'Budi', phone: '081234567890', pickupMethod: 'ojek_online',
  address: 'Jl. Melati 10', note: 'sambal dipisah',
  items: [{ menuId: '1', qty: 2 }, { menuId: '11', qty: 1 }],
}, false);
const id = o.data.id;

await call('4. daftar               ', '/admin/orders');
await call('5. detail               ', `/admin/orders/${id}`);
await call('6. status sebelum bayar ', `/admin/orders/${id}/status`, 'PATCH', { status: 'diproses' });
await call('7. konfirmasi bayar     ', `/admin/orders/${id}/payment`, 'PATCH', {});
await call('8. loncat ke selesai    ', `/admin/orders/${id}/status`, 'PATCH', { status: 'selesai' });
await call('9. ke diproses          ', `/admin/orders/${id}/status`, 'PATCH', { status: 'diproses' });
await call('10. hapus (belum selesai)', '/admin/orders', 'DELETE', { ids: [id] });
await call('11. batalkan             ', `/admin/orders/${id}/status`, 'PATCH', { status: 'dibatalkan' });
await call('12. hapus (dibatalkan)   ', '/admin/orders', 'DELETE', { ids: [id] });
await call('13. lacak setelah hapus  ', `/orders/track/${o.data.orderCode}`, 'GET', undefined, false);

const off = await call('14. pesanan offline    ', '/admin/orders', 'POST', {
  customerName: 'Sari', phone: '', note: '', items: [{ menuId: '10', qty: 3 }],
});
await call('15. detail offline       ', `/admin/orders/${off.data.id}`);
await call('16. offline tanpa kontak ', '/admin/orders', 'POST',
  { customerName: '', phone: '', items: [{ menuId: '10', qty: 1 }] });
await call('17. offline menu salah   ', '/admin/orders', 'POST',
  { customerName: 'Sari', items: [{ menuId: '999', qty: 1 }] });
await call('18. detail id bukan angka', '/admin/orders/abc');