
import React, { useState } from "react";
import {
  Alert,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import DashgoMap from "./components/DashgoMap";

type Vehicle = {
  id: string;
  name: string;
  description: string;
  baseFare: number;
  ratePerKm: number;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  eta: string;
};

type LocationPoint = {
  lat: number;
  lng: number;
};

const vehicles: Vehicle[] = [
  {
    id: "motorcycle",
    name: "Motorcycle",
    description: "Small parcels",
    baseFare: 49,
    ratePerKm: 12,
    icon: "motorbike",
    eta: "20-30 min",
  },
  {
    id: "sedan",
    name: "Sedan",
    description: "Medium parcels",
    baseFare: 99,
    ratePerKm: 18,
    icon: "car-side",
    eta: "30-40 min",
  },
  {
    id: "mpv",
    name: "MPV",
    description: "Large packages",
    baseFare: 149,
    ratePerKm: 22,
    icon: "van-utility",
    eta: "35-50 min",
  },
  {
    id: "van",
    name: "Van",
    description: "Bulk deliveries",
    baseFare: 199,
    ratePerKm: 28,
    icon: "truck-delivery",
    eta: "40-60 min",
  },
];

const recentDeliveries = [
  {
    id: "DG-1024",
    destination: "Makati City",
    vehicle: "Motorcycle",
    price: 109,
    status: "Delivered",
  },
  {
    id: "DG-1023",
    destination: "Quezon City",
    vehicle: "Sedan",
    price: 189,
    status: "Delivered",
  },
];

const COLORS = {
  primary: "#F47B35",
  primaryLight: "#FFF0E7",
  dark: "#252B31",
  muted: "#9299A0",
  background: "#F7F8FA",
  white: "#FFFFFF",
  border: "#ECEEF0",
  green: "#249B70",
};

const tabs = [
  { name: "Home", icon: "home-outline", activeIcon: "home" },
  { name: "Orders", icon: "receipt-outline", activeIcon: "receipt" },
  { name: "Chat", icon: "chatbubble-outline", activeIcon: "chatbubble" },
  { name: "Profile", icon: "person-outline", activeIcon: "person" },
];

export default function App() {
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [selectedVehicle, setSelectedVehicle] = useState("motorcycle");
  const [activeTab, setActiveTab] = useState("Home");

  const [selectionMode, setSelectionMode] = useState<
    "pickup" | "destination"
  >("pickup");

  const [pickupPosition, setPickupPosition] =
    useState<LocationPoint | null>(null);

  const [destinationPosition, setDestinationPosition] =
    useState<LocationPoint | null>(null);

  const [panelExpanded, setPanelExpanded] = useState(false);

  const selected =
    vehicles.find((vehicle) => vehicle.id === selectedVehicle) ??
    vehicles[0];

  // Temporary estimate. Actual route distance will be integrated later.
  const estimatedDistance = 5;

  const deliveryFee =
    selected.baseFare + selected.ratePerKm * estimatedDistance;

  const handleMapLocationSelect = (
    address: string,
    position: LocationPoint
  ) => {
    if (selectionMode === "pickup") {
      setPickup(address);
      setPickupPosition(position);
    } else {
      setDestination(address);
      setDestinationPosition(position);
    }
  };

  const handleBooking = () => {
    if (!pickup.trim() || !destination.trim()) {
      Alert.alert(
        "Missing location",
        "Please select both pickup and delivery locations."
      );
      setPanelExpanded(true);
      return;
    }

    Alert.alert(
      "DASHGO Booking Preview",
      `Pickup: ${pickup}\nDestination: ${destination}\nVehicle: ${selected.name}\nEstimated fee: ₱${deliveryFee}`,
      [{ text: "Got it" }]
    );
  };

  const handleTabPress = (tab: string) => {
    setActiveTab(tab);

    if (tab !== "Home") {
      Alert.alert(
        tab,
        `${tab} screen will be developed in a future milestone.`
      );
    }
  };

  const selectMode = (mode: "pickup" | "destination") => {
    setSelectionMode(mode);
    setPanelExpanded(true);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.appContainer}>
        {/* FULL SCREEN MAP */}
        <View style={styles.mapLayer}>
          <DashgoMap
            selectionMode={selectionMode}
            pickupPosition={pickupPosition}
            destinationPosition={destinationPosition}
            onLocationSelect={handleMapLocationSelect}
          />
        </View>

        {/* TOP FLOATING HEADER */}
        <View style={styles.topHeader}>
          <View style={styles.brandCard}>
            <View style={styles.logoIcon}>
              <MaterialCommunityIcons
                name="truck-fast"
                size={23}
                color={COLORS.white}
              />
            </View>

            <View>
              <Text style={styles.brandName}>DASHGO</Text>
              <Text style={styles.brandTagline}>
                DELIVERY MADE SIMPLE
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.notificationButton}
            activeOpacity={0.8}
            onPress={() =>
              Alert.alert("Notifications", "No new notifications.")
            }
          >
            <Ionicons
              name="notifications-outline"
              size={22}
              color={COLORS.dark}
            />
            <View style={styles.notificationDot} />
          </TouchableOpacity>
        </View>

        {/* FLOATING BOOKING PANEL */}
        <View
          style={[
            styles.bookingPanel,
            panelExpanded
              ? styles.bookingPanelExpanded
              : styles.bookingPanelCollapsed,
          ]}
        >
          {/* PANEL HANDLE */}
          <TouchableOpacity
            style={styles.panelHandleArea}
            activeOpacity={0.8}
            onPress={() => setPanelExpanded(!panelExpanded)}
          >
            <View style={styles.panelHandle} />

            <View style={styles.panelHeading}>
              <View>
                <Text style={styles.panelTitle}>
                  Where are we going?
                </Text>
                <Text style={styles.panelSubtitle}>
                  Book a delivery with DASHGO
                </Text>
              </View>

              <View style={styles.expandIcon}>
                <Ionicons
                  name={
                    panelExpanded
                      ? "chevron-down"
                      : "chevron-up"
                  }
                  size={21}
                  color={COLORS.dark}
                />
              </View>
            </View>
          </TouchableOpacity>

          <ScrollView
            style={styles.panelScroll}
            contentContainerStyle={styles.panelContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* PICKUP AND DESTINATION */}
            <View style={styles.locationCard}>
              <View style={styles.locationIcons}>
                <View style={styles.pickupDot} />
                <View style={styles.locationLine} />
                <View style={styles.destinationSquare} />
              </View>

              <View style={styles.locationFields}>
                <TouchableOpacity
                  style={styles.locationField}
                  activeOpacity={0.75}
                  onPress={() => selectMode("pickup")}
                >
                  <Text style={styles.inputLabel}>
                    PICKUP LOCATION
                  </Text>

                  <Text
                    numberOfLines={2}
                    style={[
                      styles.locationValue,
                      !pickup && styles.locationPlaceholder,
                    ]}
                  >
                    {pickup || "Choose pickup location"}
                  </Text>
                </TouchableOpacity>

                <View style={styles.inputDivider} />

                <TouchableOpacity
                  style={styles.locationField}
                  activeOpacity={0.75}
                  onPress={() => selectMode("destination")}
                >
                  <Text style={styles.inputLabel}>
                    DELIVERY DESTINATION
                  </Text>

                  <Text
                    numberOfLines={2}
                    style={[
                      styles.locationValue,
                      !destination && styles.locationPlaceholder,
                    ]}
                  >
                    {destination || "Choose delivery destination"}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* MAP SELECTION MODE */}
            <View style={styles.selectionSection}>
              <Text style={styles.selectionLabel}>
                SELECT LOCATION ON MAP
              </Text>

              <View style={styles.selectionButtons}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => selectMode("pickup")}
                  style={[
                    styles.selectionButton,
                    selectionMode === "pickup" &&
                      styles.selectionButtonActive,
                  ]}
                >
                  <Ionicons
                    name="location-outline"
                    size={16}
                    color={
                      selectionMode === "pickup"
                        ? COLORS.white
                        : COLORS.dark
                    }
                  />
                  <Text
                    style={[
                      styles.selectionButtonText,
                      selectionMode === "pickup" &&
                        styles.selectionButtonTextActive,
                    ]}
                  >
                    Pickup
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => selectMode("destination")}
                  style={[
                    styles.selectionButton,
                    selectionMode === "destination" &&
                      styles.selectionButtonActive,
                  ]}
                >
                  <Ionicons
                    name="flag-outline"
                    size={16}
                    color={
                      selectionMode === "destination"
                        ? COLORS.white
                        : COLORS.dark
                    }
                  />
                  <Text
                    style={[
                      styles.selectionButtonText,
                      selectionMode === "destination" &&
                        styles.selectionButtonTextActive,
                    ]}
                  >
                    Destination
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.selectionHint}>
                Currently selecting:{" "}
                {selectionMode === "pickup"
                  ? "Pickup location"
                  : "Delivery destination"}
              </Text>
            </View>

            {/* EXPANDED CONTENT */}
            {panelExpanded && (
              <>
                {/* VEHICLE SELECTION */}
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>
                    Choose your vehicle
                  </Text>
                  <Text style={styles.stepLabel}>STEP 02</Text>
                </View>

                <View style={styles.vehicleGrid}>
                  {vehicles.map((vehicle) => {
                    const isSelected =
                      selectedVehicle === vehicle.id;

                    return (
                      <TouchableOpacity
                        key={vehicle.id}
                        activeOpacity={0.8}
                        style={[
                          styles.vehicleCard,
                          isSelected &&
                            styles.vehicleCardSelected,
                        ]}
                        onPress={() =>
                          setSelectedVehicle(vehicle.id)
                        }
                      >
                        <View style={styles.vehicleTopRow}>
                          <MaterialCommunityIcons
                            name={vehicle.icon}
                            size={31}
                            color={
                              isSelected
                                ? COLORS.primary
                                : COLORS.dark
                            }
                          />

                          {isSelected && (
                            <Ionicons
                              name="checkmark-circle"
                              size={19}
                              color={COLORS.primary}
                            />
                          )}
                        </View>

                        <Text style={styles.vehicleName}>
                          {vehicle.name}
                        </Text>

                        <Text style={styles.vehicleDescription}>
                          {vehicle.description}
                        </Text>

                        <Text style={styles.vehiclePrice}>
                          From ₱{vehicle.baseFare}
                        </Text>

                        <Text style={styles.vehicleEta}>
                          {vehicle.eta}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* FARE ESTIMATE */}
                <View style={styles.fareCard}>
                  <View style={styles.fareHeader}>
                    <View>
                      <Text style={styles.fareTitle}>
                        Estimated delivery fee
                      </Text>
                      <Text style={styles.fareSubtitle}>
                        Based on {estimatedDistance} km sample distance
                      </Text>
                    </View>

                    <View style={styles.fareIcon}>
                      <Ionicons
                        name="receipt-outline"
                        size={21}
                        color={COLORS.primary}
                      />
                    </View>
                  </View>

                  <View style={styles.fareDivider} />

                  <View style={styles.fareBreakdown}>
                    <Text style={styles.fareBreakdownLabel}>
                      {selected.name} base fare
                    </Text>
                    <Text style={styles.fareBreakdownValue}>
                      ₱{selected.baseFare}
                    </Text>
                  </View>

                  <View style={styles.fareBreakdown}>
                    <Text style={styles.fareBreakdownLabel}>
                      Distance charge ({estimatedDistance} km)
                    </Text>
                    <Text style={styles.fareBreakdownValue}>
                      ₱{selected.ratePerKm * estimatedDistance}
                    </Text>
                  </View>

                  <View style={styles.fareDivider} />

                  <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>
                      Estimated total
                    </Text>
                    <Text style={styles.totalPrice}>
                      ₱{deliveryFee}
                    </Text>
                  </View>
                </View>

                <Text style={styles.bookingNote}>
                  Final delivery fee may change based on actual route
                  and applicable charges.
                </Text>

                {/* RECENT DELIVERIES */}
                <View style={styles.recentHeader}>
                  <Text style={styles.sectionTitle}>
                    Recent deliveries
                  </Text>
                  <Text style={styles.seeAll}>Recent activity</Text>
                </View>

                {recentDeliveries.map((order) => (
                  <View key={order.id} style={styles.orderCard}>
                    <View style={styles.orderIcon}>
                      <MaterialCommunityIcons
                        name="package-variant"
                        size={23}
                        color={COLORS.primary}
                      />
                    </View>

                    <View style={styles.orderInfo}>
                      <Text style={styles.orderDestination}>
                        {order.destination}
                      </Text>
                      <Text style={styles.orderDetails}>
                        {order.id} · {order.vehicle}
                      </Text>
                    </View>

                    <View style={styles.orderRight}>
                      <Text style={styles.orderPrice}>
                        ₱{order.price}
                      </Text>
                      <Text style={styles.orderStatus}>
                        {order.status}
                      </Text>
                    </View>
                  </View>
                ))}
              </>
            )}

            {/* BOOK BUTTON */}
            <TouchableOpacity
              style={styles.bookButton}
              activeOpacity={0.85}
              onPress={handleBooking}
            >
              <Text style={styles.bookButtonText}>
                Book a delivery
              </Text>
              <Ionicons
                name="arrow-forward"
                size={19}
                color={COLORS.white}
              />
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* BOTTOM NAVIGATION */}
        <View style={styles.bottomNavigation}>
          {tabs.map((tab) => {
            const active = activeTab === tab.name;

            return (
              <TouchableOpacity
                key={tab.name}
                style={styles.tabButton}
                onPress={() => handleTabPress(tab.name)}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={
                    (active
                      ? tab.activeIcon
                      : tab.icon) as any
                  }
                  size={22}
                  color={
                    active ? COLORS.primary : COLORS.muted
                  }
                />

                <Text
                  style={[
                    styles.tabLabel,
                    active && styles.tabLabelActive,
                  ]}
                >
                  {tab.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop:
      Platform.OS === "android" ? StatusBar.currentHeight : 0,
  },

  appContainer: {
    flex: 1,
    width: "100%",
    overflow: "hidden",
    backgroundColor: COLORS.background,
  },

  mapLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
    backgroundColor: "#E9ECE7",
  },

  topHeader: {
    position: "absolute",
    top: 12,
    left: 15,
    right: 15,
    zIndex: 5,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  brandCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    backgroundColor: COLORS.white,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 15,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },

  logoIcon: {
    width: 37,
    height: 37,
    borderRadius: 11,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },

  brandName: {
    fontSize: 17,
    fontWeight: "900",
    color: COLORS.dark,
    letterSpacing: 1.2,
  },

  brandTagline: {
    fontSize: 7,
    fontWeight: "700",
    color: COLORS.muted,
    letterSpacing: 1,
    marginTop: 2,
  },

  notificationButton: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },

  notificationDot: {
    position: "absolute",
    top: 9,
    right: 10,
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },

  bookingPanel: {
    position: "absolute",
    left: 10,
    right: 10,
    bottom: 78,
    zIndex: 6,
    backgroundColor: COLORS.white,
    borderRadius: 23,
    paddingHorizontal: 16,
    paddingBottom: 12,
    elevation: 9,
    shadowColor: "#000",
    shadowOpacity: 0.16,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
    overflow: "hidden",
  },

  bookingPanelCollapsed: {
    height: 305,
  },

  bookingPanelExpanded: {
    height: "72%",
    maxHeight: 680,
  },

  panelHandleArea: {
    paddingTop: 10,
    paddingBottom: 13,
  },

  panelHandle: {
    width: 38,
    height: 4,
    borderRadius: 4,
    backgroundColor: "#D7DADF",
    alignSelf: "center",
    marginBottom: 13,
  },

  panelHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  panelTitle: {
    color: COLORS.dark,
    fontSize: 18,
    fontWeight: "900",
  },

  panelSubtitle: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 3,
  },

  expandIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: "#F3F4F5",
    alignItems: "center",
    justifyContent: "center",
  },

  panelScroll: {
    flex: 1,
  },

  panelContent: {
    paddingBottom: 10,
  },

  locationCard: {
    flexDirection: "row",
    backgroundColor: "#F8F9FA",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 15,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },

  locationIcons: {
    width: 19,
    alignItems: "center",
    paddingTop: 15,
    paddingBottom: 14,
  },

  pickupDot: {
    width: 10,
    height: 10,
    borderRadius: 6,
    backgroundColor: COLORS.primary,
  },

  locationLine: {
    height: 34,
    borderLeftWidth: 1,
    borderStyle: "dashed",
    borderColor: "#BFC4C9",
    marginVertical: 3,
  },

  destinationSquare: {
    width: 10,
    height: 10,
    borderWidth: 2,
    borderColor: COLORS.dark,
    borderRadius: 2,
  },

  locationFields: {
    flex: 1,
    marginLeft: 10,
  },

  locationField: {
    minHeight: 55,
    justifyContent: "center",
  },

  inputLabel: {
    fontSize: 9,
    fontWeight: "800",
    color: COLORS.muted,
    letterSpacing: 0.9,
    marginBottom: 5,
  },

  locationValue: {
    color: COLORS.dark,
    fontSize: 12,
    fontWeight: "700",
  },

  locationPlaceholder: {
    color: "#A5ABB1",
    fontWeight: "500",
  },

  inputDivider: {
    height: 1,
    backgroundColor: COLORS.border,
  },

  selectionSection: {
    marginTop: 13,
    marginBottom: 13,
  },

  selectionLabel: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.9,
    marginBottom: 8,
  },

  selectionButtons: {
    flexDirection: "row",
    gap: 9,
  },

  selectionButton: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 11,
    backgroundColor: "#F1F2F4",
  },

  selectionButtonActive: {
    backgroundColor: COLORS.primary,
  },

  selectionButtonText: {
    color: COLORS.dark,
    fontSize: 11,
    fontWeight: "800",
  },

  selectionButtonTextActive: {
    color: COLORS.white,
  },

  selectionHint: {
    fontSize: 10,
    color: COLORS.muted,
    marginTop: 7,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    marginBottom: 11,
  },

  sectionTitle: {
    color: COLORS.dark,
    fontSize: 15,
    fontWeight: "800",
  },

  stepLabel: {
    color: COLORS.primary,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1,
  },

  vehicleGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
    marginBottom: 15,
  },

  vehicleCard: {
    width: "48%",
    flexGrow: 1,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 11,
    minHeight: 137,
  },

  vehicleCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: "#FFFAF6",
  },

  vehicleTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },

  vehicleName: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.dark,
  },

  vehicleDescription: {
    fontSize: 10,
    color: COLORS.muted,
    marginTop: 3,
  },

  vehiclePrice: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: "800",
    marginTop: 7,
  },

  vehicleEta: {
    color: COLORS.muted,
    fontSize: 9,
    marginTop: 3,
  },

  fareCard: {
    backgroundColor: "#F9FAFB",
    borderRadius: 15,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 13,
  },

  fareHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  fareTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.dark,
  },

  fareSubtitle: {
    fontSize: 10,
    color: COLORS.muted,
    marginTop: 4,
  },

  fareIcon: {
    width: 37,
    height: 37,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },

  fareDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 12,
  },

  fareBreakdown: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 9,
  },

  fareBreakdownLabel: {
    color: COLORS.muted,
    fontSize: 11,
  },

  fareBreakdownValue: {
    color: COLORS.dark,
    fontSize: 11,
    fontWeight: "700",
  },

  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  totalLabel: {
    color: COLORS.dark,
    fontSize: 12,
    fontWeight: "800",
  },

  totalPrice: {
    color: COLORS.primary,
    fontSize: 22,
    fontWeight: "900",
  },

  bookingNote: {
    fontSize: 9,
    color: COLORS.muted,
    textAlign: "center",
    marginBottom: 16,
    lineHeight: 14,
  },

  recentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },

  seeAll: {
    fontSize: 10,
    color: COLORS.muted,
  },

  orderCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    padding: 11,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 8,
  },

  orderIcon: {
    width: 39,
    height: 39,
    borderRadius: 11,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },

  orderInfo: {
    flex: 1,
    marginLeft: 10,
  },

  orderDestination: {
    fontSize: 12,
    color: COLORS.dark,
    fontWeight: "800",
  },

  orderDetails: {
    fontSize: 9,
    color: COLORS.muted,
    marginTop: 3,
  },

  orderRight: {
    alignItems: "flex-end",
  },

  orderPrice: {
    fontSize: 12,
    color: COLORS.dark,
    fontWeight: "800",
  },

  orderStatus: {
    fontSize: 9,
    color: COLORS.green,
    fontWeight: "700",
    marginTop: 3,
  },

  bookButton: {
    height: 49,
    borderRadius: 13,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    marginTop: 2,
  },

  bookButtonText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "800",
  },

  bottomNavigation: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 9,
    paddingBottom: Platform.OS === "web" ? 12 : 8,
  },

  tabButton: {
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    flex: 1,
  },

  tabLabel: {
    fontSize: 10,
    color: COLORS.muted,
    fontWeight: "600",
  },

  tabLabelActive: {
    color: COLORS.primary,
    fontWeight: "800",
  },
});
