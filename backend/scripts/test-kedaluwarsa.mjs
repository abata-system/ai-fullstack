import 'dotenv/config';
const base = 'http://localhost:5000/api';
const json = { 'Content-Type': 'application/json' };
const call = async (label, path, method = 'GET', body, headers = json) => {
  const res = await fetch(`${base}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const text = JSON.stringify(await res.json());
  console.log(label, res.status, text.length > 160 ? text.slice(0, 160) + '...' : text);
};

const login = await (await fetch(`${base}/admin/login`, {
  method: 'POST', headers: json, body: JSON.stringify({ username: 'admin', password: 'admin123' }),
})).json();
const auth = { ...json, Authorization: `Bearer ${login.data.token}` };

await call('1. daftar admin         ', '/admin/orders', 'GET', undefined, auth);
await call('2. admin set kedaluwarsa', '/admin/orders/1/status', 'PATCH', { status: 'kedaluwarsa' }, auth);