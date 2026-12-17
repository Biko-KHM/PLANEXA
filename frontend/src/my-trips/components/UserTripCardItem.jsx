import { getPlacePhotoUrl } from "@/service/GlobalApi";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function UserTripCardItem({ trip, compact = false, variant = "standard" }) {
  const [photoUrl, setPhotoUrl] = useState("/placeholder.jpg");

  useEffect(() => {
    let active = true;
    const label = trip?.userSelection?.location?.label;
    if (!label) return;

    getPlacePhotoUrl(label, trip?.userSelection?.location?.value).then((url) => {
      if (active) setPhotoUrl(url);
    });

    return () => {
      active = false;
    };
  }, [trip]);

  if (variant === "overlay") {
    return (
      <Link to={"/view-trip/" + trip?.id} className="block group">
        <div className="relative h-[184px] w-full rounded-2xl overflow-hidden border border-slate-200/80 dark:border-zinc-800 bg-zinc-900 shadow-sm hover:shadow-xl hover:border-[#1B9EB2]/60 transition-all duration-300">
          <img
            src={photoUrl || "/placeholder.jpg"}
            onError={(e) => {
              e.currentTarget.src = "/placeholder.jpg";
            }}
            alt={trip?.userSelection?.location?.label || "Trip destination"}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/15" />

          <div className="relative z-10 h-full p-3.5 flex flex-col justify-between text-white">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-black/45 backdrop-blur-md border border-white/20 px-2.5 py-0.5 font-mono text-[10px] font-semibold">
                <CalendarDays className="h-3 w-3 text-[#1B9EB2]" />
                {trip?.userSelection?.noOfDays || 3} Days
              </span>
            </div>

            <div className="flex items-end justify-between gap-2">
              <div className="min-w-0">
                <h2 className="font-display text-sm font-bold leading-snug truncate">
                  {trip?.userSelection?.location?.label}
                </h2>
                <p className="font-mono text-[11px] text-white/80 mt-0.5 truncate">
                  {trip?.userSelection?.budget} Budget ·{" "}
                  {trip?.userSelection?.traveler || "Custom"}
                </p>
              </div>
              <span className="h-7 w-7 rounded-full bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center shrink-0 group-hover:bg-[#1B9EB2] group-hover:border-[#1B9EB2] transition-colors">
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link to={"/view-trip/" + trip?.id}>
      <div
        className={`bg-card text-card-foreground rounded-xl border border-border/90 shadow-sm hover:border-[#1B9EB2]/60 hover:shadow-md transition-all duration-300 cursor-pointer ${
          compact
            ? "p-2.5 hover:-translate-y-0.5"
            : "p-3 hover:scale-[1.03] hover:shadow-xl"
        }`}
      >
        <div className="overflow-hidden rounded-lg">
          <img
            src={photoUrl || "/placeholder.jpg"}
            onError={(e) => {
              e.currentTarget.src = "/placeholder.jpg";
            }}
            alt={trip?.userSelection?.location?.label || "Trip destination"}
            loading="lazy"
            decoding="async"
            className={`object-cover w-full rounded-lg hover:scale-105 transition-transform duration-500 ${
              compact ? "h-[136px]" : "h-[220px]"
            }`}
          />
        </div>

        <div className={compact ? "mt-2.5 space-y-0.5" : "mt-3 space-y-1"}>
          <h2
            className={`font-display font-bold tracking-tight truncate ${
              compact ? "text-sm" : "text-xl"
            }`}
          >
            {trip?.userSelection?.location?.label}
          </h2>

          <p
            className={`text-muted-foreground ${
              compact ? "text-xs" : "text-sm"
            }`}
          >
            <span className="font-mono">{trip?.userSelection?.noOfDays}</span>{" "}
            {compact ? "Days ·" : "Days of trip -"}{" "}
            <span className="text-[#1B9EB2] font-semibold">
              {trip?.userSelection?.budget}
            </span>
            {!compact && " Budget"}
          </p>
        </div>
      </div>
    </Link>
  );
}

export default UserTripCardItem;
