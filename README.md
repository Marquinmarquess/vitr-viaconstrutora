# Vitrúvia Construtora: site institucional

Site estático, sem build. Publicado na Vercel direto da branch `main`.

```
index.html          conteúdo e SEO (schema GeneralContractor + FAQPage)
assets/site.css     estilos (tokens no :root)
assets/site.js      CONFIG + hero, abas do app, vídeo, diagnóstico
assets/media/       fotos e vídeo de drone da obra real (do Instagram da Vitrúvia)
assets/og.jpg       imagem de compartilhamento (1200 x 630)
vercel.json         noindex enquanto for prévia
```

## O que editar (tudo no topo de `assets/site.js`, objeto `CONFIG`)

| Campo | Situação |
|---|---|
| `whatsapp` | (61) 99363-7953, lido na placa da obra. Confirmar com o cliente. |
| `cnpj` | Falta. |
| `obras` | Região, área e etapa de cada obra. Fotos da Durães e da Casa Guará. |
| `equipe` | Sobrenome do engenheiro Tiago e nº do CREA-DF (estão na placa). Fotos. |
| `depoimentos` | Transcrever do destaque "Depoimentos" e mudar `depoimentosReais` para `true`. |
| `mostrarPendencias` | Deixar `false` na versão final para esconder os "a confirmar". |

## Antes de publicar a versão final

- Confirmar com o cliente o que o app mostra de fato (diário, cronograma, gastos). As telas do site são demonstração.
- Remover o header `X-Robots-Tag: noindex` do `vercel.json`.
- Trocar `vitruvia-construtora.vercel.app` pelo domínio final no `canonical` e no `og:image` do `index.html`.

## Hero

O desenho técnico é feito em canvas (função `hero()` em `site.js`) e avança com o scroll em 5 etapas. Não usa vídeo nem imagem, então carrega na hora e não custa crédito de IA.

## Rastreamento

Todo botão de WhatsApp manda a mensagem da origem dele e anexa `utm_source/utm_campaign` quando existem. Eventos no `dataLayer`: `clique_whatsapp`, `diagnostico_inicio`, `diagnostico_enviado`. Falta instalar o GTM/GA4.
