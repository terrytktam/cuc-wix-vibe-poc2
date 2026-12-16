import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { BaseCrudService } from '@/integrations';
import { ConcertEventSeries, Concerts, Events } from '@/entities/index';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { Image } from '@/components/ui/image';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ReadingProgressBar from '@/components/ReadingProgressBar';
import { useLanguageStore } from '@/lib/languageStore';
import { parseRichText } from '@/lib/richTextParser';
import { Calendar, MapPin } from 'lucide-react';

export default function SeriesDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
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
    return parseRichText(content);
  };

  const concerts = (series?.concerts_series || []) as Concerts[];
  const events = (series?.events_series || []) as Events[];
  const combinedItems = [...concerts, ...events].sort((a, b) => {
    const dateA = new Date(a.date || 0).getTime();
    const dateB = new Date(b.date || 0).getTime();
    return dateB - dateA;
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <ReadingProgressBar />
        <main className="flex-1 flex items-center justify-center pt-32">
          <LoadingSpinner />
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !series) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <ReadingProgressBar />
        <Header />
        <main className="flex-1 flex items-center justify-center pt-32">
          <div className="text-center">
            <h1 className="text-2xl font-heading text-foreground mb-4">
              {language === 'en' ? 'Series Not Found' : '系列未找到'}
            </h1>
            <p className="text-secondary-foreground">
              {error || (language === 'en' ? 'The series you are looking for does not exist.' : '您要查找的系列不存在')}
            </p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Header />
      <ReadingProgressBar />
      <main className="flex-1">
        {/* Hero Section with Cover Image */}
        {series.seriesImage && (
          <section className="w-full h-96 overflow-hidden">
            <Image
              src={series.seriesImage}
              alt={getLanguageField(series.nameZh, series.nameEn)}
              className="w-full h-full object-cover"
              width={1600}
            />
          </section>
        )}

        {/* Series Details Container */}
        <section className="w-full max-w-[100rem] mx-auto px-6 py-12 pt-32">
          {/* Series Title */}
          <div className="mb-12">
            <h1 className="text-5xl font-heading text-primary mb-2">
              {getLanguageField(series.nameZh, series.nameEn)}
            </h1>
          </div>

          {/* Description Section */}
          {(series.descriptionZh || series.descriptionEn) && (
            <div className="mb-12">
              <h2 className="text-2xl font-heading text-foreground mb-6">
                {language === 'en' ? 'Series Information' : '系列信息'}
              </h2>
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
                {language === 'en' ? 'Related Concerts & Events' : '相關音樂會及活動'}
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
                  const itemDate = item.date ? new Date(item.date).toLocaleDateString(language === 'en' ? 'en-US' : 'zh-TW', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  }) : '';
                  const itemVenue = getLanguageField(
                    isConcert ? (item as Concerts).venueZh : (item as Events).dateTimeVenueZh,
                    isConcert ? (item as Concerts).venueEn : (item as Events).dateTimeVenueEn
                  );
                  const itemCode = isConcert ? (item as Concerts).code : (item as Events).eventCode;

                  const handleItemClick = () => {
                    if (isConcert) {
                      navigate(`/${language}/concert/${itemCode}`);
                    } else {
                      navigate(`/${language}/event/${itemCode}`);
                    }
                  };

                  return (
                    <div
                      key={item._id}
                      onClick={handleItemClick}
                      className="bg-secondary rounded-lg p-6 border border-muted-grey hover:border-primary transition-all cursor-pointer hover:bg-opacity-80"
                    >
                      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="text-xl font-heading text-primary mb-2">{itemTitle}</h3>
                          {itemSubtitle && (
                            <p className="text-sm font-paragraph text-foreground opacity-70 mb-3">
                              {itemSubtitle}
                            </p>
                          )}
                          <div className="space-y-2">
                            {itemDate && (
                              <div className="flex items-center gap-2 text-sm font-paragraph text-foreground">
                                <Calendar size={16} className="text-primary flex-shrink-0" />
                                <span>{itemDate}</span>
                              </div>
                            )}
                            {itemVenue && (
                              <div className="flex items-center gap-2 text-sm font-paragraph text-foreground">
                                <MapPin size={16} className="text-primary flex-shrink-0" />
                                <span>{itemVenue}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="md:text-right flex-shrink-0">
                          <span className="inline-block px-3 py-1 bg-primary text-background text-xs font-paragraph rounded">
                            {isConcert ? (language === 'en' ? 'Concert' : '音樂會') : (language === 'en' ? 'Event' : '活動')}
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
                {language === 'en' ? 'No related concerts or events' : '沒有相關的音樂會或活動'}
              </p>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
