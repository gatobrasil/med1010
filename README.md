# MedFluent V12 — Prévia modular para GitHub

Versão derivada do HTML V12 fornecido pelo proprietário, com o mesmo conteúdo e navegação. Áudios extraídos sem recompressão, com índices e tempos originais. Não é uma migração para React nem um sistema comercial online.

## Usar localmente
Extraia todo o ZIP e abra `index.html` no Chrome ou Edge. Mantenha as pastas na mesma estrutura. Caso o navegador restrinja arquivos locais, use um servidor estático, por exemplo `python -m http.server 8000` dentro da pasta e acesse `http://localhost:8000`.

## GitHub
Clone seu repositório privado `gatobrasil/med1010` usando GitHub Desktop, copie o conteúdo desta pasta para a raiz do repositório, faça commit e push. Alternativamente, envie os arquivos pelo navegador mantendo a estrutura de diretórios. Nenhum arquivo supera 25 MB. Não envie o ZIP diretamente.

## Lovable
Use esta base como referência para migração incremental, preservando conteúdo, índice e arquivos MP3. Não substitua as gravações por síntese do dispositivo. Os caminhos de áudio são relativos à raiz do aplicativo; ao migrar para um bundler, preserve-os em uma pasta pública correspondente. Os JSON em `data/` são cópias para inspeção e migração; em execução, o aplicativo usa os scripts `js/content.js` e `js/recorded-index.js`. A integração com Lovable não foi testada.

## Limitações
Esta edição é uma prévia local sem autenticação, pagamentos ou proteção de conteúdo premium. Antes de publicação pública, valide direitos comerciais dos áudios e do conteúdo. Exporte seu progresso do arquivo anterior e importe pelo Perfil, pois o armazenamento pode variar entre caminhos e origens.

## Auditoria
`data/audit.json` contém inventário e hashes dos recursos extraídos. Os 11 scripts passaram por verificação de sintaxe; 69 MP3 foram lidos pelo ffprobe e todos os 4.302 intervalos foram conferidos. Navegação principal testada em Chromium com scripts injetados e armazenamento simulado; abertura direta e por URL bloqueada neste ambiente. Reprodução audível e carregamento externo precisam ser testados no navegador do usuário.
