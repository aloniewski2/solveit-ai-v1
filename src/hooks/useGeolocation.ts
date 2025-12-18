import { useState, useCallback } from "react";
import { Geolocation } from "@capacitor/geolocation";
import { Capacitor } from "@capacitor/core";

interface LocationData {
  latitude: number;
  longitude: number;
  city?: string;
  state?: string;
  zipCode?: string;
  displayName?: string;
}

export function useGeolocation() {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isNative = Capacitor.isNativePlatform();

  const reverseGeocode = async (lat: number, lon: number): Promise<Partial<LocationData>> => {
    try {
      // Using free OpenStreetMap Nominatim API for reverse geocoding
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10`,
        {
          headers: {
            "User-Agent": "SolveAnything/1.0",
          },
        }
      );
      const data = await response.json();

      return {
        city: data.address?.city || data.address?.town || data.address?.village,
        state: data.address?.state,
        zipCode: data.address?.postcode,
        displayName: data.address?.city 
          ? `${data.address.city}, ${data.address.state || ""}`
          : data.display_name?.split(",").slice(0, 2).join(", "),
      };
    } catch {
      console.error("Reverse geocoding failed");
      return {};
    }
  };

  const getCurrentLocation = useCallback(async (): Promise<LocationData | null> => {
    setIsLoading(true);
    setError(null);

    try {
      let position;

      if (isNative) {
        // Request permissions on native
        const permission = await Geolocation.checkPermissions();
        if (permission.location !== "granted") {
          const request = await Geolocation.requestPermissions();
          if (request.location !== "granted") {
            throw new Error("Location permission denied");
          }
        }
        position = await Geolocation.getCurrentPosition({
          enableHighAccuracy: true,
          timeout: 10000,
        });
      } else {
        // Web fallback using browser API
        position = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 10000,
          });
        });
      }

      const { latitude, longitude } = position.coords;
      const geocoded = await reverseGeocode(latitude, longitude);

      const locationData: LocationData = {
        latitude,
        longitude,
        ...geocoded,
      };

      setLocation(locationData);
      return locationData;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to get location";
      setError(message);
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [isNative]);

  return {
    location,
    isLoading,
    error,
    getCurrentLocation,
    isNative,
  };
}
