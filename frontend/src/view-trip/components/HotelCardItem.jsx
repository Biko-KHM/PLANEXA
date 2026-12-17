import { getPlacePhotoUrl } from "@/service/GlobalApi";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, BadgeDollarSign, MapPin, Star } from "lucide-react";

function HotelCardItem({ hotel }) {
  const [photoUrl, setPhotoUrl] = useState("/placeholder.jpg");

  useEffect(() => {
    let active = true;
    if (!hotel?.hotelName) return;

    getPlacePhotoUrl(hotel.hotelName, hotel?.geoCoordinates, "hotel").then(
      (url) => {
        if (active) setPhotoUrl(url);
      }
    );

    return () => {
      active = false;
    };
  }, [hotel]);

  const mapQuery = encodeURIComponent(
    `${hotel?.hotelName || ""}, ${hotel?.hotelAddress || ""}`
  );

  return (
    <Link
      to={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
      target="_blank"
      className="group block h-full"
    >
      <div className="flex flex-col h-full">
        {/* Image Card with Overlay Title, Price & Rating */}
        <div className="relative h-[250px] w-full rounded-2xl overflow-hidden shadow-md border border-border/50 bg-muted">
          <img
            src={photoUrl || "/placeholder.jpg"}
            onError={(e) => {
              e.currentTarget.src = "/placeholder.jpg";
            }}
            alt={hotel?.hotelName || "Hotel"}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
          />

          {/* Bottom Gradient Scrim */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />

          {/* Overlay Content */}
          <div className="absolute inset-x-0 bottom-0 p-4 text-white">
            <h3 className="font-semibold text-base leading-snug line-clamp-2 drop-shadow-sm">
              {hotel?.hotelName}
            </h3>

            <div className="mt-2 flex items-center justify-between gap-3 text-xs text-white/95">
              <span className="inline-flex items-center gap-1.5 min-w-0">
                <BadgeDollarSign className="h-3.5 w-3.5 text-[#1B9EB2] shrink-0" />
                <span className="font-mono truncate">{hotel?.price || "N/A"}</span>
              </span>
              <span className="inline-flex items-center gap-1 shrink-0 font-mono font-medium">
                <Star className="h-3.5 w-3.5 text-[#1B9EB2] fill-[#1B9EB2] shrink-0" />
                <span className="whitespace-nowrap">
                  {hotel?.rating || "N/A"}
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* Structured Details Underneath the Image */}
        <div className="pt-3 px-1 flex-1 flex flex-col justify-between gap-2">
          <div className="space-y-1.5">
            {hotel?.hotelAddress && (
              <p className="text-xs text-muted-foreground flex items-start gap-1.5 leading-relaxed">
                <MapPin className="h-3.5 w-3.5 text-[#1B9EB2] shrink-0 mt-0.5" />
                <span className="line-clamp-2">{hotel.hotelAddress}</span>
              </p>
            )}
            {hotel?.description && (
              <p className="text-xs text-muted-foreground/80 line-clamp-2 leading-relaxed">
                {hotel.description}
              </p>
            )}
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B9EB2] group-hover:underline pt-0.5">
            View on Maps
            <ArrowUpRight className="h-3.5 w-3.5 text-[#1B9EB2] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export default HotelCardItem;
