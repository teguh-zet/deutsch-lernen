import { GUIDE } from '../../data/artifact';
import { Card, ScreenHeader } from '../../components/ui';

/** Panduan belajar (dari prototipe): cara pakai, jalur cepat, roadmap, kosakata inti, sumber. */
export function GuideScreen() {
  return (
    <div>
      <ScreenHeader title="Panduan" subtitle="Strategi, jadwal, dan roadmap" />
      <Card className="p-0">
        {GUIDE.map((g, i) => (
          <details key={g.id} open={i === 0} className="group border-t border-line px-4 first:border-t-0">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-2 py-3 [&::-webkit-details-marker]:hidden">
              <h2 className="font-display text-lg font-extrabold">{g.title}</h2>
              <span className="text-2xl font-semibold text-red group-open:rotate-45 transition">+</span>
            </summary>
            <div className="prose-mat pb-4" dangerouslySetInnerHTML={{ __html: g.html.replace(/<a /g, '<a target="_blank" rel="noopener noreferrer" ') }} />
          </details>
        ))}
      </Card>
    </div>
  );
}
