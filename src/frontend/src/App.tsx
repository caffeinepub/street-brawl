import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Brain,
  Flame,
  Gamepad2,
  Github,
  Swords,
  Twitter,
  Youtube,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import FightingGame from "./components/FightingGame";

const characters = [
  {
    name: "Iron Striker",
    subtitle: "The Relentless Brawler",
    color: "#3B82F6",
    img: "/assets/generated/fighter-ryu.dim_400x500.png",
    bio: "A battle-hardened martial artist who trained in the underground circuits of Neon City. His punches shatter concrete.",
    stats: { power: 85, speed: 72, defense: 68, special: 90 },
  },
  {
    name: "Blaze Fury",
    subtitle: "The Firestorm Fighter",
    color: "#EF4444",
    img: "/assets/generated/fighter-ken.dim_400x500.png",
    bio: "A street champion fueled by rage and fire. He burns through opponents with explosive combo attacks.",
    stats: { power: 90, speed: 88, defense: 55, special: 92 },
  },
  {
    name: "Phantom Strike",
    subtitle: "The Lightning Assassin",
    color: "#8B5CF6",
    img: "/assets/generated/fighter-chun.dim_400x500.png",
    bio: "An agile assassin who moves faster than the eye can track. Her kicks land before you even see her move.",
    stats: { power: 72, speed: 98, defense: 78, special: 85 },
  },
];

const stages = [
  {
    name: "Ancient Temple",
    desc: "Battle among the ruins of a forgotten civilization under a blood-red moon.",
    img: "/assets/generated/stage-temple.dim_800x400.png",
    tag: "Classic",
  },
  {
    name: "Neon Rooftop",
    desc: "Fight above the city skyline where rain and neon lights set the cinematic stage.",
    img: "/assets/generated/stage-rooftop.dim_800x400.png",
    tag: "Cyberpunk",
  },
];

const features = [
  {
    icon: Zap,
    title: "Dynamic Combat",
    desc: "Fluid punch and kick combos with real-time hit detection and knockback physics.",
  },
  {
    icon: Brain,
    title: "Smart AI",
    desc: "CPU opponent that adapts — moving in, attacking, blocking, and jumping tactically.",
  },
  {
    icon: Gamepad2,
    title: "Classic Controls",
    desc: "Simple keyboard controls anyone can pick up instantly. No controller required.",
  },
  {
    icon: Flame,
    title: "Particle Effects",
    desc: "Explosive hit particles, glowing health bars, and cinematic atmospheric backgrounds.",
  },
];

const updates = [
  { date: "Mar 2026", text: "Added CPU blocking and new Neon Rooftop stage" },
  { date: "Feb 2026", text: "Overhauled hit detection and particle system" },
  {
    date: "Jan 2026",
    text: "Released Phantom Strike character with speed stats",
  },
  { date: "Dec 2025", text: "Launch: Street Brawl v1.0 goes live in browser" },
];

function StatBar({
  label,
  value,
  color,
}: { label: string; value: number; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-muted-foreground w-14 shrink-0">
        {label}
      </span>
      <div className="flex-1 h-1.5 rounded-full bg-secondary overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
          initial={{ width: 0 }}
          whileInView={{ width: `${value}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>
      <span className="text-xs font-bold text-foreground w-6 text-right">
        {value}
      </span>
    </div>
  );
}

export default function App() {
  const year = new Date().getFullYear();
  const hostname = encodeURIComponent(window.location.hostname);

  function scrollToGame() {
    document
      .getElementById("game-section")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="min-h-screen bg-background text-foreground dark">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Swords className="w-6 h-6 text-primary" />
            <span className="font-display font-bold text-xl text-foreground tracking-tight">
              Street<span className="text-primary">Brawl</span>
            </span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            {[
              { label: "Play Now", id: "game-section" },
              { label: "Characters", id: "characters-section" },
              { label: "Stages", id: "stages-section" },
              { label: "Features", id: "features-section" },
            ].map(({ label, id }) => (
              <button
                type="button"
                key={id}
                onClick={() =>
                  document
                    .getElementById(id)
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-ocid={`nav.${id.replace("-section", "")}.link`}
              >
                {label}
              </button>
            ))}
          </nav>
          <Button
            onClick={scrollToGame}
            className="font-display font-bold tracking-wide bg-primary text-primary-foreground hover:bg-primary/90"
            style={{ boxShadow: "0 0 16px rgba(242,140,40,0.4)" }}
            data-ocid="header.play_now.primary_button"
          >
            PLAY IN BROWSER
          </Button>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="pt-20 pb-12 px-4">
          <div className="max-w-5xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              <Badge
                variant="outline"
                className="mb-4 border-primary/50 text-primary font-display text-xs tracking-widest uppercase"
              >
                2D Browser Fighting Game
              </Badge>
              <h1 className="font-display font-bold text-5xl sm:text-6xl md:text-7xl text-foreground mb-4 leading-tight text-glow">
                Street <span className="text-primary">Brawl</span>
              </h1>
              <p className="text-muted-foreground text-lg max-w-xl mx-auto mb-8">
                A fast-paced 2D browser fighting game. Choose your fighter,
                master the moves, and dominate the arena — all in 16:9 canvas
                action.
              </p>
              <Button
                size="lg"
                onClick={scrollToGame}
                className="font-display font-bold text-base px-8 py-6 bg-primary text-primary-foreground hover:bg-primary/90 glow-orange"
                data-ocid="hero.play_now.primary_button"
              >
                <Swords className="mr-2 w-5 h-5" />
                PLAY NOW — FREE
              </Button>
            </motion.div>
          </div>
        </section>

        {/* Game Section */}
        <section id="game-section" className="px-4 pb-20">
          <div className="max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <FightingGame />
            </motion.div>
          </div>
        </section>

        {/* Characters Section */}
        <section
          id="characters-section"
          className="py-20 px-4 border-t border-border"
        >
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="mb-10"
            >
              <h2 className="font-display font-bold text-4xl text-foreground mb-3">
                Master the <span className="text-primary">Arts</span>
              </h2>
              <p className="text-muted-foreground text-lg max-w-lg">
                Three distinct fighters, each with unique stats and fighting
                styles. Study their strengths and find your champion.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {characters.map((char, i) => (
                <motion.div
                  key={char.name}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="rounded-xl border border-border bg-card overflow-hidden group hover:border-primary/50 transition-colors"
                  style={{ boxShadow: "0 4px 24px rgba(0,0,0,0.4)" }}
                  data-ocid={`characters.item.${i + 1}`}
                >
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={char.img}
                      alt={char.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background: `linear-gradient(to top, ${char.color}33 0%, transparent 60%)`,
                      }}
                    />
                    <div
                      className="absolute top-3 left-3 px-2 py-0.5 rounded text-xs font-bold text-white"
                      style={{ backgroundColor: `${char.color}CC` }}
                    >
                      {char.subtitle}
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="font-display font-bold text-xl text-foreground mb-2">
                      {char.name}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
                      {char.bio}
                    </p>
                    <div className="flex flex-col gap-2">
                      <StatBar
                        label="Power"
                        value={char.stats.power}
                        color={char.color}
                      />
                      <StatBar
                        label="Speed"
                        value={char.stats.speed}
                        color={char.color}
                      />
                      <StatBar
                        label="Defense"
                        value={char.stats.defense}
                        color={char.color}
                      />
                      <StatBar
                        label="Special"
                        value={char.stats.special}
                        color={char.color}
                      />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Stages Section */}
        <section
          id="stages-section"
          className="py-20 px-4 border-t border-border"
        >
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="mb-10"
            >
              <h2 className="font-display font-bold text-4xl text-foreground mb-3">
                Epic <span className="text-primary">Stages</span>
              </h2>
              <p className="text-muted-foreground text-lg max-w-lg">
                Every stage tells a story. Fight in ancient ruins or under
                cyberpunk neon — each setting amplifies the drama.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {stages.map((stage, i) => (
                <motion.div
                  key={stage.name}
                  initial={{ opacity: 0, x: i === 0 ? -30 : 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: i * 0.1 }}
                  className="rounded-xl border border-border bg-card overflow-hidden group cursor-pointer hover:border-primary/50 transition-colors"
                  style={{ boxShadow: "0 4px 24px rgba(0,0,0,0.4)" }}
                  data-ocid={`stages.item.${i + 1}`}
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={stage.img}
                      alt={stage.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-card/80 to-transparent" />
                    <Badge className="absolute top-3 right-3 bg-primary text-primary-foreground text-xs font-bold">
                      {stage.tag}
                    </Badge>
                  </div>
                  <div className="p-5">
                    <h3 className="font-display font-bold text-xl text-foreground mb-2">
                      {stage.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {stage.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Features + Updates */}
        <section
          id="features-section"
          className="py-20 px-4 border-t border-border"
        >
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* Key Features */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="font-display font-bold text-3xl text-foreground mb-6">
                Key <span className="text-primary">Features</span>
              </h2>
              <div className="flex flex-col gap-5">
                {features.map(({ icon: Icon, title, desc }, i) => (
                  <div
                    key={title}
                    className="flex gap-4 items-start"
                    data-ocid={`features.item.${i + 1}`}
                  >
                    <div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-display font-bold text-base text-foreground mb-1">
                        {title}
                      </h4>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Latest Updates */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="font-display font-bold text-3xl text-foreground mb-6">
                Latest <span className="text-primary">Updates</span>
              </h2>
              <div className="flex flex-col gap-4">
                {updates.map((upd, i) => (
                  <div
                    key={upd.date}
                    className="flex gap-4 items-start p-4 rounded-lg border border-border bg-card hover:border-primary/30 transition-colors"
                    data-ocid={`updates.item.${i + 1}`}
                  >
                    <span className="text-xs font-bold text-primary font-display whitespace-nowrap mt-0.5">
                      {upd.date}
                    </span>
                    <span className="text-sm text-muted-foreground leading-relaxed">
                      {upd.text}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-10 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <Swords className="w-5 h-5 text-primary" />
              <span className="font-display font-bold text-lg text-foreground">
                Street<span className="text-primary">Brawl</span>
              </span>
            </div>
            <div className="flex items-center gap-6">
              {[
                { label: "Play", id: "game-section" },
                { label: "Characters", id: "characters-section" },
                { label: "Stages", id: "stages-section" },
                { label: "Features", id: "features-section" },
              ].map(({ label, id }) => (
                <button
                  type="button"
                  key={id}
                  onClick={() =>
                    document
                      .getElementById(id)
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  data-ocid={`footer.${id.replace("-section", "")}.link`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <a
                href="https://github.com"
                className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                data-ocid="footer.github.link"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href="https://twitter.com"
                className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                data-ocid="footer.twitter.link"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="https://youtube.com"
                className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                data-ocid="footer.youtube.link"
              >
                <Youtube className="w-4 h-4" />
              </a>
            </div>
          </div>
          <div className="mt-8 pt-6 border-t border-border text-center text-sm text-muted-foreground">
            © {year}. Built with ❤️ using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${hostname}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
