# Valorenz

Landing page institucional e comercial da Valorenz, construída a partir do briefing de novembro de 2026. HTML indexável, TypeScript e Vite, com fontes locais e layout responsivo.

## Desenvolvimento

Requer Node.js 22.12 ou superior.

```sh
npm ci
npm run dev
```

```sh
npm run build
npm run preview
npm run test:e2e
```

Os testes usam o Chrome instalado quando `PLAYWRIGHT_CHANNEL=chrome` e o Chromium do Playwright por padrão (`npx playwright install chromium` para instalá-lo).

## Conteúdo e contatos

- `index.html`: textos, serviços, credenciais, links e dados estruturados.
- `src/styles.css`: identidade visual, fontes e responsividade.
- `src/main.ts`: navegação, formulário e mensuração opcional.
- `privacidade.html`: informações sobre dados e contato de privacidade.
- WhatsApp: **+55 11 91081-9952**.
- E-mail: **daniela@valorenz.com.br**.
- LinkedIn: <https://www.linkedin.com/in/danielagarciab2b/>.

O formulário valida os campos e prepara uma mensagem para o WhatsApp. **O visitante confirma o envio no WhatsApp.** Não há banco de leads, envio automático nem serviço de e-mail contratado. Se a nova janela for bloqueada, um link visível permite continuar. Os campos não são salvos no navegador nem enviados para o servidor do site.

## Decisões editoriais

O logotipo oficial fornecido está em `public/brand/valorenz-logo.png`, preservado sem alterações. Cabeçalho, rodapé, política de privacidade, diagrama, favicon e imagem de compartilhamento utilizam essa identidade. A paleta parte do azul `#024F86` do arquivo, com fundos em azul-claro e branco. As janelas SVG enquadram as margens transparentes do original sem distorcer a marca.

A primeira dobra segue a composição da referência visual enviada, com fundo claro e tons de azul alinhados ao logotipo oficial. O diagrama possui camadas translúcidas em movimento e um ponto que percorre a órbita; textos e logo permanecem estáticos. O visitante pode pausar a animação. O movimento respeita `prefers-reduced-motion` e pausa quando o trecho sai da tela ou a aba fica oculta. Os estilos estão em `src/hero.css`.

A seção “O ponto de partida” usa composição editorial ampliada, fundo claro com formas arquitetônicas translúcidas em azul e destaque no desafio aberto. Os itens usam o acordeão nativo do navegador. Os estilos estão em `src/challenges.css`.

A seção “Nossa abordagem” segue a referência enviada, com fundo azul-escuro, curvas fluidas, tipografia ampliada e cinco etapas conectadas por uma linha em ciano. A jornada se organiza na vertical em telas menores. Os estilos estão em `src/approach.css`.

As fotografias profissionais da fundadora foram fornecidas pelo usuário. `SSF_2528-2 (1).jpg` (sorrindo, de blazer branco e blusa azul) aparece na biografia e no retrato do topo; `SSF_1955-2 (1).jpg` (sorrindo, de roupa preta) aparece no contato. São versões WebP em `public/images`, com enquadramento e compressão para a web, sem retoque ou alteração da aparência. Os originais permanecem na pasta fornecida, fora do repositório. Os estilos de enquadramento estão em `src/portraits.css`.

As recomendações são acessadas diretamente na fonte pública do LinkedIn. Não foram republicados depoimentos, logotipos de clientes ou o indicador de ROI sem validação. A experiência internacional é descrita sem promessa de resultado ou declaração de projeto concluído. Credenciais e histórico vêm do briefing fornecido.

## Mensuração com consentimento

Sem um ID de GA4, nenhum script de análise é carregado. Para ativar, configure `VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX` no ambiente da Vercel e faça um novo deploy. O banner aparece somente quando o ID é válido. O Analytics só carrega após consentimento; a preferência pode ser revogada no rodapé.

Eventos: `contact_cta_click`, `whatsapp_click`, `email_click`, `linkedin_click`, `recommendations_click` e `contact_form_whatsapp_open`. O último registra a abertura da conversa, **não** o recebimento de um lead ou envio efetivo. Os valores do formulário nunca são enviados ao Analytics. O evento DOM `valorenz:conversion` permite conectar uma integração futura.

## Publicação

O `vercel.json` define Vite, a pasta `dist`, URLs limpas e cabeçalhos de segurança. O build produz `robots.txt`, sitemap, URL canônica e metadados sociais. O domínio vem de `SITE_URL`, de `VERCEL_PROJECT_PRODUCTION_URL` na Vercel ou do padrão `https://lp-valorenz.vercel.app`.

```sh
vercel link
vercel git connect https://github.com/harpyacessory-ux/lp-valorenz.git
vercel --prod
```

O PDF de uso interno e as ferramentas de extração permanecem fora do repositório e da publicação. Não versione `.env`, credenciais nem `.vercel`.
