import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowUpRight,
  Heart,
  Music2,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";

const reasons = [
  { title: "Your beautiful heart", note: "The kindness you give so freely makes the world softer.", icon: "✿" },
  { title: "Your one-of-a-kind smile", note: "Somehow, it makes even a regular day feel like a celebration.", icon: "♡" },
  { title: "The way you make me feel", note: "A little calmer, a little happier, and so lucky to know you.", icon: "✧" },
];

const letter = `Dear Chiku,

I don't know how to explain how special you are to me. Your smile makes everything beautiful, and your presence makes ordinary moments unforgettable.

On your birthday, I wish you endless happiness, success and all the beautiful things life can offer.

Always keep smiling, keep shining and never stop being the amazing person you are.

Happy Birthday, Chiku! ❤️

With lots of love,
Your Mayank.`;

const musicalNotes = [261.63, 329.63, 392, 329.63, 293.66, 349.23, 440, 349.23];

function MusicPlayer({ playing, muted, onPlayPause, onMute, onError }) {
  const audioRef = useRef(null);
  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  useEffect(() => {
    let disposed = false;
    let noteIndex = 0;
    let noteTimer;
    let chordTimer;
    let context;

    if (!playing) {
      if (audioRef.current) {
        audioRef.current.context.suspend();
      }
      return undefined;
    }

    const startComposition = async () => {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) {
        onError("This browser does not support the original ambient music.");
        return;
      }

      context = new AudioContextClass();
      const master = context.createGain();
      master.gain.value = mutedRef.current ? 0 : 0.045;
      master.connect(context.destination);
      const strings = context.createBiquadFilter();
      strings.type = "lowpass";
      strings.frequency.value = 1400;
      strings.connect(master);

      const pads = [130.81, 164.81, 196, 261.63].map((frequency, index) => {
        const oscillator = context.createOscillator();
        const volume = context.createGain();
        oscillator.type = index === 1 ? "triangle" : "sine";
        oscillator.frequency.value = frequency;
        volume.gain.value = index === 0 ? 0.3 : 0.12;
        oscillator.connect(volume);
        volume.connect(strings);
        oscillator.start();
        return oscillator;
      });

      const playPianoNote = () => {
        if (disposed || context.state !== "running") return;
        const oscillator = context.createOscillator();
        const envelope = context.createGain();
        const now = context.currentTime;
        oscillator.type = "sine";
        oscillator.frequency.value = musicalNotes[noteIndex % musicalNotes.length];
        envelope.gain.setValueAtTime(0.0001, now);
        envelope.gain.exponentialRampToValueAtTime(0.18, now + 0.04);
        envelope.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
        oscillator.connect(envelope);
        envelope.connect(master);
        oscillator.start(now);
        oscillator.stop(now + 2.5);
        noteIndex += 1;
      };

      audioRef.current = { context, master, pads };
      await context.resume();
      if (disposed) return;
      playPianoNote();
      noteTimer = window.setInterval(playPianoNote, 1150);
      const chords = [
        [130.81, 164.81, 196, 261.63],
        [110, 146.83, 174.61, 220],
        [87.31, 130.81, 164.81, 220],
        [98, 146.83, 196, 246.94],
      ];
      chordTimer = window.setInterval(() => {
        if (disposed || context.state !== "running") return;
        const chord = chords[Math.floor(noteIndex / 4) % chords.length];
        pads.forEach((pad, index) => {
          pad.frequency.setTargetAtTime(chord[index], context.currentTime, 1.1);
        });
      }, 4600);
    };

    startComposition().catch((error) => {
      if (!disposed) onError(`Music could not start: ${error.message}`);
    });

    return () => {
      disposed = true;
      window.clearInterval(noteTimer);
      window.clearInterval(chordTimer);
      if (context && context.state !== "closed") {
        context.close();
      }
      if (audioRef.current && audioRef.current.context === context) {
        audioRef.current = null;
      }
    };
  }, [playing, onError]);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.master.gain.setTargetAtTime(muted ? 0 : 0.045, audio.context.currentTime, 0.12);
    }
  }, [muted, playing]);

  return (
    <div className={`music-player ${playing ? "is-playing" : ""}`}>
      <div className="music-player-label">
        <span className="music-player-icon"><Music2 size={13} /></span>
        <span>just for you</span>
        <span className="visualizer" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((bar) => <i key={bar} style={{ "--bar-delay": `${bar * -0.13}s` }} />)}
        </span>
      </div>
      <div className="music-player-actions">
        <button type="button" className="music-button" onClick={onPlayPause} aria-label={playing ? "Pause romantic music" : "Play romantic music"} title={playing ? "Pause music" : "Play music"}>
          {playing ? <Pause size={15} /> : <Play size={15} />}
          <span>{playing ? "Pause" : "Play"}</span>
        </button>
        <button type="button" className="music-button mute-button" onClick={onMute} aria-label={muted ? "Unmute romantic music" : "Mute romantic music"} title={muted ? "Unmute music" : "Mute music"}>
          {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          <span>{muted ? "Unmute" : "Mute"}</span>
        </button>
      </div>
    </div>
  );
}

function CursorGlow() {
  const [position, setPosition] = useState({ x: -120, y: -120 });

  useEffect(() => {
    const move = (event) => setPosition({ x: event.clientX, y: event.clientY });
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);

  return <div className="cursor-glow" style={{ left: position.x, top: position.y }} aria-hidden="true" />;
}

function PetalField({ count = 14, className = "" }) {
  return (
    <div className={`petal-field ${className}`} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <i
          key={index}
          style={{
            left: `${(index * 71 + 6) % 100}%`,
            "--petal": `${(index * 47) % 360}`,
            "--fall-duration": `${8 + (index % 6) * 1.3}s`,
            "--fall-delay": `${index * -0.91}s`,
            "--drift": `${index % 2 ? 52 : -52}px`,
          }}
        />
      ))}
    </div>
  );
}

function Opening({ onOpen }) {
  return (
    <motion.section
      className="opening-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.025 }}
      transition={{ duration: 0.65 }}
    >
      <div className="opening-rings" aria-hidden="true"><i /><i /><i /></div>
      <PetalField count={12} className="opening-petals" />
      <motion.div
        className="opening-content"
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.85, delay: 0.15 }}
      >
        <span className="eyebrow"><i /> A BIRTHDAY WISH FROM MAYANK <i /></span>
        <motion.div className="opening-heart" animate={{ scale: [1, 1.09, 1] }} transition={{ duration: 2.4, repeat: Infinity }}>
          <Heart size={28} fill="currentColor" />
        </motion.div>
        <h1>Hey <em>Chiku!</em> <span>❤️</span></h1>
        <p>I have created something special<br className="desktop-break" /> just for you...</p>
        <button className="button button-primary opening-button" type="button" onClick={onOpen}>
          Open Your Surprise <Sparkles size={16} />
        </button>
        <span className="opening-footnote">MADE WITH LOVE · ONLY FOR YOU</span>
      </motion.div>
      <span className="opening-star opening-star-a">✦</span>
      <span className="opening-star opening-star-b">✧</span>
      <span className="opening-star opening-star-c">✧</span>
    </motion.section>
  );
}

function Cake() {
  return (
    <div className="cake-wrap" aria-label="A birthday cake with one glowing candle">
      <div className="cake-aura" />
      <div className="candle"><i /></div>
      <div className="cake-icing"><i /><i /><i /></div>
      <div className="cake-layer cake-layer-top" />
      <div className="cake-layer cake-layer-base" />
      <div className="cake-plate" />
      <span className="cake-spark cake-spark-one">✦</span>
      <span className="cake-spark cake-spark-two">✧</span>
    </div>
  );
}

function Hero({ onWish }) {
  return (
    <section className="hero-section" id="home">
      <div className="hero-wash" />
      <div className="hero-copy">
        <motion.span className="eyebrow" initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          TODAY, MY WHOLE HEART CELEBRATES YOU
        </motion.span>
        <motion.h1 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.12 }}>
          Happy birthday,<br /><em>my Chiku!</em> <span className="cake-emoji">🎂</span>
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.25 }}>
          Today is all about you. You deserve<br className="desktop-break" /> all the happiness in this world.
        </motion.p>
        <motion.button className="text-link" type="button" onClick={onWish} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.4 }}>
          There's a wish waiting for you <ArrowDown size={15} />
        </motion.button>
      </div>
      <div className="hero-art-positioner">
        <motion.div className="hero-art" initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 1, delay: 0.2 }}>
          <div className="hero-halo" />
          <div className="hero-orbit"><span>✦</span><span>✧</span><span>✦</span></div>
          <span className="hero-flower flower-one">✿</span>
          <span className="hero-flower flower-two">❀</span>
          <span className="hero-balloon balloon-one">♡</span>
          <span className="hero-balloon balloon-two">♡</span>
          <span className="hero-heart heart-one">♥</span>
          <span className="hero-heart heart-two">♥</span>
          <Cake />
          <div className="hero-art-caption"><span>♡</span> a wish just for you <span>♡</span></div>
        </motion.div>
      </div>
      <span className="hero-bottom-note">A LITTLE BIRTHDAY MAGIC, JUST AHEAD <span>↓</span></span>
    </section>
  );
}

function SectionHeading({ kicker, title, highlight, text }) {
  return (
    <div className="section-heading">
      <span className="eyebrow"><i /> {kicker} <i /></span>
      <h2>{title} <em>{highlight}</em></h2>
      {text && <p>{text}</p>}
    </div>
  );
}

function LetterSection() {
  const [isOpen, setIsOpen] = useState(false);
  const reducedMotion = useReducedMotion();

  return (
    <section className="letter-section section-pad" id="letter">
      <div className="letter-orb" />
      <SectionHeading kicker="A LETTER, STRAIGHT FROM MY HEART" title="Just for" highlight="you" text="Some feelings deserve a little space of their own." />
      <motion.button
        type="button"
        className={`envelope ${isOpen ? "is-open" : ""}`}
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close Mayank's letter" : "Open Mayank's letter"}
        whileHover={reducedMotion ? undefined : { y: -6 }}
        whileTap={{ scale: 0.985 }}
      >
        <AnimatePresence mode="wait" initial={false}>
          {!isOpen ? (
            <motion.div className="envelope-closed" key="envelope" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: 12 }} transition={{ duration: 0.24 }}>
              <div className="envelope-back" />
              <div className="envelope-flap" />
              <div className="envelope-front" />
              <div className="wax-seal"><Heart size={21} fill="currentColor" /></div>
              <div className="envelope-label"><span>SEALED WITH LOVE</span><strong>For Chiku</strong><small>tap to open <ArrowUpRight size={12} /></small></div>
            </motion.div>
          ) : (
            <motion.div className="letter-paper" key="letter" initial={{ opacity: 0, y: 25, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12 }} transition={{ duration: 0.38 }}>
              <div className="paper-topline"><span>JUST FOR YOU, CHIKU</span><Heart size={14} fill="currentColor" /></div>
              <p>{letter}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
      <p className="letter-hint">{isOpen ? "tap the letter to fold it away" : "A little note, waiting to be opened"}</p>
    </section>
  );
}

function SpecialSection() {
  return (
    <section className="special-section section-pad" id="special">
      <SectionHeading kicker="THE LITTLE THINGS THAT MAKE YOU YOU" title="Why You Are" highlight="Special 🌸" text="I notice them all. I hope you always know how wonderful you are." />
      <div className="reasons-grid">
        {reasons.map((reason, index) => (
          <motion.article
            className="reason-card"
            key={reason.title}
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            whileHover={{ y: -7 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, delay: index * 0.12 }}
          >
            <span className="reason-number">0{index + 1}</span>
            <span className="reason-icon">{reason.icon}</span>
            <h3>{reason.title}</h3>
            <p>{reason.note}</p>
            <span className="reason-heart">♡</span>
          </motion.article>
        ))}
      </div>
    </section>
  );
}

function HappinessSection() {
  return (
    <section className="happiness-section" id="happiness">
      <PetalField count={8} className="happiness-petals" />
      <div className="happiness-copy">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <span className="happiness-butterfly">🦋</span>
          <span className="eyebrow"><i /> A LITTLE MOMENT OF JOY <i /></span>
          <h2>A Little Happiness<br /><em>For You 🦋</em></h2>
          <p>Take a breath, make a wish, and remember: someone out here is cheering for you, today and every day.</p>
          <span className="happiness-signature">always in your corner, Mayank</span>
        </motion.div>
      </div>
      <div className="happiness-orb" aria-hidden="true">
        <span className="orb-ring" /><span className="orb-ring orb-ring-two" />
        <motion.div className="orb-heart" animate={{ scale: [1, 1.1, 1], rotate: [-4, 4, -4] }} transition={{ duration: 4, repeat: Infinity }}>
          <Heart size={71} fill="currentColor" strokeWidth={0.7} />
        </motion.div>
        <span className="orb-star orb-star-a">✦</span><span className="orb-star orb-star-b">✧</span>
        <span className="orb-star orb-star-c">✧</span><span className="orb-star orb-star-d">✦</span>
      </div>
    </section>
  );
}

function FavouriteSection() {
  return (
    <section className="favourite-section" id="favourite">
      <div className="favourite-glow" />
      <span className="favourite-quote-mark">“</span>
      <motion.div className="favourite-content" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.7 }}>
        <span className="eyebrow"><i /> MY FAVOURITE PERSON ❤️ <i /></span>
        <blockquote>In a world full of little wonders,<br />you will always be <em>my favourite.</em> <span>❤️</span></blockquote>
        <div className="favourite-signoff"><i /> Mayank <i /></div>
      </motion.div>
      <span className="favourite-spark favourite-spark-left">✧</span>
      <span className="favourite-spark favourite-spark-right">✦</span>
    </section>
  );
}

function WishSection() {
  return (
    <section className="wish-section section-pad" id="wish">
      <SectionHeading kicker="CLOSE YOUR EYES & MAKE A WISH" title="A Special Birthday" highlight="Wish ✨" text="May the year ahead bring you the same warmth and joy you bring to everyone around you." />
      <motion.div className="wish-card" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} whileHover={{ y: -5 }}>
        <span className="wish-card-icon">✧</span>
        <p>May every new beginning find you smiling, every dream find its way to you, and every day remind you just how deeply you are loved.</p>
        <span className="wish-card-heart">♡</span>
      </motion.div>
    </section>
  );
}

function Finale({ onReplay }) {
  return (
    <section className="finale-section" id="finale">
      <div className="finale-glow" />
      <PetalField count={19} className="finale-confetti" />
      <div className="finale-content">
        <motion.div className="finale-heart" animate={{ scale: [1, 1.08, 1], filter: ["drop-shadow(0 0 17px #f4a2c2)", "drop-shadow(0 0 40px #f4a2c2)", "drop-shadow(0 0 17px #f4a2c2)"] }} transition={{ duration: 2.2, repeat: Infinity }}>
          <Heart size={57} fill="currentColor" strokeWidth={0.8} />
        </motion.div>
        <span className="eyebrow"><i /> ONE LAST THING, CHIKU... <i /></span>
        <h2>One Last Thing,<br /><em>Chiku...</em></h2>
        <p className="finale-wish">You deserve a lifetime of happiness<br />and beautiful memories.</p>
        <div className="finale-rule"><i /> ✧ <i /></div>
        <h3>HAPPY BIRTHDAY,<br /><em>CHIKU!</em> <span>❤️</span></h3>
        <p className="finale-smile">Forever sending you smiles and happiness.</p>
        <div className="finale-signoff">With Love, Mayank <span>❤️</span></div>
        <button className="button button-outline" type="button" onClick={onReplay}><Sparkles size={15} /> Relive your surprise</button>
      </div>
      <span className="finale-deco finale-deco-a">✿</span><span className="finale-deco finale-deco-b">✧</span>
      <span className="finale-deco finale-deco-c">✿</span><span className="finale-deco finale-deco-d">✦</span>
    </section>
  );
}

export default function App() {
  const [opened, setOpened] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicMuted, setMusicMuted] = useState(false);
  const [musicError, setMusicError] = useState("");

  useEffect(() => {
    document.body.classList.toggle("surprise-open", opened);
    return () => document.body.classList.remove("surprise-open");
  }, [opened]);

  const reportMusicError = useCallback((message) => {
    setMusicError(message);
    setMusicPlaying(false);
  }, []);
  const openSurprise = () => {
    setMusicError("");
    setMusicMuted(false);
    setOpened(true);
    setMusicPlaying(true);
    window.setTimeout(() => document.getElementById("home")?.scrollIntoView({ behavior: "smooth" }), 160);
  };
  const replay = () => {
    setMusicPlaying(false);
    setMusicMuted(false);
    setMusicError("");
    setOpened(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const scrollToWish = () => document.getElementById("wish")?.scrollIntoView({ behavior: "smooth" });

  return (
    <>
      <div className="ambient-backdrop" aria-hidden="true">
        <span className="ambient-star star-1">✦</span><span className="ambient-star star-2">✧</span>
        <span className="ambient-star star-3">✧</span><span className="ambient-star star-4">✦</span>
        <span className="ambient-star star-5">✧</span><span className="ambient-heart ambient-heart-a">♡</span>
      </div>
      <CursorGlow />
      <AnimatePresence mode="wait">
        {!opened ? (
          <Opening key="opening" onOpen={openSurprise} />
        ) : (
          <motion.main key="birthday" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            <header className="topbar">
              <a className="brand" href="#home" aria-label="Mayank's birthday surprise for Chiku">
                <span className="brand-mark"><Heart size={13} fill="currentColor" /></span>
                <span>for <em>Chiku</em></span>
              </a>
              <nav className="topnav" aria-label="Birthday sections">
                <a href="#letter">A letter</a><a href="#special">Why you</a><a href="#wish">Your wish</a>
              </nav>
            </header>
            <Hero onWish={scrollToWish} />
            <LetterSection />
            <SpecialSection />
            <HappinessSection />
            <FavouriteSection />
            <WishSection />
            <Finale onReplay={replay} />
            <footer className="footer">
              <span>MADE WITH ALL THE LOVE IN MY HEART</span>
              <span className="footer-heart">♡</span>
              <span>MAYANK <i>FOR</i> CHIKU · ALWAYS</span>
            </footer>
            {musicError && <p className="music-error" role="status">{musicError}</p>}
          </motion.main>
        )}
      </AnimatePresence>
      {opened && (
        <div className="floating-music">
          <MusicPlayer
            playing={musicPlaying}
            muted={musicMuted}
            onPlayPause={() => { setMusicError(""); setMusicPlaying((playing) => !playing); }}
            onMute={() => setMusicMuted((muted) => !muted)}
            onError={reportMusicError}
          />
        </div>
      )}
    </>
  );
}
