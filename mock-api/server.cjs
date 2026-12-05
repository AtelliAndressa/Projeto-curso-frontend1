const { createServer } = require('node:http');

const users = new Map([
    ['42', { id: '42', name: 'Andressa', email: 'andressa@example.com' }],
    ['43', { id: '43', name: 'Bruno', email: 'bruno@example.com' }],
]);

function handleRequest(request, response) {
    response.setHeader('Content-Type', 'application/json; charset=utf-8');
    response.setHeader('Cache-Control', 'no-store');

    if (request.method !== 'GET') {
        response.setHeader('Allow', 'GET');
        response.writeHead(405);
        response.end(JSON.stringify({ message: 'Método não permitido.' }));
        return;
    }

    const requestedPath = new URL(request.url, 'http://localhost').pathname;
    const userRoute = /^\/api\/users\/([^/]+)$/.exec(requestedPath);
    const user = userRoute ? users.get(userRoute[1]) : undefined;

    if (!user) {
        response.writeHead(404);
        response.end(JSON.stringify({ message: 'Recurso não encontrado.' }));
        return;
    }

    response.writeHead(200);
    response.end(JSON.stringify(user));
}

if (require.main === module) {
    const server = createServer(handleRequest);
    server.on('error', error => {
        console.error(`Não foi possível iniciar a API simulada: ${error.message}`);
        process.exitCode = 1;
    });
    server.listen(3001, '127.0.0.1', () => {
        console.log('API simulada em http://127.0.0.1:3001/api/users/42');
    });
}

module.exports = { handleRequest };
