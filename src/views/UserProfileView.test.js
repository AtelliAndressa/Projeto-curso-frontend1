import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { UserView } from './UserProfileView';
import { UserViewModel } from '../viewmodels/UserViewModel';

const profile = { name: 'Andressa', email: 'andressa@example.com' };

/*
 * Testes para o componente UserView
 * O teste verifica se o componente exibe corretamente o carregamento, o perfil do usuário e a mensagem de erro em caso de falha no carregamento.
 * O teste também verifica se o componente carrega corretamente um novo usuário quando o identificador do usuário muda.
 * Isso é importante para garantir que o componente seja reativo a mudanças nas props e atualize seu estado de acordo.
*/

describe('UserView', () => {
    it('exibe carregamento e depois o perfil retornado pelo gateway', async () => {
        let resolveUser;
        const gateway = { fetchById: jest.fn(() => new Promise(resolve => { resolveUser = resolve; })) };
        const viewModel = new UserViewModel(gateway);

        render(<UserView userId="42" viewModel={viewModel} />);

        expect(screen.getByText('Carregando...')).toBeTruthy();
        resolveUser(profile);

        expect(await screen.findByRole('heading', { name: profile.name })).toBeTruthy();
        expect(screen.getByText(profile.email)).toBeTruthy();
        expect(gateway.fetchById).toHaveBeenCalledWith('42');
    });

    /* 
     * Teste para verificar se a mensagem de erro é exibida quando ocorre uma falha no carregamento dos dados do usuário
     * O teste simula uma falha no gateway, retornando uma Promise rejeitada, e verifica se a mensagem de erro é exibida corretamente na tela.
     * Isso é importante para garantir que o componente lide corretamente com erros e forneça feedback adequado ao usuário.
     */
    it('exibe a mensagem de falha do carregamento', async () => {
        const gateway = { fetchById: jest.fn().mockRejectedValue(new Error('offline')) };

        render(<UserView userId="42" viewModel={new UserViewModel(gateway)} />);

        expect(await screen.findByText('Erro: Falha ao carregar os dados do usuário.')).toBeTruthy();
    });

    /* 
     * Teste para verificar se o componente carrega corretamente um novo usuário quando o identificador do usuário muda
     * Isso é importante para garantir que o componente seja reativo a mudanças nas props e atualize seu estado de acordo.
     * O teste utiliza a função rerender do React Testing Library para simular a mudança do userId e verifica se o gateway é chamado com o novo identificador e se o perfil do novo usuário é exibido corretamente.
    */
     it('carrega o novo usuário quando o identificador muda', async () => {
        const nextProfile = { name: 'Bruno', email: 'bruno@example.com' };
        const gateway = {
            fetchById: jest.fn()
                .mockResolvedValueOnce(profile)
                .mockResolvedValueOnce(nextProfile),
        };
        const viewModel = new UserViewModel(gateway);
        const { rerender } = render(<UserView userId="42" viewModel={viewModel} />);
        await screen.findByRole('heading', { name: profile.name });

        rerender(<UserView userId="43" viewModel={viewModel} />);

        await waitFor(() => expect(gateway.fetchById).toHaveBeenLastCalledWith('43'));
        expect(await screen.findByRole('heading', { name: nextProfile.name })).toBeTruthy();
        expect(screen.getByText(nextProfile.email)).toBeTruthy();
        expect(screen.queryByRole('heading', { name: profile.name })).toBeNull();
        expect(screen.queryByText(profile.email)).toBeNull();
    });
});
