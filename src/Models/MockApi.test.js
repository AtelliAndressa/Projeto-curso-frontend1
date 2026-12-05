/** @jest-environment node */
const { handleRequest } = require('../../mock-api/server.cjs');

function simulateRequest(method, url) {
    const response = {
        setHeader: jest.fn(),
        writeHead: jest.fn(),
        end: jest.fn(),
    };

    handleRequest({ method, url }, response);

    return response;
}

describe('API simulada sem servidor ou rede real', () => {
    it.each([
        ['42', 'Andressa', 'andressa@example.com'],
        ['43', 'Bruno', 'bruno@example.com'],
    ])('devolve o cadastro fictício %s', (userId, name, email) => {
        const response = simulateRequest('GET', `/api/users/${userId}`);

        expect(response.writeHead).toHaveBeenCalledWith(200);
        expect(JSON.parse(response.end.mock.calls[0][0])).toEqual({ id: userId, name, email });
    });

    it.each(['/api/users/999', '/outra-rota'])('retorna 404 para %s', url => {
        const response = simulateRequest('GET', url);

        expect(response.writeHead).toHaveBeenCalledWith(404);
    });

    it('não permite alterar os dados fictícios', () => {
        const response = simulateRequest('POST', '/api/users/42');

        expect(response.writeHead).toHaveBeenCalledWith(405);
        expect(response.setHeader).toHaveBeenCalledWith('Allow', 'GET');
    });
});
