import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  Alert,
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

type VehicleId = (typeof VEHICLES)[number]["id"];
type SelectionMode = "pickup" | "destination";
type BookingStep =
  | "locations"
  | "vehicle"
  | "summary"
  | "bookingPreview"
  | "searching"
  | "accepted";

export default function HomeScreen() {
  const { width, height } = useWindowDimensions();

  const [expanded, setExpanded] = useState(true);

  const [selectionMode, setSelectionMode] = useState<SelectionMode>("pickup");

  const [isSelecting, setIsSelecting] = useState(true);

  const [bookingStep, setBookingStep] = useState<BookingStep>("locations");

  const [selectedVehicle, setSelectedVehicle] =
    useState<VehicleId>("motorcycle");

  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");

  const [pickupPosition, setPickupPosition] = useState<LocationPoint | null>(
    null,
  );

  const [destinationPosition, setDestinationPosition] =
    useState<LocationPoint | null>(null);

  const [pendingPosition, setPendingPosition] = useState<LocationPoint | null>(
    null,
  );

  const [locationError, setLocationError] = useState<SelectionMode | null>(
    null,
  );

  const [pickupInstruction, setPickupInstruction] = useState("");
  const [dropoffInstruction, setDropoffInstruction] = useState("");
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [bookingReference, setBookingReference] = useState("");

  useEffect(() => {
    if (bookingStep !== "searching") return;

    const timer = setTimeout(() => {
      setBookingStep("accepted");
      setExpanded(true);
    }, 5000);

    return () => clearTimeout(timer);
  }, [bookingStep]);

  const isWideScreen = width >= 768;
  const isSmallScreen = width < 380;

  const headerWidth = Math.min(width - 32, 560);
  const sheetWidth = isWideScreen ? 560 : width;
  const sheetMaxHeight = Math.min(height * 0.78, 560);

  const selectedVehicleDetails = VEHICLES.find(
    (vehicle) => vehicle.id === selectedVehicle,
  );

  const handleMapLocationSelect = useCallback(
    (_address: string, position: LocationPoint) => {
      if (!isSelecting) return;
      setPendingPosition(position);
    },
    [isSelecting],
  );

  const handleStartSelection = (mode: SelectionMode) => {
    if (mode === "destination" && (!pickupPosition || !pickup.trim())) {
      setLocationError("pickup");
      setSelectionMode("pickup");
      setIsSelecting(true);
      setPendingPosition(pickupPosition);

      Alert.alert(
        "Pickup Required",
        "Please select and confirm your pickup location first.",
      );

      return;
    }

    setLocationError(null);
    setSelectionMode(mode);
    setIsSelecting(true);
    setPendingPosition(
      mode === "pickup" ? pickupPosition : destinationPosition,
    );
  };

  const handleConfirmLocation = () => {
    if (!pendingPosition) {
      const errorField = selectionMode;

      setLocationError(errorField);

      Alert.alert(
        errorField === "pickup" ? "Pickup Required" : "Destination Required",
        errorField === "pickup"
          ? "Please select and confirm your pickup location."
          : "Please select and confirm your destination.",
      );

      return;
    }

    if (
      selectionMode === "destination" &&
      (!pickupPosition || !pickup.trim())
    ) {
      setLocationError("pickup");
      setSelectionMode("pickup");
      setPendingPosition(pickupPosition);
      setIsSelecting(true);

      Alert.alert(
        "Pickup Required",
        "Please select and confirm your pickup location first.",
      );

      return;
    }

    const coordinates =
      `${pendingPosition.lat.toFixed(6)}, ` +
      `${pendingPosition.lng.toFixed(6)}`;

    if (selectionMode === "pickup") {
      setPickupPosition(pendingPosition);
      setPickup(coordinates);
      setLocationError(null);

      if (destinationPosition && destination.trim()) {
        setIsSelecting(false);
        setBookingStep("vehicle");
        setExpanded(true);
        return;
      }

      setSelectionMode("destination");
      setPendingPosition(null);
      setIsSelecting(true);
    } else {
      setDestinationPosition(pendingPosition);
      setDestination(coordinates);
      setLocationError(null);
      setIsSelecting(false);
      setBookingStep("vehicle");
      setExpanded(true);
    }
  };

  const handleBackToLocations = () => {
    setBookingStep("locations");
    setSelectionMode("pickup");
    setIsSelecting(false);
    setLocationError(null);
    setPendingPosition(null);
    setExpanded(true);
  };

  const handleContinueToBooking = () => {
    setBookingStep("bookingPreview");
    setExpanded(true);
  };

  const handleBackToSummary = () => {
    setBookingStep("summary");
    setExpanded(true);
  };

  const pickupOptions = [
    "Call upon arrival",
    "Contact before pickup",
    "Meet at entrance",
  ];

  const dropoffOptions = [
    "Leave at reception",
    "Handle with care",
    "Meet at entrance",
  ];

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
              <Text style={styles.tagline}>DELIVERY MADE SIMPLE</Text>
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
              expanded ? "Collapse booking panel" : "Expand booking panel"
            }
          >
            <View style={styles.sheetHandle} />
          </Pressable>

          {expanded ? (
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              bounces={false}
            >
              <View style={styles.sheetContent}>
                {/* DYNAMIC HEADING */}
                <View style={styles.sheetHeading}>
                  <View style={styles.headingTextContainer}>
                    <Text
                      style={[
                        styles.headingTitle,
                        isSmallScreen && styles.smallHeadingTitle,
                      ]}
                    >
                      {bookingStep === "locations"
  ? "Where are we going?"
  : bookingStep === "vehicle"
    ? "Choose your vehicle"
    : bookingStep === "summary"
      ? "Delivery Summary"
      : bookingStep === "bookingPreview"
        ? "Booking Preview"
        : bookingStep === "searching"
          ? "Finding a Rider"
          : "Rider Accepted"}
                    </Text>

                    <Text style={styles.headingSubtitle}>
                      {bookingStep === "locations"
                        ? "Set your pickup and delivery location."
                        : bookingStep === "vehicle"
                          ? "Select the right vehicle for your parcel."
                          : "Review your delivery details before proceeding."}
                    </Text>
                  </View>

                  {/* <Pressable
                    onPress={() => setExpanded(false)}
                    style={styles.expandButton}
                    accessibilityRole="button"
                    accessibilityLabel="Collapse panel"
                  >
                    <Text style={styles.expandIcon}>⌄</Text>
                  </Pressable> */}
                </View>

                {bookingStep === "locations" ? (
                  <>
                    {/* LOCATION SELECTION */}
                    <View style={styles.locationCard}>
                      {/* PICKUP */}
                      <Pressable
                        onPress={() => handleStartSelection("pickup")}
                        style={[
                          styles.locationRow,
                          selectionMode === "pickup" &&
                            isSelecting &&
                            styles.activeLocationRow,
                          locationError === "pickup" && styles.locationErrorRow,
                        ]}
                      >
                        <View style={styles.pickupDot} />

                        <View style={styles.locationInputContainer}>
                          <Text style={styles.inputLabel}>PICKUP LOCATION</Text>

                          <Text style={styles.locationValue} numberOfLines={2}>
                            {selectionMode === "pickup" &&
                            isSelecting &&
                            pendingPosition
                              ? `${pendingPosition.lat.toFixed(6)}, ${pendingPosition.lng.toFixed(6)}`
                              : pickup || "Select pickup on map"}
                          </Text>

                          {locationError === "pickup" && (
                            <Text style={styles.locationErrorText}>
                              Please select and confirm your pickup location.
                            </Text>
                          )}
                        </View>

                        <Text style={styles.editIcon}>⌖</Text>
                      </Pressable>

                      <View style={styles.locationDivider} />

                      {/* DESTINATION */}
                      <Pressable
                        onPress={() => handleStartSelection("destination")}
                        style={[
                          styles.locationRow,
                          selectionMode === "destination" &&
                            isSelecting &&
                            styles.activeLocationRow,
                          locationError === "destination" &&
                            styles.locationErrorRow,
                        ]}
                      >
                        <View style={styles.destinationDot} />

                        <View style={styles.locationInputContainer}>
                          <Text style={styles.inputLabel}>DESTINATION</Text>

                          <Text style={styles.locationValue} numberOfLines={2}>
                            {selectionMode === "destination" &&
                            isSelecting &&
                            pendingPosition
                              ? `${pendingPosition.lat.toFixed(6)}, ${pendingPosition.lng.toFixed(6)}`
                              : destination || "Select destination on map"}
                          </Text>

                          {locationError === "destination" && (
                            <Text style={styles.locationErrorText}>
                              Please select and confirm your destination.
                            </Text>
                          )}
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
                          Move the map until the orange pin is on your desired
                          location.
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
                            Confirm{" "}
                            {selectionMode === "pickup"
                              ? "Pickup"
                              : "Destination"}
                          </Text>
                        </Pressable>
                      </View>
                    )}
                  </>
                ) : bookingStep === "vehicle" ? (
                  /* VEHICLE SELECTION */
                  <View style={{ marginTop: 4 }}>
                    <Pressable
                      onPress={handleBackToLocations}
                      style={styles.backButton}
                    >
                      <Text style={styles.backButtonText}>
                        ← Back to Locations
                      </Text>
                    </Pressable>

                    <Text style={styles.vehicleSectionTitle}>
                      Choose your delivery vehicle
                    </Text>

                    {VEHICLES.map((vehicle) => {
                      const isSelected = selectedVehicle === vehicle.id;

                      return (
                        <Pressable
                          key={vehicle.id}
                          onPress={() => setSelectedVehicle(vehicle.id)}
                          style={[
                            styles.vehicleCard,
                            isSelected && styles.selectedVehicleCard,
                          ]}
                        >
                          <Text style={styles.vehicleIcon}>{vehicle.icon}</Text>

                          <View style={styles.vehicleInfo}>
                            <Text style={styles.vehicleName}>
                              {vehicle.name}
                            </Text>

                            <Text style={styles.vehicleDescription}>
                              {vehicle.description} · {vehicle.eta}
                            </Text>

                            <Text style={styles.vehicleRate}>
                              ₱{vehicle.baseFare} base + ₱{vehicle.pricePerKm}
                              /km
                            </Text>
                          </View>

                          <View
                            style={[
                              styles.radioOuter,
                              isSelected && styles.radioOuterSelected,
                            ]}
                          >
                            {isSelected && <View style={styles.radioInner} />}
                          </View>
                        </Pressable>
                      );
                    })}

                    <Pressable
                      onPress={() => {
                        setBookingStep("summary");
                        setExpanded(true);
                      }}
                      style={styles.primaryButton}
                    >
                      <Text style={styles.confirmButtonText}>
                        Continue to Summary
                      </Text>
                    </Pressable>
                  </View>
                ) : bookingStep === "summary" ? (
                  /* DELIVERY SUMMARY */
                  <View style={{ marginTop: 4 }}>
                    {/* 1. PICKUP AND DESTINATION */}
                    <View style={styles.summaryCard}>
                      <View style={styles.summaryLocationRow}>
                        <View style={styles.pickupDot} />

                        <View style={styles.summaryLocationInfo}>
                          <Text style={styles.inputLabel}>PICKUP LOCATION</Text>

                          <Text style={styles.summaryLocationText}>
                            {pickup || "No pickup selected"}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.routeDivider} />

                      <View style={styles.summaryLocationRow}>
                        <View style={styles.destinationDot} />

                        <View style={styles.summaryLocationInfo}>
                          <Text style={styles.inputLabel}>
                            DELIVERY DESTINATION
                          </Text>

                          <Text style={styles.summaryLocationText}>
                            {destination || "No destination selected"}
                          </Text>
                        </View>
                      </View>

                      <Pressable
                        onPress={handleBackToLocations}
                        style={styles.editLocationsButton}
                      >
                        <Text style={styles.editLinkText}>Edit Locations</Text>
                      </Pressable>
                    </View>

                    {/* 2. PICKUP INSTRUCTIONS */}
                    <View style={styles.instructionCard}>
                      <Text style={styles.inputLabel}>PICKUP INSTRUCTIONS</Text>

                      <Text style={styles.instructionDescription}>
                        What should the rider know when picking up your parcel?
                      </Text>

                      {pickupOptions.map((option) => {
                        const selected = pickupInstruction === option;

                        return (
                          <Pressable
                            key={option}
                            onPress={() =>
                              setPickupInstruction(selected ? "" : option)
                            }
                            style={[
                              styles.optionRow,
                              selected && styles.selectedOptionRow,
                            ]}
                          >
                            <View
                              style={[
                                styles.radioOuter,
                                selected && styles.radioOuterSelected,
                              ]}
                            >
                              {selected && <View style={styles.radioInner} />}
                            </View>

                            <Text
                              style={[
                                styles.optionText,
                                selected && styles.selectedOptionText,
                              ]}
                            >
                              {option}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>

                    {/* 3. DROP-OFF INSTRUCTIONS */}
                    <View style={styles.instructionCard}>
                      <Text style={styles.inputLabel}>
                        DROP-OFF INSTRUCTIONS
                      </Text>

                      <Text style={styles.instructionDescription}>
                        What should the rider know when delivering your parcel?
                      </Text>

                      {dropoffOptions.map((option) => {
                        const selected = dropoffInstruction === option;

                        return (
                          <Pressable
                            key={option}
                            onPress={() =>
                              setDropoffInstruction(selected ? "" : option)
                            }
                            style={[
                              styles.optionRow,
                              selected && styles.selectedOptionRow,
                            ]}
                          >
                            <View
                              style={[
                                styles.radioOuter,
                                selected && styles.radioOuterSelected,
                              ]}
                            >
                              {selected && <View style={styles.radioInner} />}
                            </View>

                            <Text
                              style={[
                                styles.optionText,
                                selected && styles.selectedOptionText,
                              ]}
                            >
                              {option}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>

                    {/* 4. ADDITIONAL NOTES */}
                    <View style={styles.instructionCard}>
                      <Text style={styles.inputLabel}>ADDITIONAL NOTES</Text>

                      <Text style={styles.instructionDescription}>
                        Add any other details or special requests for your
                        rider.
                      </Text>

                      <TextInput
                        value={deliveryNotes}
                        onChangeText={setDeliveryNotes}
                        placeholder="Write your message here..."
                        placeholderTextColor="#A0A6AC"
                        multiline
                        textAlignVertical="top"
                        maxLength={300}
                        style={styles.notesInput}
                      />

                      <Text style={styles.characterCount}>
                        {deliveryNotes.length}/300 characters
                      </Text>
                    </View>

                    {/* 5. SELECTED VEHICLE */}
                    <View style={styles.selectedVehicleSummary}>
                      <View style={styles.vehicleSummaryHeader}>
                        <Text style={styles.inputLabel}>SELECTED VEHICLE</Text>

                        <Pressable
                          onPress={() => {
                            setBookingStep("vehicle");
                            setExpanded(true);
                          }}
                          style={styles.editVehicleButton}
                        >
                          <Text style={styles.editLinkText}>Edit Vehicle</Text>
                        </Pressable>
                      </View>

                      <Text style={styles.selectedVehicleName}>
                        {selectedVehicleDetails?.icon}{" "}
                        {selectedVehicleDetails?.name}
                      </Text>

                      <Text style={styles.selectedVehicleDescription}>
                        {selectedVehicleDetails?.description}
                      </Text>
                    </View>

                    {/* 6. DELIVERY RATE */}
                    <View style={styles.instructionCard}>
                      <Text style={styles.inputLabel}>DELIVERY RATE</Text>

                      <View style={styles.rateRow}>
                        <Text style={styles.rateLabel}>Base fare</Text>

                        <Text style={styles.rateValue}>
                          ₱{selectedVehicleDetails?.baseFare}
                        </Text>
                      </View>

                      <View style={styles.rateRow}>
                        <Text style={styles.rateLabel}>Distance rate</Text>

                        <Text style={styles.rateValue}>
                          ₱{selectedVehicleDetails?.pricePerKm}/km
                        </Text>
                      </View>

                      <View style={styles.rateDivider} />

                      <Text style={styles.rateNote}>
                        Final delivery price will depend on the calculated road
                        distance.
                      </Text>

                      <Text style={styles.rateDisclaimer}>
                        Estimated total is not yet available.
                      </Text>
                    </View>

                    {/* 7. CONTINUE TO BOOKING */}
                    <Pressable
                      onPress={handleContinueToBooking}
                      style={styles.primaryButton}
                    >
                      <Text style={styles.confirmButtonText}>
                        Continue to Booking
                      </Text>
                    </Pressable>
                  </View>
                ) : bookingStep === "bookingPreview" ? (
                  /* BOOKING PREVIEW */
                  <View style={{ marginTop: 4 }}>
                    <Pressable
                      onPress={handleBackToSummary}
                      style={styles.backButton}
                    >
                      <Text style={styles.backButtonText}>
                        ← Back to Summary
                      </Text>
                    </Pressable>

                    <View style={styles.summaryCard}>
                      <Text style={styles.inputLabel}>DELIVERY ROUTE</Text>

                      <View
                        style={[styles.summaryLocationRow, { marginTop: 14 }]}
                      >
                        <View style={styles.pickupDot} />
                        <View style={styles.summaryLocationInfo}>
                          <Text style={styles.inputLabel}>PICKUP</Text>
                          <Text style={styles.summaryLocationText}>
                            {pickup || "No pickup selected"}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.routeDivider} />

                      <View style={styles.summaryLocationRow}>
                        <View style={styles.destinationDot} />
                        <View style={styles.summaryLocationInfo}>
                          <Text style={styles.inputLabel}>DESTINATION</Text>
                          <Text style={styles.summaryLocationText}>
                            {destination || "No destination selected"}
                          </Text>
                        </View>
                      </View>
                    </View>

                    <View style={styles.instructionCard}>
                      <Text style={styles.inputLabel}>VEHICLE</Text>

                      <Text style={styles.selectedVehicleName}>
                        {selectedVehicleDetails?.icon}{" "}
                        {selectedVehicleDetails?.name}
                      </Text>

                      <Text style={styles.selectedVehicleDescription}>
                        {selectedVehicleDetails?.description}
                      </Text>
                    </View>

                    <View style={styles.instructionCard}>
                      <Text style={styles.inputLabel}>PICKUP INSTRUCTIONS</Text>

                      <Text style={styles.summaryLocationText}>
                        {pickupInstruction || "No special instructions"}
                      </Text>

                      <View style={styles.rateDivider} />

                      <Text style={styles.inputLabel}>
                        DROP-OFF INSTRUCTIONS
                      </Text>

                      <Text style={styles.summaryLocationText}>
                        {dropoffInstruction || "No special instructions"}
                      </Text>

                      <View style={styles.rateDivider} />

                      <Text style={styles.inputLabel}>ADDITIONAL NOTES</Text>

                      <Text style={styles.summaryLocationText}>
                        {deliveryNotes || "No additional notes"}
                      </Text>
                    </View>

                    <View style={styles.instructionCard}>
                      <Text style={styles.inputLabel}>DELIVERY RATE</Text>

                      <View style={styles.rateRow}>
                        <Text style={styles.rateLabel}>Base fare</Text>
                        <Text style={styles.rateValue}>
                          ₱{selectedVehicleDetails?.baseFare}
                        </Text>
                      </View>

                      <View style={styles.rateRow}>
                        <Text style={styles.rateLabel}>Distance rate</Text>
                        <Text style={styles.rateValue}>
                          ₱{selectedVehicleDetails?.pricePerKm}/km
                        </Text>
                      </View>

                      <View style={styles.rateDivider} />

                      <Text style={styles.rateNote}>
                        Final delivery price will depend on the calculated road
                        distance.
                      </Text>

                      <Text style={styles.rateDisclaimer}>
                        Estimated total is not yet available.
                      </Text>
                    </View>

                    <Pressable
                      onPress={handleBackToSummary}
                      style={styles.secondaryPreviewButton}
                    >
                      <Text style={styles.secondaryPreviewButtonText}>
                        Edit Delivery Details
                      </Text>
                    </Pressable>

                    <Pressable
                      onPress={() => {
                        const reference = `DG-${Date.now().toString().slice(-8)}`;

                        setBookingReference(reference);
                        setBookingStep("searching");
                        setExpanded(true);
                      }}
                      style={styles.primaryButton}
                    >
                      <Text style={styles.confirmButtonText}>
                        Confirm Booking
                      </Text>
                    </Pressable>

                    <Text style={styles.previewDisclaimer}>
                      This is a booking preview only. No actual booking or
                      payment will be submitted.
                    </Text>
                  </View>
                ) : (
                  /* RIDER SEARCHING AND ACCEPTED */
                  <View style={{ marginTop: 4 }}>
                    {bookingStep === "searching" ? (
                      <View style={styles.riderStatusCard}>
                        <View style={styles.loadingCircle}>
                          <Text style={styles.loadingIcon}>⌕</Text>
                        </View>

                        <Text style={styles.riderStatusTitle}>
                          Finding your rider...
                        </Text>

                        <Text style={styles.riderStatusSubtitle}>
                          Please wait while we look for an available rider near
                          your pickup location.
                        </Text>

                        <View style={styles.searchingBadge}>
                          <Text style={styles.searchingBadgeText}>
                            SEARCHING FOR RIDER
                          </Text>
                        </View>
                      </View>
                    ) : (
                      <View style={styles.riderStatusCard}>
                        <View style={styles.acceptedCircle}>
                          <Text style={styles.acceptedIcon}>✓</Text>
                        </View>

                        <Text style={styles.riderStatusTitle}>
                          Rider Found!
                        </Text>

                        <Text style={styles.riderStatusSubtitle}>
                          Your delivery booking has been accepted.
                        </Text>

                        <View style={styles.acceptedBadge}>
                          <Text style={styles.acceptedBadgeText}>
                            BOOKING ACCEPTED
                          </Text>
                        </View>

                        <View style={styles.riderProfileCard}>
                          <Text style={styles.riderAvatar}>👨</Text>

                          <View style={{ flex: 1 }}>
                            <Text style={styles.riderName}>Juan Dela Cruz</Text>

                            <Text style={styles.riderDetail}>
                              ⭐ 4.9 Rating
                            </Text>

                            <Text style={styles.riderDetail}>
                              🏍️ Honda Click
                            </Text>

                            <Text style={styles.riderDetail}>
                              Plate No. ABC 1234
                            </Text>
                          </View>
                        </View>
                      </View>
                    )}

                    <View style={styles.instructionCard}>
                      <Text style={styles.inputLabel}>BOOKING REFERENCE</Text>

                      <Text style={styles.bookingReferenceText}>
                        {bookingReference}
                      </Text>

                      <View style={styles.rateDivider} />

                      <Text style={styles.inputLabel}>PICKUP LOCATION</Text>

                      <Text style={styles.summaryLocationText}>{pickup}</Text>

                      <View style={styles.rateDivider} />

                      <Text style={styles.inputLabel}>
                        DELIVERY DESTINATION
                      </Text>

                      <Text style={styles.summaryLocationText}>
                        {destination}
                      </Text>

                      <View style={styles.rateDivider} />

                      <Text style={styles.inputLabel}>SELECTED VEHICLE</Text>

                      <Text style={styles.summaryLocationText}>
                        {selectedVehicleDetails?.icon}{" "}
                        {selectedVehicleDetails?.name}
                      </Text>

                      <View style={styles.rateDivider} />

                      <Text style={styles.inputLabel}>PICKUP INSTRUCTIONS</Text>

                      <Text style={styles.summaryLocationText}>
                        {pickupInstruction || "No special instructions"}
                      </Text>

                      <View style={styles.rateDivider} />

                      <Text style={styles.inputLabel}>
                        DROP-OFF INSTRUCTIONS
                      </Text>

                      <Text style={styles.summaryLocationText}>
                        {dropoffInstruction || "No special instructions"}
                      </Text>

                      <View style={styles.rateDivider} />

                      <Text style={styles.inputLabel}>ADDITIONAL NOTES</Text>

                      <Text style={styles.summaryLocationText}>
                        {deliveryNotes || "No additional notes"}
                      </Text>
                    </View>

                    {bookingStep === "accepted" && (
                      <Text style={styles.previewDisclaimer}>
                        This is a simulated rider acceptance for frontend
                        testing. No actual rider has been assigned.
                      </Text>
                    )}
                  </View>
                )}

                {!isSelecting && (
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
          ) : (
            <Pressable
              onPress={() => setExpanded(true)}
              style={styles.collapsedPanel}
            >
              <Text style={styles.collapsedPanelTitle}>
  {bookingStep === "locations"
    ? "Where are we going?"
    : bookingStep === "vehicle"
      ? "Choose your vehicle"
      : bookingStep === "summary"
        ? "Delivery Summary"
        : bookingStep === "bookingPreview"
          ? "Booking Preview"
          : bookingStep === "searching"
            ? "Finding a Rider"
            : "Rider Accepted"}
</Text>

              <Text style={styles.collapsedPanelSubtitle}>Tap to expand</Text>
            </Pressable>
          )}
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  riderStatusCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 20,
    alignItems: "center",
    marginBottom: 14,
  },

  loadingCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "#FFF1E8",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },

  loadingIcon: {
    fontSize: 42,
    color: "#F47B35",
    fontWeight: "800",
  },

  acceptedCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "#E8F6EF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },

  acceptedIcon: {
    fontSize: 42,
    color: "#249B70",
    fontWeight: "900",
  },

  riderStatusTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#252B31",
    textAlign: "center",
  },

  riderStatusSubtitle: {
    fontSize: 12,
    color: "#9299A0",
    textAlign: "center",
    lineHeight: 18,
    marginTop: 7,
  },

  searchingBadge: {
    backgroundColor: "#FFF1E8",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 16,
  },

  searchingBadgeText: {
    color: "#F47B35",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 0.7,
  },

  acceptedBadge: {
    backgroundColor: "#E8F6EF",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 16,
  },

  acceptedBadgeText: {
    color: "#249B70",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 0.7,
  },

  riderProfileCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F7F8F9",
    borderRadius: 14,
    padding: 15,
    marginTop: 20,
    width: "100%",
  },

  riderAvatar: {
    fontSize: 42,
    marginRight: 14,
  },

  riderName: {
    color: "#252B31",
    fontSize: 15,
    fontWeight: "900",
  },

  riderDetail: {
    color: "#9299A0",
    fontSize: 11,
    marginTop: 5,
  },

  bookingReferenceText: {
    color: "#F47B35",
    fontSize: 20,
    fontWeight: "900",
    marginTop: 8,
  },
  secondaryPreviewButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#F47B35",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 15,
    marginTop: 14,
  },

  secondaryPreviewButtonText: {
    color: "#F47B35",
    fontSize: 14,
    fontWeight: "800",
  },

  previewDisclaimer: {
    color: "#9299A0",
    fontSize: 10,
    lineHeight: 16,
    textAlign: "center",
    marginTop: 12,
    marginBottom: 10,
  },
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
    shadowOpacity: 0.1,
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

  collapsedPanel: {
    paddingHorizontal: 22,
    paddingTop: 2,
    paddingBottom: 18,
  },

  collapsedPanelTitle: {
    color: "#252B31",
    fontSize: 15,
    fontWeight: "800",
  },

  collapsedPanelSubtitle: {
    color: "#9299A0",
    fontSize: 11,
    marginTop: 4,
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

  locationErrorRow: {
    borderColor: "#D64545",
    backgroundColor: "#FFF4F4",
  },

  locationErrorText: {
    color: "#D64545",
    fontSize: 10,
    fontWeight: "600",
    marginTop: 2,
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

  destinationDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#F47B35",
    marginHorizontal: 5,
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

  primaryButton: {
    backgroundColor: "#F47B35",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    marginTop: 14,
  },

  backButton: {
    alignSelf: "flex-start",
    marginBottom: 12,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },

  backButtonText: {
    color: "#F47B35",
    fontSize: 14,
    fontWeight: "700",
  },

  vehicleSectionTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#252B31",
    marginBottom: 12,
  },

  vehicleCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    marginBottom: 10,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: "#E7E9EB",
    backgroundColor: "#FFFFFF",
  },

  selectedVehicleCard: {
    borderColor: "#F47B35",
    backgroundColor: "#FFF7F2",
  },

  vehicleIcon: {
    fontSize: 30,
    marginRight: 14,
  },

  vehicleInfo: {
    flex: 1,
  },

  vehicleName: {
    fontSize: 14,
    fontWeight: "800",
    color: "#252B31",
  },

  vehicleDescription: {
    fontSize: 11,
    color: "#9299A0",
    marginTop: 3,
  },

  vehicleRate: {
    fontSize: 11,
    color: "#F47B35",
    fontWeight: "700",
    marginTop: 4,
  },

  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#C8CDD1",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },

  radioOuterSelected: {
    borderColor: "#F47B35",
  },

  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#F47B35",
  },

  summaryCard: {
    backgroundColor: "#F7F8F9",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },

  summaryLocationRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },

  summaryLocationInfo: {
    flex: 1,
  },

  summaryLocationText: {
    color: "#252B31",
    fontSize: 13,
    fontWeight: "700",
    marginTop: 6,
    lineHeight: 20,
  },

  routeDivider: {
    height: 25,
    borderLeftWidth: 1,
    borderStyle: "dashed",
    borderColor: "#C8CDD1",
    marginLeft: 5,
    marginVertical: 5,
  },

  editLocationsButton: {
    alignSelf: "flex-start",
    marginTop: 14,
    paddingVertical: 4,
  },

  editLinkText: {
    color: "#F47B35",
    fontSize: 12,
    fontWeight: "800",
  },

  instructionCard: {
    backgroundColor: "#F7F8F9",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },

  instructionDescription: {
    fontSize: 12,
    color: "#9299A0",
    marginTop: 5,
    marginBottom: 12,
  },

  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 11,
    marginBottom: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E7E9EB",
    backgroundColor: "#FFFFFF",
  },

  selectedOptionRow: {
    borderColor: "#F47B35",
    backgroundColor: "#FFF7F2",
  },

  optionText: {
    fontSize: 12,
    color: "#252B31",
    fontWeight: "500",
  },

  selectedOptionText: {
    fontWeight: "800",
  },

  notesInput: {
    minHeight: 100,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E7E9EB",
    borderRadius: 10,
    padding: 12,
    fontSize: 13,
    color: "#252B31",
  },

  characterCount: {
    fontSize: 10,
    color: "#9299A0",
    textAlign: "right",
    marginTop: 6,
  },

  selectedVehicleSummary: {
    backgroundColor: "#FFF7F2",
    borderRadius: 16,
    padding: 15,
    marginBottom: 14,
  },

  vehicleSummaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  editVehicleButton: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },

  selectedVehicleName: {
    fontSize: 17,
    fontWeight: "900",
    color: "#252B31",
    marginTop: 8,
  },

  selectedVehicleDescription: {
    fontSize: 12,
    color: "#9299A0",
    marginTop: 5,
  },

  rateRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
  },

  rateLabel: {
    fontSize: 12,
    color: "#9299A0",
  },

  rateValue: {
    fontSize: 13,
    fontWeight: "800",
    color: "#252B31",
  },

  rateDivider: {
    height: 1,
    backgroundColor: "#E7E9EB",
    marginVertical: 14,
  },

  rateNote: {
    fontSize: 11,
    color: "#9299A0",
    lineHeight: 17,
  },

  rateDisclaimer: {
    fontSize: 10,
    color: "#9299A0",
    marginTop: 5,
    fontStyle: "italic",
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
