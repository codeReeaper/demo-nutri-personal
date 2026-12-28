# Demo — Nutricionista e Personal Trainer (Andrade Vixtor)

Modelo demonstrativo publicável. Nome fictício de exemplo: **Victor Andrade**.
Nenhum dado real de prospect entra antes do fechamento.

## Estrutura
```
index.html                  página única (hero, método, serviços, planos, agendamento, FAQ)
assets/css/style.css        visual próprio do nicho saúde/performance: tema claro
                            off-white #faf7f2, verde profundo #1d5c4d,
                            petróleo #12332b, terracota #e86a33 (CTAs)
assets/js/main.js           serviços/planos/horários + fluxo de agendamento
assets/img/logo-simbolo.svg monograma VA (favicon + cabeçalho)
```

## Como funciona o agendamento (demo)
Fluxo no navegador: serviço → dia (próximos 7, sem domingo) → horário livre →
nome/WhatsApp/objetivo → sinal de 50% no Pix **simulado** → código de confirmação.
Agendamentos ficam no `localStorage` do visitante; a aba "Painel do profissional"
lista e cancela (cancelar libera o horário). Telefone aparece mascarado no painel.

> Na versão real do cliente: trocar localStorage por banco/API (agenda sincronizada
> entre aparelhos, painel com senha) e o Pix simulado pela chave Pix verdadeira.

## Trocar para o cliente real
1. **Nome/logo/foto** — hero, cabeçalho, rodapé e `assets/img/logo-simbolo.svg`
2. **WhatsApp** — buscar `PLACEHOLDER` no `index.html` e a constante `WHATSAPP` no `main.js`
3. **Serviços e valores** — objeto `SERVICOS` no `main.js` (cards e fluxo leem dele)
4. **Planos** — objeto `PLANOS` no `main.js` (trimestral = 3× mensal −15%, calculado)
5. **Horários** — constante `HORARIOS` no `main.js`

## Publicar
Repositório GitHub + Netlify (sem build, publicar a raiz), desligar o selo
"Powered by Netlify" nas configurações do projeto.
