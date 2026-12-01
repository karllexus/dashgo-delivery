
import React from "react";
import {
  View,
  Text,
  StyleSheet,
} from "react-native";


type LocationPoint = {
  lat: number;
  lng: number;
};

type DashgoMapProps = {
  selectionMode?: "pickup" | "destination";
  pickupPosition?: LocationPoint | null;
  destinationPosition?: LocationPoint | null;
  onLocationSelect?: (
    address: string,
    position: LocationPoint
  ) => void;
};

export default function DashgoMap(_props: DashgoMapProps) {
  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>📍</Text>
      </View>

      <Text style={styles.title}>DASHGO MAP</Text>

      <Text style={styles.subtitle}>
        Your delivery map will appear here.
      </Text>

      <Text style={styles.note}>
        Native Google Maps integration is the next step.
      </Text>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 400,
    backgroundColor: "#F5F6F7",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  icon: {
    fontSize: 30,
  },
  title: {
    fontSize: 19,
    fontWeight: "900",
    color: "#252B31",
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 14,
    color: "#777F87",
    marginTop: 10,
    textAlign: "center",
  },
  note: {
    fontSize: 11,
    color: "#9299A0",
    marginTop: 8,
    textAlign: "center",
  },
});
