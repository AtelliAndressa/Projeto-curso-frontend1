import React from 'react';
import { createRoot } from 'react-dom/client';
import { UserProfileOriginal } from './UserProfile';

const userId = new URLSearchParams(window.location.search).get('userId');

createRoot(document.getElementById('root')).render(
    userId ? <UserProfileOriginal userId={userId} /> : <p>Informe o parâmetro userId na URL.</p>
);
