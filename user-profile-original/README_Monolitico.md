# Aula prática: perfil de usuário em um componente React monolítico

Este roteiro permite refazer o projeto independente do zero, escrever o componente, compreender o HTTP e executar seus três testes. Use uma pasta nova para acompanhar a aula; não sobrescreva a aplicação principal.

**Distinção de nomes:** `UserProfile.js` contém o componente monolítico `UserProfileOriginal`. `UserProfile.test.js` contém os testes desse componente. “Monolítico” aqui descreve um componente que concentra estado, acesso HTTP, tratamento de erro e apresentação; não significa um backend monolítico. Não há backend, banco, autenticação ou MobX neste projeto independente.

Os comentários originais do componente foram preservados nos trechos abaixo. As referências numéricas nesses comentários são anotações didáticas do código original e podem não coincidir com as linhas do editor.

## 1. O que preparar antes da aula

- Um editor de texto, por exemplo VS Code.
- Um navegador.
- Um terminal, por exemplo PowerShell no Windows.
- Node.js e npm. O ambiente usado para validar este projeto tinha Node.js `24.15.0` e npm `11.12.1`. Não é necessário instalar Jest ou Vite globalmente.
- Internet durante a instalação das dependências. Depois de instaladas, os testes não precisam de uma API real.

*************
*************
*************
Instale Node.js pelo site oficial, https://nodejs.org/, se ainda não estiver disponível. Feche e reabra o terminal após instalar. Confira:

```powershell
node --version
npm --version
```

Se algum comando não existir, resolva a instalação ou o PATH antes de continuar. Git é opcional para esta aula. Nenhum comando abaixo faz commit, deploy ou altera banco.

## 2. Criar a pasta do zero

Execute em uma pasta de trabalho à sua escolha:

```powershell
mkdir aula-user-profile
cd aula-user-profile

npm init -y
mkdir src
```

`mkdir` cria as pastas; `cd` muda o diretório atual; `npm init -y` cria um `package.json` inicial. O nome da pasta pode ser diferente do nome definido no pacote.

A estrutura final será:

```text
aula-user-profile/
├── .gitignore
├── package.json
├── package-lock.json          # gerado por npm install
├── index.html
├── vite.config.mjs
├── babel.config.cjs
├── jest.config.cjs
└── src/
    ├── main.jsx
    ├── UserProfile.js
    └── UserProfile.test.js
```

Não execute `npm create vite`: neste roteiro os arquivos de inicialização serão escritos manualmente para reproduzir o projeto existente.

## 3. Configurar as dependências

Substitua o conteúdo do `package.json` gerado pelo conteúdo abaixo. Salve como UTF-8 sem BOM; um BOM pode causar erro de leitura do JSON no Babel.
```json
{
  "name": "user-profile-original",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "jest"
  },
  "dependencies": {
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

Agora instale as dependências declaradas:

```powershell
npm install
```

Esse comando cria `node_modules/` e `package-lock.json`. 
Os intervalos com `^` permitem atualizações compatíveis; uma instalação nova pode resolver versões diferentes das usadas hoje. 
Para reproduzir as versões do projeto existente, copie também seu `package-lock.json` e execute `npm ci` em vez de `npm install`. `npm ci` exige um lockfile compatível com `package.json` e recria `node_modules`.

### Para que serve cada dependência

| Dependência | Responsabilidade |
|---|---|
| `react` | Componentes, JSX transformado e hooks de estado/efeito |
| `react-dom` | Montagem do React no DOM do navegador |
| `vite` | Servidor de desenvolvimento, build e preview |
| `@babel/core` | Motor de transformação usado pelos testes |
| `@babel/preset-env` | Transforma JavaScript para o Node que executa Jest |
| `@babel/preset-react` | Transforma JSX durante os testes |
| `babel-jest` | Liga a transformação Babel ao Jest |
| `jest` | Descobre e executa testes, cria mocks e faz asserções |
| `jest-environment-jsdom` | Fornece um DOM simulado aos testes |
| `@testing-library/react` | Renderiza componentes e permite consultar seu resultado |
| `@testing-library/dom` | Consultas ao DOM utilizadas pela Testing Library |

`dependencies` contém bibliotecas da aplicação. `devDependencies` contém ferramentas de desenvolvimento 
e teste. `private: true` evita publicação acidental do pacote no npm. `name` identifica o pacote; 
`version` identifica sua versão.

Os scripts são atalhos locais: `dev` inicia Vite, `build` gera `dist/`, `preview` serve o build gerado e 
`test` inicia Jest. A instalação não inicia o projeto.

## 4. Configurar JSX nos arquivos .js

Crie `vite.config.mjs`:
```javascript
import { defineConfig, transformWithEsbuild } from 'vite';

export default defineConfig({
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

- `.mjs` permite usar módulos ES na configuração sem adicionar `type: module` ao pacote.
- `defineConfig` organiza a configuração reconhecida pelo Vite.
- `optimizeDeps.esbuildOptions.loader` permite JSX em arquivos `.js` na preparação das dependências.
- `plugins` registra a transformação dos fontes, necessária porque `UserProfile.js` contém JSX apesar da extensão `.js`.
- `name` identifica o plugin; `enforce: 'pre'` solicita sua execução antecipada.
- `transform(source, filename)` recebe o texto do módulo e seu caminho. É uma função assíncrona chamada pelo Vite.
- `filename.replace(/\\/g, '/')` normaliza separadores de caminhos do Windows para a comparação.
- `includes('/src/')` e `endsWith('.js')` restringem a transformação aos arquivos JavaScript de código-fonte.
- `return null` indica que esse plugin não deve transformar o módulo em questão.
- `transformWithEsbuild` transforma o texto recebido; `loader: 'jsx'` interpreta JSX e `jsx: 'automatic'` seleciona sua transformação automática.

Não há chamada HTTP de negócio nessa configuração.

## 5. Configurar Babel e Jest

Crie `babel.config.cjs`:
```javascript
module.exports = {
    presets: [
        ['@babel/preset-env', { targets: { node: 'current' } }],
        ['@babel/preset-react', { runtime: 'automatic' }],
    ],
};
```

`module.exports` exporta uma configuração CommonJS. `.cjs` torna esse formato explícito. 
`presets` lista conjuntos de transformações: `preset-env` considera o Node atual (`targets.node: 'current'`)
e `preset-react` transforma JSX com runtime automático. 
O Babel dos testes e a transformação Vite do navegador são configurações distintas.

Crie `jest.config.cjs`:
```javascript
module.exports = {
    testEnvironment: 'jsdom',
    roots: ['<rootDir>/src'],
    clearMocks: true,
};
```

- `testEnvironment: 'jsdom'`: cria `window`, `document` e elementos DOM simulados. 
Não abre um navegador real nem garante a existência de `fetch`.
- `roots`: limita a descoberta aos fontes deste projeto. `<rootDir>` representa a pasta desta configuração.
- `clearMocks: true`: limpa o histórico de chamadas dos mocks entre testes; não restaura automaticamente a função global `fetch` substituída manualmente.
- Jest identifica `UserProfile.test.js` pelo padrão do nome. `babel-jest`, instalado no projeto, transforma os arquivos compatíveis usando a configuração Babel.

## 6. Criar o HTML de entrada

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

`lang` define o idioma; 
`charset` preserva os acentos; 
`viewport` configura a área de exibição; 
`title` nomeia a aba. A 
`div` de identificador 
`root` é o ponto de montagem do React. 
O `script` de tipo `module` carrega `/src/main.jsx` pelo Vite. 
Ainda não existe uma requisição à API do usuário nessa etapa.



## 7. Escrever o componente monolítico

Crie `src/UserProfile.js` com este conteúdo completo, mantendo os comentários:
```jsx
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
```

### Imports, entrada e estado

| Nome | Significado |
|---|---|
| `React` | Importação da biblioteca mantida no código original; a transformação automática de JSX dispensa seu uso explícito |
| `useState` | Hook que guarda um valor entre renderizações e oferece uma função para atualizá-lo |
| `useEffect` | Hook que agenda a busca após a renderização e a repete quando a dependência muda |
| `UserProfileOriginal` | Componente exportado por nome; recebe um objeto de propriedades |
| `userId` | Propriedade extraída desse objeto por desestruturação; identifica o usuário solicitado |
| `user` | Perfil recebido; começa em `null` |
| `setUser` | Agenda a atualização do perfil e uma nova renderização |
| `isLoading` | Indica busca em andamento; começa em `false` |
| `setIsLoading` | Atualiza o indicador de carregamento |
| `error` | Mensagem de erro; começa em `null` |
| `setError` | Atualiza a mensagem de erro |

Cada chamada `useState` devolve um par: estado atual e função de atualização. Os estados são independentes, embora representem fases da mesma operação.

### Efeito e função de busca

`useEffect(() => { ... }, [userId])` recebe uma função e uma lista de dependências. A função roda após a montagem e novamente quando `userId` muda. O efeito não é declarado `async`: ele declara uma função interna assíncrona, `fetchUserData`, e a chama.

`fetchUserData()` inicia a operação. `setIsLoading(true)` solicita a apresentação de carregamento. O bloco `try` tenta buscar e interpretar o perfil. `await` aguarda a Promise sem bloquear a execução inteira do navegador.

### A única chamada HTTP de negócio

```http
GET https://api.exemplo.com/users/42
```

A URL é construída por template literal: `${userId}` substitui o identificador recebido. Sem opções adicionais, `fetch(url)` usa GET. O código não configura body, token, cookies adicionais ou headers próprios. Não existe POST, PUT ou DELETE.

**Esse endereço é ilustrativo, herdado do exemplo. Não há garantia de uma API operacional nesse domínio.** O servidor Vite serve o frontend; ele não implementa `/users/42`. O projeto compila e seus testes passam sem esse serviço porque os testes substituem `fetch`.

| Nome ou operação | Significado |
|---|---|
| `response` | Objeto de resposta retornado pela Promise de `fetch`; ainda não é o perfil |
| `response.ok` | Indica status HTTP de sucesso, de 200 a 299 |
| `throw new Error(...)` | Converte uma resposta HTTP sem sucesso em erro tratado pelo `catch` |
| `response.json()` | Lê o corpo e tenta interpretá-lo como JSON; também retorna uma Promise |
| `data` | Corpo JSON já interpretado; nome mantido do componente original |
| `setUser(data)` | Disponibiliza esse corpo para a interface |
| `err` | Erro capturado: falha de rede, HTTP convertido em exceção ou falha de leitura do JSON |
| `err.message` | Texto exibido pelo estado `error` |
| `finally` | Etapa executada após sucesso ou erro para encerrar o carregamento |

`fetch` normalmente não rejeita a Promise apenas por receber 404 ou 500; por isso existe a verificação de `response.ok`. Já uma falha de rede pode rejeitar diretamente. Um JSON inválido também pode gerar uma exceção capturada aqui.

O corpo mínimo usado na apresentação é:

```json
{
  "name": "Andressa",
  "email": "andressa@example.com"
}
```

O componente não valida esse formato. Para usar dados reais, é necessário fornecer uma API compatível e permitir a origem do frontend via CORS quando estiver em outro domínio. A URL da API está fixa no componente; este projeto não possui configuração por variável de ambiente.

### Ordem da renderização

1. Antes do efeito, o perfil é `null`, o erro é `null` e o carregamento é `false`: o componente devolve `null`.
2. Ao iniciar a busca, `isLoading` passa a `true`: aparece `Carregando...`.
3. Após sucesso, aparece uma `div` com classe `user-profile`, um `h1` com `user.name` e um `p` com `user.email`.
4. Após falha, aparece `Erro: ...`.

A prioridade dos retornos é carregamento, erro, ausência de perfil e apresentação do perfil. `return null` significa não produzir elementos para o componente. `className` define a classe CSS, mas nenhum CSS novo é necessário neste exemplo.

### Limitações que devem ser explicadas na aula

Este é o exemplo original, preservado para estudo: não limpa erro antigo no início de uma nova busca, não cancela requisições ao desmontar e não impede que uma resposta antiga sobrescreva uma busca mais recente. Alterar o identificador após uma falha pode manter o erro anterior. Os três testes abaixo não comprovam esses cenários. A separação futura em outras camadas pode ser discutida, mas não faz parte da reprodução deste componente.

## 8. Montar o componente na página

Crie `src/main.jsx`:
```jsx
import React from 'react';
import { createRoot } from 'react-dom/client';
import { UserProfileOriginal } from './UserProfile';

const userId = new URLSearchParams(window.location.search).get('userId');

createRoot(document.getElementById('root')).render(
    userId ? <UserProfileOriginal userId={userId} /> : <p>Informe o parâmetro userId na URL.</p>
);
```

- `createRoot` cria a raiz React associada ao elemento devolvido por `document.getElementById('root')`.
- `window.location.search` contém a query string da página, como `?userId=42`.
- `new URLSearchParams(...)` interpreta essa query string.
- `.get('userId')` devolve uma string ou `null`; esse valor é guardado na constante `userId` deste arquivo, distinta da propriedade local do componente.
- `.render(...)` monta o conteúdo escolhido pela expressão condicional.
- Quando o identificador existe e não é uma string vazia, a página monta `UserProfileOriginal` e transmite a propriedade `userId`.
- Sem identificador, apresenta a instrução e não monta o componente, portanto não consulta a API.

A leitura da query string acontece ao carregar este módulo. Para trocar o identificador neste exemplo, altere a URL e recarregue a página; não há roteador que observe mudanças na navegação.

## 9. Escrever os testes

Crie `src/UserProfile.test.js`:
```jsx
import React from 'react';
import { render, screen } from '@testing-library/react';
import { UserProfileOriginal } from './UserProfile';

const originalFetch = global.fetch;

afterEach(() => {
    global.fetch = originalFetch;
});

// Testes para o componente UserProfileOriginal
// O teste verifica se o componente exibe corretamente o carregamento, o perfil do usuário e a mensagem de erro em caso de falha no carregamento.
// O teste também verifica se o componente carrega corretamente um novo usuário quando o identificador do usuário muda.
// Isso é importante para garantir que o componente seja reativo a mudanças nas props e atualize seu estado de acordo.  
describe('UserProfileOriginal', () => {

    // Teste para verificar se o componente exibe corretamente o carregamento e o perfil do usuário obtido da API
    // O teste simula uma chamada à API, resolvendo a Promise com os dados do usuário e verificando se o componente exibe corretamente o nome e o email do usuário.
    // Isso é importante para garantir que o componente funcione corretamente com dados reais da API.
    it('exibe carregamento e o perfil obtido da API', async () => {
        let resolveResponse;

        // Configura o mock da função fetch para simular uma chamada à API
        global.fetch = jest.fn(() => new Promise(resolve => { resolveResponse = resolve; }));

        // Renderiza o componente UserProfileOriginal com o userId "42"
        render(<UserProfileOriginal userId="42" />);

        // Verifica se o componente exibe a mensagem de carregamento
        expect(screen.getByText('Carregando...')).toBeTruthy();

        // Configura o mock da função fetch para simular uma chamada à API
        // Verifica se o componente exibe a mensagem de carregamento
        // Simula a resolução da Promise com os dados do usuário
        resolveResponse({ ok: true, json: async () => ({ name: 'Andressa', email: 'andressa@example.com' }) });

        // Verifica se o componente exibe corretamente o nome e o email do usuário obtido da API
        expect(await screen.findByRole('heading', { name: 'Andressa' })).toBeTruthy();

        // Verifica se o componente exibe corretamente o email do usuário obtido da API
        expect(screen.getByText('andressa@example.com')).toBeTruthy();

        // Verifica se a função fetch foi chamada com o URL correto
        expect(global.fetch).toHaveBeenCalledWith('https://api.exemplo.com/users/42');
    });

    // Teste para verificar se o componente exibe corretamente a mensagem de erro quando ocorre uma falha no carregamento dos dados do usuário
    // O teste simula uma falha na chamada à API, retornando uma Promise rejeitada, e verifica se a mensagem de erro é exibida corretamente na tela.
    // Isso é importante para garantir que o componente lide corretamente com erros e forneça feedback adequado ao usuário.
    it('exibe erro quando a API retorna uma falha HTTP', async () => {

        // Configura o mock da função fetch para simular uma falha na chamada à API
        // Configura o mock da função fetch para simular uma falha na chamada à API, retornando uma resposta com status HTTP não OK
        global.fetch = jest.fn().mockResolvedValue({ ok: false });

        // Renderiza o componente UserProfileOriginal com o userId "42"
        render(<UserProfileOriginal userId="42" />);

        // Verifica se o componente exibe corretamente a mensagem de erro quando ocorre uma falha na chamada à API
        expect(await screen.findByText('Erro: Falha ao buscar usuário')).toBeTruthy();
    });

    // Teste para verificar se o componente exibe corretamente a mensagem de erro quando ocorre uma falha na rede
    // O teste simula uma falha na rede, retornando uma Promise rejeitada, e verifica se a mensagem de erro é exibida corretamente na tela.
    // Isso é importante para garantir que o componente lide corretamente com erros de rede e forneça feedback adequado ao usuário.
    it('exibe erro quando a rede falha', async () => {

        // Configura o mock da função fetch para simular uma falha na rede, retornando uma Promise rejeitada
        // Configura o mock da função fetch para simular uma falha na rede, retornando uma Promise rejeitada
        global.fetch = jest.fn().mockRejectedValue(new Error('offline'));

        // Renderiza o componente UserProfileOriginal com o userId "42"
        render(<UserProfileOriginal userId="42" />);

        // Verifica se o componente exibe corretamente a mensagem de erro quando ocorre uma falha na rede
        expect(await screen.findByText('Erro: offline')).toBeTruthy();
    });
});
```

### Importações e infraestrutura compartilhada

| Elemento | Responsabilidade |
|---|---|
| `render` | Monta o componente no DOM simulado; a integração com React processa a montagem e os efeitos |
| `screen` | Oferece consultas ao documento de teste |
| `UserProfileOriginal` | Importação por nome do componente real que será testado |
| `global` | Objeto global do ambiente Jest |
| `originalFetch` | Guarda a referência anterior de `global.fetch`, que pode ser `undefined` neste ambiente |
| `afterEach` | Registra uma função executada após cada teste |
| `global.fetch = originalFetch` | Devolve a referência anterior para evitar manter o mock do teste anterior |
| `describe` | Agrupa os testes pelo nome do componente |
| `it` | Declara um cenário; recebe seu nome e uma função de execução |
| `async` | Permite usar `await` para aguardar mudanças visíveis |
| `jest.fn` | Cria uma função simulada que registra chamadas e pode ter comportamento definido |
| `expect` | Inicia uma verificação; um matcher determina a condição esperada |

Jest fornece `describe`, `it`, `afterEach`, `jest` e `expect` como globais nesta configuração. A Testing Library faz a limpeza automática dos componentes entre testes neste ambiente; o `afterEach` explícito acima é destinado à substituição de `fetch`.

Os comentários acrescentados ao arquivo de testes foram preservados. Os trechos duplicados foram consolidados nos três cenários completos, sem testes aninhados. As referências a dados reais e troca de identificador nos comentários são intenções didáticas: os testes atuais usam rede simulada e não cobrem a troca de identificador.

### Teste 1: carregamento e sucesso

**Preparação:** `let resolveResponse` declara uma variável que receberá uma função. `global.fetch` é substituído por `jest.fn(...)`. Cada chamada ao mock cria `new Promise(...)` ainda pendente.

A função executora da Promise recebe `resolve`. A atribuição `resolveResponse = resolve` guarda essa função para que o teste controle o momento da resposta. Essa atribuição acontece quando o componente chama `fetch`; não é uma chamada HTTP real.

**Execução:** `render(<UserProfileOriginal userId="42" />)` monta o componente. Seu efeito executa a busca, e a Promise permanece aguardando. Isso permite observar `Carregando...` antes de finalizar a resposta.

**Verificação intermediária:** `screen.getByText('Carregando...')` procura o texto imediatamente. Se não o encontrar, lança um erro e o teste falha. `toBeTruthy()` verifica que foi obtido um elemento.

**Resposta controlada:** `resolveResponse(...)` libera a Promise com um objeto que contém apenas as partes da resposta usadas pelo componente:

- `ok: true`: simula sucesso HTTP.
- `json`: função assíncrona que devolve o perfil.
- `name` e `email`: dados que devem aparecer no DOM.

`json: async () => (...)` devolve uma Promise resolvida com o objeto. Os parênteses em torno do objeto permitem seu retorno direto pela arrow function. Não se constrói uma instância real de `Response`, pois esse cenário não precisa dela.

**Verificação final:** `await screen.findByRole('heading', { name: 'Andressa' })` aguarda o título aparecer. `heading` corresponde ao papel acessível do `h1`; `name` é o nome acessível esperado. Depois, `getByText` verifica o e-mail, pois o título já confirmou a renderização do perfil. `toHaveBeenCalledWith` verifica a URL enviada a `fetch`.

O cenário comprova o indicador de carregamento, os dados exibidos e o argumento da consulta. Não verifica a quantidade exata de chamadas; `toHaveBeenCalledWith` sozinho não prova que houve apenas uma chamada.

### Teste 2: resposta HTTP sem sucesso

`jest.fn().mockResolvedValue({ ok: false })` faz `fetch` devolver uma Promise resolvida com uma resposta sem sucesso. Não é rejeição de rede.

Após montar o componente, `response.ok` é falso e o código lança `Error('Falha ao buscar usuário')`. O `catch` guarda sua mensagem. `finally` encerra o carregamento. `await screen.findByText(...)` aguarda a mensagem final.

O mock não precisa de `json`, pois esse ramo lança o erro antes de ler o corpo. Não há um status específico nesse objeto: o teste cobre a condição `ok: false`, não um contrato particular de 404 ou 500.

### Teste 3: falha de rede

`new Error('offline')` cria a falha simulada. `mockRejectedValue(...)` faz a Promise de `fetch` rejeitar. O fluxo entra diretamente no `catch`, sem produzir `response` e sem executar `response.json()`.

A mensagem do erro é armazenada e exibida como `Erro: offline`. `findByText` aguarda essa apresentação. O texto `offline` é controlado pelo teste e não uma mensagem garantida do navegador em uma rede real.

### Por que getBy e findBy são diferentes

- `getByText`: consulta imediata; falha se o elemento ainda não estiver disponível.
- `findByText` e `findByRole`: consultas assíncronas; devolvem uma Promise e tentam localizar o elemento até o limite da biblioteca.
- `await`: aguarda a consulta assíncrona terminar para que Jest não encerre o teste antes da verificação.
- `toBeTruthy`: suficiente para estas consultas porque elas retornam um elemento ou falham. Não é necessário instalar `jest-dom` para executar este código.

Não use esperas fixas, como aguardar um segundo: o teste deve esperar o resultado observável. Os testes exercitam o componente real, seus hooks e o DOM simulado, substituindo apenas a rede. Não são testes de integração contra uma API real.

## 10. Adicionar exclusões locais

Crie `.gitignore`:

```gitignore
node_modules/
dist/
coverage/
```

Essas pastas são geradas pelas ferramentas. Guarde `package-lock.json` junto do código para reproduzir a instalação. Se copiar este projeto para outra máquina, não precisa copiar `node_modules`.

## 11. Executar durante a aula

Todos os comandos abaixo são executados na pasta que contém o `package.json` do projeto independente.

### Testar antes de abrir o navegador

```powershell
npm test -- --runInBand
```

`npm test` executa o script `jest`. O separador `--` encaminha o restante dos argumentos ao Jest. `--runInBand` executa os testes sequencialmente, no processo principal. O resultado esperado é uma suíte aprovada e três testes aprovados.

Para selecionar somente esse arquivo:

```powershell
npm test -- --runInBand src/UserProfile.test.js
```
npm test -- --runInBand --runTestsByPath src/views/UserProfileView.test.js


Para acompanhar alterações durante a aula:

```powershell
npm test -- --watchAll
```

Para cobertura:

```powershell
npm test -- --runInBand --coverage
```

Cobertura mostra linhas exercitadas; não prova ausência de defeitos. Os testes existentes não cobrem troca de usuário, cancelamento, concorrência, JSON inválido ou validação do corpo.

### Iniciar o frontend

```powershell
npm run dev
```

Mantenha esse terminal aberto. Use o endereço exibido pelo Vite e acrescente `?userId=42`, por exemplo `http://localhost:5173/?userId=42` quando a porta indicada for 5173. Se a porta estiver ocupada, o endereço pode ser outro. Sem a query string, aparece a instrução de preenchimento.

Com o endereço ilustrativo original, uma falha de rede no navegador é possível e não contradiz os testes aprovados. A demonstração de sucesso garantida por este roteiro ocorre nos testes com o mock. Não há servidor de API incluído. Para demonstrar sucesso com dados reais no navegador, prepare antes uma API compatível e ajuste explicitamente a URL do componente para essa demonstração.

Use as ferramentas de desenvolvedor do navegador, aba Network, para observar a tentativa de GET e seu resultado. O navegador também faz requisições para carregar HTML e módulos do Vite; elas são distintas da chamada de perfil.

Encerre o servidor com `Ctrl+C`.

### Compilar e inspecionar o build

```powershell
npm run build
npm run preview
```

O primeiro comando gera `dist/`; o segundo serve essa saída localmente. Abra a URL informada pelo preview, também com `?userId=42`. `preview` não é um backend e não substitui a API. Build aprovado não comprova conectividade HTTP nem executa testes automaticamente.

## 12. Sequência sugerida para conduzir a aula

1. Mostre os dois arquivos e diferencie componente de teste.
2. Crie a pasta, o pacote e instale as dependências.
3. Escreva as configurações, o HTML e a entrada React.
4. Escreva os três estados do componente e explique seus valores iniciais.
5. Acrescente o efeito, a função assíncrona e a chamada GET.
6. Mostre a diferença entre erro HTTP e rejeição de rede.
7. Complete os retornos condicionais e a apresentação do perfil.
8. Escreva a infraestrutura de teste e o mock com Promise pendente.
9. Execute o primeiro teste e explique por que o carregamento pode ser observado.
10. Acrescente os dois testes de falha e execute a suíte completa.
11. Abra o frontend, explique a API ilustrativa e observe Network.
12. Execute o build e discuta as limitações do componente preservado.

Uma forma de mostrar o valor das asserções é alterar temporariamente, apenas na cópia de aula, o e-mail esperado no primeiro teste: execute, observe a falha e restaure o valor correto. Não deixe a alteração incorreta no material final e não use `Skip` para esconder falhas.

## 13. Problemas comuns

| Sintoma | Conferência e correção |
|---|---|
| `npm` não reconhecido | Instalar Node.js e reabrir o terminal; verificar PATH |
| PowerShell bloqueia `npm.ps1` | Usar `npm.cmd` no lugar de `npm`, sem mudar políticas globais |
| `package.json` não encontrado | Executar os comandos na pasta do projeto independente |
| Erro de JSON ou caractere inesperado no início do pacote | Conferir JSON sem comentários, sem vírgulas extras e salvo em UTF-8 sem BOM |
| `jest` ou `vite` não encontrado | Executar `npm install` e usar os scripts npm locais |
| JSX não reconhecido no build | Conferir `vite.config.mjs`, incluindo transformação dos arquivos `.js` |
| JSX não reconhecido pelo Jest | Conferir Babel, seus dois presets e `babel-jest` |
| `document is not defined` | Conferir `testEnvironment: 'jsdom'` e seu pacote instalado |
| Ambiente jsdom não encontrado | Conferir instalação de `jest-environment-jsdom` |
| `fetch is not defined` em teste | Conferir a atribuição de `global.fetch` antes de cada `render` |
| Busca do título falha | Aguardar com `findByRole` e conferir o corpo devolvido pelo mock |
| Navegador apresenta somente a instrução | Incluir `?userId=42` na URL |
| Navegador apresenta erro HTTP, rede ou CORS | Verificar a API; Vite não implementa o serviço ilustrativo |
| Os testes passam, mas a API não funciona | Esperado: os testes usam mocks e não validam o serviço externo |

Não é necessário instalar extensões de editor para executar os comandos. Não há scripts de lint ou typecheck neste projeto JavaScript; não anuncie essas verificações como executadas.

## 14. Checklist de reprodução

- [ ] Node.js e npm disponíveis no terminal.
- [ ] Projeto criado em pasta independente.
- [ ] Dependências instaladas e lockfile gerado ou reutilizado.
- [ ] Todos os arquivos criados nos caminhos indicados.
- [ ] Comentários originais do componente mantidos.
- [ ] Três testes aprovados com `npm test -- --runInBand`.
- [ ] Frontend inicia com `npm run dev`.
- [ ] Diferença entre mock e API real explicada.
- [ ] Build gerado com `npm run build`.

Não há suíte de integração nem configuração Bitbucket neste projeto. Os comandos desta aula são locais. Se futuramente houver testes de integração reais, sua execução deverá seguir a pipeline manual independente definida para o projeto; este roteiro não cria pipelines automáticas.
