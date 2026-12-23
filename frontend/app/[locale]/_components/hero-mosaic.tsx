import { useTranslations } from 'next-intl';
import { Parallax } from './parallax';
import { Photo } from './photo';

const COLUMNS = [
  {
    offset: 12,
    className: 'pt-6',
    photos: [{ src: '/photos/hero-1.jpg', alt: 'main', className: 'h-72 lg:h-96' }],
  },
  {
    offset: 36,
    className: '',
    photos: [
      { src: '/photos/hero-2.jpg', alt: 'sea', className: 'h-36 lg:h-44' },
      { src: '/photos/hero-3.jpg', alt: 'town', className: 'h-44 lg:h-56' },
    ],
  },
  {
    offset: 56,
    className: 'pt-20',
    photos: [{ src: '/photos/hero-4.jpg', alt: 'landscape', className: 'h-56 lg:h-72' }],
  },
] as const;

export function HeroMosaic() {
  const t = useTranslations('home.mosaic');
  return (
    <div className="relative isolate">
      <div
        aria-hidden
        className="animate-float-delayed absolute -inset-3 -z-10 rounded-[40%_60%_55%_45%/55%_45%_60%_40%] bg-primary/10"
      />
      <div className="grid grid-cols-3 items-start gap-3 lg:gap-4">
        {COLUMNS.map((column, index) => (
          <Parallax key={index} offset={column.offset} className={`space-y-3 ${column.className}`}>
            {column.photos.map(({ src, alt, className }) => (
              <div key={src} className="group">
                <Photo
                  src={src}
                  alt={t(alt)}
                  priority
                  sizes="(min-width: 1024px) 18vw, 33vw"
                  className={`rounded-3xl shadow-xl ${className}`}
                />
              </div>
            ))}
          </Parallax>
        ))}
      </div>
    </div>
  );
}
