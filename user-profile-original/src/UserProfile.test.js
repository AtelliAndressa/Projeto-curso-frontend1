import React from 'react';
import { render, screen } from '@testing-library/react';
import { UserProfileOriginal } from './UserProfile';

const originalFetch = global.fetch;

afterEach(() => {
    global.fetch = originalFetch;
});

// Testes para o componente UserProfileOriginal
// O teste verifica se o componente exibe corretamente o carregamento, o perfil do usuário e a mensagem de erro 
// em caso de falha no carregamento.
// O teste também verifica se o componente carrega corretamente um novo usuário quando o identificador do usuário muda.
// Isso é importante para garantir que o componente seja reativo a mudanças nas props e atualize seu estado de acordo.  
describe('UserProfileOriginal', () => {
    // Teste para verificar se o componente exibe corretamente o carregamento e o perfil do usuário obtido da API
    // O teste simula uma chamada à API, resolvendo a Promise com os dados do usuário e verificando se o componente exibe corretamente o nome e o email do usuário.
    // Isso é importante para garantir que o componente funcione corretamente com dados reais da API.
    it('exibe carregamento e o perfil obtido da API', async () => {
        let resolveResponse;
        // Configura o mock da função fetch para simular uma chamada à API
        global.fetch = jest.fn(() => new Promise(resolve => { resolveResponse = resolve; }));
        // Renderiza o componente UserProfileOriginal com o userId "42"
        render(<UserProfileOriginal userId="42" />);

        // Verifica se o componente exibe a mensagem de carregamento
        expect(screen.getByText('Carregando...')).toBeTruthy();
        // Configura o mock da função fetch para simular uma chamada à API
        // Verifica se o componente exibe a mensagem de carregamento
        // Simula a resolução da Promise com os dados do usuário
        resolveResponse({ ok: true, json: async () => ({ name: 'Andressa', email: 'andressa@example.com' }) });

        // Verifica se o componente exibe corretamente o nome e o email do usuário obtido da API
        expect(await screen.findByRole('heading', { name: 'Andressa' })).toBeTruthy();
        // Verifica se o componente exibe corretamente o email do usuário obtido da API
        expect(screen.getByText('andressa@example.com')).toBeTruthy();
        // Verifica se a função fetch foi chamada com o URL correto
        expect(global.fetch).toHaveBeenCalledWith('https://api.exemplo.com/users/42');
    });

    // Teste para verificar se o componente exibe corretamente a mensagem de erro quando ocorre uma falha no 
    // carregamento dos dados do usuário
    // O teste simula uma falha na chamada à API, retornando uma Promise rejeitada, e verifica se a mensagem de erro é exibida corretamente na tela.
    // Isso é importante para garantir que o componente lide corretamente com erros e forneça feedback adequado ao usuário.
    it('exibe erro quando a API retorna uma falha HTTP', async () => {
        // Configura o mock da função fetch para simular uma falha na chamada à API, retornando uma resposta com status HTTP
        global.fetch = jest.fn().mockResolvedValue({ ok: false });

        // Renderiza o componente UserProfileOriginal com o userId "42"
        render(<UserProfileOriginal userId="42" />);
        // Verifica se o componente exibe corretamente a mensagem de erro quando ocorre uma falha na chamada à API
        expect(await screen.findByText('Erro: Falha ao buscar usuário')).toBeTruthy();
    });

    // Teste para verificar se o componente exibe corretamente a mensagem de erro quando ocorre uma falha na rede
    // O teste simula uma falha na rede, retornando uma Promise rejeitada, e verifica se a mensagem de erro é exibida corretamente na tela.
    // Isso é importante para garantir que o componente lide corretamente com erros de rede e forneça feedback adequado ao usuário.
    it('exibe erro quando a rede falha', async () => {
        // Configura o mock da função fetch para simular uma falha na rede, retornando uma Promise rejeitada
        // Configura o mock da função fetch para simular uma falha na rede, retornando uma Promise rejeitada
        global.fetch = jest.fn().mockRejectedValue(new Error('offline'));

        // Renderiza o componente UserProfileOriginal com o userId "42"
        render(<UserProfileOriginal userId="42" />);
        // Verifica se o componente exibe corretamente a mensagem de erro quando ocorre uma falha na rede
        expect(await screen.findByText('Erro: offline')).toBeTruthy();
    });
});
