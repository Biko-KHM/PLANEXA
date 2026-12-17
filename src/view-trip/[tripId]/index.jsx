import { db } from "@/service/firebaseConfig";
import { doc, getDoc } from "firebase/firestore";
import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import InfoSection from "../components/InfoSection";
import Hotels from "../components/Hotels";
import PlacesToVisit from "../components/PlacesToVisit";
import Footer from "../components/Footer";
import { useAuth } from "@/context/auth-context";

function Viewtrip() {
  const { user } = useAuth();
  const { tripId } = useParams();
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);

  const GetTripData = useCallback(async () => {
    if (!db) {
      toast.error("Firebase is not configured.");
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const docRef = doc(db, "AITrips", tripId);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        setTrip(docSnap.data());
      } else {
        toast("No trip found!");
      }
    } catch (err) {
      console.error("Failed to fetch trip:", err);
      toast.error("Failed to load trip details.");
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    if (tripId) {
      GetTripData();
    }
  }, [tripId, GetTripData]);

  if (loading) {
    return (
      <div
        className={`${
          user ? "pt-14 md:pt-8" : "pt-8"
        } p-6 sm:p-10 md:px-14 lg:px-24 xl:px-36 max-w-6xl mx-auto space-y-6`}
      >
        <div className="h-[340px] w-full bg-muted animate-pulse rounded-xl" />
        <div className="h-8 w-1/3 bg-muted animate-pulse rounded" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-[220px] bg-muted animate-pulse rounded-xl"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`w-full ${
        user
          ? "pt-14 md:pt-4 px-4 sm:px-6 lg:px-8 pb-10 max-w-6xl"
          : "pt-8 p-6 sm:p-10 md:px-14 lg:px-24 xl:px-36 max-w-6xl mx-auto"
      }`}
    >
      {/* Information Section */}
      <InfoSection trip={trip} />
      {/* Recommended Hotels */}
      <Hotels trip={trip} />
      {/* Daily Plan */}
      <PlacesToVisit trip={trip} />
      {/* Footer */}
      <Footer trip={trip} />
    </div>
  );
}

export default Viewtrip;
