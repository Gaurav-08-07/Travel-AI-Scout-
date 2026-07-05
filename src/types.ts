export interface Stay {
  id?: string;
  name: string;
  price: number;
  description: string;
  image?: string;
  hostType?: string; // 'Superhost' | 'Guest Favorite' | 'Authentic'
  platform?: string; // 'Airbnb' | 'Vrbo' | 'Booking.com'
  rating?: number;
}

export interface DayPlan {
  day: string;
  icon: string;
  activity: string;
}

export interface TravelProfile {
  destination_name: string;
  stays: Stay[];
  itinerary: DayPlan[];
}

export interface DestinationData {
  images: string[];
  stays: Stay[];
}

export interface DestinationDictionary {
  [key: string]: DestinationData;
}
