import React from 'react';
import { createRoot } from 'react-dom/client';
import { UserProfilePage } from './views/UserProfileView';

const userId = new URLSearchParams(window.location.search).get('userId');

createRoot(document.getElementById('root')).render(
    userId ? <UserProfilePage userId={userId} /> : <p>Informe o parâmetro userId na URL.</p>
);
