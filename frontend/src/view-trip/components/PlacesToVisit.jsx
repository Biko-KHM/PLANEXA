import React, { useMemo, useState } from "react";
import PlaceCardItem from "./PlaceCardItem";

const DAYS_PER_PAGE = 3;

function PlacesToVisit({ trip }) {
  const itinerary = useMemo(
    () =>
      Array.isArray(trip?.tripData?.itinerary) ? trip.tripData.itinerary : [],
    [trip?.tripData?.itinerary]
  );

  const [selectedDay, setSelectedDay] = useState("all");
  const [visibleDaysCount, setVisibleDaysCount] = useState(DAYS_PER_PAGE);

  const visibleDays = useMemo(() => {
    if (selectedDay !== "all") {
      return itinerary.filter((_, idx) => String(idx) === selectedDay);
    }
    return itinerary.slice(0, visibleDaysCount);
  }, [itinerary, selectedDay, visibleDaysCount]);

  const hasMoreDays =
    selectedDay === "all" && itinerary.length > visibleDaysCount;

  return (
    <div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-bold text-lg">Places to Visit</h2>

        {itinerary.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedDay("all")}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                selectedDay === "all"
                  ? "bg-[#267A88] text-white"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              All ({itinerary.length})
            </button>
            {itinerary.map((item, idx) => (
              <button
                key={item?.day || idx}
                type="button"
                onClick={() => setSelectedDay(String(idx))}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                  selectedDay === String(idx)
                    ? "bg-[#267A88] text-white"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                {item?.day || `Day ${idx + 1}`}
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        {visibleDays.map((item, dayIdx) => (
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

      {hasMoreDays && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleDaysCount((c) => c + DAYS_PER_PAGE)}
            className="h-9 px-5 rounded-full border border-[#1B9EB2]/40 bg-card text-xs font-semibold text-[#1B9EB2] hover:bg-[#1B9EB2] hover:text-white transition-colors"
          >
            Show more days ({itinerary.length - visibleDaysCount} remaining)
          </button>
        </div>
      )}
    </div>
  );
}

export default PlacesToVisit;
