import { Youtube, Instagram, Facebook, Send, MessageCircle, ExternalLink, Share2 } from "lucide-react";

interface SocialLinkData {
  id: string;
  platform: string;
  label: string;
  handle: string;
  url: string;
  followerCountText?: string | null;
}

interface SocialShowcaseData {
  id: string;
  platform: string;
  title: string;
  postUrl: string;
  thumbnailUrl?: string | null;
  caption?: string | null;
  publishedLabel?: string | null;
}

function getPlatformIcon(platform: string) {
  const key = platform.toUpperCase();
  if (key === "YOUTUBE") return Youtube;
  if (key === "INSTAGRAM") return Instagram;
  if (key === "FACEBOOK") return Facebook;
  if (key === "TELEGRAM") return Send;
  if (key.includes("WHATSAPP")) return MessageCircle;
  return Share2;
}

export default function SocialShowcaseSection({
  links,
  showcase,
}: {
  links: SocialLinkData[];
  showcase: SocialShowcaseData[];
}) {
  if (links.length === 0 && showcase.length === 0) return null;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono uppercase font-bold tracking-widest text-brass-700">
            Community & Broadcasts
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-classroom-forestDark mt-1">
            Chapter One Social Showcase
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-classroom-sageInk max-w-md">
          Daily exam updates, short video concepts, student ranker celebrations, and campus reels managed directly by our editorial team.
        </p>
      </div>

      {/* Social Links Bar */}
      {links.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {links.map((s) => {
            const Icon = getPlatformIcon(s.platform);
            return (
              <a
                key={s.id}
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="p-4 rounded-xl bg-white border-2 border-classroom-mintBorder hover:border-classroom-forest shadow-sm transition-all flex flex-col justify-between gap-2 group"
              >
                <div className="flex items-center justify-between">
                  <Icon className="w-5 h-5 text-classroom-forest group-hover:scale-110 transition-transform" />
                  <ExternalLink className="w-3.5 h-3.5 text-classroom-sageInk group-hover:text-classroom-forest" />
                </div>
                <div>
                  <p className="font-bold text-xs text-classroom-forestDark">{s.label}</p>
                  <p className="text-[11px] font-mono text-classroom-sageInk truncate">{s.handle}</p>
                  {s.followerCountText && (
                    <p className="text-[10px] font-mono font-bold text-emerald-700 mt-1">
                      {s.followerCountText}
                    </p>
                  )}
                </div>
              </a>
            );
          })}
        </div>
      )}

      {/* Featured Social Showcase Cards */}
      {showcase.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {showcase.map((item) => {
            const Icon = getPlatformIcon(item.platform);
            return (
              <a
                key={item.id}
                href={item.postUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-2xl bg-white border-2 border-classroom-mintBorder hover:border-classroom-forest overflow-hidden shadow-md flex flex-col group transition-all"
              >
                {item.thumbnailUrl && (
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-black">
                    <img
                      src={item.thumbnailUrl}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-classroom-forestDark/90 border border-classroom-forest text-[10px] font-mono font-bold text-brass-300 flex items-center gap-1.5">
                      <Icon className="w-3 h-3" />
                      <span>{item.platform}</span>
                    </span>
                  </div>
                )}
                <div className="p-5 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    {item.publishedLabel && (
                      <p className="text-[10px] font-mono text-classroom-sageInk mb-1">
                        {item.publishedLabel}
                      </p>
                    )}
                    <h4 className="font-serif text-base font-bold text-classroom-forestDark group-hover:text-classroom-forest">
                      {item.title}
                    </h4>
                    {item.caption && (
                      <p className="text-xs text-classroom-bodyInk mt-1.5 line-clamp-2">
                        {item.caption}
                      </p>
                    )}
                  </div>
                  <span className="text-[11px] font-bold text-classroom-forest inline-flex items-center gap-1 pt-2">
                    <span>View Post</span>
                    <ExternalLink className="w-3 h-3" />
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}
