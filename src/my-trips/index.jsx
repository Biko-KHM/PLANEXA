import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import UserTripCardItem from "./components/UserTripCardItem";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth-context";
import { Trash2 } from "lucide-react";

function MyTrips() {
  const navigate = useNavigate();
  const { user, userTrips, dataLoading, removeTrip } = useAuth();

  useEffect(() => {
    if (!user) {
      navigate("/");
    }
  }, [user, navigate]);

  if (!user) return null;

  return (
    <div className="sm:px-10 md:px-16 lg:px-24 px-5 pt-14 md:pt-8 pb-12 max-w-6xl mx-auto">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-3xl">My Trips</h2>
          <p className="text-sm text-muted-foreground mt-1">{user.email}</p>
        </div>
        <Link to="/create-trip">
          <Button className="brand-gradient-btn rounded-full">+ Create Trip</Button>
        </Link>
      </div>

      {dataLoading && userTrips.length === 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 mt-10 md:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div
              key={item}
              className="h-[220px] w-full bg-muted animate-pulse rounded-xl"
            />
          ))}
        </div>
      ) : userTrips.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 mt-10 md:grid-cols-3 gap-5">
          {userTrips.map((trip) => (
            <div key={trip.id} className="relative group">
              <UserTripCardItem trip={trip} />
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  removeTrip(trip.id);
                }}
                title="Delete trip"
                className="absolute top-5 right-5 z-10 p-2 rounded-full bg-background/85 backdrop-blur-sm border border-border text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-xl border p-8 text-center">
          <p className="text-muted-foreground mb-4">
            You haven&apos;t created any trips yet.
          </p>
          <Link to="/create-trip">
            <Button>Create Your First Trip</Button>
          </Link>
        </div>
      )}
    </div>
  );
}

export default MyTrips;
