
import React, { useEffect, useRef, useState } from "react";
import {
  APIProvider,
  Map,
  AdvancedMarker,
} from "@vis.gl/react-google-maps";

type LocationPoint = {
  lat: number;
  lng: number;
};

type DashgoMapProps = {
  selectionMode: "pickup" | "destination";
  pickupPosition: LocationPoint | null;
  destinationPosition: LocationPoint | null;
  onLocationSelect: (
    address: string,
    position: LocationPoint
  ) => void;
};

const MAP_CENTER = { lat: 14.5995, lng: 120.9842 };


const waitForGoogleMaps = async () => {
  for (let attempt = 0; attempt < 50; attempt++) {
    if (
      typeof google !== "undefined" &&
      google.maps?.Geocoder
    ) {
      return;
    }

    await new Promise<void>((resolve) =>
      window.setTimeout(resolve, 100)
    );
  }

  throw new Error(
    "Google Maps JavaScript API failed to load."
  );
};


export default function DashgoMap({
  selectionMode,
  pickupPosition,
  destinationPosition,
  onLocationSelect,
}: DashgoMapProps) {
  const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;

  const [mapCenter, setMapCenter] = useState(MAP_CENTER);
  const [mapZoom, setMapZoom] = useState(12);

  const [search, setSearch] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [mapError, setMapError] = useState("");

  const requestNumber = useRef(0);
  const autoLocationRequested = useRef(false);

  // Keep the latest selection mode and callback available
  // when asynchronous location requests finish.
  const selectionModeRef = useRef(selectionMode);
  const onLocationSelectRef = useRef(onLocationSelect);

  selectionModeRef.current = selectionMode;
  onLocationSelectRef.current = onLocationSelect;

  const activePosition =
    selectionMode === "pickup"
      ? pickupPosition
      : destinationPosition;

  // Convert coordinates into a readable address.
  // const getAddress = async (
  //   position: LocationPoint
  // ): Promise<string> => {
  //   const geocoder = new google.maps.Geocoder();

  //   const result = await geocoder.geocode({
  //     location: position,
  //     region: "PH",
  //     language: "en",
  //   });

  //   const bestResult =
  //     result.results.find((item) =>
  //       item.types.some((type) =>
  //         [
  //           "street_address",
  //           "premise",
  //           "subpremise",
  //           "establishment",
  //           "route",
  //         ].includes(type)
  //       )
  //     ) ?? result.results[0];

  //   return (
  //     bestResult?.formatted_address ??
  //     "Address unavailable. Please select a nearby street or establishment."
  //   );
  // };

  // const getAddress = async (
  //   position: LocationPoint
  // ): Promise<string> => {
  //   await waitForGoogleMaps();
  
  //   const geocoder = new google.maps.Geocoder();
  
  //   const result = await geocoder.geocode({
  //     location: position,
  //     region: "PH",
  //     language: "en",
  //   });
  
  //   const bestResult =
  //     result.results.find((item) =>
  //       item.types.some((type) =>
  //         [
  //           "street_address",
  //           "premise",
  //           "subpremise",
  //           "establishment",
  //           "route",
  //         ].includes(type)
  //       )
  //     ) ?? result.results[0];
  
  //   return (
  //     bestResult?.formatted_address ??
  //     "Address unavailable. Please select a nearby street or establishment."
  //   );
  // };

  const getAddress = async (
    position: LocationPoint
  ): Promise<string> => {
    return `Selected location (${position.lat.toFixed(6)}, ${position.lng.toFixed(6)})`;
  };

  // Select pickup or destination using the latest selection mode.
  const selectLocation = (
    address: string,
    position: LocationPoint
  ) => {
    onLocationSelectRef.current(address, position);

    setMapCenter(position);
    setMapZoom(16);
    setSearch("");
    setSuggestions([]);
    setMapError("");
  };

  // Automatically request the customer's current location.
  useEffect(() => {
    if (autoLocationRequested.current) return;

    autoLocationRequested.current = true;

    if (!navigator.geolocation) {
      setMapError(
        "Location services are not supported by this browser."
      );
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (result) => {
        const position = {
          lat: result.coords.latitude,
          lng: result.coords.longitude,
        };

        try {
          const address = await getAddress(position);
          selectLocation(address, position);
        } catch (error) {
          console.error(
            "Current location address lookup failed:",
            error
          );

          setMapCenter(position);
          setMapZoom(16);

          setMapError(
            "Location found, but the address could not be loaded. Try selecting a nearby location."
          );
        } finally {
          setLocationLoading(false);
        }
      },
      (error) => {
        console.warn(
          "Location permission or GPS error:",
          error
        );

        setLocationLoading(false);

        setMapError(
          error.code === 1
            ? "Location permission denied. You can search or select on the map."
            : "Unable to get your current location. You can search or select on the map."
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000,
      }
    );
  }, []);

  // Search Google Places with a short debounce.
  useEffect(() => {
    const query = search.trim();
    const currentRequest = ++requestNumber.current;

    if (query.length < 3) {
      setSuggestions([]);
      setSearchLoading(false);
      return;
    }

    const timer = window.setTimeout(async () => {
      try {
        setSearchLoading(true);

        // const { AutocompleteSuggestion } =
        //   await google.maps.importLibrary("places");

        await waitForGoogleMaps();

const { AutocompleteSuggestion } =
  await google.maps.importLibrary("places");

        const response =
          await AutocompleteSuggestion.fetchAutocompleteSuggestions({
            input: query,
            includedRegionCodes: ["ph"],
            language: "en",
            region: "PH",
            origin: mapCenter,
          });

        if (currentRequest !== requestNumber.current) return;

        setSuggestions(
          response.suggestions
            .filter((item) => item.placePrediction)
            .slice(0, 5)
        );
      } catch (error) {
        console.error("Place search failed:", error);

        setSuggestions([]);

        setMapError(
          "Search is unavailable. Check your Google Places API setup."
        );
      } finally {
        if (currentRequest === requestNumber.current) {
          setSearchLoading(false);
        }
      }
    }, 350);

    return () => window.clearTimeout(timer);
  }, [search, mapCenter]);

  // Select a suggested address or establishment.
  const handleSuggestionSelect = async (
    suggestion: any
  ) => {
    const prediction = suggestion.placePrediction;

    if (!prediction) return;

    try {
      setSearchLoading(true);

      const place = prediction.toPlace();

      await place.fetchFields({
        fields: [
          "displayName",
          "formattedAddress",
          "location",
        ],
      });

      if (!place.location) {
        throw new Error(
          "Selected place has no map location."
        );
      }

      const position = {
        lat: place.location.lat(),
        lng: place.location.lng(),
      };

      const placeName = place.displayName
        ? String(place.displayName)
        : "";

      const address =
        place.formattedAddress ?? placeName;

      selectLocation(
        placeName &&
          address &&
          !address.startsWith(placeName)
          ? `${placeName}, ${address}`
          : address || "Selected location",
        position
      );
    } catch (error) {
      console.error("Place selection failed:", error);

      setMapError(
        "Unable to load this location. Please try another result."
      );
    } finally {
      setSearchLoading(false);
    }
  };

  // Manually get the customer's current location.
  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      setMapError(
        "Location services are not supported by this browser."
      );
      return;
    }

    setLocationLoading(true);
    setMapError("");

    navigator.geolocation.getCurrentPosition(
      async (result) => {
        const position = {
          lat: result.coords.latitude,
          lng: result.coords.longitude,
        };

        try {
          const address = await getAddress(position);
          selectLocation(address, position);
        } catch (error) {
          console.error(error);

          setMapCenter(position);
          setMapZoom(16);

          setMapError(
            "Unable to retrieve the current address."
          );
        } finally {
          setLocationLoading(false);
        }
      },
      (error) => {
        console.error(error);

        setLocationLoading(false);

        setMapError(
          "Please allow location access in your browser settings."
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000,
      }
    );
  };

  // Tap the map to select a pickup or destination.
  const handleMapClick = async (event: any) => {
    const latLng = event.detail.latLng;

    if (!latLng) return;

    const position = {
      lat: latLng.lat,
      lng: latLng.lng,
    };

    try {
      setMapError("");

      const address = await getAddress(position);

      selectLocation(address, position);
    } catch (error) {
      console.error(
        "Map address lookup failed:",
        error
      );

      setMapError(
        "We couldn't identify this exact address. Try selecting a nearby location."
      );
    }
  };

  if (!apiKey) {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          padding: 20,
          color: "#b42318",
        }}
      >
        Google Maps API key is missing. Check your Codespaces secret.
      </div>
    );
  }

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        minHeight: 0,
        overflow: "hidden",
        background: "#E8EAED",
      }}
    >
      <APIProvider apiKey={apiKey}>
        {/* FULL-SCREEN GOOGLE MAP */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
          }}
        >
          <Map
            center={mapCenter}
            zoom={mapZoom}
            mapId="DEMO_MAP_ID"
            gestureHandling="greedy"
            onClick={handleMapClick}
            style={{
              width: "100%",
              height: "100%",
            }}
          >
            {pickupPosition && (
              <AdvancedMarker
                position={pickupPosition}
                title="Pickup location"
              />
            )}

            {destinationPosition && (
              <AdvancedMarker
                position={destinationPosition}
                title="Delivery destination"
              />
            )}

            {!pickupPosition && !destinationPosition && (
              <AdvancedMarker
                position={MAP_CENTER}
                title="Manila"
              />
            )}
          </Map>
        </div>

        {/* FLOATING SEARCH BAR */}
        <div
          style={{
            position: "absolute",
            top: 82,
            left: 16,
            right: 16,
            zIndex: 10,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              background: "#FFFFFF",
              border: "1px solid #ECEEF0",
              borderRadius: 14,
              padding: "0 14px",
              minHeight: 50,
              boxShadow: "0 4px 16px rgba(0,0,0,0.14)",
            }}
          >
            <span
              style={{
                marginRight: 10,
                fontSize: 19,
                color: "#F47B35",
              }}
            >
              ⌕
            </span>

            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder={
                selectionMode === "pickup"
                  ? "Search pickup location..."
                  : "Search destination..."
              }
              style={{
                flex: 1,
                minWidth: 0,
                border: "none",
                outline: "none",
                background: "transparent",
                color: "#252B31",
                fontSize: 13,
                height: 48,
              }}
            />

            {searchLoading && (
              <span
                style={{
                  fontSize: 10,
                  color: "#9299A0",
                }}
              >
                Searching...
              </span>
            )}

            {search.length > 0 && (
              <button
                onClick={() => {
                  setSearch("");
                  setSuggestions([]);
                }}
                style={{
                  border: "none",
                  background: "transparent",
                  fontSize: 20,
                  color: "#9299A0",
                  cursor: "pointer",
                }}
              >
                ×
              </button>
            )}
          </div>

          {/* AUTOCOMPLETE RESULTS */}
          {suggestions.length > 0 && (
            <div
              style={{
                position: "absolute",
                top: 56,
                left: 0,
                right: 0,
                zIndex: 20,
                background: "#FFFFFF",
                border: "1px solid #ECEEF0",
                borderRadius: 12,
                boxShadow: "0 8px 24px rgba(0,0,0,0.16)",
                overflow: "hidden",
              }}
            >
              {suggestions.map((suggestion, index) => {
                const prediction =
                  suggestion.placePrediction;

                return (
                  <button
                    key={`${prediction?.placeId ?? "place"}-${index}`}
                    onClick={() =>
                      handleSuggestionSelect(suggestion)
                    }
                    style={{
                      width: "100%",
                      padding: "13px 14px",
                      border: "none",
                      borderBottom:
                        index === suggestions.length - 1
                          ? "none"
                          : "1px solid #ECEEF0",
                      background: "#FFFFFF",
                      textAlign: "left",
                      cursor: "pointer",
                      color: "#252B31",
                      fontSize: 12,
                    }}
                  >
                    <div style={{ fontWeight: 700 }}>
                      {prediction?.mainText?.toString() ??
                        prediction?.text?.toString()}
                    </div>

                    <div
                      style={{
                        marginTop: 4,
                        color: "#9299A0",
                        fontSize: 11,
                      }}
                    >
                      {prediction?.secondaryText?.toString() ?? ""}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* CURRENT LOCATION BUTTON */}
          <button
            onClick={handleCurrentLocation}
            disabled={locationLoading}
            style={{
              display: "block",
              marginTop: 10,
              marginLeft: "auto",
              padding: "11px 14px",
              border: "1px solid #FFFFFF",
              borderRadius: 12,
              background: "#FFFFFF",
              color: "#F47B35",
              fontWeight: 800,
              fontSize: 12,
              cursor: "pointer",
              boxShadow: "0 3px 12px rgba(0,0,0,0.14)",
            }}
          >
            {locationLoading
              ? "Locating..."
              : "◎  My location"}
          </button>

          {/* MAP ERROR MESSAGE */}
          {mapError !== "" && (
            <div
              style={{
                marginTop: 8,
                padding: "9px 12px",
                borderRadius: 10,
                background: "#FFFFFF",
                color: "#B42318",
                fontSize: 11,
                boxShadow: "0 3px 12px rgba(0,0,0,0.12)",
              }}
            >
              {mapError}
            </div>
          )}
        </div>

        {/* ACTIVE LOCATION INDICATOR */}
        {activePosition && (
          <div
            style={{
              position: "absolute",
              top: 205,
              left: 16,
              zIndex: 5,
              padding: "7px 11px",
              borderRadius: 20,
              background: "#FFFFFF",
              color: "#777F87",
              fontSize: 10,
              boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
            }}
          >
            Selecting{" "}
            {selectionMode === "pickup"
              ? "pickup location"
              : "destination"}
          </div>
        )}
      </APIProvider>
    </div>
  );
}
