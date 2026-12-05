import { makeAutoObservable, runInAction } from "mobx";

export class UserViewModel {
    user = null;
    isLoading = false;
    error = null;

    userGateway;

    constructor(userGateway) {
        this.userGateway = userGateway;
        makeAutoObservable(this, { userGateway: false });
    }

    async fetchUser(userId) {
        this.isLoading = true;
        this.error = null;
        try {
            const loadedUser = await this.userGateway.fetchById(userId);

            runInAction(() => {
                this.user = loadedUser;
            });
        } catch (_err) {
            runInAction(() => {
                this.user = null;
                this.error = "Falha ao carregar os dados do usuário.";
            });
        } finally {
            runInAction(() => {
                this.isLoading = false;
            });
        }
    }
}
