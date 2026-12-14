import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Image } from '@/components/ui/image';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ReadingProgressBar from '@/components/ReadingProgressBar';
import { BaseCrudService } from '@/integrations';
import { ConcertEventSeries } from '@/entities';
import { useLanguageStore, buildLocalizedPath } from '@/lib/languageStore';
import { useSEO } from '@/hooks/useSEO';

export default function SeriesSummaryPage() {
  const [series, setSeries] = useState<ConcertEventSeries[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { language } = useLanguageStore();
  useSEO('series');

  useEffect(() => {
    loadSeries();
  }, []);

  const loadSeries = async () => {
    try {
      const { items } = await BaseCrudService.getAll<ConcertEventSeries>('concerteventseries');
      setSeries(items);
    } catch (error) {
      console.error('Error loading series:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getSeriesName = (item: ConcertEventSeries) => {
    return language === 'en' ? item.nameEn : item.nameZh;
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-paragraph">
      <ReadingProgressBar />
      <Header />
      
      <main className="pt-32 pb-32">
        <div className="max-w-[100rem] mx-auto px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-20"
          >
            <h1 className="font-heading text-6xl md:text-7xl lg:text-8xl mb-8 text-foreground">
              {language === 'en' ? 'Concert Series' : '音樂會系列'}
            </h1>
            <p className="text-xl md:text-2xl max-w-4xl mx-auto leading-relaxed">
              {language === 'en' 
                ? 'Explore our diverse collection of concert series' 
                : '探索我們多樣化的音樂會系列'}
            </p>
          </motion.div>

          <div className="min-h-[40vh]">
            {isLoading ? (
              null
            ) : series.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-xl">
                  {language === 'en' ? 'No series available' : '沒有可用的系列'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-12">
                {series.map((item, index) => (
                  <motion.div
                    key={item._id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: index * 0.05 }}
                  >
                    <Link to={buildLocalizedPath(`/series/${item._id}`, language)} className="group block h-full">
                      <div className="relative aspect-square mb-4 overflow-hidden">
                        <Image
                          src={item.seriesImage || 'https://static.wixstatic.com/media/c418c8_cef91a7d18fc4dd3a5a1434fc1fbb9ed~mv2.png?originWidth=384&originHeight=384'}
                          alt={getSeriesName(item) || 'Series'}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <h2 className="font-heading text-2xl mb-2 text-foreground group-hover:text-primary transition-colors duration-300">
                        {getSeriesName(item)}
                      </h2>
                      <p className="text-sm text-foreground opacity-50 mt-3">
                        {language === 'en' ? 'View Details' : '查看詳情'}
                      </p>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
