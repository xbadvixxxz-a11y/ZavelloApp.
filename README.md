# Zavello

Marketplace com lojas, vídeos de produtos (Para Você), comunidades e chat privado entre clientes e lojas.

- **Site:** HTML, CSS e JavaScript em `site/`, sem framework. Hospedado na Vercel.
- **Servidor:** [Supabase](https://supabase.com). Cuida de login, banco de dados (Postgres), fotos e vídeos (Storage) e chat em tempo real.
- **Banco:** `supabase/schema.sql` cria todas as tabelas, as regras de segurança e o espaço para arquivos.

## Colocar no ar (uma vez)

### 1. Criar o projeto no Supabase
1. Crie uma conta em supabase.com e clique em **New project**. Escolha a região **South America (São Paulo)**.
2. Abra **SQL Editor → New query**, cole todo o conteúdo de `supabase/schema.sql` e clique em **Run**.
3. Em **Project Settings → API**, copie a **Project URL** e a chave **anon public**.

### 2. Publicar na Vercel
1. Crie uma conta em vercel.com usando **Continue with GitHub**.
2. Clique em **Add New… → Project** e importe o repositório `ZavelloApp.`. Se ele não aparecer, clique em **Adjust GitHub App Permissions** e libere o acesso a esse repositório.
3. Na tela de configuração, deixe **Framework Preset** como **Other** e **Root Directory** como `./`. O build e a pasta de saída já vêm do `vercel.json`.
4. Abra **Environment Variables** e adicione:
   - `SUPABASE_URL`: a Project URL.
   - `SUPABASE_ANON_KEY`: a chave anon public.

   A chave anon é pública por natureza. O que protege os dados são as regras do banco (RLS).
5. Clique em **Deploy**. No fim, a Vercel mostra o endereço do site, por exemplo `https://zavello-app.vercel.app`.

Cada push na `main` publica uma nova versão sozinho. Se mudar as variáveis depois, vá em **Deployments → ⋯ → Redeploy** para elas valerem.

Para usar um domínio próprio (ex.: `zavello.com.br`), vá em **Settings → Domains** na Vercel.

### 3. Ajustar o login no Supabase
Em **Authentication → URL Configuration**:
- **Site URL:** o endereço do site na Vercel.
- **Redirect URLs:** adicione o mesmo endereço.

Assim os links de confirmação de e-mail e de "esqueci minha senha" voltam para o site.

Recomendado antes de divulgar:
- Em **Authentication → Emails → SMTP Settings**, configure um provedor de e-mail próprio. O envio padrão do Supabase tem limite baixo por hora.
- Personalize os textos dos e-mails em **Authentication → Email Templates**. Eles vêm em inglês.

## O que o site faz

- **Contas:** cadastro com e-mail e senha, confirmação por e-mail e recuperação de senha.
- **Perfis:** foto, capa, nome, usuário, cidade e bio. Um ícone no avatar e uma etiqueta mostram se o perfil é **Loja** (vitrine) ou **Cliente** (sacola).
- **Minha loja:** cadastro em 3 etapas: dados, endereço e plano. O endereço completo só o dono vê; clientes veem bairro e cidade. A loja tem:
  - **Estoque:** produtos com até 5 fotos, preço, unidades, SKU, categoria e condição. Dá para editar e excluir.
  - **Promoções:** desconto em % por período, para todos os produtos ou só alguns.
  - **Loja:** edição dos dados e do endereço, e o plano.
- **Início:** vitrine com busca e categorias. O preço promocional aparece automaticamente.
- **Para Você:** feed de vídeos das lojas (até 50 MB por vídeo), com curtidas e link para o produto.
- **Grupos:** criar grupo, entrar, sair, publicar e divulgar produtos.
- **Chat:** conversas privadas em tempo real entre cliente e loja, com contador de não lidas.
- **Painel de vendas** (no perfil da loja): saldo, valores a receber, vendas em 30 dias, ticket médio, gráfico de 7 dias e transações vindas do gateway.

## Integração com o gateway de pagamento

O gateway grava direto no Supabase usando a chave **service_role**. Essa chave é secreta: use só no servidor do gateway, nunca no site.

**Pagamentos** (tabela `payments`). Repetir o mesmo `id` atualiza o pagamento.

```http
POST https://<projeto>.supabase.co/rest/v1/payments
apikey: <service_role>
Authorization: Bearer <service_role>
Content-Type: application/json
Prefer: resolution=merge-duplicates

{
  "id": "pay_123",
  "seller_id": "<id do usuário dono da loja>",
  "amount": 199.90,
  "fee": 1.98,
  "status": "aprovado",
  "method": "Pix",
  "buyer_name": "Nome do cliente",
  "product_id": "<id do produto, opcional>",
  "description": "Pedido #123",
  "paid_at": "2026-11-28T14:30:00-03:00"
}
```

- `status` aceita: `aprovado`, `pendente`, `recusado` ou `estornado`.
- `method` aceita: `Pix`, `Cartão` ou `Boleto`.
- Quando um pagamento vira `aprovado`, o banco tira 1 unidade do estoque do produto (uma vez só).

**Assinatura ZavelloPro** (tabela `subscriptions`). Quando o gateway confirmar a assinatura:

```json
{ "user_id": "<id do usuário>", "status": "active", "current_period_end": "2026-12-28T00:00:00Z" }
```

- Use `past_due` ou `canceled` para suspender.
- Com a assinatura ativa, a loja ganha o selo de verificação e os produtos aparecem primeiro.
- O usuário não consegue se dar o plano sozinho: só o servidor grava nessa tabela.
- Enquanto o pagamento não existe, quem clica em "Quero assinar" fica registrado na tabela `pro_interest`.

**Plano:** nome, preço (R$ 330,00/mês) e benefícios ficam em `PRO_PLAN`, no início de `site/app.js`.

## Rodar no computador

Preencha `site/config.js` com a URL e a chave anon do projeto e sirva a pasta `site`:

```bash
cd site && python3 -m http.server 8000
```

Depois abra `http://localhost:8000` e adicione esse endereço em **Redirect URLs** no Supabase.

## Ainda falta antes de divulgar

- **Termos de uso e política de privacidade (LGPD):** o cadastro já cita os termos, mas as páginas ainda não existem.
- **Excluir a própria conta:** hoje só dá para fazer isso pelo painel do Supabase.
- **Moderação:** ainda não há denúncia de produtos, grupos ou mensagens.
- **Checkout dentro do site:** a compra hoje é combinada pelo chat. Depende do gateway.
