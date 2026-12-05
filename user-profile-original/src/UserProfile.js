import React, { useState, useEffect } from 'react';

// Componente UserProfileOriginal que exibe o perfil do usuário com base no userId fornecido como prop
export const UserProfileOriginal = ({ userId }) => {
  // Estado local para armazenar os dados do usuário, o estado de carregamento e o estado de erro
  const [user, setUser] = useState(null);
  // Estado local para armazenar o estado de carregamento e o estado de erro
  const [isLoading, setIsLoading] = useState(false);
  // Estado local para armazenar o estado de erro
  const [error, setError] = useState(null);

  
// useEffect para buscar os dados do usuário quando o componente é montado ou quando o userId muda
  useEffect(() => {
    // Função assíncrona para buscar os dados do usuário
    const fetchUserData = async () => {
      // Linha 14: Estado de carregamento acoplado à View
      setIsLoading(true);
      try {
        // Linha 15: Comunicação com API externa acoplada à View
        const response = await fetch(`https://api.exemplo.com/users/${userId}`);
        // Linha 16: Tratamento de erro acoplado à View
        if (!response.ok) throw new Error('Falha ao buscar usuário');
        // Linha 17: Comunicação com API externa acoplada à View
        const data = await response.json();
        // Linha 18: Renderização de perfil do usuário acoplada à View
        setUser(data);
        // Linha 19: Renderização de estado de carregamento acoplada à View
        setIsLoading(false);
      } catch (err) {
        // Tratamento de erro acoplado à View
        // Linha 16: Renderização de erro acoplada à exceção da rede
        setError(err.message);
      } finally {
        // Linha 19: Renderização de estado de carregamento acoplada à View
        setIsLoading(false);
      }
    };
    
    // Linha 20: Comunicação com API externa acoplada à View
    fetchUserData();
  }, [userId]);
  // Linha 30: Renderização de estado de carregamento acoplada à View
  if (isLoading) return <div>Carregando...</div>;
  // Linha 32: Renderização de erro acoplada à exceção da rede
  if (error) return <div>Erro: {error}</div>;
  // Linha 34: Renderização de perfil do usuário acoplada à View
  if (!user) return null;

  // Linha 36: Renderização de perfil do usuário acoplada à View
  return (
    // Linha 37: Renderização de perfil do usuário acoplada à View
    <div className="user-profile">
      <h1>{user.name}</h1>
      <p>{user.email}</p>
    </div>
  );
};