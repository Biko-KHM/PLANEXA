import { getPlacePhotoUrl } from "@/service/GlobalApi";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Clock, Ticket } from "lucide-react";

function PlaceCardItem({ place }) {
  const [photoUrl, setPhotoUrl] = useState("/placeholder.jpg");

  useEffect(() => {
    let active = true;
    if (!place?.placeName) return;

    getPlacePhotoUrl(place.placeName, place?.geoCoordinates).then((url) => {
      if (active) setPhotoUrl(url);
    });

    return () => {
      active = false;
    };
  }, [place]);

  const mapQuery = encodeURIComponent(place?.placeName || "");

  return (
    <Link
      to={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
      target="_blank"
    >
      <div className="border rounded-xl p-3 mt-2 flex gap-5 hover:scale-105 transition-all hover:shadow-md cursor-pointer">
        <img
          src={photoUrl || "/placeholder.jpg"}
          onError={(e) => {
            e.currentTarget.src = "/placeholder.jpg";
          }}
          alt={place?.placeName || "Place"}
          loading="lazy"
          decoding="async"
          className="w-[130px] h-[130px] shrink-0 rounded-xl object-cover"
        />
        <div>
          <h2 className="font-bold text-lg">{place?.placeName}</h2>
          <p className="text-sm text-muted-foreground">{place?.placeDetails}</p>
          <p className="mt-2 font-mono text-xs sm:text-sm flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-[#1B9EB2] shrink-0" />
            <span>{place?.timeToTravel}</span>
          </p>
          <p className="mt-1 font-mono text-xs sm:text-sm flex items-center gap-1.5">
            <Ticket className="h-4 w-4 text-[#1B9EB2] shrink-0" />
            <span>{place?.ticketPricing}</span>
          </p>
        </div>
      </div>
    </Link>
  );
}

export default PlaceCardItem;
