# LP — Captação de leads (CFC Emanuel)

Landing page geral de captação para campanha no Meta Ads. Mini-quiz (categoria → prazo → nome + WhatsApp → chat no WhatsApp) com Meta Pixel para medir conversões **no site**, em vez de mandar o anúncio direto pro WhatsApp.

## Por que passar pela LP em vez de anunciar direto pro WhatsApp

Anúncio → WhatsApp o Meta só consegue medir o clique. Quem virou lead de verdade, quanto custou cada um e quem é a pessoa: nada disso volta pro painel, e o pouco que volta demora. Com a LP no meio, a conversão acontece numa página **sua**, com o Pixel instalado, então o Meta vê o evento na hora e otimiza em cima dele.

## Configurar o Pixel (obrigatório antes de subir)

`VITE_META_PIXEL_ID` é a **única** variável do projeto. Sem ela a página funciona, mas não mede nada.

Passe direto na linha de comando:

```bash
VITE_META_PIXEL_ID=1234567890 docker compose up -d --build
```

Ou, pra não repetir o ID toda vez, crie um `.env` na raiz (não vai pro git):

```bash
cp .env.example .env   # preencha VITE_META_PIXEL_ID
docker compose up -d --build
```

O `.env` é lido automaticamente tanto pelo `docker compose` (vira build arg) quanto pelo `npm run dev` / `npm run build` (Vite). No Easypanel não se usa `.env`: o ID vai em **Environment**, veja a seção de deploy.

Site fica em `http://localhost:8080`.

> O ID entra no **build**, não em tempo de execução. Ao trocar o valor, refaça o build — reiniciar o container não adianta.

## Eventos disparados no Pixel

O funil segue a ordem padrão do Meta, então dá pra ver a queda etapa por etapa no Gerenciador:

| Evento | Quando dispara |
| --- | --- |
| `PageView` | Ao abrir a página |
| `ViewContent` | Escolheu a categoria (A / B / AB / não sei) |
| `AddToCart` | Escolheu o prazo pra começar |
| `InitiateCheckout` | Chegou no formulário de nome + WhatsApp |
| `Purchase` | Enviou o formulário — **use este como evento de conversão da campanha** |

`Purchase` vai com `value: 0` e `currency: BRL`. Se um dia quiser otimizar por valor, é só colocar o ticket médio da matrícula em `value` no `src/App.jsx`.

## Advanced Matching (o que melhora a atribuição)

Ao enviar o formulário, a página chama `fbq('init', ...)` de novo passando nome, telefone, cidade e estado antes de disparar o `Purchase`. O próprio Pixel hasheia (SHA-256) esses dados no navegador — **nada sai em texto puro** — e o Meta usa isso pra casar a conversão com a pessoa que clicou no anúncio.

É isso que faz as métricas baterem melhor do que no anúncio direto pro WhatsApp. Vale avisar o cliente que o dado é enviado hasheado pro Meta, e manter a política de privacidade do site coerente com isso.

## Alterar número do WhatsApp, mensagem ou textos

Tudo em `src/config.js`:

- `WHATSAPP_NUMBER` — hoje `5527995793212` (27) 99579-3212
- `buildWhatsAppLink()` — a mensagem que já vai preenchida no chat
- `BUSINESS` — nome, slogan, endereço, cidade/estado (cidade e estado também alimentam o Advanced Matching)

As perguntas do quiz (categorias e prazos) ficam nos arrays `CATEGORIES` e `TIMELINES` no topo de `src/App.jsx`.

## Deploy no Easypanel

1. Suba este repositório para o GitHub.
2. No Easypanel: **Create Service → App**, conecte o repositório e escolha build por **Dockerfile**.
3. Em **Environment**, adicione `VITE_META_PIXEL_ID` com o ID do Pixel do cliente (o Dockerfile recebe como build arg).
4. Em **Domains**, adicione o subdomínio escolhido com HTTPS ativado e porta interna **80**.
5. No painel DNS do `cfcemanuel.com`, crie um registro **A** apontando o subdomínio pro IP da VPS do Easypanel.
6. Clique em **Deploy**. O certificado SSL é emitido automaticamente.

Para trocar o Pixel depois, altere a variável e faça **rebuild** (não basta restart — o ID entra no build).

## Dev local

```bash
npm install
npm run dev
```
