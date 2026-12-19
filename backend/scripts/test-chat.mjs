const ask = async (message) => {
  const res = await fetch('http://localhost:5000/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message }),
  });
  console.log(`"${message}" ->`, res.status, JSON.stringify(await res.json()));
};

await ask('berapa harga nasi kebuli dada?');
await ask('ada menu apa saja?');
await ask('cara bayarnya gimana?');
await ask('halo');
await ask('   ');