# GeoIntel — Inventário de Referências Visuais

Todas as 12 imagens originais foram copiadas de `Referencias-site/` para `docs/references/` mantendo os nomes originais.

## 1. Mapa Referência → Rotas e Componentes

| Ficheiro PNG | Conteúdo principal | Rotas / Componentes alvo |
|---|---|---|
| `Referência Visual GeoIntel_ Monitorização Terrestre em Tempo Real-1.png` | Landing page (desktop + mobile), Global Overview Dashboard, paleta de cores, tipografia, fontes, tabela de páginas | `/`, `/dashboard`, tokens base, marca GeoIntel |
| `Prancha de Referência UI GeoIntel-2.png` | Sidebar expandida (224px) e colapsada (64px), Command Palette (`Ctrl+K`), menu mobile overlay, breadcrumbs, layer selector, legenda interativa, globo fullscreen, mapa 2D, tooltip de evento, painel de coordenadas, controlos de mapa, seleção de região | `layout/*`, `CommandPalette`, `Breadcrumbs`, `LayerSelector`, `Legend`, `MapControls`, `CoordinatePanel`, `RegionSelect` |
| `Painel de Inteligência Geoespacial GeoIntel-3.png` | Explorador de eventos, detalhe de evento e miniaturas dos 5 módulos (sismos, incêndios, vulcões, tempestades, meteo) | `/events`, `/events/[id]`, módulos temáticos |
| `Painel GeoIntel de Análise Geoespacial-4.png` | Analytics global, análise regional, tendências, replay temporal, comparação de regiões | `/analytics`, `/analytics/regions`, `/analytics/trends`, `/replay`, `/compare` |
| `Painel GeoIntel de Inteligência Global-5.png` | Pesquisa global, guardados, relatórios, exportações, fontes, estado do sistema, definições, sobre, metodologia, docs | `/search`, `/saved`, `/reports`, `/exports`, `/sources`, `/status`, `/settings`, `/about`, `/methodology`, `/docs` |
| `Painel UX GeoIntel_ Interfaces Responsivas e Estados da Aplicação-6.png` | 7 breakpoints (1920/1440/1280/1024/768/390/320) e 7 estados (skeleton, vazio, API em baixo, stale, offline, sem WebGL, 404) | `feedback/*`, responsive layout, `not-found.tsx` |
| `Painel GeoIntel de Visão Global-1.png` | Dashboard operacional completo desktop | `/dashboard` |
| `Centro de Comando GeoIntel 3D-2.png` | Globo 3D interativo com camadas, legenda, timeline e painel detalhe | `/globe` |
| `Painel GeoIntel_ Mapa Mundial em Tempo Real-3.png` | Mapa 2D com filtros, clusters, detalhe e tabelas | `/map` |
| `Painel GeoIntel de Eventos Globais-4.png` | Explorador de eventos com filtros avançados, tabela virtualizada, mini-mapa e painel detalhe | `/events` |
| `Painel Global de Inteligência Sísmica-5.png` | Módulo de inteligência sísmica | `/earthquakes` |
| `Dashboard GeoIntel_ Incêndios Florestais-6.png` | Módulo de incêndios florestais (vista global + regional) | `/wildfires` |

## 2. Matriz de Divergências (Referência PNG ↔ Spec)

| Elemento nos PNG | Decisão da Spec |
|---|---|
| Paleta `#0A0F1A` / `#00E5FF` | Substituir pelos tokens da spec: bg `#060B12`, surface `#0C1520`, elevated `#121F2C`, border `#233443`, primary `#00D4E8` |
| Badge «Live Data» / «Dados em tempo real» | Substituir por estado real por fonte com idade e origem (`recente` / `cache` / `atrasado` / `indisponível`) |
| Deltas fixos (`+12%`, `+28%`) | Calcular variação real face ao período anterior; ocultar delta se não existir período anterior completo |
| Área queimada (ha), severidade «Alta/Extrema», risco tsunami inventado, «Nível de Risco», MMI/duração/índice inventados | **Não implementar** sem fonte. Incêndios: FRP (MW), confiança FIRMS, nº deteções. Sismos: `mmi`, `tsunami`, `alert`, `sig` apenas se fornecidos pelo USGS |
| «Pro / Saber mais», uptime 99,97 %, latência fixa, Copernicus/GDACS | Remover. Uptime e latência calculados a partir de `source_health`. Apenas fontes integradas |
| Fotografias de eventos (Peru, Serra da Estrela) | Usar apenas mapa local ou imagem ilustrativa explicitamente identificada |
| Camadas «Weather (Radar)», «Áreas queimadas», placas tectónicas | Omitir radar sem fonte verificada; satélite via NASA GIBS; placas apenas com GeoJSON licenciado verificado |
| Histórico 5 anos | Indicar cobertura real por fonte em cada gráfico (USGS via FDSN; EONET via `days`/`start`) |
