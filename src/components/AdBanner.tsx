"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

type Ad = {
  _id: string;
  title: string;
  imageUrl: string;
  targetUrl: string;
  placement: string;
};

export default function AdBanner({ placement }: { placement: "banner_top" | "banner_feed" | "sidebar" }) {
  const [ads, setAds] = useState<Ad[]>([]);

  useEffect(() => {
    fetch(`/api/ads?placement=${placement}`)
      .then((res) => res.json())
      .then((data) => setAds(data.ads || []))
      .catch(() => setAds([]));
  }, [placement]);

  if (!ads.length) return null;
  const ad = ads[0];

  const handleClick = () => {
    fetch(`/api/ads/${ad._id}/click`, { method: "POST" }).catch(() => {});
  };

  return (
    <motion.a
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      href={ad.targetUrl}
      target="_blank"
      rel="noopener noreferrer sponsored"
      onClick={handleClick}
      className="glow-ring glass btn-tap relative block overflow-hidden rounded-xl2"
    >
      <span className="absolute left-2 top-2 z-10 rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-medium text-white/70 backdrop-blur">
        Sponsored
      </span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={ad.imageUrl}
        alt={ad.title}
        className="h-28 w-full object-cover sm:h-36"
        loading="lazy"
      />
    </motion.a>
  );
}
