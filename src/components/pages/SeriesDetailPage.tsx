import { useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { BaseCrudService } from '@/integrations';
import { ConcertEventSeries, Concerts, Events } from '@/entities/index';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Image } from '@/components/ui/image';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useLanguageStore } from '@/lib/languageStore';
import { richTextParser } from '@/lib/richTextParser';
import moment from 'moment';

export default function SeriesDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { language } = useLanguageStore();
  const [series, setSeries] = useState<ConcertEventSeries | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadSeries = async () => {
      if (!id) return;
      try {
        setIsLoading(true);
        const data = await BaseCrudService.getById<ConcertEventSeries>('concerteventseries', id, {
          multiRef: ['concerts_series', 'events_series'],
        });
        setSeries(data);
      } catch (err) {
        setError('Failed to load series details');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    loadSeries();
  }, [id]);

  const getLanguageField = (zhValue: string | undefined, enValue: string | undefined): string => {
    return language === 'zh' ? (zhValue || '') : (enValue || '');
  };

  const getRichContentField = (zhValue: any, enValue: any): string => {
    const content = language === 'zh' ? zhValue : enValue;
    return richTextParser(content);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <LoadingSpinner />
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !series) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-heading text-foreground mb-4">Series Not Found</h1>
            <p className="text-secondary-foreground">{error || 'The series you are looking for does not exist.'}</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const seriesName = getLanguageField(series.nameZh, series.nameEn);
  const concerts = (series.concerts_series || []) as Concerts[];
  const events = (series.events_series || []) as Events[];
  const combinedItems = [...concerts, ...events].sort((a, b) => {
    const dateA = new Date(a.date || 0).getTime();
    const dateB = new Date(b.date || 0).getTime();
    return dateB - dateA;
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero Section with Cover Image */}
        {series.seriesImage && (
          <section className="w-full h-96 overflow-hidden">
            <Image
              src={series.seriesImage}
              alt={seriesName}
              className="w-full h-full object-cover"
              width={1600}
            />
          </section>
        )}

        {/* Series Details Container */}
        <section className="w-full max-w-[100rem] mx-auto px-6 py-12">
          {/* Series Title */}
          <div className="mb-12">
            <h1 className="text-5xl font-heading text-primary mb-2">{seriesName}</h1>
          </div>

          {/* Series Information Table */}
          <div className="mb-12">
            <h2 className="text-2xl font-heading text-foreground mb-6">Series Information</h2>
            <div className="bg-secondary rounded-lg overflow-hidden">
              <table className="w-full">
                <tbody>
                  {series.nameZh && (
                    <tr className="border-b border-muted-grey">
                      <td className="px-6 py-4 font-paragraph text-sm text-muted-grey w-1/3">
                        {language === 'zh' ? 'Series Name (Chinese)' : 'Series Name (Chinese)'}
                      </td>
                      <td className="px-6 py-4 font-paragraph text-foreground">{series.nameZh}</td>
                    </tr>
                  )}
                  {series.nameEn && (
                    <tr className="border-b border-muted-grey">
                      <td className="px-6 py-4 font-paragraph text-sm text-muted-grey w-1/3">
                        {language === 'zh' ? 'Series Name (English)' : 'Series Name (English)'}
                      </td>
                      <td className="px-6 py-4 font-paragraph text-foreground">{series.nameEn}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Rich Content Sections */}
          {(series.descriptionZh || series.descriptionEn) && (
            <div className="mb-12">
              <h2 className="text-2xl font-heading text-foreground mb-6">Description</h2>
              <div className="bg-secondary rounded-lg p-8">
                <div
                  className="font-paragraph text-foreground leading-relaxed whitespace-pre-wrap"
                  dangerouslySetInnerHTML={{
                    __html: getRichContentField(series.descriptionZh, series.descriptionEn),
                  }}
                />
              </div>
            </div>
          )}

          {/* Combined Concerts and Events List */}
          {combinedItems.length > 0 && (
            <div className="mb-12">
              <h2 className="text-2xl font-heading text-foreground mb-6">
                {language === 'zh' ? 'Related Concerts & Events' : 'Related Concerts & Events'}
              </h2>
              <div className="space-y-6">
                {combinedItems.map((item) => {
                  const isConcert = 'code' in item;
                  const itemTitle = getLanguageField(
                    isConcert ? (item as Concerts).titleZh : (item as Events).titleZh,
                    isConcert ? (item as Concerts).titleEn : (item as Events).titleEn
                  );
                  const itemSubtitle = getLanguageField(
                    isConcert ? (item as Concerts).subtitleZh : (item as Events).subtitleZh,
                    isConcert ? (item as Concerts).subtitleEn : (item as Events).subtitleEn
                  );
                  const itemDate = item.date ? moment(item.date).format('YYYY-MM-DD') : '';
                  const itemVenue = getLanguageField(
                    isConcert ? (item as Concerts).venueZh : (item as Events).dateTimeVenueZh,
                    isConcert ? (item as Concerts).venueEn : (item as Events).dateTimeVenueEn
                  );

                  return (
                    <div
                      key={item._id}
                      className="bg-secondary rounded-lg p-6 border border-muted-grey hover:border-primary transition-colors"
                    >
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="text-xl font-heading text-primary mb-2">{itemTitle}</h3>
                          {itemSubtitle && (
                            <p className="text-sm font-paragraph text-secondary-foreground mb-3">
                              {itemSubtitle}
                            </p>
                          )}
                          <div className="space-y-1">
                            {itemDate && (
                              <p className="text-sm font-paragraph text-muted-grey">
                                <span className="text-primary">Date:</span> {itemDate}
                              </p>
                            )}
                            {itemVenue && (
                              <p className="text-sm font-paragraph text-muted-grey">
                                <span className="text-primary">Venue:</span> {itemVenue}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="md:text-right">
                          <span className="inline-block px-3 py-1 bg-primary text-background text-xs font-paragraph rounded">
                            {isConcert ? 'Concert' : 'Event'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Empty State for Combined Items */}
          {combinedItems.length === 0 && (
            <div className="mb-12 bg-secondary rounded-lg p-8 text-center">
              <p className="font-paragraph text-muted-grey">
                {language === 'zh' ? 'No related concerts or events' : 'No related concerts or events'}
              </p>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
