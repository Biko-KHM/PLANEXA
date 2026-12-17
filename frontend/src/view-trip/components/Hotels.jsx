import React from "react";
import { Building2 } from "lucide-react";
import HotelCardItem from "./HotelCardItem";

function Hotels({ trip }) {
  return (
    <div className="mt-6">
      <h2 className="font-bold text-xl flex items-center gap-2">
        <Building2 className="h-5 w-5 text-[#1B9EB2]" />
        <span>Hotel Recommendations</span>
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 my-5 gap-6">
        {trip?.tripData?.hotels?.map((hotel, index) => (
          <HotelCardItem key={hotel?.hotelName || index} hotel={hotel} />
        ))}
      </div>
    </div>
  );
}

export default Hotels;
