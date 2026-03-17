import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Play, ChevronRight, Star, TrendingUp, Users, Video, 
  Monitor, Zap, Shield, BarChart3, ArrowRight,
  CheckCircle2, Eye, MousePointerClick, Clock
} from 'lucide-react';
import { AutoDexLogo } from '../AutoDexLogo';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { publicAnonKey } from '../../utils/supabase/info';
import { supabaseUrl } from '../../utils/supabase/client';
import { buildApiUrl } from '../../utils/api';

const heroImage = "https://images.unsplash.com/photo-1763165524637-9067debdc80b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBjYXIlMjBkZWFsZXJzaGlwJTIwc2hvd3Jvb218ZW58MXx8fHwxNzcyNjI2MTQ5fDA&ixlib=rb-4.1.0&q=80&w=1080";
const happyCustomerImage = "https://images.unsplash.com/photo-1695408246412-a8110ece4896?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx2aWRlb2dyYXBoZXIlMjBmaWxtaW5nJTIwbHV4dXJ5JTIwY2FyJTIwcHJvZmVzc2lvbmFsJTIwdmlkZW8lMjBwcm9kdWN0aW9ufGVufDF8fHx8MTc3Mzc4MDM3MHww&ixlib=rb-4.1.0&q=80&w=1080";

const benefits = [
  {
    icon: Video,
    title: "Cinematic Vehicle Tours",
    description: "Professional 360° video walkarounds that let customers experience every vehicle from home — increasing engagement and reducing tire-kicker visits."
  },
  {
    icon: Monitor,
    title: "Netflix-Style Browsing",
    description: "Your inventory presented in a sleek, familiar streaming interface. Customers browse by category, search instantly, and fall in love with their next car."
  },
  {
    icon: Zap,
    title: "Launch in 72 Hours",
    description: "We handle everything — filming, editing, uploading, and site deployment. Your branded AutoDex site goes live in as little as three business days."
  },
  {
    icon: Shield,
    title: "Full Admin Control",
    description: "A powerful admin panel lets you manage inventory, upload new vehicles, import via CSV, and update your team page — no technical skills needed."
  },
  {
    icon: Users,
    title: "Team Showcase",
    description: "Put a face to the name. A dedicated 'Meet the Team' page builds trust and helps customers connect with your sales staff before walking in."
  }
];

const processSteps = [
  {
    step: "01",
    title: "Consultation",
    description: "We learn about your dealership, brand, and goals. Together we define the scope and style of your AutoDex site."
  },
  {
    step: "02",
    title: "Production",
    description: "Our crew arrives on-site to film your entire inventory with professional 4K equipment — typically completed in a single day."
  },
  {
    step: "03",
    title: "Build & Launch",
    description: "We edit the footage, build your branded site, upload all content, and hand you the keys to your admin panel."
  },
  {
    step: "04",
    title: "Ongoing Video & Support",
    description: "As you add new inventory, we handle all the video production — filming, editing, and uploading — so your site always stays fresh and current."
  },
];

const VIMEO_REGEX = /(?:player\.)?vimeo\.com\/(?:video\/|channels\/[\w]+\/|groups\/[\w]+\/videos\/|manage\/videos\/|album\/\d+\/video\/)?(\d+)/;
const YOUTUBE_REGEX = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;

interface ShowcaseDisplay {
  image: string;
  title: string;
  description: string;
  embedUrl: string;
}

function parseShowcaseItem(item: any): ShowcaseDisplay {
  const ytMatch = item.videoUrl?.match(YOUTUBE_REGEX);
  const vimeoMatch = item.videoUrl?.match(VIMEO_REGEX);
  const thumb = item.thumbnailUrl || (ytMatch ? `https://img.youtube.com/vi/${ytMatch[1]}/maxresdefault.jpg` : '');

  let embedUrl = '';
  if (ytMatch) {
    embedUrl = `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1`;
  } else if (vimeoMatch) {
    embedUrl = `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`;
  }

  return {
    image: thumb,
    title: item.title,
    description: item.description || '',
    embedUrl,
  };
}

export function LandingPage() {
  const [activeShowcase, setActiveShowcase] = useState(0);
  const [showcaseItems, setShowcaseItems] = useState<ShowcaseDisplay[]>([]);
  const [playingVideo, setPlayingVideo] = useState(false);

  // Fetch showcase items from the server
  useEffect(() => {
    const controller = new AbortController();
    let retryCount = 0;
    const maxRetries = 2;

    const fetchShowcase = () => {
      fetch(buildApiUrl(supabaseUrl, '/showcase'), {
        headers: { 'Authorization': `Bearer ${publicAnonKey}` },
        signal: controller.signal,
      })
        .then(res => {
          if (!res.ok) throw new Error(`Server returned ${res.status}`);
          return res.json();
        })
        .then(data => {
          if (data.items && data.items.length > 0) {
            const activeItems = data.items.filter((i: any) => i.active !== false);
            if (activeItems.length > 0) {
              setShowcaseItems(activeItems.map(parseShowcaseItem));
            }
          }
        })
        .catch(err => {
          if (err.name === 'AbortError') return; // silently ignore aborts (unmount or timeout)
          console.error('Error fetching showcase:', err);
          if (retryCount < maxRetries) {
            retryCount++;
            console.log(`Retrying showcase fetch (${retryCount}/${maxRetries})...`);
            setTimeout(fetchShowcase, 1500 * retryCount);
          }
        });
    };

    fetchShowcase();

    return () => {
      controller.abort();
    };
  }, []);

  const hasShowcase = showcaseItems.length > 0;

  return (
    <div className="min-h-screen bg-black text-white overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AutoDexLogo className="h-10 w-auto" />
            <span className="text-2xl font-bold tracking-tight">
              <span className="text-red-600">Auto</span><span className="text-white">Dex</span>
            </span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-white/70">
            <a href="#benefits" className="hover:text-white transition-colors">Benefits</a>
            {hasShowcase && (
              <a href="#showcase" className="hover:text-white transition-colors">Our Work</a>
            )}
            <a href="#process" className="hover:text-white transition-colors">Process</a>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="/contact"
              className="bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-all hover:shadow-lg hover:shadow-red-600/25"
            >
              Get Started
            </a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-20">
        <div className="absolute inset-0">
          <ImageWithFallback
            src={heroImage}
            alt="Luxury dealership showroom"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/85 to-black/50" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/40" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 bg-red-600/15 border border-red-600/30 rounded-full px-4 py-1.5 mb-6">
              <Zap className="size-4 text-red-500" />
              <span className="text-red-400 text-sm font-medium">The Future of Auto Retail</span>
            </div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-light tracking-tight leading-[1.1] mb-6">
              Your lot.{' '}
              <span className="font-bold bg-gradient-to-r from-red-500 to-red-600 bg-clip-text text-transparent">
                Streaming.
              </span>
            </h1>

            <p className="text-lg md:text-xl text-white/60 leading-relaxed mb-8 max-w-xl">
              AutoDex gives your dealership a Netflix-style website with cinematic vehicle tour videos — 
              turning online browsers into showroom visitors.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href="/contact"
                className="inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-8 py-4 rounded-xl text-lg font-medium transition-all hover:shadow-xl hover:shadow-red-600/25 hover:-translate-y-0.5"
              >
                Schedule a Demo
                <ArrowRight className="size-5" />
              </a>
              <a
                href="#showcase"
                className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 text-white px-8 py-4 rounded-xl text-lg font-medium transition-all border border-white/10 hover:border-white/20"
              >
                <Play className="size-5" />
                See It Live
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="hidden lg:block"
          >
            <div className="relative">
              {/* Mock browser frame */}
              <div className="rounded-xl overflow-hidden border border-white/10 shadow-2xl shadow-red-600/10 bg-neutral-900">
                <div className="flex items-center gap-2 px-4 py-3 bg-neutral-800/80 border-b border-white/5">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500/80" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                    <div className="w-3 h-3 rounded-full bg-green-500/80" />
                  </div>
                  <div className="flex-1 text-center">
                    <div className="inline-flex items-center gap-2 bg-neutral-700/50 rounded-md px-3 py-1 text-xs text-white/50">
                      <Shield className="size-3" />
                      yourdealership.autodex.com
                    </div>
                  </div>
                </div>
                <ImageWithFallback
                  src={happyCustomerImage}
                  alt="AutoDex dealership interface preview"
                  className="w-full aspect-[16/10] object-cover"
                />
              </div>
              {/* Floating accent */}
              <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-red-600/20 rounded-full blur-3xl" />
              <div className="absolute -top-4 -left-4 w-24 h-24 bg-red-600/10 rounded-full blur-2xl" />
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="w-6 h-10 border-2 border-white/20 rounded-full flex justify-center pt-2"
          >
            <div className="w-1 h-2 bg-white/40 rounded-full" />
          </motion.div>
        </motion.div>
      </section>

      {/* Industry Stats Section */}
      <section className="relative py-20 md:py-24 border-y border-white/5">
        <div className="absolute inset-0 bg-gradient-to-b from-black via-neutral-950 to-black" />
        <div className="relative max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-14"
          >
            <span className="text-red-500 text-sm font-medium uppercase tracking-widest">The Numbers Don't Lie</span>
            <h2 className="text-3xl md:text-4xl font-light tracking-tight mt-4">
              Video is <span className="font-bold text-red-500">transforming</span> auto retail
            </h2>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                value: "403%",
                label: "More inquiries on listings with video",
              },
              {
                value: "75%",
                label: "Of auto shoppers say video influenced their purchase",
              },
              {
                value: "59%",
                label: "Of car buyers' research time is spent online",
              },
              {
                value: "95%",
                label: "Of buyers use digital as their top info source",
              },
            ].map((stat, index) => (
              <motion.div
                key={stat.value}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white/[0.03] border border-white/5 rounded-2xl p-8 text-center hover:border-red-600/20 transition-colors"
              >
                <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-red-500 to-red-600 bg-clip-text text-transparent mb-3">
                  {stat.value}
                </div>
                <p className="text-white/60 text-sm leading-relaxed mb-3">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="py-24 md:py-32 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-black via-neutral-950 to-black" />
        <div className="relative max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <span className="text-red-500 text-sm font-medium uppercase tracking-widest">Why AutoDex</span>
            <h2 className="text-4xl md:text-5xl font-light tracking-tight mt-4 mb-6">
              Everything your dealership needs to{' '}
              <span className="font-bold text-red-500">stand out</span>
            </h2>
            <p className="text-white/50 text-lg max-w-2xl mx-auto">
              We combine cinematic video production with modern web technology to give your dealership 
              an unfair advantage in the digital marketplace.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {benefits.map((benefit, index) => (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group relative bg-white/[0.03] hover:bg-white/[0.06] border border-white/5 hover:border-red-600/20 rounded-2xl p-8 transition-all duration-500"
              >
                <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br from-red-600/5 to-transparent" />
                <div className="relative">
                  <div className="w-12 h-12 rounded-xl bg-red-600/10 border border-red-600/20 flex items-center justify-center mb-5 group-hover:bg-red-600/20 transition-colors">
                    <benefit.icon className="size-6 text-red-500" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-3">{benefit.title}</h3>
                  <p className="text-white/50 leading-relaxed">{benefit.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Showcase / Gallery Section — only rendered when real videos exist */}
      {hasShowcase && (
        <section id="showcase" className="py-24 md:py-32 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-black via-neutral-950/50 to-black" />
          <div className="relative max-w-7xl mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <span className="text-red-500 text-sm font-medium uppercase tracking-widest">Our Work</span>
              <h2 className="text-4xl md:text-5xl font-light tracking-tight mt-4 mb-6">
                See the <span className="font-bold text-red-500">AutoDex difference</span>
              </h2>
              <p className="text-white/50 text-lg max-w-2xl mx-auto">
                From intimate detail shots to sweeping lot coverage, every frame is crafted to sell.
              </p>
            </motion.div>

            {/* Full-width showcase video */}
            <motion.div
              key={`${activeShowcase}-${playingVideo}`}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl shadow-red-600/10"
            >
              {playingVideo && showcaseItems[activeShowcase]?.embedUrl ? (
                <iframe
                  src={showcaseItems[activeShowcase].embedUrl}
                  className="w-full aspect-video"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title={showcaseItems[activeShowcase].title}
                />
              ) : (
                <>
                  {showcaseItems[activeShowcase]?.image ? (
                    <ImageWithFallback
                      src={showcaseItems[activeShowcase].image}
                      alt={showcaseItems[activeShowcase].title}
                      className="w-full aspect-video object-cover"
                    />
                  ) : (
                    <div className="w-full aspect-video bg-neutral-900 flex items-center justify-center">
                      <Video className="size-16 text-white/10" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-8 md:p-10">
                    <h3 className="text-2xl md:text-3xl font-semibold text-white mb-2">{showcaseItems[activeShowcase]?.title}</h3>
                    {showcaseItems[activeShowcase]?.description && (
                      <p className="text-white/60 text-lg max-w-2xl">{showcaseItems[activeShowcase].description}</p>
                    )}
                  </div>
                  {/* Play button */}
                  <div
                    className="absolute inset-0 flex items-center justify-center cursor-pointer"
                    onClick={() => setPlayingVideo(true)}
                  >
                    <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-red-600/80 backdrop-blur-sm flex items-center justify-center border border-white/20 hover:bg-red-600 transition-colors hover:scale-105 transform duration-200">
                      <Play className="size-8 md:size-10 text-white fill-white ml-1" />
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          </div>
        </section>
      )}

      {/* Process Section */}
      <section id="process" className="py-24 md:py-32 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-black to-neutral-950" />
        <div className="relative max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <span className="text-red-500 text-sm font-medium uppercase tracking-widest">How It Works</span>
            <h2 className="text-4xl md:text-5xl font-light tracking-tight mt-4 mb-6">
              From handshake to <span className="font-bold text-red-500">launch day</span>
            </h2>
            <p className="text-white/50 text-lg max-w-2xl mx-auto">
              A streamlined process designed to get your AutoDex site live with minimal disruption to your business.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {processSteps.map((step, index) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
                className="relative"
              >
                {index < processSteps.length - 1 && (
                  <div className="hidden lg:block absolute top-12 left-[60%] w-[80%] h-px bg-gradient-to-r from-red-600/30 to-transparent" />
                )}
                <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-8 h-full hover:border-red-600/20 transition-colors">
                  <div className="text-5xl font-black text-red-600/20 mb-4">{step.step}</div>
                  <h3 className="text-xl font-semibold text-white mb-3">{step.title}</h3>
                  <p className="text-white/50 leading-relaxed text-sm">{step.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section id="contact" className="py-24 md:py-32 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-neutral-950 to-black" />
        <div className="absolute inset-0">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-red-600/10 rounded-full blur-[150px]" />
        </div>
        <div className="relative max-w-3xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <AutoDexLogo className="h-20 w-auto mx-auto mb-8 opacity-80" />
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-light tracking-tight mb-6">
              Ready to <span className="font-bold bg-gradient-to-r from-red-500 to-red-600 bg-clip-text text-transparent">transform</span> your dealership?
            </h2>
            <p className="text-white/50 text-lg md:text-xl leading-relaxed mb-10 max-w-2xl mx-auto">
              Join the growing network of dealerships using AutoDex to turn their inventory into 
              an immersive online experience. Let's talk about what we can build for you.
            </p>

            <div className="flex justify-center mb-12">
              <a
                href="/contact"
                className="inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white px-10 py-4 rounded-xl text-lg font-medium transition-all hover:shadow-xl hover:shadow-red-600/25 hover:-translate-y-0.5"
              >
                Get in Touch
                <ArrowRight className="size-5" />
              </a>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-white/40">
              <span className="flex items-center gap-2"><CheckCircle2 className="size-4 text-red-500" /> No long-term contracts</span>
              <span className="flex items-center gap-2"><CheckCircle2 className="size-4 text-red-500" /> Launch in 72 hours</span>
              <span className="flex items-center gap-2"><CheckCircle2 className="size-4 text-red-500" /> Full admin control</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-10 bg-black">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AutoDexLogo className="h-8 w-auto" />
            <span className="text-lg font-bold tracking-tight">
              <span className="text-red-600">Auto</span><span className="text-white">Dex</span>
            </span>
          </div>
          <p className="text-white/30 text-sm">
            &copy; {new Date().getFullYear()} AutoDex. All rights reserved.
          </p>
          <div className="flex items-center gap-6 text-sm text-white/40">
            <a href="#showcase" className="hover:text-white transition-colors">Our Work</a>
            <a href="#benefits" className="hover:text-white transition-colors">Benefits</a>
            <a href="/contact" className="hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}