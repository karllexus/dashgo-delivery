
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
} from "react-native";

import {
  APIProvider,
  Map,
  useMap,
} from "@vis.gl/react-google-maps";

const GOOGLE_MAPS_API_KEY =
  process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;

const DEFAULT_CENTER = {
  lat: 14.5995,
  lng: 120.9842,
};

function CurrentLocationButton() {
  const map = useMap();

  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      window.alert("Geolocation is not supported by this browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const currentPosition = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        map?.panTo(currentPosition);
        map?.setZoom(16);
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          window.alert(
            "Location permission was denied. Please allow location access in your browser settings."
          );
        } else {
          window.alert(
            "Unable to get your current location. Please try again."
          );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  return (
    <Pressable
      onPress={handleCurrentLocation}
      style={styles.currentLocationButton}
      accessibilityRole="button"
      accessibilityLabel="Go to current location"
    >
      <Text style={styles.currentLocationIcon}>◎</Text>
    </Pressable>
  );
}

export default function DashgoMap() {
  if (!GOOGLE_MAPS_API_KEY) {
    return (
      <View style={styles.messageContainer}>
        <Text style={styles.messageTitle}>
          Google Maps API Key Missing
        </Text>

        <Text style={styles.message}>
          Please check your .env.local configuration.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <APIProvider
        apiKey={GOOGLE_MAPS_API_KEY}
        region="PH"
        language="en"
      >
        <Map
          defaultCenter={DEFAULT_CENTER}
          defaultZoom={13}
          mapTypeId="roadmap"
          gestureHandling="greedy"
          scrollwheel={true}
          disableDoubleClickZoom={false}
          mapTypeControl={false}
          fullscreenControl={false}
          zoomControl={false}
          streetViewControl={false}
          rotateControl={false}
          scaleControl={false}
          clickableIcons={false}
          style={{
            width: "100%",
            height: "100%",
          }}
        />

        {/* DASHGO CENTER PIN */}
        <View
          pointerEvents="none"
          style={styles.centerPinContainer}
        >
          <View style={styles.centerPin}>
            <View style={styles.centerPinInner} />
          </View>
          <View style={styles.centerPinShadow} />
        </View>

        {/* CURRENT LOCATION BUTTON */}
        <CurrentLocationButton />
      </APIProvider>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: "100%",
    minHeight: 500,
    overflow: "hidden",
  },

  centerPinContainer: {
    position: "absolute",
    top: "50%",
    left: "50%",
    alignItems: "center",
    marginLeft: -18,
    marginTop: -36,
  },

  centerPin: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F47B35",
    borderWidth: 3,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    shadowColor: "#000000",
    shadowOpacity: 0.25,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  centerPinInner: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#FFFFFF",
  },

  centerPinShadow: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#252B31",
    opacity: 0.25,
    marginTop: 5,
  },

  currentLocationButton: {
    position: "absolute",
    top: 110,
    right: 18,
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    shadowColor: "#000000",
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  currentLocationIcon: {
    fontSize: 30,
    fontWeight: "700",
    color: "#252B31",
    lineHeight: 34,
  },

  messageContainer: {
    flex: 1,
    minHeight: 300,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#F5F6F7",
  },

  messageTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#252B31",
  },

  message: {
    marginTop: 8,
    fontSize: 13,
    color: "#777F87",
    textAlign: "center",
  },
});
