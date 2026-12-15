import { getPlacePhotoUrl } from "@/service/GlobalApi";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

function UserTripCardItem({ trip }) {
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

  return (
    <Link to={"/view-trip/" + trip?.id}>
      <div className="bg-card text-card-foreground rounded-xl p-3 border border-border hover:scale-[1.03] hover:shadow-xl transition-all duration-300 cursor-pointer">
        {/* Image */}
        <div className="overflow-hidden rounded-lg">
          <img
            src={photoUrl || "/placeholder.jpg"}
            onError={(e) => {
              e.currentTarget.src = "/placeholder.jpg";
            }}
            alt={trip?.userSelection?.location?.label || "Trip destination"}
            className="object-cover w-full h-[220px] rounded-lg hover:scale-110 transition-transform duration-500"
          />
        </div>

        {/* Text */}
        <div className="mt-3 space-y-1">
          <h2 className="font-bold text-xl tracking-tight truncate">
            {trip?.userSelection?.location?.label}
          </h2>

          <p className="text-sm text-muted-foreground">
            <span className="font-mono">{trip?.userSelection?.noOfDays}</span>{" "}
            Days of trip -{" "}
            <span className="brand-text-gradient font-semibold">
              {trip?.userSelection?.budget}
            </span>{" "}
            Budget
          </p>
        </div>
      </div>
    </Link>
  );
}

export default UserTripCardItem;
