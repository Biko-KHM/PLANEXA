import { Button } from "@/components/ui/button";
import { getPlacePhotoUrl } from "@/service/GlobalApi";
import React, { useEffect, useState } from "react";
import { CalendarDays, Users, Wallet } from "lucide-react";
import { IoIosSend } from "react-icons/io";
import { toast } from "sonner";

function InfoSection({ trip }) {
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

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast("Trip link copied to clipboard!");
    } catch {
      toast("Copy the URL from your browser address bar to share.");
    }
  };

  return (
    <div>
      <img
        src={photoUrl || "/placeholder.jpg"}
        onError={(e) => {
          e.currentTarget.src = "/placeholder.jpg";
        }}
        alt={trip?.userSelection?.location?.label || "Destination"}
        className="h-[340px] w-full object-cover rounded-xl"
      />

      <div className="flex justify-between items-center gap-4">
        <div className="my-5 flex flex-col gap-2">
          <h2 className="font-bold text-2xl">
            {trip?.userSelection?.location?.label}
          </h2>
          <div className="hidden sm:flex flex-wrap gap-3">
            <span className="inline-flex items-center gap-1.5 py-1.5 px-3 bg-secondary rounded-full text-secondary-foreground text-sm">
              <CalendarDays className="h-4 w-4 text-[#1B9EB2]" />
              <span className="font-mono">{trip?.userSelection?.noOfDays}</span> Day(s)
            </span>
            <span className="inline-flex items-center gap-1.5 py-1.5 px-3 bg-secondary rounded-full text-secondary-foreground text-sm">
              <Wallet className="h-4 w-4 text-[#1B9EB2]" />
              {trip?.userSelection?.budget} Budget
            </span>
            <span className="inline-flex items-center gap-1.5 py-1.5 px-3 bg-secondary rounded-full text-secondary-foreground text-sm">
              <Users className="h-4 w-4 text-[#1B9EB2]" />
              No. Of Travelers: {trip?.userSelection?.traveler}
            </span>
          </div>
        </div>
        <Button onClick={handleShare} title="Copy trip link" className="brand-gradient-btn">
          <IoIosSend />
        </Button>
      </div>
    </div>
  );
}

export default InfoSection;
