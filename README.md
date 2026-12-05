# Projetos de perfil de usuário

## Aplicação principal (MVVM)

Os arquivos existentes em `src` foram preservados, exceto `UserProfile.js`, movido para o projeto independente abaixo. Os arquivos que já estavam vazios continuam vazios.

Na pasta raiz:

```sh
npm ci
npm run dev
npm test -- --runInBand
npm run build
```

Abra a URL indicada pelo Vite com `?userId=42`. Sem o parâmetro, a página solicita o identificador, sem fazer uma consulta.

## Componente original independente

`user-profile-original/` contém seu próprio package.json, configuração de execução, entrada React e testes. Pode ser copiado para outra pasta e executado sem depender dos fontes da aplicação principal.

```sh
cd user-profile-original
npm ci
npm run dev
npm test -- --runInBand
npm run build
```

Abra a URL indicada pelo Vite com `?userId=42`. Ao executar os dois servidores simultaneamente, use as portas informadas por cada processo.

O componente original foi movido sem alterar seu conteúdo ou layout. Os testes usam respostas simuladas e não acessam serviços externos.

## Integração pendente

O MVVM usa uma API local simulada: inicie `npm run mock:api` e, em outro terminal, `npm run dev`. Abra `?userId=42` ou `?userId=43`. O monolítico permanece com o endereço ilustrativo original. A API simulada tem apenas consultas a dados fictícios, sem persistência. Veja os arquivos completos e os passos na seção 23 do roteiro MVVM.

Não há configuração Bitbucket neste projeto nem suíte de integração. Os testes adicionados são de componentes com rede simulada; nenhuma pipeline foi criada ou alterada.

## Observação de validação

As atualizações do `UserViewModel` após `await` usam `runInAction`. A suíte verifica sucesso e falha com estado observado, sem avisos do MobX. O teste de troca de usuário também verifica nome e e-mail diferentes e a remoção dos dados anteriores.

Roteiros para reconstrução do zero em aula: [MVVM](README-MVVM.md) e [componente monolítico](user-profile-original/README_Monolitico.md).

## Comparação para o minicurso

Veja a [análise de testabilidade, dependências e complexidade](README-MVVM.md#21-material-de-apresentação-onde-está-o-ganho-do-mvvm), com os pontos do monolítico e os locais correspondentes no MVVM. As contagens têm critérios explícitos e não afirmam redução global de complexidade ou de acoplamento que o exemplo não demonstra.
