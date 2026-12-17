# GeoIntel — Plano mestre de implementação

> **Para agentes:** executar fase a fase. Cada fase termina com lint + tsc + testes + build + inspeção visual + atualização de `memoria.md`. Antes de cada fase, gerar o plano de tarefas detalhado dessa fase (skill `superpowers:writing-plans`) — este documento é o plano mestre, não o plano tarefa-a-tarefa.

**Objetivo:** plataforma pública de inteligência geoespacial (26 rotas, EN + PT-PT) com dados reais USGS / NASA EONET / FIRMS / Open-Meteo / NOAA, projeto de destaque do portfólio.
**Spec:** especificação colada pelo utilizador (guardar em `docs/PRODUCT_SPEC.md` na Fase 0).
**Referências visuais:** `C:\Git\API\Referencias-site\` (12 PNG, inventário na §3).

## 1. Regras globais (valem para todas as fases)

- Next.js App Router, TypeScript strict, Tailwind, Radix, Motion, Lucide, react-globe.gl/Three, MapLibre, Turf, ECharts, TanStack Query/Table/Virtual, Zustand, Zod, Drizzle + Postgres/PostGIS, Redis, next-intl, Vitest, Playwright, axe-core. Versões estáveis compatíveis, lockfile no git.
- **Tokens (spec manda sobre os PNG):** bg `#060B12`, surface `#0C1520`, elevated `#121F2C`, border `#233443`, primary `#00D4E8`, text `#E7EEF5`, secondary `#8C9EAF`, success `#22C98B`; sismos `#FF5252`, incêndios `#FF8A24`, vulcões `#A855F7`, tempestades `#299BFF`, meteo `#22D3EE`. Inter + IBM Plex Mono. Sidebar 224→64 px, topbar 64, painel detalhe 320–380, grelha 4/8 px, raio 6–10, animações 150–250 ms.
- Proibido: gradientes exagerados, glassmorphism geral, emojis como ícones, cartões gigantes, decoração sem função, screenshots como fundo.
- **Integridade científica:** nada inventado. Os números dos PNG são ilustrativos.
- Nunca mostrar «Live» falso: cada dado mostra idade + origem (recente / cache / atrasado / indisponível).
- Segredos só no servidor (`FIRMS_MAP_KEY`, `INGEST_SECRET`). Sem SSRF, sem SQL concatenado, texto externo sanitizado.
- Uma falha de provider nunca derruba outro (isolamento por provider).
- Sem áudio. Idioma: PT-PT e EN (next-intl, chaves desde o dia 1, nenhuma string hardcoded).

## 2. Divergências referência ↔ spec (decisões)

| Referência mostra | Decisão |
|---|---|
| Área queimada (ha), severidade «Alta/Extrema», risco de tsunami, «Nível de Risco», intensidade MMI, duração estimada, índice de impacto | **Não implementar** sem fonte. Mostrar FRP (MW), confiança FIRMS, nº deteções; MMI/tsunami só se USGS fornecer (`mmi`, `tsunami`, `alert`, `sig`); separador «Impacto» = só campos reais. |
| «Pro / Saber mais», uptime 99,97 %, latência fixa, Copernicus/GDACS | Remover. Uptime e latência calculados de `source_health`. Só fontes integradas. |
| Paleta dos PNG (`#0A0F1A`, `#00E5FF`…) | Usar paleta da spec. |
| Fotografias do evento (Peru, Serra da Estrela) | Só imagem ilustrativa **identificada** ou mapa local; nunca foto «do evento». |
| Heat/Camadas «Vento», «Áreas queimadas», limites de placas | Só quando houver dados/licença (GIBS para satélite; placas tectónicas = dataset GeoJSON com licença verificada, senão fora). |
| Histórico 5 anos | Só USGS (FDSN) tem histórico real; EONET histórico via `days`/`start`. Cobertura indicada em cada gráfico. |
| «Dados em tempo real» no rodapé | Substituir por estado real por fonte. |

## 3. Inventário das referências → rotas

| PNG | Conteúdo | Rotas / componentes |
|---|---|---|
| Referência Visual…-1 | Landing + dashboard + mobile + paleta + tabela de páginas | `/`, `/dashboard`, tokens, marca |
| Prancha de Referência UI-2 | Sidebar expandida/colapsada, command palette, menu mobile, breadcrumbs, layer selector, legenda, globo fullscreen, mapa 2D, tooltip, coordenadas, controlos, seleção de região | `layout/*`, `CommandPalette`, `LayerSelector`, `Legend`, `MapControls`, `RegionSelect` |
| Painel de Inteligência Geoespacial-3 | Event explorer/detail + 5 módulos (sismos, incêndios, vulcões, tempestades, meteo) em miniatura | `/events`, `/events/[id]`, módulos |
| Painel GeoIntel de Análise-4 | Analytics global, regional, trends, replay, compare | `/analytics*`, `/replay`, `/compare` |
| Painel GeoIntel de Inteligência Global-5 | Search, saved, reports, exports, sources, status, settings, about, methodology, docs | utilitários + sistema |
| Painel UX…Estados-6 | 7 breakpoints + 7 estados (skeleton, vazio, API em baixo, stale, offline, sem WebGL, 404) | `feedback/*`, responsivo |
| Visão Global-1 | Dashboard completo desktop | `/dashboard` |
| Centro de Comando 3D-2 | Globo 3D com camadas, legenda, timeline, painel detalhe | `/globe` |
| Mapa Mundial-3 | Mapa 2D: filtros, clusters, detalhe, tabelas | `/map` |
| Eventos Globais-4 | Explorador: filtros avançados, tabela, mini-mapa, detalhe | `/events` |
| Inteligência Sísmica-5 | Módulo sismos | `/earthquakes` |
| Incêndios Florestais-6 | Módulo incêndios (global + regional) | `/wildfires` |

Fase 0 produz `docs/references/INVENTARIO.md` com este mapa por painel e copia os PNG para `docs/references/` (nomes originais mantidos).

## 4. Arquitetura (resumo)

- `src/server/providers/{usgs,eonet,firms,openmeteo,noaa}` — cliente HTTP (timeout, retry com backoff exponencial, allowlist de hosts) + schema Zod da resposta.
- `src/server/normalizers/*` — resposta Zod → `GeoEvent` / `EarthquakeEvent` / `FireDetection` / `StormObservation` / `WeatherSnapshot`.
- `src/server/ingestion/*` — runner idempotente (upsert por `(source, external_id)`), regista `ingestion_runs` e `source_health`.
- `src/server/repositories/*` (Drizzle + SQL PostGIS parametrizado), `services/*` (regras), `cache/*` (Redis + stale-while-error).
- Agendamento: **Vercel Hobby só tem cron diário** → cron diário Vercel + GitHub Actions `schedule` (5 min mínimo, best-effort) a chamar `POST /api/internal/ingest` com `INGEST_SECRET`; refresh sob-pedido stale-while-revalidate nas rotas de leitura. Documentado em `DEPLOYMENT.md`; sem prometer 60 s.
- Modelo e tabelas conforme spec §07 (`events`, `event_observations`, `earthquake_details`, `fire_detections`, `weather_snapshots`, `data_sources`, `ingestion_runs`, `source_health`, `regions`, `daily_aggregates`), índices GiST, `UNIQUE(source, external_id)`, observação ≠ evento.
- API interna §08, resposta `{ data, meta:{ source, fetchedAt, freshness, page… } , error? }`, Zod em todos os parâmetros, rate-limit Redis por IP.
- Estado cliente: URL = fonte de verdade dos filtros (validados com Zod, partilháveis); Zustand só para UI (sidebar, camadas, replay); TanStack Query para dados.

## 5. Fases

Cada fase: **Entrega · Testes · Aceitação visual (PNG)**.

### Fase 0 — Planeamento e auditoria
- Criar repo (`C:\Git\API\geointel`), `CLAUDE.md`, `memoria.md`, `docs/*` (PRODUCT_SPEC, ARCHITECTURE, DESIGN_SYSTEM, DATA_SOURCES, API_CONTRACTS, ROADMAP, TESTING, DEPLOYMENT, PROGRESS, adr/).
- **Verificar endpoints reais** (curl): USGS feeds + FDSN, EONET v3 (`events`, `categories`, `sources`), FIRMS (precisa MAP_KEY — pedir ao utilizador), Open-Meteo forecast/geocoding/historical, NOAA NHC GIS. Guardar respostas reais como fixtures (marcadas).
- Licenças/atribuição: NASA GIBS, Visible Earth, Natural Earth, OpenFreeMap/OSM, Open-Meteo (não comercial), USGS. Tiles: OpenFreeMap (sem chave) — não usar tile.openstreetmap.org.
- Decidir BD alojada (Neon vs Supabase) e confirmar PostGIS + limites free.
- **Aceitação:** inventário completo, matriz de divergências §2 aprovada, ADR-001 (stack), ADR-002 (ingestão/agendamento).

### Fase 1 — Foundation
- Next + TS strict + Tailwind + ESLint + Prettier, Docker Compose (postgis + redis), Drizzle config, Vitest, Playwright, GitHub Actions CI (lint, tsc, unit, build), `.env.example`, validação de env com Zod.
- **Teste:** `docker compose up` + `npm run check` verdes; CI verde.

### Fase 2 — Design system + shell
- Tokens (CSS vars + Tailwind), fontes locais, Lucide.
- Componentes: Button, Input, Select, Tabs, Tooltip, Dialog, Drawer, Switch, Slider, Badge, KpiCard, DataTable base, ChartContainer, Legend, LayerSelector, MapControls, Skeleton, EmptyState, ErrorState, StaleBanner, OfflineBanner.
- Shell: Sidebar (224/64, recolhível), Topbar (64, pesquisa Ctrl+K, estado fontes, hora UTC), CommandPalette (Prancha-2), Breadcrumbs, bottom-nav mobile + menu overlay, rotas 404.
- i18n PT/EN com seletor. Página `/dev/components` (só dev) com todos os estados.
- **Teste:** unit dos hooks de atalhos (não disparam em inputs); axe no shell; screenshots 1920/1440/390 vs Prancha-2 e Estados-6.

### Fase 3 — Data engine
- Providers USGS, EONET, FIRMS (opcional: sem chave → `unconfigured`), Open-Meteo, NOAA (best-effort, cobertura documentada).
- Normalizers + schema DB + migrations PostGIS + repositórios + ingestão idempotente + `source_health` real + Redis cache/rate-limit.
- Endpoints `/api/events`, `/api/events/[id]`, `/api/sources`, `/api/health`, `/api/internal/ingest` (Bearer secret, comparação constant-time).
- **Testes:** unit (cada normalizer com fixture real + casos nulos/geometria polígono), integração (repositório com PG real: reingerir 2× → 0 duplicados; observações ≠ eventos), falha de provider isolada, 401 sem secret, retry/timeout com servidor falso.

### Fase 4 — Landing + dashboard
- `/` (Referência-1: hero cinematográfico, features, fontes, tecnologia, CTA; globo hero lazy com fallback estático real só como poster do globo, não como UI).
- `/dashboard` (Visão Global-1): KPIs reais com variação vs período anterior (calculada), mapa mini, eventos recentes, donut por tipo, atividade 24 h, fontes (de `source_health`), regiões com mais atividade (agregado por país). Sem «+12 %» inventados: ocultar delta se não houver período anterior completo.
- **Teste:** unit das agregações e deltas; E2E dashboard com BD semeada de fixtures; estados loading/erro parcial.

### Fase 5 — Globo 3D + mapa 2D
- `/globe` (Centro de Comando-2): react-globe.gl lazy, textura otimizada (Visible Earth/Blue Marble, licença ok), camadas, legenda, clustering/limite de marcadores, câmara animada, pesquisa (geocoding), fullscreen, coordenadas, timeline stub integrada ao replay (Fase 12), reduced-motion, deteção WebGL → fallback 2D/lista.
- `/map` (Mapa-3): MapLibre + OpenFreeMap, estilos mapa/satélite (GIBS)/terreno, clusters, painel filtros, seleção de região (retângulo/polígono/raio com Turf), painel detalhe sincronizado, estado na URL.
- **Teste:** unit do clustering/seleção geográfica; E2E clique em marcador → detalhe; teste sem WebGL (forçar); FPS medido e registado.

### Fase 6 — Event Explorer + detalhe
- `/events` (Eventos-4): TanStack Table + Virtual, paginação server-side, ordenação, filtros avançados (tipo, período, região, fonte; **severidade só onde existir escala real**, p.ex. magnitude), mini-mapa, painel lateral, exportação ligada à Fase 14.
- `/events/[id]`: ID original, timestamps (observação / atualização do provider / fetch), propriedades reais, fonte, eventos próximos (PostGIS `ST_DWithin`), mapa local, guardar/partilhar.
- **Teste:** E2E linha→mapa centra e seleciona; filtros na URL restauram estado; 404 de id inexistente.

### Fase 7 — Earthquake Intelligence (`/earthquakes`)
- Sísmica-5: KPIs (contagem, M máx, profundidade média, regiões ativas), mapa+globo toggle, filtros magnitude/profundidade/região, magnitude no tempo, distribuição por profundidade, tabela, detalhe (mag, prof, coords, `tsunami`/`alert`/`mmi` **só se presentes**, link USGS, ID evento). Histórico via FDSN com limites.
- Placas tectónicas: só se dataset licenciado.
- **Teste:** agregações (bins de profundidade), caso `mmi=null`, `tsunami=0`.

### Fase 8 — Wildfire Intelligence (`/wildfires`)
- Incêndios-6 adaptada: EONET wildfires (eventos) + FIRMS (deteções VIIRS/MODIS) com aviso explícito «deteções térmicas ≠ incêndios únicos». Métricas: nº deteções, FRP total/máx, confiança, países (reverse por polígonos Natural Earth), tendência de deteções. **Sem área queimada.** Vista regional com mapa local. Sem chave FIRMS → módulo funciona só com EONET e mostra banner «FIRMS não configurado».
- **Teste:** parser CSV FIRMS com fixture (confiança `h/n/l` vs numérica), estado unconfigured.

### Fase 9 — Volcano & Storm
- `/volcanoes`: eventos EONET vulcões, mapa regional, cronologia de observações, links das fontes. Sem «nível de alerta» inventado; mostrar o que a fonte tiver.
- `/storms`: EONET `severeStorms` + NOAA NHC (onde coberto: Atlântico/Pacífico Leste), trajetória observada de `event_observations`, **previsão só do NHC, rotulada**; categoria Saffir-Simpson só se vier do NHC; nota de cobertura.
- **Teste:** geometrias linha/ponto múltiplas por evento → 1 evento N observações; cobertura NHC fora de área.

### Fase 10 — Weather (`/weather`)
- Open-Meteo: pesquisa por geocoding, condições atuais, horária, 7 dias, vento/precipitação/humidade/pressão, unidades e timezone das definições, mapa. Cache 15 min por localização (Redis), rate-limited. Camada radar só se fonte/licença verificada (GIBS ou Open-Meteo não tem radar → omitir).
- **Teste:** conversão de unidades, weather_code→ícone/texto i18n, cache hit/miss.

### Fase 11 — Analytics
- `/analytics`, `/analytics/regions`, `/analytics/trends` (Análise-4): agregações SQL (`daily_aggregates` + consultas PostGIS), comparação com período anterior, seletor continente/país/área (tabela `regions` Natural Earth), granularidade dia/semana/mês, **indicador de cobertura histórica** (início real dos dados por fonte). Backfill controlado USGS (FDSN, janelas) documentado; não prometer 5 anos antes de existir.
- **Teste:** agregações com datasets sintéticos marcados (unit), consultas regionais com PG real, buckets por semana/mês (fronteiras de fuso).

### Fase 12 — Temporal Replay (destaque)
- `/replay`: motor temporal puro (`ReplayEngine`: `seek`, `play`, `pause`, `setSpeed 1/2/5/10`, `visibleAt(t)`), pré-carregamento por janelas, globo e mapa, scrub, camadas, tempo atual, badge «Modo replay» vs «Modo atual», Espaço = play/pause. Estatísticas até ao instante.
- **Teste:** unit extenso do motor (ordem, limites, velocidade, seek para trás, evento na fronteira, intervalo vazio); E2E play→contador cresce→pause→scrub.

### Fase 13 — Compare (`/compare`)
- Até 4 regiões, filtros comuns, tabela, gráficos sincronizados (crosshair partilhado), mapa com regiões destacadas, estado na URL.
- **Teste:** 5.ª região bloqueada, normalização por área opcional documentada, regiões sobrepostas.

### Fase 14 — Ferramentas
- `/search` (Ctrl+K reutiliza): país, região, evento, coordenadas (`38.7, -9.1`), ID; `/saved` (localStorage versionado + pastas + pesquisas guardadas, **alertas só locais ou removidos** — sem push); `/reports` (wizard 4 passos → PDF com título, período, região, fontes, estatísticas, gráficos, metodologia); `/exports` (CSV/JSON/GeoJSON respeitando filtros, tamanho estimado real, CSV com proteção a injeção de fórmulas, streaming).
- **Teste:** parser de pesquisa (coordenadas, ID, país), export = exatamente os filtros, GeoJSON válido, PDF gerado contém fontes+metodologia, storage corrompido não parte `/saved`.

### Fase 15 — Sistema e docs
- `/sources`, `/status` (latência/uptime **calculados**, falhas, última sync OK), `/settings` (idioma, fuso, unidades, auto-refresh, camadas, reduced motion), `/about`, `/methodology`, `/docs`, aviso «não substitui sistemas oficiais de emergência» no rodapé e landing.
- **Teste:** status sem dados = «sem medições» (nunca 100 %); settings persistem e aplicam.

### Fase 16 — Mobile + a11y
- Responsivo conforme Estados-6: 1920/1440/1280/1024/768/390/320, bottom-nav, bottom sheets, gráficos simplificados, alvos ≥ 44 px, foco visível, ARIA, tabelas navegáveis por teclado, alternativa textual ao globo, reduced-motion.
- **Teste:** Playwright em 7 viewports sem overflow horizontal; axe sem violações sérias em todas as 26 rotas.

### Fase 17 — Performance + segurança
- Lazy do globo/mapa, texturas comprimidas, limitar marcadores, virtualização, headers/CSP, rate-limit, `npm audit`, revisão SSRF/SQL/secrets/logs.
- **Alvos medidos:** Lighthouse landing ≥ 90 perf / ≥ 95 a11y, LCP ≤ 2,5 s, CLS ≤ 0,1, INP ≤ 200 ms. Registar resultados reais em `PROGRESS.md`.

### Fase 18 — QA
- Cobertura lógica crítica ≥ 80 %, E2E: navegação das 26 rotas, pesquisa, filtros, seleção, replay, export, erro de provider, sem chave FIRMS, offline, sem WebGL; comparação screenshot vs PNG; auditorias (visual, funcional, dados, mobile, segurança).

### Fase 19 — Deploy + portfólio
- Vercel + Neon/Supabase + Upstash; cron + Actions; README, screenshots, case study; deploy verificado em produção.

## 6. Ordem de risco (resolver cedo)
1. Fase 0: confirmar endpoints, MAP_KEY FIRMS, PostGIS na BD alojada.
2. Fase 3: modelo observação vs evento (EONET multi-geometria) — erro aqui contamina analytics.
3. Fase 5: desempenho do globo com muitos pontos.
4. Fase 11: cobertura histórica real (backfill USGS).

## 7. Definição de pronto (por fase)
`npm run lint && npm run typecheck && npm test && npm run build` verdes **executados de facto**; screenshot comparada à referência; sem dados inventados; `memoria.md` atualizado; limitações registadas.

## 8. O que preciso do utilizador
- `FIRMS_MAP_KEY` (grátis, firms.modaps.eosdis.nasa.gov/api/map_key).
- Contas: GitHub, Vercel, Neon ou Supabase, Upstash (só na Fase 19; antes tudo local em Docker).
- Confirmar pasta do projeto (proposta: `C:\Git\API\geointel`).
