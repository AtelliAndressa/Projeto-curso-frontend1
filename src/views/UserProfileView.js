import React, { useEffect, useMemo } from "react";
import { observer } from "mobx-react-lite";
import { UserViewModel } from "../viewmodels/UserViewModel";
import { ApiUserGateway } from "../Models/UserGateway";

export const UserProfilePage = ({ userId }) => {
    const viewModel = useMemo(() => new UserViewModel(new ApiUserGateway()), []);
    return <UserView userId={userId} viewModel={viewModel} />;
};

export const UserView = observer(({ userId, viewModel }) => {
    useEffect(() => {
        viewModel.fetchUser(userId);
    }, [userId, viewModel]);

    if (viewModel.isLoading) return <div>Carregando...</div>;
    if (viewModel.error) return <div>Erro: {viewModel.error}</div>;
    if (!viewModel.user) return null;

    return (
        <div className="user-profile">
            <h1>{viewModel.user.name}</h1>
            <p>{viewModel.user.email}</p>
        </div>
    );
});
