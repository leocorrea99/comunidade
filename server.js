const express = require('express');
const app     = express();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_ANON_KEY;
const ALLOWED      = ['engenhariabr.com', 'arquiteturabr.net'];

app.get('*', async (req, res) => {
  const hostname = req.hostname;
  const dot      = hostname.indexOf('.');
  if (dot === -1) return res.status(404).send('Not found');

  const subdomain = hostname.slice(0, dot);
  const domain    = hostname.slice(dot + 1);

  if (!ALLOWED.includes(domain)) return res.status(403).send('Forbidden');

  try {
    const dbResp = await fetch(
      `${SUPABASE_URL}/rest/v1/published_sites?subdomain=eq.${subdomain}&domain=eq.${domain}&select=storage_path&limit=1`,
      { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` } }
    );
    const rows = await dbResp.json();
    if (!rows?.length) return res.status(404).sendFile(__dirname + '/404.html');

    const fileResp = await fetch(
      `${SUPABASE_URL}/storage/v1/object/public/sites/${rows[0].storage_path}`
    );
    if (!fileResp.ok) return res.status(500).send('Erro ao carregar site');

    const html = await fileResp.text();
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(html);
  } catch (e) {
    console.error(e);
    res.status(500).send('Erro interno');
  }
});

app.listen(process.env.PORT || 3000);
