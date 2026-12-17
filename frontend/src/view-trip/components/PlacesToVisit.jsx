import React from "react";
import PlaceCardItem from "./PlaceCardItem";

function PlacesToVisit({ trip }) {
  return (
    <div>
      <h2 className="font-bold text-lg mt-6">Places to Visit</h2>

      <div>
        {trip?.tripData?.itinerary?.map((item, dayIdx) => (
          <div key={item?.day || dayIdx} className="mt-5">
            <h2 className="font-medium text-lg">{item?.day}</h2>
            <div className="grid md:grid-cols-2 gap-5 mt-2">
              {item?.plan?.map((place, placeIdx) => (
                <div key={place?.placeName || placeIdx}>
                  <h2 className="font-mono font-medium text-xs sm:text-sm text-[#1B9EB2]">
                    {place?.time}
                  </h2>
                  <PlaceCardItem place={place} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default PlacesToVisit;
