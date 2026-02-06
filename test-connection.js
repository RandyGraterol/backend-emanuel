/**
 * Script para probar la conexión con el backend
 */

const http = require('http');

const PORT = process.env.PORT || 3009;
const HOST = 'localhost';

console.log('🔍 Probando conexión con el backend...\n');

// Probar health check
const options = {
  hostname: HOST,
  port: PORT,
  path: '/api/v1/health',
  method: 'GET',
  headers: {
    'Content-Type': 'application/json',
  },
};

const req = http.request(options, (res) => {
  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    console.log(`✅ Backend está corriendo en http://${HOST}:${PORT}`);
    console.log(`📡 Status Code: ${res.statusCode}`);
    console.log(`📦 Response:`, JSON.parse(data));
    console.log('\n🎉 Conexión exitosa!\n');
  });
});

req.on('error', (error) => {
  console.error(`❌ Error al conectar con el backend:`);
  console.error(`   ${error.message}`);
  console.error(`\n💡 Asegúrate de que el backend esté corriendo:`);
  console.error(`   cd backend && npm run dev\n`);
  process.exit(1);
});

req.end();
