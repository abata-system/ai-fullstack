const base = 'http://localhost:5000/api';
const headers = { 'Content-Type': 'application/json' };

const valid = {
  customerName: 'Budi',
  phone: '081234567890',
  pickupMethod: 'ojek_online',
  address: 'Jl. Melati No. 10, Surabaya',
  note: '',
  items: [{ menuId: 'KB001', qty: 2 }, { menuId: 'AO001', qty: 1 }],
};

let res = await fetch(`${base}/orders`, { method: 'POST', headers, body: JSON.stringify(valid) });
const created = await res.json();
console.log('1. buat pesanan:', res.status, created);

res = await fetch(`${base}/orders/track/${created.data.orderCode.toLowerCase()}`);
console.log('2. lacak:', res.status, JSON.stringify(await res.json()));

res = await fetch(`${base}/orders`, {
  method: 'POST', headers,
  body: JSON.stringify({ ...valid, phone: '123', items: [] }),
});
console.log('3. data salah:', res.status, JSON.stringify(await res.json()));

res = await fetch(`${base}/orders/track/ABT-XXXXXX`);
console.log('4. kode tidak ada:', res.status, await res.json());