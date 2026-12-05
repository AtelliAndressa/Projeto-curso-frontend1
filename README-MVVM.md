# Aula prática: reconstruindo o perfil de usuário com MVVM

Este roteiro reproduz a aplicação principal do zero em uma pasta nova. 
Inclui todos os arquivos necessários, suas responsabilidades, variáveis, funções, HTTP e quinze testes. 

MVVM significa Model–View–ViewModel. Nesta aplicação React, a View é um componente observado pelo MobX; 
o ViewModel guarda o estado de apresentação e coordena a busca; o gateway encapsula o acesso HTTP. 
Há uma API local simulada para demonstração, sem banco, autenticação ou service locator; não é um backend de produção. 
O código é JavaScript com JSX, sem TypeScript.

## 1. Preparação

Instale Node.js, que inclui npm, caso ainda não esteja disponível. O ambiente usado nesta validação tinha Node.js `24.15.0` e npm `11.12.1`. Use um editor, um terminal como PowerShell e um navegador. Não é preciso instalar Vite, Jest ou MobX globalmente. A instalação inicial de pacotes requer internet.

```powershell
node --version
npm --version
```

Se os comandos não forem reconhecidos, confira a instalação e reabra o terminal. 
O instalador oficial está em https://nodejs.org/. Git é opcional para reproduzir a aula.

## 2. Criar o projeto ******************************************

Em uma pasta de trabalho nova:

```powershell
mkdir aula-user-profile-mvvm
cd aula-user-profile-mvvm
npm init -y
mkdir src
mkdir src/Models
mkdir src/viewmodels
mkdir src/views
```

`mkdir` cria pastas, `cd` seleciona a pasta e `npm init -y` cria o pacote inicial. 
Mantenha `Models` com M maiúsculo, como nos imports do projeto. 
Em sistemas sensíveis a maiúsculas, nomes diferentes quebram os imports.

Estrutura que vamos montar:

```text
aula-user-profile-mvvm/
├── package.json
├── package-lock.json             
├── .gitignore
├── index.html
├── vite.config.mjs
├── babel.config.cjs
├── jest.config.cjs
└── src/
    ├── main.jsx
    ├── Models/
    │   ├── UserModel.js
    │   └── UserGateway.js
    ├── viewmodels/
    │   ├── UserViewModel.js
    │   └── UserViewModel.test.js
    └── views/
        ├── UserProfileView.js
        └── UserProfileView.test.js
```

Os arquivos vazios de autenticação, serviços e botão da pasta original não fazem parte deste fluxo. Não precisam ser criados nesta reprodução.

## 3. Dependências e scripts

Substitua o `package.json` inicial pelo conteúdo abaixo, salvo em UTF-8 sem BOM:
```json
{
  "name": "user-profile-mvvm",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "mock:api": "node mock-api/server.cjs",
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "jest"
  },
  "dependencies": {
    "mobx": "^6.13.0",
    "mobx-react-lite": "^4.0.7",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@babel/core": "^7.26.0",
    "@babel/preset-env": "^7.26.0",
    "@babel/preset-react": "^7.25.9",
    "@testing-library/react": "^16.1.0",
    "@testing-library/dom": "^10.4.0",
    "babel-jest": "^29.7.0",
    "jest": "^29.7.0",
    "jest-environment-jsdom": "^29.7.0",
    "vite": "^6.4.0"
  }
}
```

Instale os pacotes locais:

```powershell
npm install
```

`node_modules/` contém os pacotes instalados. `package-lock.json` registra as versões resolvidas. 
Como `^` admite versões compatíveis mais novas, uma instalação futura pode resolver versões diferentes. 
Para reproduzir as versões já registradas neste projeto, copie seu lockfile junto do pacote e use `npm ci`. 
Esse comando exige lockfile compatível e recria `node_modules`.

### Alternativa: instalar os pacotes pelo terminal

Se preferir manter o `package.json` criado pelo `npm init -y` da seção 2, execute os comandos abaixo na raiz da nova pasta. As faixas de versão são as mesmas do exemplo acima.

```powershell
npm install --save-prod 'react@^18.3.1' 'react-dom@^18.3.1' 'mobx@^6.13.0' 'mobx-react-lite@^4.0.7'
npm install --save-dev 'vite@^6.4.0' 'jest@^29.7.0' 'jest-environment-jsdom@^29.7.0' 'babel-jest@^29.7.0' '@babel/core@^7.26.0' '@babel/preset-env@^7.26.0' '@babel/preset-react@^7.25.9' '@testing-library/react@^16.1.0' '@testing-library/dom@^10.4.0'
```

O primeiro comando registra React e MobX em `dependencies`. O segundo registra as ferramentas de desenvolvimento, build e testes em `devDependencies`. A API simulada usa `node:http`, incluído no Node.js.

Configure também os scripts usados nas próximas etapas da aula.

```powershell
npm pkg set 'scripts.mock:api=node mock-api/server.cjs' 'scripts.dev=vite' 'scripts.build=vite build' 'scripts.preview=vite preview' 'scripts.test=jest'
npm pkg set private=true --json
```

| Pacote | Finalidade |
|---|---|
| `react` | Componentes, JSX transformado, `useEffect` e `useMemo` |
| `react-dom` | Montagem React no DOM |
| `mobx` | Estado observável, actions e observação reativa |
| `mobx-react-lite` | Integração de componentes funcionais com MobX por `observer` |
| `vite` | Servidor de desenvolvimento, compilação e preview |
| `@babel/core` | Transformação de código usada na execução dos testes |
| `@babel/preset-env` | Compatibilidade do JavaScript com o Node atual |
| `@babel/preset-react` | Transformação JSX para Jest |
| `babel-jest` | Integração Babel–Jest |
| `jest` | Execução, mocks e asserções |
| `jest-environment-jsdom` | DOM simulado para os testes da View |
| `@testing-library/react` | Montagem e consultas aos componentes |
| `@testing-library/dom` | Consultas DOM usadas pela Testing Library |

`dependencies` são bibliotecas da aplicação; `devDependencies` são ferramentas de desenvolvimento. `private` impede publicação acidental pelo npm; `name` identifica o pacote e `version` sua versão.

Os scripts `dev`, `build`, `preview` e `test` executam respectivamente Vite, geração de `dist/`, servidor local desse build e Jest. Nenhum deles implementa uma API de usuários.

## 4. Configurar Vite

Crie `vite.config.mjs`:
```javascript
import { defineConfig, transformWithEsbuild } from 'vite';

export default defineConfig({
    server: {
        proxy: {
            '/api': 'http://127.0.0.1:3001',
        },
    },
    preview: {
        proxy: {
            '/api': 'http://127.0.0.1:3001',
        },
    },
    optimizeDeps: { esbuildOptions: { loader: { '.js': 'jsx' } } },
    plugins: [{
        name: 'react-jsx-in-js',
        enforce: 'pre',
        async transform(source, filename) {
            if (!filename.replace(/\\/g, '/').includes('/src/') || !filename.endsWith('.js')) {
                return null;
            }

            return transformWithEsbuild(source, filename, { loader: 'jsx', jsx: 'automatic' });
        },
    }],
});
```

- `defineConfig` exporta a configuração Vite; `.mjs` explicita módulo ES.
- `optimizeDeps.esbuildOptions.loader` permite interpretar JSX em `.js` na preparação dos módulos.
- `plugins` registra a transformação de fontes; `name` identifica o plugin e `enforce: 'pre'` pede execução antecipada.
- `transform(source, filename)` recebe o conteúdo e o caminho do arquivo.
- `replace` normaliza separadores Windows; `includes('/src/')` e `endsWith('.js')` limitam a transformação aos fontes `.js`.
- `return null` deixa os demais arquivos para os outros mecanismos do Vite.
- `transformWithEsbuild` transforma o conteúdo como JSX e usa o runtime automático.

Essa configuração permite manter o nome `UserProfileView.js` com JSX. Não configura HTTP de negócio.

## 5. Configurar os testes

Crie `babel.config.cjs`:
```javascript
module.exports = {
    presets: [
        ['@babel/preset-env', { targets: { node: 'current' } }],
        ['@babel/preset-react', { runtime: 'automatic' }],
    ],
};
```

`module.exports` exporta CommonJS, explicitado pela extensão `.cjs`. `presets` lista as transformações: `preset-env` considera `targets.node: 'current'`; `preset-react` interpreta JSX com runtime automático. Babel atende aos testes; Vite transforma a aplicação no navegador.

Crie `jest.config.cjs`:
```javascript
module.exports = {
    testEnvironment: 'jsdom',
    roots: ['<rootDir>/src'],
    clearMocks: true,
};
```

`testEnvironment: 'jsdom'` disponibiliza `window` e `document` simulados, sem abrir um navegador real. `roots` limita a descoberta a `src`, relativa a `<rootDir>`. `clearMocks` limpa históricos de mocks entre testes; não restaura toda substituição de função automaticamente. `babel-jest` transforma JavaScript e JSX conforme a configuração Babel. Jest encontra arquivos com sufixo `.test.js`.

## 6. Entender o fluxo MVVM

```text
main.jsx
  → UserProfilePage: cria gateway e ViewModel
    → UserView: observa estado e solicita fetchUser(userId)
      → UserViewModel: controla carregamento, erro e perfil
        → ApiUserGateway: executa GET e interpreta JSON
          → API externa
        ← perfil ou exceção
      ← estado observável atualizado em actions
    ← observer provoca nova renderização
```

| Elemento | Responsabilidade | Dependência |
|---|---|---|
| `UserModel` | Forma ilustrativa dos dados do usuário | Nenhuma |
| `UserGateway` | Operação esperada para obter um usuário | Nenhuma |
| `ApiUserGateway` | Transporte HTTP concreto | `fetch` |
| `UserViewModel` | Estado de apresentação e coordenação da busca | Gateway recebido no construtor |
| `UserView` | Exibição e disparo da busca pelo identificador | ViewModel recebido por propriedade |
| `UserProfilePage` | Composição das instâncias usadas pela tela | Gateway concreto e ViewModel |

O gateway é uma implementação de acesso a dados; não é uma quarta letra de MVVM nem um backend. Injetá-lo pelo construtor permite substituir o transporte nos testes sem mudar a View ou o ViewModel. Não há container de injeção de dependências.

## 7. Model: representação dos dados

Crie `src/Models/UserModel.js`:
```javascript
export class UserModel {
    id = "";
    name = "";
    email = "";
}
```

`UserModel` é uma classe exportada por nome. Cada instância teria `id`, `name` e `email`, inicialmente strings vazias. A classe ilustra a forma dos dados; não executa validação, persistência ou HTTP.

**O fluxo atual não instancia essa classe.** O gateway retorna o objeto JSON diretamente, e o ViewModel o armazena. Criar esse arquivo reproduz o repositório, mas não transforma automaticamente respostas em instâncias e não fornece tipagem estática. Os testes da View usam apenas `name` e `email`, suficientes para a apresentação.

## 8. Gateway: chamada HTTP isolada

Crie `src/Models/UserGateway.js`:
```javascript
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
```

### Cada classe, parâmetro e operação

- `UserGateway`: classe-base que descreve a operação esperada. JavaScript não a torna abstrata; chamá-la diretamente lança o erro definido no método.
- `fetchById(_userId)`: operação assíncrona da base. O prefixo `_` informa que esse parâmetro não é usado nessa implementação.
- `throw new Error(...)`: impede usar silenciosamente uma implementação inexistente. Não cria uma requisição.
- `ApiUserGateway extends UserGateway`: implementação concreta que sobrescreve `fetchById`.
- `userId`: identificador recebido do ViewModel.
- `response`: resposta HTTP devolvida por `await fetch(...)`, ainda sem o corpo interpretado.
- `response.ok`: verdadeiro para status entre 200 e 299.
- `if (!response.ok)`: converte falha HTTP em exceção de mensagem `Falha ao buscar usuário`.
- `response.json()`: lê e interpreta o corpo de forma assíncrona.
- `return await`: devolve o corpo interpretado ao chamador. Não converte para `UserModel`.

### A única chamada HTTP de negócio

```http
GET /api/users/42
```

A template literal usa `encodeURIComponent(userId)` para codificar o identificador como um segmento da URL relativa. Sem opções adicionais, `fetch(url)` usa GET; o código não define body, credenciais extras, tokens ou headers próprios. Não há POST, PUT ou DELETE.

O corpo usado pelo cenário positivo pode ser:

```json
{
  "id": "42",
  "name": "Andressa",
  "email": "andressa@example.com"
}
```

HTTP 404 ou 500 normalmente resolve a Promise de `fetch` com `ok: false`; por isso a verificação existe. Falha de rede pode rejeitar a Promise. JSON inválido pode rejeitar `response.json()`. Todos esses erros chegam ao `catch` do ViewModel.

A rota relativa `/api/users/42` é encaminhada pelo proxy do Vite para a API simulada em `127.0.0.1:3001`. Inicie esse processo conforme a seção 23 antes de testar no navegador. Os testes automatizados não abrem conexões de rede.

## 9. ViewModel: estado e coordenação

Crie `src/viewmodels/UserViewModel.js`:
```javascript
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
```

### Estado, construção e observabilidade

| Nome | Papel |
|---|---|
| `user` | Perfil atual; inicia `null` |
| `isLoading` | Busca em andamento; inicia `false` |
| `error` | Mensagem de apresentação; inicia `null` |
| `userGateway` | Dependência usada para buscar o perfil |
| `constructor(userGateway)` | Recebe a implementação e guarda sua referência |
| `makeAutoObservable` | Torna campos observáveis e infere actions para métodos compatíveis |
| `{ userGateway: false }` | Exclui a dependência da transformação observável |
| `this` | Instância atual do ViewModel |

### Método fetchUser, etapa por etapa

1. `fetchUser(userId)` recebe o identificador; o método é `async` e devolve uma Promise.
2. `this.isLoading = true` inicia o carregamento.
3. `this.error = null` limpa erro de uma tentativa anterior.
4. `await this.userGateway.fetchById(userId)` delega o acesso aos dados. O ViewModel não constrói URL nem interpreta HTTP.
5. `loadedUser` guarda o perfil devolvido pela dependência.
6. `runInAction(() => { this.user = loadedUser; })` atualiza o perfil dentro de uma action após a espera.
7. `catch (_err)` trata falhas sem expor o erro técnico na tela. `_err` recebe a exceção, mas não é utilizado.
8. Outra action limpa o perfil e publica `Falha ao carregar os dados do usuário.`.
9. `finally` sempre executa e encerra `isLoading` em uma action, tanto no sucesso quanto na falha.

### Por que runInAction é necessário

A action inferida para a chamada de `fetchUser` não se estende automaticamente à continuação depois de `await`. Alterar observáveis nessa continuação sem action causava avisos do MobX quando havia observadores. Os blocos `runInAction` corrigem a atualização assíncrona sem desabilitar o modo de proteção do MobX e sem suprimir mensagens.

Uma action agrupa alterações para a observação reativa; não é transação de banco de dados e não oferece rollback HTTP. A correção mantém o comportamento de apresentação e a arquitetura existentes.

## 10. View: observar e apresentar

Crie `src/views/UserProfileView.js`:
```jsx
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
```

### Composição em UserProfilePage

`UserProfilePage` recebe `userId` por desestruturação das propriedades. `new ApiUserGateway()` cria o transporte concreto. `new UserViewModel(...)` recebe esse gateway. `useMemo(..., [])` mantém essa instância durante as renderizações comuns da montagem atual, em vez de recriá-la a cada renderização. Não é singleton global; outra montagem da página cria suas próprias instâncias.

A variável `viewModel` guarda a instância retornada. `<UserView ... />` recebe o identificador e a instância por propriedades. A composição fica próxima da página, enquanto o componente testável recebe sua dependência pronta.

### Reatividade em UserView

`observer` vem de `mobx-react-lite`. Ele acompanha as leituras observáveis realizadas durante a renderização e provoca nova renderização quando necessário. Não cria uma busca HTTP por si só.

`useEffect` chama `viewModel.fetchUser(userId)` após a montagem e quando `userId` ou a referência de `viewModel` muda. O array `[userId, viewModel]` declara essas dependências. O método chamado trata suas falhas internamente.

Os retornos têm a seguinte prioridade:

1. `viewModel.isLoading`: apresenta `Carregando...`.
2. `viewModel.error`: apresenta `Erro: ...`.
3. Sem `viewModel.user`: devolve `null` e não apresenta conteúdo.
4. Com perfil: apresenta `name` em `h1` e `email` em `p`, na classe `user-profile`.

A View não sabe a URL da API nem interpreta respostas HTTP. A classe CSS foi preservada; este roteiro não adiciona CSS ou redesenha a tela.

## 11. Criar HTML e entrada React

Crie `index.html` na raiz:
```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Perfil do usuário</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

`lang` define idioma; `charset` preserva acentos; `viewport` define a área de exibição e `title` nomeia a aba. A `div` com `id="root"` é o ponto de montagem. O script `type="module"` carrega `/src/main.jsx` pelo Vite.

Crie `src/main.jsx`:
```jsx
import React from 'react';
import { createRoot } from 'react-dom/client';
import { UserProfilePage } from './views/UserProfileView';

const userId = new URLSearchParams(window.location.search).get('userId');

createRoot(document.getElementById('root')).render(
    userId ? <UserProfilePage userId={userId} /> : <p>Informe o parâmetro userId na URL.</p>
);
```

`window.location.search` fornece a query string. `new URLSearchParams(...)` interpreta seus parâmetros e `.get('userId')` devolve uma string ou `null`. A constante `userId` deste módulo guarda essa entrada.

`document.getElementById('root')` localiza o ponto de montagem; `createRoot` cria a raiz React; `.render(...)` monta a página. A expressão condicional apresenta `UserProfilePage` quando o identificador existe e não é vazio; caso contrário, mostra a instrução, sem montar a página nem buscar dados.

A entrada lê a URL ao carregar o módulo. Para testar outro identificador no navegador, altere a query string e recarregue; não há roteador que acompanhe mudanças da URL.

## 12. Testar o ViewModel isoladamente

Crie `src/viewmodels/UserViewModel.test.js`:
```javascript
import { UserViewModel } from "./UserViewModel";
import { autorun } from "mobx";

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
```

### Infraestrutura comum

`describe` agrupa cenários; `it` declara um teste; `expect` inicia uma asserção. Jest fornece essas funções globalmente. `jest.fn()` cria uma função simulada e registra suas chamadas. Cada teste cria seu próprio `gateway` e `viewModel`, sem executar `ApiUserGateway` ou HTTP.

O objeto gateway precisa ter `fetchById`; não precisa herdar da classe-base para ser usado pelo ViewModel. Isso é substituição por comportamento em JavaScript, não uma interface TypeScript.

### Regressão de actions: dois casos parametrizados

`it.each([false, true])` executa o mesmo cenário duas vezes. `shouldFail` é o booleano recebido; `%s` mostra esse valor no nome do caso.

- `false`: `fetchById` devolve uma Promise resolvida com nome e e-mail.
- `true`: `fetchById` devolve uma Promise rejeitada com `Error('offline')`.
- `observedStates` registra os estados vistos pela reação.
- `jest.spyOn(console, 'warn')` cria `warningSpy`, que registra avisos mantendo a implementação original; não silencia o console.
- `autorun` executa uma reação imediatamente e novamente quando as propriedades observadas mudam.
- A reação lê `user`, `error` e `isLoading`, guardando esses valores em um novo objeto por execução.
- `stopObserving` é a função de descarte devolvida por `autorun`.
- `await viewModel.fetchUser('1')` aguarda toda a operação do ViewModel.
- `observedStates.some(state => state.isLoading)` verifica se houve estado de carregamento observado; `state` é um registro local examinado pela função.
- O último registro, acessado por `length - 1`, deve conter o perfil ou erro esperado e carregamento encerrado.
- `toEqual` compara a estrutura dos objetos; `not.toHaveBeenCalled` exige que nenhum aviso tenha ocorrido.
- `finally` chama `stopObserving()` e `warningSpy.mockRestore()`, mesmo se uma asserção falhar, evitando vazamento de reações ou spies.

Esse cenário torna o estado realmente observado, condição necessária para reproduzir os avisos anteriores. Não muda a configuração global do MobX para esconder o problema.

### Sucesso do carregamento

O gateway usa `mockResolvedValue` com `id`, `name` e `email`. Depois de aguardar `fetchUser('1')`, o teste verifica o argumento enviado ao gateway, o nome guardado, ausência de erro e carregamento encerrado.

`toHaveBeenCalledWith` compara argumentos; `toBe` compara o valor esperado; `toBeNull` exige `null`. Verificar o nome não equivale a validar todos os campos de um contrato HTTP.

### Falha do carregamento

`mockRejectedValue(new Error())` simula uma falha da dependência. Depois da espera, o perfil deve ser `null`, a mensagem deve ser a mensagem pública do ViewModel e `isLoading` deve ser falso. O teste comprova tratamento da falha sem depender de uma mensagem técnica de rede.

## 13. Testar a View com o ViewModel real

Crie `src/views/UserProfileView.test.js` mantendo os comentários:
```jsx
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { UserView } from './UserProfileView';
import { UserViewModel } from '../viewmodels/UserViewModel';

const profile = { name: 'Andressa', email: 'andressa@example.com' };

// Testes para o componente UserView
// O teste verifica se o componente exibe corretamente o carregamento, o perfil do usuário e a mensagem de erro em caso de falha no carregamento.
// O teste também verifica se o componente carrega corretamente um novo usuário quando o identificador do usuário muda.
// Isso é importante para garantir que o componente seja reativo a mudanças nas props e atualize seu estado de acordo.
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

    // Teste para verificar se a mensagem de erro é exibida quando ocorre uma falha no carregamento dos dados do usuário
    // O teste simula uma falha no gateway, retornando uma Promise rejeitada, e verifica se a mensagem de erro é exibida corretamente na tela.
    // Isso é importante para garantir que o componente lide corretamente com erros e forneça feedback adequado ao usuário.
    it('exibe a mensagem de falha do carregamento', async () => {
        const gateway = { fetchById: jest.fn().mockRejectedValue(new Error('offline')) };

        render(<UserView userId="42" viewModel={new UserViewModel(gateway)} />);

        expect(await screen.findByText('Erro: Falha ao carregar os dados do usuário.')).toBeTruthy();
    });

    // Teste para verificar se o componente carrega corretamente um novo usuário quando o identificador do usuário muda
    // Isso é importante para garantir que o componente seja reativo a mudanças nas props e atualize seu estado de acordo.
    // O teste utiliza a função rerender do React Testing Library para simular a mudança do userId e verifica se o gateway é chamado com o novo identificador e se o perfil do novo usuário é exibido corretamente.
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
```

### Imports, valores e utilitários

| Nome | Finalidade |
|---|---|
| `render` | Monta o componente no DOM simulado, com a integração de teste do React |
| `screen` | Consulta elementos do documento de teste |
| `waitFor` | Repete uma asserção até passar ou atingir o limite da biblioteca |
| `profile` | Perfil inicial compartilhado como dado de entrada dos cenários |
| `gateway` | Dependência falsa que controla a busca sem HTTP |
| `viewModel` | Instância real do estado e da coordenação |
| `resolveUser` | Função que o teste usará para liberar uma Promise pendente |
| `resolve` | Argumento recebido pelo executor da Promise para resolvê-la |
| `nextProfile` | Perfil diferente usado para comprovar troca dos dados visíveis |
| `rerender` | Função devolvida por `render` para atualizar as propriedades da montagem existente |

`React` é mantido como import do projeto; com runtime automático não é usado explicitamente na transformação JSX. A Testing Library faz a limpeza automática das montagens entre testes neste ambiente.

### Teste 1: carregamento e perfil

`jest.fn(() => new Promise(...))` guarda `resolve` em `resolveUser` e deixa a resposta pendente. Após montar `UserView`, seu efeito chama o ViewModel e o indicador pode ser verificado antes da conclusão.

`getByText` procura imediatamente `Carregando...`. `resolveUser(profile)` libera a busca com o perfil inicial. `await findByRole('heading', { name: profile.name })` aguarda o `h1`; depois o e-mail é consultado e o argumento `'42'` enviado ao gateway é verificado.

`toBeTruthy` confirma que a consulta devolveu um elemento. As consultas `getBy` e `findBy` falham quando não encontram o elemento esperado; não dependem de um pacote extra de matchers neste projeto.

### Teste 2: erro apresentado

O gateway rejeita com `Error('offline')`. O ViewModel converte essa falha para sua mensagem pública. `await findByText` aguarda a View exibir `Erro: Falha ao carregar os dados do usuário.`. O teste comprova que a View lê o estado do ViewModel; não espera a mensagem técnica `offline` na tela.

### Teste 3: troca de identificador e de dados

`mockResolvedValueOnce(profile)` prepara a primeira chamada. `mockResolvedValueOnce(nextProfile)` prepara a segunda, com nome e e-mail diferentes. O teste monta o usuário `'42'`, aguarda seu título e chama `rerender` com `'43'`, preservando a mesma instância do ViewModel.

A mudança da propriedade provoca o efeito da View. `waitFor` aguarda a verificação `toHaveBeenLastCalledWith('43')`. O teste então exige o título e e-mail novos e a ausência dos dois dados antigos.

`queryByRole` e `queryByText` retornam `null` quando não encontram; por isso permitem asserções de ausência com `toBeNull`. Usar os mesmos dados nas duas respostas não provaria a substituição visual. Esse ponto foi corrigido no código e no teste reproduzido aqui.

### Diferença entre as consultas

- `getByText`: consulta imediata; retorna o elemento ou lança erro.
- `findByRole` e `findByText`: devolvem uma Promise e aguardam o elemento; use `await`.
- `queryByRole` e `queryByText`: permitem consultar ausência sem lançar erro por zero resultados.
- `waitFor`: aguarda uma condição expressa pela asserção; não é uma espera fixa.

Os testes da View usam ViewModel real e gateway falso. Não substituem o ViewModel por um objeto estático, portanto exercitam a observação do MobX. Mesmo assim, não validam a implementação HTTP do gateway concreto nem uma API remota.

## 14. Criar .gitignore

```gitignore
node_modules/
dist/
coverage/
```

Não versione essas saídas geradas. Preserve `package-lock.json` com o pacote para repetir instalações. Não é necessário copiar `node_modules` para outra máquina.

## 15. Executar e validar

Execute os comandos na pasta do novo projeto MVVM, onde está seu `package.json`.

```powershell
npm test -- --runInBand
```

O resultado esperado é **quatro suítes e quinze testes aprovados**, sem os avisos de action corrigidos. O caso parametrizado conta como dois testes. `--` encaminha argumentos ao Jest e `--runInBand` executa no processo principal.

Para executar por arquivo:

```powershell
npm test -- --runInBand src/viewmodels/UserViewModel.test.js
npm test -- --runInBand src/views/UserProfileView.test.js
```

Para acompanhar alterações ou gerar cobertura:

```powershell
npm test -- --watchAll
npm test -- --runInBand --coverage
```

Execute esses comandos separadamente; o modo watch permanece ativo até ser encerrado. Cobertura de linhas não garante ausência de defeitos.

Inicie o frontend:

```powershell
npm run dev
```

Abra o endereço informado pelo Vite com `?userId=42`, por exemplo `http://localhost:5173/?userId=42` se essa for a porta informada. Sem identificador, aparece a instrução de entrada. A porta pode mudar se estiver ocupada. Use `Ctrl+C` para encerrar.

Para demonstrar sucesso no navegador, inicie também `npm run mock:api` em outro terminal, conforme a seção 23. A API local contém dois cadastros fictícios e não usa serviços externos.

Na aba Network das ferramentas do navegador, distinga o GET do usuário das requisições do HTML e dos módulos Vite. O gateway é quem inicia o GET de negócio; a View não chama `fetch`.

Compile e visualize a saída:

```powershell
npm run build
npm run preview
```

`build` gera `dist/` e não roda os testes automaticamente. `preview` serve esse build localmente; abra a URL informada com o mesmo parâmetro. Nenhum desses comandos cria um backend ou executa deploy.

## 16. Comparar com o componente monolítico

| Responsabilidade | Exemplo monolítico | Exemplo MVVM |
|---|---|---|
| Estado | `useState` no componente | Campos observáveis do ViewModel |
| Buscar usuário | Função interna do efeito | `fetchUser` delegando ao gateway |
| Construir URL e interpretar HTTP | No componente | `ApiUserGateway` |
| Mensagem pública de erro | Mensagem da exceção | Mensagem definida pelo ViewModel |
| Apresentação | No mesmo componente | `UserView` |
| Compor dependências | Implícito | `UserProfilePage` |
| Simular dados no teste | Substituir `global.fetch` | Injetar gateway falso |

A apresentação de nome, e-mail e carregamento segue o layout existente. O exemplo MVVM usa mensagem pública padronizada de erro, já presente no projeto; não se deve afirmar equivalência literal das mensagens com o monolítico.

## 17. Limites restantes e alcance da aula

As atualizações assíncronas fora de actions e a falta de verificação de dados diferentes no teste de troca foram corrigidas. O código não desabilita a proteção do MobX nem remove comentários.

Ainda existem limites que os testes não cobrem: cancelamento ao desmontar, respostas fora de ordem em buscas sobrepostas, validação do JSON, contrato HTTP real e isolamento de usuários por autenticação. Este roteiro reproduz o fluxo existente, não deve ser apresentado como solução completa desses assuntos. `runInAction` não cancela requisições nem resolve concorrência entre chamadas. A API local simulada permite a aula; para dados externos, ainda é necessária uma integração real.

## 18. Sequência sugerida para a aula

1. Mostre a responsabilidade concentrada no componente original e desenhe o fluxo MVVM.
2. Crie pastas, pacote, dependências e configurações.
3. Escreva `UserModel` e esclareça que é ilustrativo e não instanciado no fluxo.
4. Escreva o contrato de comportamento do gateway e sua implementação HTTP.
5. Escreva o ViewModel, explicando cada estado e a injeção do gateway.
6. Explique `await` e adicione `runInAction` às atualizações da continuação assíncrona.
7. Escreva a View observada e a composição da página.
8. Conecte HTML e entrada React.
9. Escreva os testes do ViewModel e rode essa suíte.
10. Escreva os testes da View, incluindo perfis diferentes na troca de identificador.
11. Execute os quinze testes e o build.
12. Abra a página, observe Network e explique a API local simulada e os limites restantes.

Para demonstrar regressão, em uma cópia de aula altere temporariamente um e-mail esperado e observe a falha. Restaure antes de concluir; não use `Skip` ou supressão de avisos para deixar a suíte verde.

## 19. Problemas comuns

| Sintoma | Como investigar |
|---|---|
| `npm` não reconhecido | Instalação Node.js, PATH e reinício do terminal |
| PowerShell bloqueia `npm.ps1` | Use `npm.cmd` sem alterar políticas globais |
| Pacote ou script não encontrado | Confira a pasta atual e rode a instalação |
| Erro de parsing do pacote | JSON válido, sem comentários e UTF-8 sem BOM |
| JSX não reconhecido no build | Confira Vite e o tratamento de `.js` com JSX |
| JSX não reconhecido no Jest | Confira Babel, presets e `babel-jest` |
| `document is not defined` | Confira ambiente jsdom e seu pacote |
| Import funciona no Windows e falha em outro sistema | Confira `Models` e demais maiúsculas nos caminhos |
| Alteração observável após `await` gera aviso | Confira os blocos `runInAction`; não silencie o MobX |
| Tela não reage ao ViewModel | Confira `observer` e os campos tornados observáveis |
| Teste assíncrono encerra antes da atualização | Use `await` no método e nas consultas `findBy` |
| Tela mostra a instrução | Inclua `?userId=42` no endereço |
| Navegador mostra erro de rede ou CORS | Verifique a API e sua origem; o Vite não é o backend |
| Testes passam sem API disponível | Os gateways são simulados; não há HTTP real nos testes |

Não há scripts de lint ou typecheck neste projeto JavaScript. Não anuncie essas verificações como aprovadas. Não há suíte de integração nem pipeline Bitbucket neste fluxo. Se uma suíte de integração for adicionada no futuro, sua execução deverá ocorrer na pipeline manual independente prevista para o projeto, sem incluí-la em push, PR ou deploy.

## 20. Checklist de reprodução

- [ ] Node.js e npm disponíveis.
- [ ] Pasta MVVM independente criada.
- [ ] Pacotes instalados e lockfile disponível.
- [ ] Nomes de arquivos e imports conferidos.
- [ ] Gateway injetado no ViewModel.
- [ ] Alterações após `await` dentro de actions.
- [ ] View envolvida por `observer`.
- [ ] Comentários dos testes preservados.
- [ ] Dois perfis distintos no teste de troca.
- [ ] Quinze testes aprovados, sem avisos de action.
- [ ] Build aprovado.
- [ ] Diferença entre gateway falso e serviço HTTP real explicada.

## 21. Material de apresentação: onde está o ganho do MVVM

### Mensagem central para apresentar à turma

> Neste exemplo, MVVM permite testar a coordenação do carregamento sem montar componentes e sem substituir funções globais. O transporte HTTP fica isolado no gateway. As decisões de apresentação continuam na View. O ganho comprovado é a separação das responsabilidades e das dependências substituíveis; não foi comprovada redução global de complexidade ou do número de dependências.

O componente original é pequeno e já possui três testes aprovados. Portanto, evite dizer que ele é impossível de testar ou que suas métricas são necessariamente altas. A dificuldade demonstrável é isolar o estado e o tratamento de falhas, pois a função de busca está dentro de um efeito React e acessa diretamente `fetch`.

### 21.1. Onde as responsabilidades se concentram no monolítico

Abra `user-profile-original/src/UserProfile.js` e destaque, nesta ordem:

| Trecho exato | Responsabilidade concentrada | Consequência para manutenção e teste |
|---|---|---|
| `useState(null)`, `useState(false)` e `useState(null)` | Estado de perfil, carregamento e erro | Para observar essas mudanças, os testes atuais montam o componente e consultam o DOM |
| `useEffect(..., [userId])` | Ciclo de vida e disparo da busca | A operação começa por montagem ou mudança de propriedade, não por um objeto de coordenação independente |
| `const fetchUserData = async () => ...` | Coordenação da operação dentro do efeito | A função não é exportada e não pode ser chamada diretamente pelos testes atuais |
| ``fetch(`https://api.exemplo.com/users/${userId}`)`` | Dependência global, endereço e transporte HTTP | O teste precisa substituir `global.fetch` para controlar a resposta |
| `if (!response.ok) throw new Error(...)` | Interpretação de sucesso HTTP | Uma mudança de transporte ou política HTTP exige editar o componente |
| `await response.json()` | Formato de leitura do corpo | O mock do componente precisa conhecer `ok` e `json`, detalhes do transporte |
| `setUser(data)` | Transição para perfil recebido | A mesma função que acessa a rede atualiza a apresentação |
| `setError(err.message)` | Exposição de mensagem técnica na apresentação | O texto visível depende da mensagem produzida pelo erro capturado |
| `finally { setIsLoading(false); }` | Encerramento do estado de busca | O teste de coordenação precisa esperar o fluxo assíncrono por meio do componente |
| `if (isLoading)`, `if (error)`, `if (!user)` | Escolha do estado visual | As decisões de apresentação ficam no mesmo arquivo que HTTP e coordenação |

São motivos diferentes para editar o mesmo componente: endpoint, formato HTTP, estado, mensagem e marcação. Esse é o argumento de concentração de responsabilidades. Os hooks, sozinhos, não são um defeito; é a combinação dessas responsabilidades que importa para a comparação.

### 21.2. Onde cada responsabilidade foi colocada no MVVM

| Responsabilidade do monolítico | Local no MVVM | Evidência no código | Limite da melhoria |
|---|---|---|---|
| Estado de apresentação | `src/viewmodels/UserViewModel.js` | Campos `user`, `isLoading`, `error` | O estado passa a depender do MobX |
| Coordenar carregamento | `UserViewModel.fetchUser` | Início, limpeza do erro, busca, tratamento e encerramento | Continua assíncrono e ainda precisa ser testado |
| Substituir acesso a dados | Construtor de `UserViewModel` | `constructor(userGateway)` | Contrato comportamental JavaScript, sem validação estática de interface |
| Definir URL e executar HTTP | `src/Models/UserGateway.js` | `ApiUserGateway.fetchById` | A rota local fica no gateway; o proxy aponta para a API simulada |
| Verificar HTTP e ler JSON | `ApiUserGateway.fetchById` | `response.ok` e `response.json()` | Há testes unitários do gateway com fetch simulado; não comprovam uma API remota |
| Definir mensagem pública | `UserViewModel.fetchUser` | Mensagem fixa no `catch` | Comportamento de mensagem diferente do monolítico, que usa `err.message` |
| Renderizar estados | `src/views/UserProfileView.js` | `UserView` e seus três retornos condicionais | As decisões de renderização não desapareceram |
| Instanciar dependências | `UserProfilePage` | `new UserViewModel(new ApiUserGateway())` | A composição conhece classes concretas |
| Reagir ao estado | `observer` envolvendo `UserView` | Leituras de `viewModel.*` | Introduz dependência de `mobx-react-lite` |

**Importante:** o arquivo `UserProfileView.js` contém tanto a composição quanto a View. `UserView` recebe o ViewModel; `UserProfilePage` conhece sua implementação e o gateway concreto. Não diga que o arquivo inteiro desconhece essas dependências.

### 21.3. Comparação dos testes: mostre o trabalho necessário

No monolítico, abra `user-profile-original/src/UserProfile.test.js` e destaque:

```javascript
const originalFetch = global.fetch;

afterEach(() => {
    global.fetch = originalFetch;
});
```

O teste altera uma dependência global e precisa restaurá-la. Depois destaque o mock HTTP:

```javascript
resolveResponse({
    ok: true,
    json: async () => ({ name: 'Andressa', email: 'andressa@example.com' }),
});
```

Mesmo que a intenção seja verificar a apresentação do usuário, o teste conhece o formato da resposta HTTP. A função interna `fetchUserData` não pode ser instanciada ou chamada isoladamente pelo teste. O cenário atual monta React e usa o DOM simulado para observar o resultado.

No MVVM, abra o teste de sucesso em `src/viewmodels/UserViewModel.test.js`:

```javascript
const gateway = {
    fetchById: jest.fn().mockResolvedValue({
        id: '1',
        name: 'Andressa Atelli',
        email: 'andressa@email.com',
    }),
};

const viewModel = new UserViewModel(gateway);
await viewModel.fetchUser('1');

expect(viewModel.user.name).toBe('Andressa Atelli');
expect(viewModel.error).toBeNull();
expect(viewModel.isLoading).toBe(false);
```

Esse recorte ilustra o cenário já existente. Ele testa a coordenação sem `render`, `screen`, hooks ou substituição de `global.fetch`. O fake devolve um usuário, não um objeto com `ok` e `json`. É esse ponto de substituição que torna o teste mais isolado.

A configuração geral do Jest ainda usa jsdom para atender também aos testes da View. Portanto, o exemplo comprova que esse teste do ViewModel **não utiliza DOM**, não que a suíte foi executada com ambiente Node puro.

| Pergunta para a turma | Monolítico atual | MVVM atual |
|---|---|---|
| Como disparar a coordenação nos testes? | Montar o componente | Chamar `viewModel.fetchUser(id)` |
| Onde controlar a resposta? | Substituir `global.fetch` | Injetar um objeto `gateway` |
| O teste de coordenação conhece HTTP? | Sim: `ok`, `json` e URL | Não: conhece `fetchById` e o usuário |
| Como observar sucesso e falha? | Consultar elementos no DOM | Verificar campos do ViewModel |
| Ainda precisamos testar a interface? | Sim | Sim: `UserProfileView.test.js` |
| O HTTP concreto está coberto por esses testes? | O componente verifica URL e resposta simulada | Não pelos testes do ViewModel e da View; o gateway concreto não é chamado |

As consultas DOM do monolítico são legítimas e úteis para testar um componente. A diferença é conseguir testar separadamente a coordenação no MVVM. Mais arquivos ou mais testes não são, isoladamente, prova de qualidade, menor tempo ou maior cobertura.

### 21.4. Acoplamento eferente: o que é possível afirmar neste código

Antes de apresentar um índice, defina a unidade e o critério. Contar dependências externas a um módulo por imports é diferente de contar APIs globais, tipos, serviços ou dependências de um pacote inteiro. Não some hooks do mesmo módulo como se fossem módulos distintos.

**Convenção verificável desta comparação:** uma dependência estática por origem distinta de `import`, por arquivo de produção. A contagem foi obtida lendo as declarações de import pela árvore sintática Babel já disponível no projeto.

| Arquivo | Origens distintas de import | Contagem |
|---|---|---:|
| `user-profile-original/src/UserProfile.js` | `react` | 1 |
| `src/views/UserProfileView.js` | `react`, `mobx-react-lite`, `../viewmodels/UserViewModel`, `../Models/UserGateway` | 4 |
| `src/viewmodels/UserViewModel.js` | `mobx` | 1 |
| `src/Models/UserGateway.js` | Nenhuma | 0 |

Essa contagem **não sustenta a afirmação de que o monolítico tem alto índice de acoplamento eferente ou que MVVM o reduziu**. O monolítico usa `fetch` como global, sem import, e essa dependência fica invisível nessa métrica. O gateway concreto também usa `fetch` sem import. Além disso, `UserViewModel` depende do objeto recebido no construtor, embora não importe sua classe.

O destaque correto é a **natureza e a localização das dependências**:

- No monolítico, a interface conhece diretamente URL, resposta HTTP, leitura de JSON e mensagem técnica.
- No MVVM, `UserView` consulta estado e solicita uma operação ao ViewModel.
- O ViewModel depende do comportamento `fetchById`, recebido por parâmetro; o teste o substitui localmente.
- O gateway concreto mantém a dependência HTTP.
- A composição mantém o conhecimento de classes concretas.

Frase adequada para apresentar: “Reduzimos o conhecimento de transporte exigido para testar a coordenação e para renderizar o perfil. Não demonstramos redução do número total de dependências.” Não apresente porcentagem de redução de acoplamento sem definir e medir outra métrica apropriada.

### 21.5. Complexidade ciclomática: localizar as decisões

Para esta comparação didática, usamos **1 + número de `if` + número de `catch`, por função**, sem incluir os corpos das funções aninhadas na contagem da função externa. A leitura foi feita por AST com `@babel/parser`, já instalado como dependência das ferramentas. Não é resultado de ESLint, SonarQube ou um índice certificado por outra ferramenta. Outras convenções podem tratar exceções de maneira diferente.

Nos métodos analisados não há loops, `switch` ou operadores lógicos de controle adicionais. `try`, `finally`, `await` e atribuições não acrescentam decisões nessa convenção. Não some todas as linhas `if` de um arquivo e apresente o resultado como complexidade de uma única função.

| Função | Decisões locais | Complexidade pela convenção |
|---|---|---:|
| Monolítico: `UserProfileOriginal` | Três `if` de apresentação | 4 |
| Monolítico: `fetchUserData` | Um `if (!response.ok)` e um `catch` | 3 |
| MVVM: `UserView` | Os mesmos três `if` de apresentação | 4 |
| MVVM: `UserViewModel.fetchUser` | Um `catch` | 2 |
| MVVM: `ApiUserGateway.fetchById` | Um `if (!response.ok)` | 2 |
| MVVM: `UserProfilePage` | Nenhuma | 1 |

Os callbacks de efeito e de `runInAction` não contêm decisões próprias nesse critério; cada um tem base 1. Construtores e o método-base do gateway também não acrescentam decisões locais. As tabelas se restringem ao fluxo de produção comparado, sem testes, configurações e entrada da aplicação.

**Conclusões sustentadas:**

- A complexidade de apresentação permanece 4 na View.
- A função de busca original combina a decisão HTTP e o tratamento de falha, com valor 3.
- O MVVM distribui essas duas decisões entre gateway e coordenação, com valor 2 em cada método.
- As cinco decisões relevantes continuam existindo: três de apresentação, uma de HTTP e uma de tratamento de erro.
- Não houve eliminação de decisões nem redução do máximo observado, que continua 4.
- Somar as bases das novas funções pode elevar a soma bruta. Isso não significa automaticamente que o comportamento ficou mais complexo, assim como dividir arquivos não prova melhoria.

Caso a convenção exclua `catch`, a busca original teria 2, o método de coordenação teria 1 e o gateway teria 2; a View continuaria com 4. Por isso é necessário informar a regra usada.

Não há base neste exemplo pequeno para chamar os valores de “altos” sem um limiar externo definido. O ganho está em cada decisão ter um local e uma responsabilidade mais específicos, permitindo testes separados. Complexidade ciclomática não mede, sozinha, acoplamento, dificuldade de configuração de testes ou esforço cognitivo.

### 21.6. Roteiro de demonstração em sala

1. Abra o monolítico e destaque `fetch`, URL, `response.ok`, JSON, estados e JSX no mesmo arquivo.
2. Pergunte: “Como testar o encerramento do carregamento sem montar esse componente?” Mostre que `fetchUserData` está dentro do efeito.
3. Abra o teste e destaque a troca/restauração de `global.fetch` e o mock com `ok` e `json`.
4. Abra o gateway MVVM e mostre para onde foram a URL, a condição HTTP e o JSON.
5. Abra o ViewModel e destaque a dependência recebida no construtor e o método público `fetchUser`.
6. Abra seu teste unitário e mostre a chamada direta, o gateway falso local e as asserções de estado.
7. Abra a View observada e mostre que os três `if` de apresentação continuam necessários.
8. Mostre as tabelas de métricas, explicando por que não se deve alegar diminuição global de complexidade ou de imports.
9. Execute as duas suítes para mostrar que ambos são testáveis e que o MVVM acrescenta uma fronteira útil para isolamento.

```powershell
# Na raiz: testes da coordenação e da View MVVM
npm test -- --runInBand

# Ainda na raiz: testes do componente monolítico
npm --prefix user-profile-original test -- --runInBand
```

Os testes de View e os testes unitários do ViewModel são executados localmente. Não são testes contra integração externa, nem criam ou alteram pipeline de integração.

### 21.7. Mudanças hipotéticas para discutir, sem implementá-las

| Mudança proposta à turma | Impacto esperado no monolítico | Local esperado no MVVM |
|---|---|---|
| Mudar o endpoint | Editar o componente | Editar o gateway concreto |
| Ler um envelope JSON diferente | Editar a busca dentro do componente | Adaptar a leitura no gateway |
| Alterar a mensagem pública de falha | Editar o componente | Editar o ViewModel e seu teste |
| Alterar a marcação do perfil | Editar o componente | Editar a View e seus testes |
| Simular outra fonte de usuários no teste | Substituir a função global utilizada | Injetar outro objeto com `fetchById` |

São exemplos de localização provável da mudança, não medições de produtividade. Se o formato consumido pela apresentação também mudar, ViewModel e View podem precisar de ajustes; separar responsabilidades não elimina dependências do contrato.

### 21.8. O que esta comparação não demonstra

Não foram medidos ganho de performance, tempo de execução dos testes, produtividade, redução de bugs ou cobertura comparável. As suítes têm cenários diferentes: 15 testes contra 3 não prova superioridade de cobertura. O MVVM introduz bibliotecas e mais elementos, mantém limites de concorrência/cancelamento e agora possui testes unitários do gateway e da API simulada, sem rede. O monolítico mantém o endereço ilustrativo; o MVVM usa uma API local com dados fictícios.

## 22. Testar manualmente o MVVM no navegador

### Iniciar a aplicação

Na pasta principal do projeto MVVM, onde está o `package.json`, abra um terminal e execute:

```powershell
npm run dev
```

Mantenha esse terminal aberto. Acesse o endereço informado pelo Vite, normalmente `http://localhost:5173/`. Se a porta estiver ocupada, use a porta efetivamente indicada no terminal.

Se as dependências ainda não estiverem instaladas, execute `npm ci` antes de iniciar; esse comando usa o `package-lock.json` fornecido com o projeto.

### Cenários de verificação

| Ação | Resultado esperado |
|---|---|
| Abrir a página sem parâmetros | Aparece “Informe o parâmetro userId na URL.” e nenhuma busca de usuário é iniciada |
| Abrir `http://localhost:5173/?userId=42` | O sistema inicia a busca e apresenta carregamento enquanto aguarda |
| Receber uma resposta válida de sucesso da API | Aparecem nome e e-mail do usuário |
| Receber uma falha da API ou da rede | Aparece “Erro: Falha ao carregar os dados do usuário.” |
| Alterar para `?userId=43` e recarregar | Uma nova consulta é realizada para o identificador 43 |

O carregamento pode ser rápido demais para ser percebido. Use a simulação de conexão lenta descrita abaixo para observá-lo. Alterar a URL e recarregar remonta a aplicação; essa verificação manual não substitui o teste automatizado de mudança de propriedade na mesma montagem.

### API local para demonstração

Antes de abrir o frontend, execute `npm run mock:api` em outro terminal na raiz. A seção 23 contém a implementação completa, os dois cadastros fictícios e os cenários de erro. O gateway consulta `/api/users/{id}` na mesma origem do frontend; Vite encaminha a consulta para `http://127.0.0.1:3001`, sem exigir CORS no navegador.

### Acompanhar a requisição pelo navegador

1. Pressione **F12** e abra **Network/Rede**.
2. Recarregue a página com `?userId=42`.
3. Procure a requisição cujo endereço termina em `users/42`.
4. Confira o método GET, a URL, o status HTTP e o corpo da resposta, quando disponível.
5. Abra **Console** se precisar investigar erros de rede ou CORS.

Diferencie essa requisição das chamadas que carregam o HTML e os módulos JavaScript do Vite. Uma falha ao carregar os arquivos do frontend impede a aplicação de iniciar e não é o mesmo cenário de uma falha da API após a montagem.

### Observar o carregamento e a falha de rede

Para observar o carregamento, escolha uma conexão lenta na aba Network e recarregue a página. A duração do indicador dependerá do tempo até a resposta ou falha.

Para investigar uma falha de rede, a opção **Offline** pode ser usada nas ferramentas do navegador. Porém, recarregar toda a página nesse modo também pode impedir o carregamento do próprio frontend, sem chegar ao tratamento de erro do ViewModel. Para exercitar especificamente esse tratamento, prefira bloquear apenas a requisição da API, caso o navegador ofereça esse recurso, mantendo o servidor Vite acessível, e então recarregue.

Depois da verificação, desative o bloqueio e restaure a conexão normal. Não interprete uma página de erro do navegador como evidência de que a mensagem de erro da aplicação foi exibida.

### Encerrar

No terminal que está executando Vite, pressione **Ctrl+C**.

## 23. API local simulada: demonstrar um cadastro no navegador

Esta etapa complementa a criação do projeto das seções anteriores. Ela simula **cadastros já existentes**, consultados por GET. Não implementa formulário, criação, edição ou persistência de usuários. Os dados são fictícios e ficam definidos no código do servidor. Não há dependência adicional para instalar: usa `node:http`, incluído no Node.js.

### 23.1. Criar os arquivos do simulador

Na raiz da nova pasta usada para reproduzir a aula:

```powershell
mkdir mock-api
```

Crie `mock-api/server.cjs`:
```javascript
const { createServer } = require('node:http');

const users = new Map([
    ['42', { id: '42', name: 'Andressa', email: 'andressa@example.com' }],
    ['43', { id: '43', name: 'Bruno', email: 'bruno@example.com' }],
]);

function handleRequest(request, response) {
    response.setHeader('Content-Type', 'application/json; charset=utf-8');
    response.setHeader('Cache-Control', 'no-store');

    if (request.method !== 'GET') {
        response.setHeader('Allow', 'GET');
        response.writeHead(405);
        response.end(JSON.stringify({ message: 'Método não permitido.' }));
        return;
    }

    const requestedPath = new URL(request.url, 'http://localhost').pathname;
    const userRoute = /^\/api\/users\/([^/]+)$/.exec(requestedPath);
    const user = userRoute ? users.get(userRoute[1]) : undefined;

    if (!user) {
        response.writeHead(404);
        response.end(JSON.stringify({ message: 'Recurso não encontrado.' }));
        return;
    }

    response.writeHead(200);
    response.end(JSON.stringify(user));
}

if (require.main === module) {
    const server = createServer(handleRequest);
    server.on('error', error => {
        console.error(`Não foi possível iniciar a API simulada: ${error.message}`);
        process.exitCode = 1;
    });
    server.listen(3001, '127.0.0.1', () => {
        console.log('API simulada em http://127.0.0.1:3001/api/users/42');
    });
}

module.exports = { handleRequest };
```

- `createServer`: função nativa que cria um servidor HTTP.
- `users`: Map dos dois perfis fictícios. As chaves são os identificadores e os valores são os objetos devolvidos.
- `handleRequest(request, response)`: atende uma requisição; `request.method` e `request.url` são suas entradas.
- `setHeader`: define JSON UTF-8 e desabilita cache para a demonstração.
- Métodos diferentes de GET recebem 405 e `Allow: GET`; o simulador não recebe nem grava cadastro.
- `requestedPath`: caminho extraído da URL com uma base fixa, sem depender de um Host enviado pelo cliente.
- `userRoute`: resultado da expressão que aceita apenas `/api/users/` seguido de um segmento.
- `user`: perfil localizado no Map; ausente significa 404.
- `writeHead`: define status HTTP; `end`: envia o corpo serializado por `JSON.stringify` e encerra a resposta.
- `require.main === module`: só inicia o servidor quando executado diretamente, permitindo importar o handler nos testes sem abrir porta.
- `server`: instância HTTP; o listener de erro informa falha de inicialização, como porta ocupada.
- `listen`: usa porta 3001 e endereço de loopback, acessível apenas localmente.
- `module.exports`: disponibiliza o handler para testes unitários.

O arquivo usa `.cjs` para executar diretamente no Node em CommonJS. Não carrega React, Babel ou Vite.

### 23.2. Conectar o frontend

O `package.json` da seção 3 já inclui o comando:

```json
"mock:api": "node mock-api/server.cjs"
```

Ele é uma entrada de `scripts`, não um arquivo JSON completo. A seção 4 já mostra a configuração completa do proxy para desenvolvimento e preview. A seção 8 mostra o gateway atualizado com `/api/users/${encodeURIComponent(userId)}`.

O navegador solicita a rota na origem do próprio frontend. Vite encaminha apenas as rotas `/api` para `http://127.0.0.1:3001`. O mesmo proxy foi definido para `npm run preview`. O build estático, publicado sem Vite, precisará de um backend ou proxy equivalente para essa rota; o simulador é destinado à demonstração local.

### 23.3. Iniciar a demonstração

**Terminal 1, na raiz MVVM:**

```powershell
npm run mock:api
```

Aguarde a mensagem de que a API está ouvindo em `http://127.0.0.1:3001/api/users/42`.

**Terminal 2, também na raiz MVVM:**

```powershell
npm run dev
```

Abra a URL exibida pelo Vite. Se a porta for 5173:

| URL do frontend | Resultado |
|---|---|
| `http://localhost:5173/` | Instrução para informar userId |
| `http://localhost:5173/?userId=42` | Andressa e andressa@example.com |
| `http://localhost:5173/?userId=43` | Bruno e bruno@example.com |
| `http://localhost:5173/?userId=999` | Mensagem de erro do ViewModel; API responde 404 |

Para visualizar somente o JSON, abra `http://127.0.0.1:3001/api/users/42` diretamente. Isso mostra a API, sem a tela React. Para trocar o perfil na tela, altere a query string e recarregue.

Na aba Network, procure `/api/users/42`. O navegador vê a origem do Vite; o destino 3001 é usado internamente pelo proxy. Para observar carregamento, simule conexão lenta. Para demonstrar indisponibilidade, encerre o Terminal 1 e recarregue a tela mantendo o Vite ativo: a falha será tratada pelo ViewModel. Depois reinicie a API.

Se a porta 3001 estiver ocupada, encerre a instância anterior desse simulador ou ajuste a porta do servidor e os dois destinos do proxy de forma consistente. Não encerre processos desconhecidos.

Encerre ambos os processos com `Ctrl+C`, em seus respectivos terminais.

### 23.4. Testes unitários do gateway

Crie `src/Models/UserGateway.test.js`:
```javascript
import { ApiUserGateway } from './UserGateway';

const originalFetch = global.fetch;

afterEach(() => {
    global.fetch = originalFetch;
});

describe('ApiUserGateway', () => {
    it('consulta a API local e devolve o perfil', async () => {
        const profile = { id: '42', name: 'Andressa', email: 'andressa@example.com' };
        global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => profile });

        expect(await new ApiUserGateway().fetchById('42')).toEqual(profile);
        expect(global.fetch).toHaveBeenCalledWith('/api/users/42');
    });

    it('codifica o identificador como um único segmento da URL', async () => {
        global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({}) });

        await new ApiUserGateway().fetchById('42/43?admin=true');

        expect(global.fetch).toHaveBeenCalledWith('/api/users/42%2F43%3Fadmin%3Dtrue');
    });

    it('rejeita uma resposta HTTP sem sucesso', async () => {
        global.fetch = jest.fn().mockResolvedValue({ ok: false });

        await expect(new ApiUserGateway().fetchById('999')).rejects.toThrow('Falha ao buscar usuário');
    });
});
```

`originalFetch` guarda a referência anterior; `afterEach` a restaura. O primeiro teste verifica URL e perfil interpretado, o segundo impede que caracteres como `/` e `?` alterem o significado do segmento do identificador e o terceiro verifica a rejeição por HTTP sem sucesso. `mockResolvedValue` simula a resposta: nenhum teste abre uma conexão HTTP. Esses testes verificam o gateway concreto em isolamento, complementando os testes que o substituem por um fake no ViewModel.

### 23.5. Testes unitários do simulador

Crie `src/Models/MockApi.test.js`:
```javascript
/** @jest-environment node */
const { handleRequest } = require('../../mock-api/server.cjs');

function simulateRequest(method, url) {
    const response = {
        setHeader: jest.fn(),
        writeHead: jest.fn(),
        end: jest.fn(),
    };

    handleRequest({ method, url }, response);

    return response;
}

describe('API simulada sem servidor ou rede real', () => {
    it.each([
        ['42', 'Andressa', 'andressa@example.com'],
        ['43', 'Bruno', 'bruno@example.com'],
    ])('devolve o cadastro fictício %s', (userId, name, email) => {
        const response = simulateRequest('GET', `/api/users/${userId}`);

        expect(response.writeHead).toHaveBeenCalledWith(200);
        expect(JSON.parse(response.end.mock.calls[0][0])).toEqual({ id: userId, name, email });
    });

    it.each(['/api/users/999', '/outra-rota'])('retorna 404 para %s', url => {
        const response = simulateRequest('GET', url);

        expect(response.writeHead).toHaveBeenCalledWith(404);
    });

    it('não permite alterar os dados fictícios', () => {
        const response = simulateRequest('POST', '/api/users/42');

        expect(response.writeHead).toHaveBeenCalledWith(405);
        expect(response.setHeader).toHaveBeenCalledWith('Allow', 'GET');
    });
});
```

A anotação `@jest-environment node` seleciona Node para esse arquivo. `simulateRequest` cria uma resposta falsa, chama o handler diretamente e devolve os mocks para asserções. Não inicia servidor, não ocupa porta e não usa rede.

O primeiro `it.each` verifica os dois perfis e seus campos; o segundo verifica usuário ausente e rota desconhecida; o último verifica a recusa de POST. `JSON.parse` interpreta o corpo enviado ao mock de `end`. Os testes parametrizados totalizam cinco casos do handler.

Execute tudo na raiz:

```powershell
npm test -- --runInBand
npm run build
```

Resultado esperado: **quatro suítes e quinze testes aprovados**. O monolítico permanece separado com seus três testes. Nenhuma pipeline ou suíte de integração foi adicionada; os testes novos são unitários e a execução no navegador é uma demonstração manual.

### 23.6. Resolver ERR_CONNECTION_REFUSED ao abrir a API

Se aparecer **Failed to Load Page — ERR_CONNECTION_REFUSED (-102)** ao acessar `http://127.0.0.1:3001/api/users/42`, o navegador não conseguiu se conectar ao servidor nessa porta. Na ocorrência verificada durante a preparação da aula, a API simulada não estava em execução. Após iniciá-la, a consulta respondeu com **HTTP 200** e o cadastro fictício de Andressa.

Na raiz do projeto MVVM, abra um terminal e execute:

```powershell
npm run mock:api
```

Aguarde a mensagem:

```text
API simulada em http://127.0.0.1:3001/api/users/42
```

Mantenha esse processo ativo. Em **outro terminal**, também na raiz, inicie o frontend, caso ainda não esteja em execução:

```powershell
npm run dev
```

Não inicie uma segunda instância se o respectivo servidor já estiver ativo. Use o endereço efetivamente informado pelo Vite; nos exemplos abaixo a porta do frontend é 5173.

- **API, somente JSON:** `http://127.0.0.1:3001/api/users/42`
- **Tela MVVM:** `http://localhost:5173/?userId=42`

A resposta esperada da API é:

```json
{
  "id": "42",
  "name": "Andressa",
  "email": "andressa@example.com"
}
```

Para conferir pelo PowerShell, em um terceiro terminal:

```powershell
$apiResponse = Invoke-WebRequest -Uri 'http://127.0.0.1:3001/api/users/42' -UseBasicParsing
$apiResponse.StatusCode
$apiResponse.Content
```

O status esperado é `200`. Essa é uma conferência manual da API local, não uma execução da suíte de integração.

Ao fechar os terminais, encerrar os processos ou reiniciar o ambiente, será necessário iniciar novamente a API e o frontend. Os comandos de testes e build não deixam esses servidores ativos. Se o erro persistir, confira a saída do terminal da API, a porta configurada e se o navegador está na mesma máquina: `127.0.0.1` sempre aponta para a máquina onde o navegador está sendo executado.

### 23.7. Demonstrar a mensagem de erro na tela

Com a API simulada e o frontend em execução, abra um identificador que não existe no cadastro fictício:

```text
http://localhost:5173/?userId=999
```

Use a porta informada pelo Vite se ela for diferente de 5173. A API responde **HTTP 404**, o gateway rejeita a consulta e o ViewModel define a mensagem apresentada pela View:

> Erro: Falha ao carregar os dados do usuário.

Para comparar os cenários na aula:

| Parâmetro na URL do frontend | Resultado esperado |
|---|---|
| `?userId=42` | Perfil de Andressa |
| `?userId=43` | Perfil de Bruno |
| `?userId=999` | Mensagem de erro do MVVM |

Use a URL do frontend para demonstrar a mensagem visual. Abrir diretamente `http://127.0.0.1:3001/api/users/999` mostra apenas o JSON de erro da API, sem a interface React. O cenário de usuário inexistente não exige desligar a API nem o frontend.
