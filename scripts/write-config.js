// Gera site/config.js a partir das variáveis de ambiente SUPABASE_URL e SUPABASE_ANON_KEY.
// Usado pela Vercel no build. Sem as variáveis, mantém o config.js do repositório
// e o site mostra a tela "Falta conectar o servidor".
const fs = require('fs');
const path = require('path');

const url = (process.env.SUPABASE_URL || '').trim();
const key = (process.env.SUPABASE_ANON_KEY || '').trim();

if (!url || !key) {
  console.warn('Aviso: SUPABASE_URL e SUPABASE_ANON_KEY não definidas. O site vai mostrar a tela de configuração.');
  process.exit(0);
}
if (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(url)) {
  console.warn('Aviso: SUPABASE_URL não parece uma URL de projeto Supabase (https://xxxx.supabase.co): ' + url);
}

const out = path.join(__dirname, '..', 'site', 'config.js');
fs.writeFileSync(out, 'window.ZAVELLO_CONFIG = ' + JSON.stringify({ supabaseUrl: url.replace(/\/$/, ''), supabaseAnonKey: key }, null, 2) + ';\n');
console.log('site/config.js gerado para ' + url);
