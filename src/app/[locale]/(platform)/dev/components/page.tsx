import { notFound } from "next/navigation";
import { Activity, Flame, Mountain, CloudLightning } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { KpiCard } from "@/components/data/kpi-card";
import { DataTable, type ColumnDef } from "@/components/data/data-table";
import { ChartContainer } from "@/components/data/chart-container";
import { Legend } from "@/components/map/legend";
import { LayerSelector } from "@/components/map/layer-selector";
import { MapControls } from "@/components/map/map-controls";
import {
  Skeleton,
  EmptyState,
  ErrorState,
  StaleBanner,
  OfflineBanner,
  NoWebGLFallback,
} from "@/components/feedback/states";

interface SampleRow {
  id: string;
  title: string;
  source: string;
  metric: string;
}

const sampleRows: SampleRow[] = [
  { id: "us7000-ex1", title: "Sample Seismic Event", source: "USGS", metric: "M 5.2" },
  { id: "eonet-ex2", title: "Sample Wildfire Event", source: "EONET", metric: "Active" },
];

const sampleColumns: ColumnDef<SampleRow>[] = [
  { key: "id", header: "ID", cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
  { key: "title", header: "Event", cell: (r) => r.title },
  { key: "source", header: "Source", cell: (r) => <Badge tone="primary">{r.source}</Badge> },
  { key: "metric", header: "Metric", cell: (r) => <span className="font-mono">{r.metric}</span> },
];

export default function DevComponentsPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="display text-[30px] leading-tight font-semibold text-[#E7EEF5]">
          GeoIntel Design System & States
        </h1>
        <p className="mt-1 text-sm text-[#8C9EAF]">
          Development showcase of primitives, map widgets, and all application states.
        </p>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Earthquakes" value="—" icon={<Activity className="h-4 w-4" />} accentColor="#FF5252" />
        <KpiCard label="Wildfires" value="—" icon={<Flame className="h-4 w-4" />} accentColor="#FF8A24" />
        <KpiCard label="Volcanoes" value="—" icon={<Mountain className="h-4 w-4" />} accentColor="#A855F7" />
        <KpiCard label="Storms" value="—" icon={<CloudLightning className="h-4 w-4" />} accentColor="#299BFF" />
      </section>

      <section className="panel p-5 space-y-4">
        <h2 className="display text-[15px] font-semibold text-[#E7EEF5]">Primitives</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Badge tone="success">Recent</Badge>
          <Badge tone="earthquake">USGS</Badge>
          <Badge tone="wildfire">FIRMS</Badge>
          <Badge tone="volcano">EONET</Badge>
          <Badge tone="storm">NOAA</Badge>
        </div>
        <div className="grid max-w-xl grid-cols-1 gap-4 sm:grid-cols-2">
          <Input placeholder="Coordinate or event ID..." aria-label="Sample input" />
          <div className="flex items-center gap-4">
            <Switch defaultChecked aria-label="Sample switch" />
            <Slider defaultValue={[50]} max={100} step={1} aria-label="Sample slider" />
          </div>
        </div>
        <Tabs defaultValue="tab1">
          <TabsList>
            <TabsTrigger value="tab1">Overview</TabsTrigger>
            <TabsTrigger value="tab2">Observations</TabsTrigger>
          </TabsList>
          <TabsContent value="tab1" className="text-xs text-[#8C9EAF]">
            Tab 1 content.
          </TabsContent>
          <TabsContent value="tab2" className="text-xs text-[#8C9EAF]">
            Tab 2 content.
          </TabsContent>
        </Tabs>
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <LayerSelector />
        <Legend />
        <div className="space-y-4">
          <MapControls />
          <ChartContainer title="Sample Chart Container" coverageNote="Coverage: fixture showcase only">
            <Skeleton className="h-28 w-full" />
          </ChartContainer>
        </div>
      </section>

      <section>
        <DataTable
          columns={sampleColumns}
          data={sampleRows}
          getRowKey={(r) => r.id}
        />
      </section>

      <section className="space-y-4">
        <h2 className="display text-[15px] font-semibold text-[#E7EEF5]">Application States</h2>
        <StaleBanner ageLabel="47m ago" />
        <OfflineBanner />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <EmptyState />
          <ErrorState providerName="USGS" />
          <NoWebGLFallback />
        </div>
      </section>
    </div>
  );
}
