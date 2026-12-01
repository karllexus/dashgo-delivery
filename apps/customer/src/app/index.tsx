
import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import DashgoMap from "../../components/DashgoMap";
import type { LocationPoint } from "../../components/DashgoMap";

const VEHICLES = [
  {
    id: "motorcycle",
    name: "Motorcycle",
    description: "Small parcels",
    baseFare: 49,
    pricePerKm: 12,
    eta: "20–30 min",
    icon: "🏍️",
  },
  {
    id: "sedan",
    name: "Sedan",
    description: "Medium parcels",
    baseFare: 99,
    pricePerKm: 18,
    eta: "30–40 min",
    icon: "🚗",
  },
  {
    id: "mpv",
    name: "MPV",
    description: "Large packages",
    baseFare: 149,
    pricePerKm: 22,
    eta: "35–50 min",
    icon: "🚙",
  },
  {
    id: "van",
    name: "Van",
    description: "Bulk deliveries",
    baseFare: 199,
    pricePerKm: 28,
    eta: "40–60 min",
    icon: "🚐",
  },
] as const;

export default function HomeScreen() {
  const { width, height } = useWindowDimensions();

  const [expanded, setExpanded] = useState(true);

  const [selectionMode, setSelectionMode] =
    useState<"pickup" | "destination">("pickup");

  const [isSelecting, setIsSelecting] = useState(true);
  const [bookingStep, setBookingStep] = useState<
    "locations" | "vehicle" | "summary"
  >("locations");

  const [selectedVehicle, setSelectedVehicle] = useState<
    "motorcycle" | "sedan" | "mpv" | "van"
  >("motorcycle");

  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");

  const [pickupPosition, setPickupPosition] =
    useState<LocationPoint | null>(null);

  const [destinationPosition, setDestinationPosition] =
    useState<LocationPoint | null>(null);

  const [pendingPosition, setPendingPosition] =
    useState<LocationPoint | null>(null);

  const isWideScreen = width >= 768;
  const isSmallScreen = width < 380;

  const headerWidth = Math.min(width - 32, 560);
  const sheetWidth = isWideScreen ? 560 : width;
  const sheetMaxHeight = Math.min(height * 0.78, 560);

  const handleMapLocationSelect = useCallback(
    (
      _address: string,
      position: LocationPoint
    ) => {
      if (!isSelecting) return;

      setPendingPosition(position);
    },
    [isSelecting]
  );

  const handleStartSelection = (
    mode: "pickup" | "destination"
  ) => {
    setSelectionMode(mode);
    setIsSelecting(true);
    setPendingPosition(
      mode === "pickup"
        ? pickupPosition
        : destinationPosition
    );
  };

  const handleConfirmLocation = () => {
    if (!pendingPosition) return;

    const coordinates =
      `${pendingPosition.lat.toFixed(6)}, ` +
      `${pendingPosition.lng.toFixed(6)}`;

    if (selectionMode === "pickup") {
      setPickupPosition(pendingPosition);
      setPickup(coordinates);

      // Automatically proceed to destination
      setSelectionMode("destination");
      setPendingPosition(destinationPosition);
      setIsSelecting(true);
    } else {
      setDestinationPosition(pendingPosition);
      setDestination(coordinates);
      setIsSelecting(false);
      setBookingStep("vehicle");
      setExpanded(true);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* FULL SCREEN MAP */}
      <View style={styles.mapLayer}>
        <DashgoMap
          selectionMode={selectionMode}
          pickupPosition={pickupPosition}
          destinationPosition={destinationPosition}
          onLocationSelect={handleMapLocationSelect}
        />
      </View>

      {/* FLOATING HEADER */}
      <SafeAreaView
        edges={["top", "left", "right"]}
        style={styles.headerContainer}
      >
        <View style={[styles.header, { width: headerWidth }]}>
          <View style={styles.brandContainer}>
            <View style={styles.logo}>
              <Text style={styles.logoText}>D</Text>
            </View>

            <View>
              <Text style={styles.brand}>DASHGO</Text>
              <Text style={styles.tagline}>
                DELIVERY MADE SIMPLE
              </Text>
            </View>
          </View>

          <Pressable
            style={styles.profileButton}
            accessibilityRole="button"
            accessibilityLabel="Profile"
          >
            <Text style={styles.profileIcon}>👤</Text>
          </Pressable>
        </View>
      </SafeAreaView>

      {/* BOOKING BOTTOM SHEET */}
      <SafeAreaView
        edges={["bottom", "left", "right"]}
        style={styles.bottomContainer}
      >
        <View
          style={[
            styles.bottomSheet,
            {
              width: sheetWidth,
              maxHeight: sheetMaxHeight,
              borderRadius: 26,
            },
          ]}
        >
          <Pressable
            style={styles.sheetHandleArea}
            onPress={() => setExpanded(!expanded)}
            accessibilityRole="button"
            accessibilityLabel={
              expanded
                ? "Collapse booking panel"
                : "Expand booking panel"
            }
          >
            <View style={styles.sheetHandle} />
          </Pressable>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            bounces={false}
          >
            <View style={styles.sheetContent}>
              <View style={styles.sheetHeading}>
                <View style={styles.headingTextContainer}>
                  <Text
                    style={[
                      styles.headingTitle,
                      isSmallScreen && styles.smallHeadingTitle,
                    ]}
                  >
                    Where are we going?
                  </Text>

                  <Text style={styles.headingSubtitle}>
                    Set your pickup and delivery location.
                  </Text>
                </View>

                <Pressable
                  onPress={() => setExpanded(!expanded)}
                  style={styles.expandButton}
                  accessibilityRole="button"
                  accessibilityLabel={
                    expanded ? "Collapse panel" : "Expand panel"
                  }
                >
                  <Text style={styles.expandIcon}>
                    {expanded ? "⌄" : "⌃"}
                  </Text>
                </Pressable>
              </View>


              {bookingStep === "locations" ? (
                <>
                  {/* LOCATION SELECTION */}
                  <View style={styles.locationCard}>
                    {/* Pickup */}
                    <Pressable
                      style={[
                        styles.locationRow,
                        selectionMode === "pickup" &&
                        isSelecting &&
                        styles.activeLocationRow,
                      ]}
                      onPress={() => handleStartSelection("pickup")}
                    >
                      <View style={styles.pickupDot} />

                      <View style={styles.locationInputContainer}>
                        <Text style={styles.inputLabel}>PICKUP LOCATION</Text>
                        <Text style={styles.locationValue} numberOfLines={2}>
                          {selectionMode === "pickup" && isSelecting && pendingPosition
                            ? `${pendingPosition.lat.toFixed(6)}, ${pendingPosition.lng.toFixed(6)}`
                            : pickup || "Select pickup on map"}
                        </Text>
                      </View>

                      <Text style={styles.editIcon}>⌖</Text>
                    </Pressable>

                    <View style={styles.locationDivider} />

                    {/* Destination */}
                    <Pressable
                      style={[
                        styles.locationRow,
                        selectionMode === "destination" &&
                        isSelecting &&
                        styles.activeLocationRow,
                      ]}
                      onPress={() => handleStartSelection("destination")}
                    >
                      <View style={styles.destinationPin}>
                        <View style={styles.destinationPinInner} />
                      </View>

                      <View style={styles.locationInputContainer}>
                        <Text style={styles.inputLabel}>DELIVERY DESTINATION</Text>
                        <Text style={styles.locationValue} numberOfLines={2}>
                          {selectionMode === "destination" && isSelecting && pendingPosition
                            ? `${pendingPosition.lat.toFixed(6)}, ${pendingPosition.lng.toFixed(6)}`
                            : destination || "Select destination on map"}
                        </Text>
                      </View>

                      <Text style={styles.editIcon}>⌖</Text>
                    </Pressable>
                  </View>

                  {isSelecting && (
                    <View style={styles.selectionContent}>
                      <Text style={styles.selectionTitle}>
                        {selectionMode === "pickup"
                          ? "Set your pickup location"
                          : "Set your delivery destination"}
                      </Text>

                      <Text style={styles.selectionSubtitle}>
                        Move the map until the orange pin is on your desired location.
                      </Text>

                      <Pressable
                        onPress={handleConfirmLocation}
                        disabled={!pendingPosition}
                        style={[
                          styles.confirmButton,
                          !pendingPosition && styles.confirmButtonDisabled,
                        ]}
                      >
                        <Text style={styles.confirmButtonText}>
                          Confirm {selectionMode === "pickup" ? "Pickup" : "Destination"}
                        </Text>
                      </Pressable>
                    </View>
                  )}
                </>
              ) : bookingStep === "vehicle" ? (
                /* VEHICLE SELECTION */
                <View style={{ marginTop: 4 }}>
                  <Text style={{ fontSize: 14, fontWeight: "800", color: "#252B31", marginBottom: 12 }}>
                    Choose your delivery vehicle
                  </Text>

                  {VEHICLES.map((vehicle) => {
                    const isSelected = selectedVehicle === vehicle.id;

                    return (
                      <Pressable
                        key={vehicle.id}
                        onPress={() => setSelectedVehicle(vehicle.id)}
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          padding: 14,
                          marginBottom: 10,
                          borderRadius: 15,
                          borderWidth: 1.5,
                          borderColor: isSelected ? "#F47B35" : "#E7E9EB",
                          backgroundColor: isSelected ? "#FFF7F2" : "#FFFFFF",
                        }}
                      >
                        <Text style={{ fontSize: 30, marginRight: 14 }}>
                          {vehicle.icon}
                        </Text>

                        <View style={{ flex: 1 }}>
                          <Text style={{ fontSize: 14, fontWeight: "800", color: "#252B31" }}>
                            {vehicle.name}
                          </Text>

                          <Text style={{ fontSize: 11, color: "#9299A0", marginTop: 3 }}>
                            {vehicle.description} · {vehicle.eta}
                          </Text>

                          <Text style={{ fontSize: 11, color: "#F47B35", fontWeight: "700", marginTop: 4 }}>
                            ₱{vehicle.baseFare} base + ₱{vehicle.pricePerKm}/km
                          </Text>
                        </View>

                        <View
                          style={{
                            width: 21,
                            height: 21,
                            borderRadius: 11,
                            borderWidth: 2,
                            borderColor: isSelected ? "#F47B35" : "#C8CDD1",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          {isSelected && (
                            <View
                              style={{
                                width: 11,
                                height: 11,
                                borderRadius: 6,
                                backgroundColor: "#F47B35",
                              }}
                            />
                          )}
                        </View>
                      </Pressable>
                    );
                  })}
                  
                  <Pressable
                    onPress={() => setBookingStep("summary")}
                    style={{
                      backgroundColor: "#F47B35",
                      borderRadius: 14,
                      alignItems: "center",
                      justifyContent: "center",
                      paddingVertical: 16,
                      marginTop: 6,
                    }}
                  >
                    <Text style={{ color: "#FFFFFF", fontSize: 14, fontWeight: "800" }}>
                      Continue to Summary
                    </Text>
                  </Pressable>
                </View>
              ) : (
                /* DELIVERY SUMMARY */
                <View style={{ marginTop: 4 }}>
                   {/* BACK BUTTON */}
    <Pressable
      onPress={() => {
        setBookingStep("vehicle");
        setExpanded(true);
      }}
      style={{
        alignSelf: "flex-start",
        marginBottom: 12,
        paddingVertical: 8,
      }}
    >
      <Text style={{
        color: "#F47B35",
        fontSize: 14,
        fontWeight: "700",
      }}>
        ← Back
      </Text>
    </Pressable>
                  <Text style={{
                    fontSize: 18,
                    fontWeight: "900",
                    color: "#252B31",
                    marginBottom: 16,
                  }}>
                    Review your delivery
                  </Text>

                  <View style={{
                    backgroundColor: "#F7F8F9",
                    borderRadius: 16,
                    padding: 15,
                    marginBottom: 14,
                  }}>
                    <Text style={styles.inputLabel}>PICKUP LOCATION</Text>
                    <Text style={styles.locationValue}>{pickup}</Text>

                    <View style={styles.locationDivider} />

                    <Text style={[styles.inputLabel, { marginTop: 12 }]}>
                      DELIVERY DESTINATION
                    </Text>
                    <Text style={styles.locationValue}>{destination}</Text>
                  </View>

                  <View style={{
                    backgroundColor: "#FFF7F2",
                    borderRadius: 16,
                    padding: 15,
                    marginBottom: 14,
                  }}>
                    <Text style={styles.inputLabel}>SELECTED VEHICLE
                      <Pressable
                        onPress={() => {
                          setBookingStep("vehicle");
                          setExpanded(true);
                        }}
                        style={{ marginTop: 12, alignSelf: "flex-start" }}
                      >
                        <Text style={{
                          color: "#F47B35",
                          fontSize: 12,
                          fontWeight: "800",
                        }}>
                          Edit Vehicle
                        </Text>
                      </Pressable>
                    </Text>

                    <Text style={{
                      fontSize: 17,
                      fontWeight: "900",
                      color: "#252B31",
                      marginTop: 8,
                    }}>
                      {VEHICLES.find((vehicle) => vehicle.id === selectedVehicle)?.icon}{" "}
                      {VEHICLES.find((vehicle) => vehicle.id === selectedVehicle)?.name}
                    </Text>

                    <Text style={{
                      fontSize: 12,
                      color: "#9299A0",
                      marginTop: 5,
                    }}>
                      {VEHICLES.find((vehicle) => vehicle.id === selectedVehicle)?.description}
                    </Text>
                  </View>

                  <View style={{
                    backgroundColor: "#F7F8F9",
                    borderRadius: 16,
                    padding: 15,
                    marginBottom: 14,
                  }}>
                    <Text style={styles.inputLabel}>DELIVERY RATE</Text>

                    <Text style={{
                      fontSize: 15,
                      fontWeight: "800",
                      color: "#252B31",
                      marginTop: 8,
                    }}>
                      ₱{VEHICLES.find((vehicle) => vehicle.id === selectedVehicle)?.baseFare} base fare
                    </Text>

                    <Text style={{
                      fontSize: 12,
                      color: "#9299A0",
                      marginTop: 5,
                    }}>
                      + ₱{VEHICLES.find((vehicle) => vehicle.id === selectedVehicle)?.pricePerKm}/km
                    </Text>

                    <Text style={{
                      fontSize: 11,
                      color: "#9299A0",
                      marginTop: 10,
                    }}>
                      Final delivery price will depend on the calculated distance.
                    </Text>
                  </View>

                  <Pressable
                    onPress={() => { }}
                    style={styles.confirmButton}
                  >
                    <Text style={styles.confirmButtonText}>
                      Continue to Booking
                    </Text>
                  </Pressable>
                </View>
              )}


              {!isSelecting && expanded && (
                <View style={styles.expandedContent}>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoIcon}>🚚</Text>

                    <View style={styles.infoTextContainer}>
                      <Text style={styles.infoTitle}>
                        Delivery made simple
                      </Text>

                      <Text style={styles.infoSubtitle}>
                        {pickupPosition && destinationPosition
                          ? "Both locations have been selected."
                          : "Select your remaining delivery location."}
                      </Text>
                    </View>
                  </View>
                </View>
              )}
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F6F7",
  },

  mapLayer: {
    ...StyleSheet.absoluteFill,
  },

  headerContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    alignItems: "center",
    paddingHorizontal: 16,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    padding: 12,
    borderRadius: 18,
    elevation: 5,
    shadowColor: "#000000",
    shadowOpacity: 0.10,
    shadowRadius: 12,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },

  brandContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  logo: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "#F47B35",
    alignItems: "center",
    justifyContent: "center",
  },

  logoText: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "900",
  },

  brand: {
    color: "#252B31",
    fontSize: 18,
    fontWeight: "900",
    letterSpacing: 1.2,
  },

  tagline: {
    color: "#9299A0",
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 1,
    marginTop: 2,
  },

  profileButton: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: "#F5F6F7",
    alignItems: "center",
    justifyContent: "center",
  },

  profileIcon: {
    fontSize: 18,
  },

  bottomContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
  },

  bottomSheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    overflow: "hidden",
    paddingBottom: 8,
    elevation: 15,
    shadowColor: "#000000",
    shadowOpacity: 0.12,
    shadowRadius: 15,
    shadowOffset: {
      width: 0,
      height: -4,
    },
  },

  sheetHandleArea: {
    alignItems: "center",
    paddingVertical: 12,
  },

  sheetHandle: {
    width: 42,
    height: 5,
    borderRadius: 5,
    backgroundColor: "#D9DDE0",
  },

  sheetContent: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },

  sheetHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },

  headingTextContainer: {
    flex: 1,
    paddingRight: 10,
  },

  headingTitle: {
    color: "#252B31",
    fontSize: 21,
    fontWeight: "900",
  },

  smallHeadingTitle: {
    fontSize: 18,
  },

  headingSubtitle: {
    color: "#9299A0",
    fontSize: 12,
    marginTop: 5,
  },

  expandButton: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: "#F5F6F7",
    alignItems: "center",
    justifyContent: "center",
  },

  expandIcon: {
    fontSize: 22,
    color: "#252B31",
    fontWeight: "700",
  },

  locationCard: {
    backgroundColor: "#F7F8F9",
    borderRadius: 17,
    paddingHorizontal: 15,
    paddingVertical: 8,
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 68,
    borderRadius: 12,
    paddingHorizontal: 5,
    borderWidth: 1,
    borderColor: "transparent",
  },

  activeLocationRow: {
    backgroundColor: "#FFF7F2",
    borderColor: "#F47B35",
  },

  pickupDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#249B70",
    marginHorizontal: 5,
  },

  destinationPin: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#F47B35",
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 3,
  },

  destinationPinInner: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#F47B35",
  },

  locationInputContainer: {
    flex: 1,
    marginLeft: 14,
  },

  inputLabel: {
    color: "#9299A0",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },

  locationValue: {
    color: "#252B31",
    fontSize: 13,
    fontWeight: "600",
    paddingVertical: 6,
  },

  placeholder: {
    color: "#A0A5AA",
  },

  editIcon: {
    color: "#9299A0",
    fontSize: 23,
    paddingHorizontal: 6,
  },

  locationDivider: {
    height: 1,
    backgroundColor: "#E7E9EB",
    marginLeft: 35,
  },

  selectionContent: {
    marginTop: 16,
  },

  selectionTitle: {
    color: "#252B31",
    fontSize: 14,
    fontWeight: "800",
  },

  selectionSubtitle: {
    color: "#9299A0",
    fontSize: 11,
    lineHeight: 17,
    marginTop: 5,
  },

  confirmButton: {
    backgroundColor: "#F47B35",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 15,
    marginTop: 14,
  },

  confirmButtonDisabled: {
    backgroundColor: "#C8CDD1",
  },

  confirmButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },

  expandedContent: {
    marginTop: 17,
    marginBottom: 8,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF7F2",
    borderRadius: 14,
    padding: 13,
  },

  infoIcon: {
    fontSize: 22,
    marginRight: 12,
  },

  infoTextContainer: {
    flex: 1,
  },

  infoTitle: {
    color: "#252B31",
    fontSize: 12,
    fontWeight: "800",
  },

  infoSubtitle: {
    color: "#9299A0",
    fontSize: 11,
    marginTop: 4,
  },
});
