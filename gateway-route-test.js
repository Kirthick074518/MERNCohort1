const fetch = globalThis.fetch;

async function test(url, options) {
  try {
    const res = await fetch(url, options);
    const text = await res.text();
    console.log(`URL: ${url}`);
    console.log(`STATUS: ${res.status}`);
    console.log(text);
  } catch (err) {
    console.error(`ERROR ${url}:`, err.message);
  }
}

(async () => {
  await test('http://localhost:5001/users');
  await test('http://localhost:8081/user/users');
  await test('http://localhost:5003/all');
  await test('http://localhost:8081/entity/all');
  await test('http://localhost:8081/mailer/send', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ to: 'a@b.com', subject: 'test', body: 'hi' })
  });
})();
