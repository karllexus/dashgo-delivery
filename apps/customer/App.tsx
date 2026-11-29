
import React, { useState } from "react";
import {
  Alert,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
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

export default function App() {
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [selectedVehicle, setSelectedVehicle] = useState("motorcycle");
  const [activeTab, setActiveTab] = useState("Home");

  const [selectionMode, setSelectionMode] = useState<
    "pickup" | "destination"
  >("pickup");

  const [pickupPosition, setPickupPosition] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const [destinationPosition, setDestinationPosition] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const handleMapLocationSelect = (
    address: string,
    position: { lat: number; lng: number }
  ) => {
    if (selectionMode === "pickup") {
      setPickup(address);
      setPickupPosition(position);
    } else {
      setDestination(address);
      setDestinationPosition(position);
    }
  };

  const selected = vehicles.find(
    (vehicle) => vehicle.id === selectedVehicle
  )!;

  // Temporary 5 km estimate.
  // Real distance will come from Maps API in a later milestone.
  const estimatedDistance = 5;

  const deliveryFee =
    selected.baseFare + selected.ratePerKm * estimatedDistance;

  const handleBooking = () => {
    if (!pickup.trim() || !destination.trim()) {
      Alert.alert(
        "Missing location",
        "Please enter both pickup and delivery locations."
      );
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

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.appContainer}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* HEADER */}
          <View style={styles.header}>
            <View style={styles.brandRow}>
              <View style={styles.logoIcon}>
                <MaterialCommunityIcons
                  name="truck-fast"
                  size={25}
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
              onPress={() =>
                Alert.alert("Notifications", "No new notifications.")
              }
            >
              <Ionicons
                name="notifications-outline"
                size={23}
                color={COLORS.dark}
              />
              <View style={styles.notificationDot} />
            </TouchableOpacity>
          </View>

          {/* GREETING */}
          <View style={styles.greetingSection}>
            <Text style={styles.greeting}>Hello there! 👋</Text>
            <Text style={styles.greetingSubtitle}>
              What would you like to send today?
            </Text>
          </View>

          {/* PROMO BANNER */}
          <View style={styles.promoBanner}>
            <View style={styles.promoTextContainer}>
              <Text style={styles.promoLabel}>DASHGO SPECIAL</Text>
              <Text style={styles.promoTitle}>
                Your deliveries,{"\n"}made easier.
              </Text>
              <Text style={styles.promoSubtitle}>
                Fast, reliable and convenient.
              </Text>
            </View>

            <MaterialCommunityIcons
              name="package-variant"
              size={76}
              color="#FFFFFF"
            />
          </View>

          {/* BOOKING CARD */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Book a delivery</Text>
            <Text style={styles.stepLabel}>STEP 01</Text>
          </View>

          <View style={styles.bookingCard}>
            <View style={styles.locationRow}>
              <View style={styles.locationIcons}>
                <View style={styles.pickupDot} />
                <View style={styles.locationLine} />
                <View style={styles.destinationSquare} />
              </View>

              <View style={styles.locationInputs}>
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>PICKUP LOCATION</Text>
                  <TextInput
                    style={styles.locationInput}
                    placeholder="Where should we pick up?"
                    placeholderTextColor="#A5ABB1"
                    value={pickup}
                    editable={false}
                  />
                </View>

                <View style={styles.inputDivider} />

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>
                    DELIVERY DESTINATION
                  </Text>
                  <TextInput
                    style={styles.locationInput}
                    placeholder="Where are we going?"
                    placeholderTextColor="#A5ABB1"
                    value={destination}
                    editable={false}
                  />
                </View>
              </View>
            </View>
{/* MAP LOCATION SELECTION */}
<View style={{ marginTop: 16, marginBottom: 5 }}>
  <Text
    style={{
      color: COLORS.dark,
      fontSize: 12,
      fontWeight: "800",
      marginBottom: 10,
    }}
  >
    TAP THE MAP TO SELECT LOCATION
  </Text>

  <View style={{ flexDirection: "row", gap: 8, marginBottom: 12 }}>
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => setSelectionMode("pickup")}
      style={{
        flex: 1,
        paddingVertical: 11,
        borderRadius: 10,
        alignItems: "center",
        backgroundColor:
          selectionMode === "pickup" ? COLORS.primary : "#F1F2F4",
      }}
    >
      <Text
        style={{
          color: selectionMode === "pickup" ? COLORS.white : COLORS.dark,
          fontSize: 12,
          fontWeight: "800",
        }}
      >
        Select Pickup
      </Text>
    </TouchableOpacity>

    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => setSelectionMode("destination")}
      style={{
        flex: 1,
        paddingVertical: 11,
        borderRadius: 10,
        alignItems: "center",
        backgroundColor:
          selectionMode === "destination" ? COLORS.primary : "#F1F2F4",
      }}
    >
      <Text
        style={{
          color:
            selectionMode === "destination"
              ? COLORS.white
              : COLORS.dark,
          fontSize: 12,
          fontWeight: "800",
        }}
      >
        Select Destination
      </Text>
    </TouchableOpacity>
  </View>

  <Text
    style={{
      color: COLORS.muted,
      fontSize: 11,
      marginBottom: 10,
    }}
  >
    Currently selecting:{" "}
    {selectionMode === "pickup" ? "Pickup location" : "Delivery destination"}
  </Text>

  <DashgoMap
    selectionMode={selectionMode}
    pickupPosition={pickupPosition}
    destinationPosition={destinationPosition}
    onLocationSelect={handleMapLocationSelect}
  />
</View>


            <TouchableOpacity
              style={styles.locationHelper}
              onPress={() => setSelectionMode("pickup")}
              activeOpacity={0.8}
            >
              <Ionicons
                name="locate-outline"
                size={17}
                color={COLORS.primary}
              />
              <Text style={styles.locationHelperText}>
                Use current location or search on map
              </Text>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={COLORS.primary}
              />
            </TouchableOpacity>
          </View>

          {/* VEHICLE SELECTION */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Choose your vehicle</Text>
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
                    isSelected && styles.vehicleCardSelected,
                  ]}
                  onPress={() =>
                    setSelectedVehicle(vehicle.id)
                  }
                >
                  <View style={styles.vehicleTopRow}>
                    <MaterialCommunityIcons
                      name={vehicle.icon}
                      size={35}
                      color={
                        isSelected
                          ? COLORS.primary
                          : COLORS.dark
                      }
                    />

                    {isSelected && (
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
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
                  size={22}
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
              size={20}
              color={COLORS.white}
            />
          </TouchableOpacity>

          <Text style={styles.bookingNote}>
            Final delivery fee may change based on actual route
            and applicable charges.
          </Text>

          {/* RECENT DELIVERIES */}
          <View style={styles.recentHeader}>
            <Text style={styles.sectionTitle}>
              Recent deliveries
            </Text>
            <TouchableOpacity
              onPress={() => handleTabPress("Orders")}
            >
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>

          {recentDeliveries.map((order) => (
            <View key={order.id} style={styles.orderCard}>
              <View style={styles.orderIcon}>
                <MaterialCommunityIcons
                  name="package-variant"
                  size={24}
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

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              DASHGO · DELIVERY MADE SIMPLE
            </Text>
          </View>
        </ScrollView>

        {/* BOTTOM NAVIGATION */}
        <View style={styles.bottomNavigation}>
          {[
            { name: "Home", icon: "home-outline", activeIcon: "home" },
            { name: "Orders", icon: "receipt-outline", activeIcon: "receipt" },
            { name: "Chat", icon: "chatbubble-outline", activeIcon: "chatbubble" },
            { name: "Profile", icon: "person-outline", activeIcon: "person" },
          ].map((tab) => {
            const active = activeTab === tab.name;

            return (
              <TouchableOpacity
                key={tab.name}
                style={styles.tabButton}
                onPress={() => handleTabPress(tab.name)}
              >
                <Ionicons
                  name={(active ? tab.activeIcon : tab.icon) as any}
                  size={23}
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
  mapContainer: {
    marginTop: 16,
    marginBottom: 5,
    width: "100%",
  },
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
  },
  appContainer: {
    flex: 1,
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 28,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 15,
    paddingBottom: 22,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logoIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  brandName: {
    fontSize: 21,
    fontWeight: "900",
    color: COLORS.dark,
    letterSpacing: 1.5,
  },
  brandTagline: {
    fontSize: 8,
    fontWeight: "700",
    color: COLORS.muted,
    letterSpacing: 1.5,
    marginTop: 2,
  },
  notificationButton: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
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
  greetingSection: {
    marginBottom: 20,
  },
  greeting: {
    fontSize: 25,
    fontWeight: "800",
    color: COLORS.dark,
  },
  greetingSubtitle: {
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 5,
  },
  promoBanner: {
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    padding: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 27,
    overflow: "hidden",
  },
  promoTextContainer: {
    flex: 1,
  },
  promoLabel: {
    color: "#FFE3D0",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.8,
    marginBottom: 8,
  },
  promoTitle: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: "900",
    lineHeight: 28,
  },
  promoSubtitle: {
    color: "#FFF1E8",
    fontSize: 11,
    marginTop: 7,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 13,
  },
  sectionTitle: {
    color: COLORS.dark,
    fontSize: 17,
    fontWeight: "800",
  },
  stepLabel: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },
  bookingCard: {
    backgroundColor: COLORS.white,
    padding: 17,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 27,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "stretch",
  },
  locationIcons: {
    width: 24,
    alignItems: "center",
    paddingTop: 8,
    paddingBottom: 9,
  },
  pickupDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: COLORS.primary,
  },
  locationLine: {
    height: 44,
    borderLeftWidth: 1,
    borderStyle: "dashed",
    borderColor: "#BFC4C9",
    marginVertical: 2,
  },
  destinationSquare: {
    width: 10,
    height: 10,
    borderWidth: 2,
    borderColor: COLORS.dark,
    borderRadius: 2,
  },
  locationInputs: {
    flex: 1,
    marginLeft: 12,
  },
  inputGroup: {
    minHeight: 58,
    justifyContent: "center",
  },
  inputLabel: {
    fontSize: 9,
    fontWeight: "800",
    color: COLORS.muted,
    letterSpacing: 1,
    marginBottom: 5,
  },
  locationInput: {
    color: COLORS.dark,
    fontSize: 13,
    padding: 0,
    height: 25,
    outlineStyle: "none",
  } as any,
  inputDivider: {
    height: 1,
    backgroundColor: COLORS.border,
  },
  locationHelper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 15,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  locationHelperText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "700",
    flex: 1,
  },
  vehicleGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 11,
    marginBottom: 23,
  },
  vehicleCard: {
    width: "48%",
    flexGrow: 1,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 13,
    minHeight: 145,
  },
  vehicleCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: "#FFFAF6",
  },
  vehicleTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  vehicleName: {
    fontSize: 14,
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
    fontSize: 12,
    fontWeight: "800",
    marginTop: 9,
  },
  fareCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 17,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 18,
  },
  fareHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  fareTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: COLORS.dark,
  },
  fareSubtitle: {
    fontSize: 10,
    color: COLORS.muted,
    marginTop: 5,
  },
  fareIcon: {
    width: 40,
    height: 40,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  fareDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 14,
  },
  fareBreakdown: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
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
    fontSize: 13,
    fontWeight: "800",
  },
  totalPrice: {
    color: COLORS.primary,
    fontSize: 23,
    fontWeight: "900",
  },
  bookButton: {
    height: 54,
    borderRadius: 15,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  bookButtonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "800",
  },
  bookingNote: {
    fontSize: 10,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: 11,
    marginBottom: 27,
    lineHeight: 16,
  },
  recentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 13,
  },
  seeAll: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: "800",
  },
  orderCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    padding: 13,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
  },
  orderIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: COLORS.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  orderInfo: {
    flex: 1,
    marginLeft: 12,
  },
  orderDestination: {
    fontSize: 13,
    color: COLORS.dark,
    fontWeight: "800",
  },
  orderDetails: {
    fontSize: 10,
    color: COLORS.muted,
    marginTop: 4,
  },
  orderRight: {
    alignItems: "flex-end",
  },
  orderPrice: {
    fontSize: 13,
    color: COLORS.dark,
    fontWeight: "800",
  },
  orderStatus: {
    fontSize: 10,
    color: COLORS.green,
    fontWeight: "700",
    marginTop: 4,
  },
  footer: {
    alignItems: "center",
    paddingVertical: 23,
  },
  footerText: {
    fontSize: 9,
    color: COLORS.muted,
    letterSpacing: 1.3,
    fontWeight: "700",
  },
  bottomNavigation: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 10,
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
