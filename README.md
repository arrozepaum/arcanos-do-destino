# Arcanos do Destino — Base Modular

Esta é a primeira base organizada do site.

## Arquivos principais

- `index.html`: entrada do grimório digital.
- `arcano.html`: template único para renderizar Caminhos a partir de `data/arcanos.json`.
- `sistema.html`: template único para renderizar sistemas a partir de `data/sistemas.json`.
- `ficha.html`: base visual da ficha em formato de grimório.

## CSS

- `assets/css/base.css`: tokens, reset, tipografia e fundamentos.
- `assets/css/layout.css`: sidebar, hero, seções e responsividade.
- `assets/css/components.css`: botões, cards, tabelas, callouts e componentes reutilizáveis.
- `assets/css/themes.css`: temas visuais por Arcano ou sistema.
- `assets/css/ficha.css`: estilos específicos da ficha.

## JavaScript

- `assets/js/app.js`: interações globais.
- `assets/js/render-arcano.js`: renderizador do template de Arcano.
- `assets/js/render-sistema.js`: renderizador do template de Sistema.
- `assets/js/ficha.js`: base de imagem, salvamento JSON e impressão/PDF.

## Como testar localmente

Por causa do `fetch()` em arquivos JSON, abra com servidor local:

```bash
python -m http.server 8000
```

Depois acesse:

```text
http://localhost:8000
```

No VS Code, também pode usar a extensão Live Server.


## Atualização — Biblioteca integrada

Esta versão integra a navegação completa:

- 22 Caminhos carregados por `arcano.html?id=...`;
- Sistemas carregados por `sistema.html?id=...`;
- Navegação lateral dinâmica baseada em `data/navigation.json`;
- Página inicial com listagem automática de Arcanos e Sistemas;
- Novos sistemas adicionados: `pericias` e `caracteristicas`.

Exemplos:

```txt
arcano.html?id=diabo
arcano.html?id=mundo
sistema.html?id=caracteristicas
sistema.html?id=pericias
```


## Navegação desacoplada por subespaços

A navegação principal agora contém apenas: Início, Caminhos, Sistemas e Ficha.

- `caminhos.html` é o Guia dos Arcanos e lista os 22 Caminhos.
- `arcano.html?id=...` renderiza um Caminho específico e mostra apenas a lista de Caminhos + índice de sequências.
- `sistemas.html` é a Biblioteca de Sistemas.
- `sistema.html?id=...` renderiza um Sistema específico e mostra apenas a lista de Sistemas + índice de tópicos.

Isso evita acoplamento visual entre Caminhos e Sistemas na mesma barra lateral.
