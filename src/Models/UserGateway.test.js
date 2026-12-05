import { ApiUserGateway } from './UserGateway';

const originalFetch = global.fetch;

afterEach(() => {
    global.fetch = originalFetch;
});

describe('ApiUserGateway', () => {
    it('consulta a API local e devolve o perfil', async () => {
        const profile = { id: '42', name: 'Andressa', email: 'andressa@example.com' };
        global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => profile });

        expect(await new ApiUserGateway().fetchById('42')).toEqual(profile);
        expect(global.fetch).toHaveBeenCalledWith('/api/users/42');
    });

    it('codifica o identificador como um único segmento da URL', async () => {
        global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({}) });

        await new ApiUserGateway().fetchById('42/43?admin=true');

        expect(global.fetch).toHaveBeenCalledWith('/api/users/42%2F43%3Fadmin%3Dtrue');
    });

    it('rejeita uma resposta HTTP sem sucesso', async () => {
        global.fetch = jest.fn().mockResolvedValue({ ok: false });

        await expect(new ApiUserGateway().fetchById('999')).rejects.toThrow('Falha ao buscar usuário');
    });
});
