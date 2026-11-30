export async function GET(request, { params }) {
  return proxyRequest(request, params, 'GET');
}

export async function POST(request, { params }) {
  return proxyRequest(request, params, 'POST');
}

async function proxyRequest(request, params, method) {
  const path = (await params).path.join('/');
  const search = new URL(request.url).search;
  const url = `https://shareapp.org.uk/wp-json/share/v1/${path}${search}`;

  const user = process.env.WP_API_USER;
  const pass = process.env.WP_API_PASS;

  console.log('WP_API_USER:', user);
  console.log('WP_API_PASS length:', pass ? pass.length : 'MISSING');

  const credentials = Buffer.from(`${user}:${pass}`).toString('base64');

  const headers = {
    'Authorization': `Basic ${credentials}`,
    'Content-Type': 'application/json',
  };

  const body = method === 'POST' ? await request.text() : undefined;

  const res = await fetch(url, { method, headers, body });
  const data = await res.text();

  return new Response(data, {
    status: res.status,
    headers: { 'Content-Type': 'application/json' },
  });
}
