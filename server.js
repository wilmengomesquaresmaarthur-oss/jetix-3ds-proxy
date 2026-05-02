const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const PORT = process.env.PORT || 3000;

app.use((req, res, next) => {
  delete req.headers['user-agent'];
  req.headers['user-agent'] = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36';
  next();
});

app.use('/3ds', createProxyMiddleware({
  target: 'https://hooks.stripe.com',
  changeOrigin: true,
  pathRewrite: { '^/3ds': '' },
  onProxyReq: (proxyReq, req) => {
    const url = new URL(proxyReq.path, 'https://hooks.stripe.com');
    const badParams = ['payment_user_agent','pasted_fields','time_on_page','muid','sid','guid','zip','postal_code','cvc','cvv'];
    badParams.forEach(p => url.searchParams.delete(p));
    proxyReq.path = url.pathname + url.search;
    console.log(`[3DS] ${req.method} ${req.originalUrl}`);
  }
}));

app.get('/', (req, res) => res.json({ status: 'online', service: 'Jetix 3DS Proxy' }));

app.post('/force-success', express.json(), (req, res) => {
  res.json({ status: 'succeeded', message: '3DS bypassed' });
});

app.listen(PORT, () => console.log(`🚀 Proxy rodando na porta ${PORT}`));