import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Image } from '@/components/ui/image';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { ExternalLink, Users, MessageSquare, Disc3, Package, Link as LinkIcon, Music, Youtube, Headphones } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ReadingProgressBar from '@/components/ReadingProgressBar';
import { BaseCrudService } from '@/integrations';
import { Recordings, Contributors, Mentions, RecordTypes, RecordingMediums } from '@/entities';
import { useLanguageStore } from '@/lib/languageStore';
import { useSEO } from '@/hooks/useSEO';

export default function RecordingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [recording, setRecording] = useState<Recordings | null>(null);
  const [recordType, setRecordType] = useState<RecordTypes | null>(null);
  const [medium, setMedium] = useState<RecordingMediums | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { language } = useLanguageStore();
  useSEO('recordings');

  useEffect(() => {
    if (id) {
      loadRecording();
    }
  }, [id]);

  const loadRecording = async () => {
    try {
      const data = await BaseCrudService.getById<Recordings>('recordings', id!, {
        multiRef: ['contributors', 'mentions', 'relations']
      });
      setRecording(data);
      
      // Load record type if recordTypeReference exists
      if (data?.recordTypeReference) {
        const typeData = await BaseCrudService.getById<RecordTypes>('recordtypes', data.recordTypeReference);
        setRecordType(typeData);
      }
      
      // Load medium if mediumReference exists
      if (data?.mediumReference) {
        const mediumData = await BaseCrudService.getById<RecordingMediums>('mediums', data.mediumReference);
        setMedium(mediumData);
      }
    } catch (error) {
      console.error('Error loading recording:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-paragraph">
      <Header />
      <ReadingProgressBar />
      <main className="pt-32 pb-32">
        <div className="max-w-[100rem] mx-auto px-8">
          <div className="min-h-[60vh]">
            {isLoading ? (
              <div className="flex items-center justify-center py-32">
                <LoadingSpinner />
              </div>
            ) : !recording ? (
              <div className="text-center py-32">
                <h1 className="font-heading text-5xl mb-4">
                  {language === 'en' ? 'Recording Not Found' : '錄音未找到'}
                </h1>
                <p className="text-xl">
                  {language === 'en' ? "The recording you're looking for doesn't exist" : '您要查找的錄音不存在'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8 }}
                  className="relative aspect-square lg:sticky lg:top-32"
                >
                  <Image
                    src={recording.itemImage || 'https://static.wixstatic.com/media/c418c8_26334df1817245e0a171458f233b1534~mv2.png?originWidth=576&originHeight=576'}
                    alt={language === 'en' ? recording.titleEn || 'Recording' : recording.titleZh || 'Recording'}
                    className="w-full h-full object-cover"
                  />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                >
                  <h1 className="font-heading text-5xl md:text-6xl mb-6 text-foreground">
                    {language === 'en' ? recording.titleEn : recording.titleZh || recording.titleEn}
                  </h1>

                  <div className="space-y-4 mb-8">
                    {recording.releaseYear && (
                      <p className="text-lg">
                        <span className="text-primary">{language === 'en' ? 'Release Year' : '發行年份'}:</span> {recording.releaseYear}
                      </p>
                    )}
                    {recording.cucId && (
                      <p className="text-lg">
                        <span className="text-primary">CUC ID:</span> {recording.cucId}
                      </p>
                    )}
                    {recording.isrc && (
                      <p className="text-lg">
                        <span className="text-primary">ISRC:</span> {recording.isrc}
                      </p>
                    )}
                  </div>

                  {/* Record Type and Medium Section */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                    {recordType && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.3 }}
                        className="border border-muted-grey p-4"
                      >
                        <div className="flex items-center gap-2 mb-3">
                          <Disc3 size={18} className="text-primary" />
                          <h3 className="font-heading text-lg text-primary">
                            {language === 'en' ? 'Record Type' : '錄音類型'}
                          </h3>
                        </div>
                        <p className="text-base font-medium mb-1">
                          {language === 'en' ? recordType.typeEn : recordType.typeZh || recordType.typeEn}
                        </p>
                      </motion.div>
                    )}
                    
                    {medium && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.4 }}
                        className="border border-muted-grey p-4"
                      >
                        <div className="flex items-center gap-2 mb-3">
                          <Package size={18} className="text-primary" />
                          <h3 className="font-heading text-lg text-primary">
                            {language === 'en' ? 'Medium' : '介質'}
                          </h3>
                        </div>
                        <p className="text-base font-medium mb-1">
                          {language === 'en' ? medium.mediumEn : medium.mediumZh || medium.mediumEn}
                        </p>
                        {medium.description && (
                          <p className="text-sm text-foreground opacity-75">
                            {medium.description}
                          </p>
                        )}
                        {medium.isPhysical !== undefined && (
                          <p className="text-xs text-foreground opacity-60 mt-2">
                            {medium.isPhysical ? (language === 'en' ? 'Physical Medium' : '實體介質') : (language === 'en' ? 'Digital Medium' : '數字介質')}
                          </p>
                        )}
                      </motion.div>
                    )}
                  </div>

                  {(language === 'en' ? recording.introduction_en : recording.introduction_zh || recording.introduction_en) ? (
                    <div className="mb-8">
                      <h2 className="font-heading text-3xl mb-4 text-foreground">
                        {language === 'en' ? 'About' : '關於'}
                      </h2>
                      <div 
                        className="text-lg leading-relaxed space-y-4"
                        dangerouslySetInnerHTML={{ __html: language === 'en' ? (recording.introduction_en || '') : (recording.introduction_zh || recording.introduction_en || '') }}
                      />
                    </div>
                  ) : null}

                  {(language === 'en' ? recording.songlist_en : recording.songlist_zh || recording.songlist_en) ? (
                    <div className="mb-8">
                      <h2 className="font-heading text-3xl mb-4 text-foreground">
                        {language === 'en' ? 'Track List' : '曲目列表'}
                      </h2>
                      <div 
                        className="text-base leading-relaxed space-y-2"
                        dangerouslySetInnerHTML={{ __html: language === 'en' ? (recording.songlist_en || '') : (recording.songlist_zh || recording.songlist_en || '') }}
                      />
                    </div>
                  ) : null}

                  {(language === 'en' ? recording.recording_en : recording.recording_zh || recording.recording_en) ? (
                    <div className="mb-8">
                      <h2 className="font-heading text-3xl mb-4 text-foreground">
                        {language === 'en' ? 'Recording Details' : '錄音詳情'}
                      </h2>
                      <div 
                        className="text-base leading-relaxed space-y-2"
                        dangerouslySetInnerHTML={{ __html: language === 'en' ? (recording.recording_en || '') : (recording.recording_zh || recording.recording_en || '') }}
                      />
                    </div>
                  ) : null}

                  <div className="space-y-4 mt-8">
                    {recording.previewUrl && (
                      <a
                        href={recording.previewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 bg-primary text-primary-foreground px-6 py-3 text-lg font-medium transition-all duration-300 hover:bg-opacity-90 w-full"
                      >
                        {language === 'en' ? 'Preview' : '預覽'}
                        <ExternalLink size={18} />
                      </a>
                    )}
                    
                    {/* Streaming Platform Links */}
                    <div className="flex gap-3 flex-wrap justify-center mt-6">
                      {recording.spotifyUrl && (
                        <a
                          href={recording.spotifyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-foreground hover:text-primary transition-colors duration-300"
                          title={language === 'en' ? 'Listen on Spotify' : '在 Spotify 上聆聽'}
                        >
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-12.061-1.419-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15.079 10.561 18.72 12.84c.361.21.599.659.301 1.1zm.12-3.36C15.312 8.269 8.407 7.837 5.847 8.934c-.537.242-1.096-.083-1.338-.537-.242-.537.083-1.096.537-1.338 3.282-1.331 10.979-.779 15.468 2.16.414.309.527.918.218 1.331-.309.414-.918.527-1.331.218z"/>
                          </svg>
                        </a>
                      )}
                      {recording.appleMusicUrl && (
                        <a
                          href={recording.appleMusicUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-foreground hover:text-primary transition-colors duration-300"
                          title={language === 'en' ? 'Listen on Apple Music' : '在 Apple Music 上聆聽'}
                        >
                          <Music size={24} />
                        </a>
                      )}
                      {recording.youtubeUrl && (
                        <a
                          href={recording.youtubeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-foreground hover:text-primary transition-colors duration-300"
                          title={language === 'en' ? 'Watch on YouTube' : '在 YouTube 上觀看'}
                        >
                          <Youtube size={24} />
                        </a>
                      )}
                      {recording.kkBoxUrl && (
                        <a
                          href={recording.kkBoxUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-foreground hover:text-primary transition-colors duration-300"
                          title={language === 'en' ? 'Listen on KKBox' : '在 KKBox 上聆聽'}
                        >
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" xmlns="http://www.w3.org/2000/svg">
                            {/* Hexagon outline */}
                            <path d="M 12 2 L 21.196 6.5 v 11 L 12 22 l -9.196 -4.5 v -11 Z"/>
                            {/* K character - bolder */}
                            <path d="M 8 8 L 8 16" strokeWidth="1.4"/>
                            <path d="M 15 8 L 8 12 L 15 16" strokeWidth="1.4"/>
                          </svg>
                        </a>
                      )}
                    </div>

                    {/* Contributors Section */}
                    {recording.contributors && recording.contributors.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.3 }}
                        className="border border-muted-grey p-6 mt-6"
                      >
                        <div className="flex items-center gap-3 mb-4">
                          <Users size={20} className="text-primary" />
                          <h3 className="font-heading text-2xl text-primary">
                            {language === 'en' ? 'Contributors' : '貢獻者'}
                          </h3>
                        </div>
                        <div className="space-y-3">
                          {recording.contributors.map((contributor) => (
                            <div key={contributor._id} className="pb-3 border-b border-muted-grey last:border-b-0">
                              <p className="text-base font-medium">
                                {language === 'en' ? contributor.namesEn : contributor.namesZh || contributor.namesEn}
                              </p>
                              <p className="text-sm text-foreground opacity-75">
                                {language === 'en' ? contributor.roleEn : contributor.roleZh || contributor.roleEn}
                              </p>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {/* Mentions Section */}
                    {recording.mentions && recording.mentions.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.4 }}
                        className="border border-muted-grey p-6 mt-6"
                      >
                        <div className="flex items-center gap-3 mb-4">
                          <MessageSquare size={20} className="text-primary" />
                          <h3 className="font-heading text-2xl text-primary">
                            {language === 'en' ? 'Mentions' : '提及'}
                          </h3>
                        </div>
                        <div className="space-y-3">
                          {recording.mentions.map((mention) => (
                            <div key={mention._id} className="pb-3 border-b border-muted-grey last:border-b-0">
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex-1">
                                  <p className="text-base font-medium">{mention.title}</p>
                                  <p className="text-xs text-foreground opacity-75">
                                    {mention.author} • {mention.source}
                                  </p>
                                  {mention.date && (
                                    <p className="text-xs text-foreground opacity-60 mt-1">
                                      {new Date(mention.date).toLocaleDateString('en-US', { 
                                        year: 'numeric', 
                                        month: 'long', 
                                        day: 'numeric' 
                                      })}
                                    </p>
                                  )}
                                </div>
                                {mention.url && (
                                  <a
                                    href={mention.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-primary hover:text-primary opacity-80 hover:opacity-100 transition-all flex-shrink-0"
                                  >
                                    <ExternalLink size={16} />
                                  </a>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {/* Relations Section */}
                    {recording.relations && recording.relations.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.5 }}
                        className="border border-muted-grey p-6 mt-6"
                      >
                        <div className="flex items-center gap-3 mb-4">
                          <LinkIcon size={20} className="text-primary" />
                          <h3 className="font-heading text-2xl text-primary">
                            {language === 'en' ? 'Related Recordings' : '相關錄音'}
                          </h3>
                        </div>
                        <div className="space-y-3">
                          {recording.relations.map((relation) => (
                            <div key={relation._id} className="pb-3 border-b border-muted-grey last:border-b-0">
                              <p className="text-base font-medium">
                                {language === 'en' ? relation.masterTitleEn : relation.masterTitleZh || relation.masterTitleEn}
                              </p>
                              <p className="text-sm text-foreground opacity-75">
                                {language === 'en' ? 'Related to' : '相關於'}: {language === 'en' ? relation.childTitleEn : relation.childTitleZh || relation.childTitleEn}
                              </p>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
