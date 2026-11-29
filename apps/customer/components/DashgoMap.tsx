
import React from "react";
import { View, Text, StyleSheet } from "react-native";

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

export default function DashgoMap({
  selectionMode,
}: DashgoMapProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>DASHGO MAP</Text>
      <Text style={styles.subtitle}>
        Interactive map selection is currently available on the web preview.
      </Text>
      <Text style={styles.subtitle}>
        Current selection: {selectionMode}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 350,
    borderRadius: 18,
    backgroundColor: "#F1F2EC",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#292B22",
  },
  subtitle: {
    marginTop: 8,
    color: "#77786C",
    textAlign: "center",
  },
});
