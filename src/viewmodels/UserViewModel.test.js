import { UserViewModel } from "./UserViewModel";
import { autorun } from "mobx";

/*
 * Testes para o UserViewModel
 * Este arquivo contém testes unitários para o UserViewModel, verificando seu comportamento sob diferentes cenários.
 * O teste utiliza a biblioteca Jest para criar mocks e simular o comportamento do gateway, permitindo testar o ViewModel de forma isolada.
 */
describe("UserViewModel", () => {
    it.each([false, true])("atualiza estado observado sem avisos de action (falha: %s)", async (shouldFail) => {
        const gateway = {
            fetchById: shouldFail
                ? jest.fn().mockRejectedValue(new Error("offline"))
                : jest.fn().mockResolvedValue({ name: "Andressa", email: "andressa@example.com" }),
        };
        const viewModel = new UserViewModel(gateway);
        const observedStates = [];
        const warningSpy = jest.spyOn(console, "warn");
        const stopObserving = autorun(() => {
            observedStates.push({
                user: viewModel.user,
                error: viewModel.error,
                isLoading: viewModel.isLoading,
            });
        });

        try {
            await viewModel.fetchUser("1");

            expect(observedStates.some(state => state.isLoading)).toBe(true);
            expect(observedStates[observedStates.length - 1]).toEqual({
                user: shouldFail ? null : { name: "Andressa", email: "andressa@example.com" },
                error: shouldFail ? "Falha ao carregar os dados do usuário." : null,
                isLoading: false,
            });
            expect(warningSpy).not.toHaveBeenCalled();
        } finally {
            stopObserving();
            warningSpy.mockRestore();
        }
    });

    /*
     * Teste para verificar se o ViewModel lida corretamente com o carregamento dos dados do usuário
     * O teste simula uma chamada bem-sucedida ao gateway e verifica se o ViewModel atualiza seu estado corretamente.
     * Isso é importante para garantir que o ViewModel forneça os dados corretos ao componente de visualização.
     */
    it("carrega o usuário e encerra o estado de carregamento", async () => {
        const gateway = {
            fetchById: jest.fn().mockResolvedValue({
                id: "1",
                name: "Andressa Atelli",
                email: "andressa@email.com",
            }),
        };

        const viewModel = new UserViewModel(gateway);

        await viewModel.fetchUser("1");

        expect(gateway.fetchById).toHaveBeenCalledWith("1");
        expect(viewModel.user.name).toBe("Andressa Atelli");
        expect(viewModel.error).toBeNull();
        expect(viewModel.isLoading).toBe(false);
    });

    /*
     * Teste para verificar se o ViewModel lida corretamente com falhas no carregamento dos dados do usuário
     * O teste simula uma falha no gateway, retornando uma Promise rejeitada, e verifica se o ViewModel atualiza seu estado de erro corretamente.
     * Isso é importante para garantir que o ViewModel forneça feedback adequado ao usuário em caso de falhas no carregamento dos dados.
     */

    it("publica uma mensagem de erro quando o gateway falha", async () => {
        const gateway = {
            fetchById: jest.fn().mockRejectedValue(new Error()),
        };

        const viewModel = new UserViewModel(gateway);

        await viewModel.fetchUser("1");

        expect(viewModel.user).toBeNull();
        expect(viewModel.error).toBe("Falha ao carregar os dados do usuário.");
        expect(viewModel.isLoading).toBe(false);
    });
});
