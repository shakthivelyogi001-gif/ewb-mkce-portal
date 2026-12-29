"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Award, Globe2, Sprout, Users } from "lucide-react";
import type { ImpactStats } from "@/types/database";

function AnimatedNumber({ target }: { target: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const duration = 1200;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, target]);

  return (
    <span ref={ref} className="tabular-nums">
      {value.toLocaleString("en-IN")}+
    </span>
  );
}

export function ImpactCounter({ stats }: { stats: ImpactStats }) {
  const items = [
    {
      label: "Students Impacted",
      value: stats.students_impacted,
      icon: Users,
      accent: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    },
    {
      label: "Events Conducted",
      value: stats.events_conducted,
      icon: Award,
      accent: "text-blue-400 bg-blue-500/10 border-blue-500/20",
    },
    {
      label: "Community Projects",
      value: stats.community_projects,
      icon: Sprout,
      accent: "text-teal-400 bg-teal-500/10 border-teal-500/20",
    },
    {
      label: "Villages Reached",
      value: stats.villages_reached,
      icon: Globe2,
      accent: "text-sky-400 bg-sky-500/10 border-sky-500/20",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {items.map((item, idx) => {
        const Icon = item.icon;
        return (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-30px" }}
            transition={{ duration: 0.45, delay: idx * 0.08 }}
            className="glass-card group rounded-2xl p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500/35 hover:shadow-lg hover:shadow-emerald-950/25 sm:p-5"
          >
            <div className={`inline-flex rounded-xl border p-2.5 ${item.accent}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              <AnimatedNumber target={Number(item.value) || 0} />
            </div>
            <p className="mt-1 text-xs font-medium text-slate-400 sm:text-sm">
              {item.label}
            </p>
          </motion.div>
        );
      })}
    </div>
  );
}

