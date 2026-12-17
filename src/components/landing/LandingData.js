import { Compass, Cpu, MapPin } from "lucide-react";

export const HERO_SCENES = [
  {
    id: "wonchi",
    title: "Wonchi Crater Lake",
    location: "Wonchi, Ethiopia",
    image: "/Wenchi%20Lake.webp",
    objectPosition: "center 58%",
    tag: "Highland Sanctuary",
    youtubeId: "dcLCTuYTO04",
    days: 3,
    budget: "Moderate",
    coords: { lat: 8.789, lng: 37.897 },
  },
  {
    id: "wonchi-lodge",
    title: "Wonchi Eco Lodge",
    location: "Wonchi Shoreline, Ethiopia",
    image: "/wonchi2.webp",
    objectPosition: "center center",
    tag: "Lakeside Eco Lodges",
    youtubeId: "HsYQzdhNyf8",
    days: 3,
    budget: "Moderate",
    coords: { lat: 8.784, lng: 37.888 },
  },
  {
    id: "coast",
    title: "Turquoise Shoreline",
    location: "Nusa Penida, Bali",
    image: "/hero-coast.webp",
    objectPosition: "center center",
    tag: "Coastal Escapes",
    youtubeId: "E5j8rzktPiU",
    days: 5,
    budget: "Cheap",
    coords: { lat: -8.7275, lng: 115.5444 },
  },
  {
    id: "island",
    title: "Emerald Atoll Lagoon",
    location: "Maldives Archipelago",
    image: "/hero-island.webp",
    objectPosition: "center center",
    tag: "Island Retreats",
    youtubeId: "k6lCVWP3914",
    days: 4,
    budget: "Luxury",
    coords: { lat: 4.1755, lng: 73.5093 },
  },
];

export const POPULAR_DESTINATIONS = [
  {
    name: "Wonchi Crater Lake",
    country: "Ethiopia",
    label: "Wonchi Crater Lake, Ethiopia",
    subtitle:
      "Volcanic crater horizons, island monasteries, and eco lodges above Addis Ababa.",
    days: 3,
    budget: "Moderate",
    rating: "4.9",
    coords: { lat: 8.789, lng: 37.897 },
    fallbackImage: "/Wenchi%20Lake.webp",
    preferFallback: true,
  },
  {
    name: "Addis Ababa",
    country: "Ethiopia",
    label: "Addis Ababa, Ethiopia",
    subtitle:
      "Historic museums, coffee roasteries, and Entoto mountain panoramas.",
    days: 4,
    budget: "Moderate",
    rating: "4.8",
    coords: { lat: 9.03, lng: 38.74 },
    fallbackImage: "/hero-island.webp",
  },
  {
    name: "Bali",
    country: "Indonesia",
    label: "Bali, Indonesia",
    subtitle:
      "Turquoise cliffside coves, terraced rice valleys, and island beach escapes.",
    days: 5,
    budget: "Cheap",
    rating: "4.8",
    coords: { lat: -8.3405, lng: 115.092 },
    fallbackImage: "/hero-coast.webp",
    preferFallback: true,
  },
];

export const CURATED_SHOWCASE = [
  {
    title: "Tokyo",
    country: "Japan",
    subtitle: "Neon districts, shrines and culinary alleys",
    label: "Tokyo, Japan",
    days: 5,
    budget: "Moderate",
    rating: "4.9",
    coords: { lat: 35.6762, lng: 139.6503 },
    fallbackImage: "/hero-coast.webp",
  },
  {
    title: "Santorini",
    country: "Greece",
    subtitle: "Cliffside sunsets over the Aegean caldera",
    label: "Santorini, Greece",
    photoQuery: "Oia, Santorini, Greece",
    days: 4,
    budget: "Luxury",
    rating: "4.9",
    coords: { lat: 36.3932, lng: 25.4615 },
    fallbackImage: "/hero-island.webp",
  },
  {
    title: "Reykjavik",
    country: "Iceland",
    subtitle: "Glaciers, waterfalls and geothermal lagoons",
    label: "Reykjavik, Iceland",
    days: 4,
    budget: "Moderate",
    rating: "4.8",
    coords: { lat: 64.1466, lng: -21.9426 },
    fallbackImage: "/hero-coast.webp",
  },
  {
    title: "Marrakech",
    country: "Morocco",
    subtitle: "Terracotta medinas and Atlas mountain day trips",
    label: "Marrakech, Morocco",
    days: 3,
    budget: "Cheap",
    rating: "4.7",
    coords: { lat: 31.6295, lng: -7.9811 },
    fallbackImage: "/hero-island.webp",
  },
  {
    title: "Cape Town",
    country: "South Africa",
    subtitle: "Table Mountain trails and coastal drives",
    label: "Cape Town, South Africa",
    days: 5,
    budget: "Moderate",
    rating: "4.8",
    coords: { lat: -33.9249, lng: 18.4241 },
    fallbackImage: "/hero-coast.webp",
  },
  {
    title: "Kyoto",
    country: "Japan",
    subtitle: "Bamboo groves, tea houses and historic temples",
    label: "Kyoto, Japan",
    days: 3,
    budget: "Moderate",
    rating: "4.9",
    coords: { lat: 35.0116, lng: 135.7681 },
    fallbackImage: "/hero-island.webp",
  },
];

export const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Search anywhere with Place Autocomplete",
    description:
      "Start typing any city, crater lake, or island to unlock live Google place autocomplete suggestions, verified destinations, and instant search recall.",
    icon: MapPin,
    accent: "text-[#1B9EB2] bg-[#1B9EB2]/10 border-[#1B9EB2]/20",
  },
  {
    step: "02",
    title: "Intelligent & curated in seconds",
    description:
      "Pick your days, budget tier, and travel group. Planexa crafts an intelligent, curated plan with tailored stays and balanced day-by-day routes.",
    icon: Cpu,
    accent: "text-[#1B9EB2] bg-[#1B9EB2]/10 border-[#1B9EB2]/25",
  },
  {
    step: "03",
    title: "Saved to your personal Dashboard",
    description:
      "Sign in with Google to keep every curated plan synced to your account, revisit favorite destinations anytime, and open any stop in Maps.",
    icon: Compass,
    accent: "text-[#1B9EB2] bg-[#1B9EB2]/10 border-[#1B9EB2]/25",
  },
];

export const SAMPLE_ITINERARIES = {
  Cheap: {
    destination: "Bali, Indonesia",
    hotel: "Ubud Garden Bungalows",
    price: "$42 / night",
    rating: "4.6",
    stops: [
      {
        time: "8:30 AM",
        name: "Campuhan Ridge Walk",
        note: "Free scenic sunrise ridge trail",
      },
      {
        time: "1:00 PM",
        name: "Tegenungan Waterfall",
        note: "$2 entry - 25 min drive",
      },
    ],
  },
  Moderate: {
    destination: "Wonchi Crater Lake, Ethiopia",
    hotel: "Wonchi Eco Lodge",
    price: "$95 / night",
    rating: "4.9",
    stops: [
      {
        time: "8:00 AM",
        name: "Crater Rim Sunrise Trail",
        note: "Panoramic ridge hike and horseback descent",
      },
      {
        time: "1:30 PM",
        name: "Cherkos Island Monastery Boat Crossing",
        note: "Wooden canoe trip across the crater lake",
      },
    ],
  },
  Luxury: {
    destination: "Santorini, Greece",
    hotel: "Caldera Cliffside Villas",
    price: "$420 / night",
    rating: "4.9",
    stops: [
      {
        time: "10:00 AM",
        name: "Private Catamaran Lagoon Cruise",
        note: "Full-day Aegean sailing",
      },
      {
        time: "6:00 PM",
        name: "Oia Sunset Terrace Dining",
        note: "Cliffside tasting menu",
      },
    ],
  },
};
