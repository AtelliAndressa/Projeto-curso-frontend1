export class UserGateway {
    async fetchById(_userId) {
        throw new Error("UserGateway.fetchById deve ser implementado");
    }
}

export class ApiUserGateway extends UserGateway {
    async fetchById(userId) {
        const response = await fetch(`/api/users/${encodeURIComponent(userId)}`);
        if (!response.ok) throw new Error("Falha ao buscar usuário");
        return await response.json();
    }
}
