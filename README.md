# Zavello

App de vendas variadas com anúncios, comunidades, vídeos e chat privado.

## Protótipo

`prototipo/zavello.html` é um protótipo navegável (HTML/CSS/JS puro, sem backend) para testar a ideia no celular ou no computador.

O que dá para testar:

- **Início**: anúncios com busca e filtro por categoria; toque num anúncio para ver detalhes.
- **Para Você**: feed vertical de vídeos de anúncios, com curtir, compartilhar, chat e botão "Ver anúncio".
- **Minha loja** (botão central): cadastro da loja em 3 etapas (dados, endereço e plano Grátis ou ZavelloPro). Com a loja criada:
  - **Estoque**: adicionar produtos (fotos, nome, preço, unidades, SKU, categoria, condição, descrição) e ajustar as unidades com − / +. Mostra "Baixo" com 3 unidades ou menos e "Esgotado" com zero. Pagamentos aprovados no Painel descontam 1 unidade do produto.
  - **Promoções**: desconto em % para todos ou alguns produtos, com data de início e fim. Podem ser pausadas ou excluídas. O preço com desconto aparece na vitrine e no anúncio.
  - **Loja**: editar dados e endereço, e o cartão do plano de assinatura.
- **Grupos**: entrar e criar comunidades, publicar e divulgar seus anúncios com card clicável.
- **Chat**: mensagens privadas com clientes, vinculadas ao anúncio (as respostas dos clientes são simuladas).
- **Perfil**: vídeos e vendas da loja, postar vídeo do aparelho, editar perfil (nome, usuário, cidade, bio, foto de perfil e foto de capa). No perfil pessoal fica o cartão **Painel de vendas** (saldo disponível e a receber), que abre o painel do gateway: vendas em 30 dias, ticket médio, receita dos últimos 7 dias, formas de pagamento e lista de transações.

O app começa vazio, sem anúncios de exemplo. Tudo o que você cria fica salvo apenas no navegador (localStorage). Em "Perfil" há um botão para apagar seus dados.

## Loja ou cliente

Todo avatar tem um pequeno ícone no canto: **vitrine de loja** (fundo cinza-escuro) para perfis que têm loja, e **sacola de compras** (fundo branco) para clientes que só compram. O perfil também mostra a etiqueta "Loja" ou "Cliente". Um cliente vira loja ao criar a loja em Minha loja.

## ZavelloPro (assinatura)

O plano **ZavelloPro** aparece na criação da loja (etapa Plano), na aba Loja de Minha loja e no perfil pessoal (R$ 330,00/mês). A página do plano mostra os benefícios:

- Gateway com menos taxas
- Estoque logístico
- Atendimentos práticos
- Anúncios impulsionados
- Verificação oficial

Nome, preço, período e benefícios ficam no objeto `PRO_PLAN`, no início do script, para serem ajustados facilmente.

Como o gateway ainda não está ligado, o botão "Assinar" ativa o plano em **modo de teste**, sem cobrança. Com o plano ativo, a loja ganha selo de verificação, os anúncios aparecem primeiro no Início e no Para Você (marcados como "Impulsionado"), e os pagamentos de teste usam taxas menores (`TEST_FEES_PRO`).

## Integração com o gateway de pagamento

Enquanto não há backend, o Painel lê os pagamentos por uma função global:

```js
window.zavelloGateway.registrarPagamento({
  id: 'pay_123',            // id do gateway (repetir o id atualiza o pagamento)
  valor: 199.90,            // valor bruto em reais
  taxa: 1.98,               // taxa cobrada pelo gateway
  status: 'aprovado',       // aprovado | pendente | recusado | estornado
  metodo: 'Pix',            // Pix | Cartão | Boleto
  comprador: 'Nome do cliente',
  produtoId: 'p...',        // opcional: id do anúncio vendido
  descricao: 'Pedido #123', // usado quando não há produtoId
  data: '2026-11-06T14:30:00-03:00'
});
window.zavelloGateway.conectado(true);   // muda o status para "Gateway conectado"
// O painel também abre direto pelo endereço com #painel
window.zavelloGateway.listarPagamentos();
window.zavelloGateway.assinatura(true);  // gateway confirmou a assinatura ZavelloPro (false cancela)
```

O botão "Pagamento de teste" gera pagamentos marcados como teste, que podem ser apagados pelo próprio Painel. As taxas desses testes ficam na constante `TEST_FEES`.
