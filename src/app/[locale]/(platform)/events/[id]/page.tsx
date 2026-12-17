import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { getEventById } from "@/server/repositories/events";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";
import { EventActions } from "@/components/events/event-actions";

export const dynamic = "force-dynamic";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    notFound();
  }

  let event: Awaited<ReturnType<typeof getEventById>> = null;
  try {
    event = await getEventById(numericId);
  } catch {
    notFound();
  }

  if (!event) {
    notFound();
  }

  const eq = event.earthquake;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge tone="primary">{event.eventType}</Badge>
            <span className="font-mono text-xs text-[#8C9EAF]">
              ID: {event.externalId}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-semibold text-[#E7EEF5]">
            {event.title}
          </h1>
          <p className="mt-1 font-mono text-xs text-[#8C9EAF]">
            Observed: {event.occurredAt.toISOString()} · Fetched:{" "}
            {event.fetchedAt.toISOString()}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <EventActions
            eventId={event.id}
            title={event.title}
            eventType={event.eventType}
          />
          {event.sourceUrl ? (
            <a
              href={event.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-[6px] bg-[#00D4E8] px-3 text-xs font-medium text-[#060B12] hover:bg-[#22D3EE]"
            >
              Upstream Source
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : null}
        </div>
      </div>

      {/* Real Properties */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-4">
          <div className="text-xs text-[#8C9EAF]">Coordinates</div>
          <div className="mt-1 font-mono text-sm text-[#E7EEF5]">
            {event.lat.toFixed(4)}, {event.lon.toFixed(4)}
          </div>
        </div>
        <div className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-4">
          <div className="text-xs text-[#8C9EAF]">Source</div>
          <div className="mt-1 font-mono text-sm uppercase text-[#E7EEF5]">
            {event.source}
          </div>
        </div>
        {eq?.mag !== null && eq?.mag !== undefined ? (
          <div className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-4">
            <div className="text-xs text-[#8C9EAF]">Magnitude</div>
            <div className="mt-1 font-mono text-sm text-[#FF5252]">
              M {eq.mag.toFixed(1)} {eq.magType ?? ""}
            </div>
          </div>
        ) : null}
        {eq?.depthKm !== null && eq?.depthKm !== undefined ? (
          <div className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-4">
            <div className="text-xs text-[#8C9EAF]">Depth</div>
            <div className="mt-1 font-mono text-sm text-[#E7EEF5]">
              {eq.depthKm.toFixed(1)} km
            </div>
          </div>
        ) : null}
        {eq?.mmi !== null && eq?.mmi !== undefined ? (
          <div className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-4">
            <div className="text-xs text-[#8C9EAF]">USGS MMI</div>
            <div className="mt-1 font-mono text-sm text-[#E7EEF5]">
              {eq.mmi.toFixed(1)}
            </div>
          </div>
        ) : null}
        {eq?.tsunami !== null && eq?.tsunami !== undefined ? (
          <div className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-4">
            <div className="text-xs text-[#8C9EAF]">USGS Tsunami Flag</div>
            <div className="mt-1 font-mono text-sm text-[#E7EEF5]">
              {eq.tsunami ? "1 (Flagged)" : "0"}
            </div>
          </div>
        ) : null}
      </div>

      {/* Observations & Nearby */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-4">
          <h2 className="text-sm font-semibold text-[#E7EEF5]">
            Observations ({event.observations.length})
          </h2>
          <ul className="mt-3 space-y-2 text-xs">
            {event.observations.map((obs) => (
              <li
                key={obs.id}
                className="flex items-center justify-between rounded-[6px] border border-[#233443] bg-[#121F2C]/50 px-3 py-2 font-mono"
              >
                <span className="text-[#E7EEF5]">
                  {obs.observedAt.toISOString()}
                </span>
                <span className="text-[#8C9EAF]">
                  {obs.lat.toFixed(2)}, {obs.lon.toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-[10px] border border-[#233443] bg-[#0C1520] p-4">
          <h2 className="text-sm font-semibold text-[#E7EEF5]">
            Nearby Events ({event.nearby.length})
          </h2>
          {event.nearby.length === 0 ? (
            <p className="mt-3 text-xs text-[#8C9EAF]">
              No nearby events recorded within ~2° bounding box.
            </p>
          ) : (
            <ul className="mt-3 space-y-2 text-xs">
              {event.nearby.map((n) => (
                <li key={n.id}>
                  <Link
                    href={`/events/${n.id}`}
                    className="flex items-center justify-between rounded-[6px] border border-[#233443] bg-[#121F2C]/50 px-3 py-2 hover:border-[#00D4E8]/60"
                  >
                    <span className="text-[#E7EEF5]">{n.title}</span>
                    <span className="font-mono text-[#8C9EAF]">
                      {n.eventType}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
