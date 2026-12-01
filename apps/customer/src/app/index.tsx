
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import DashgoMap from "../../components/DashgoMap";

export default function HomeScreen() {
  const { width, height } = useWindowDimensions();

  const [expanded, setExpanded] = useState(true);
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");

  const isWideScreen = width >= 768;
  const isSmallScreen = width < 380;

  const headerWidth = Math.min(width - 32, 560);
  const sheetWidth = isWideScreen ? 560 : width;
  const sheetMaxHeight = Math.min(height * 0.78, 560);

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* FULL SCREEN MAP */}
      <View style={styles.mapLayer}>
        <DashgoMap />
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
              borderRadius: isWideScreen ? 26 : 26,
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

              {/* LOCATION INPUTS */}
              <View style={styles.locationCard}>
                <View style={styles.locationRow}>
                  <View style={styles.pickupDot} />

                  <View style={styles.locationInputContainer}>
                    <Text style={styles.inputLabel}>
                      PICKUP LOCATION
                    </Text>

                    <TextInput
                      value={pickup}
                      onChangeText={setPickup}
                      placeholder="Enter pickup address"
                      placeholderTextColor="#A0A5AA"
                      style={styles.locationInput}
                      returnKeyType="next"
                    />
                  </View>
                </View>

                <View style={styles.locationDivider} />

                <View style={styles.locationRow}>
                  <View style={styles.destinationPin}>
                    <View style={styles.destinationPinInner} />
                  </View>

                  <View style={styles.locationInputContainer}>
                    <Text style={styles.inputLabel}>
                      DELIVERY DESTINATION
                    </Text>

                    <TextInput
                      value={destination}
                      onChangeText={setDestination}
                      placeholder="Where should we deliver?"
                      placeholderTextColor="#A0A5AA"
                      style={styles.locationInput}
                      returnKeyType="done"
                    />
                  </View>
                </View>
              </View>

              {expanded && (
                <View style={styles.expandedContent}>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoIcon}>🚚</Text>

                    <View style={styles.infoTextContainer}>
                      <Text style={styles.infoTitle}>
                        Delivery made simple
                      </Text>

                      <Text style={styles.infoSubtitle}>
                        Choose your locations to start booking.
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

  locationInput: {
    color: "#252B31",
    fontSize: 14,
    fontWeight: "600",
    paddingVertical: 6,
  },

  locationDivider: {
    height: 1,
    backgroundColor: "#E7E9EB",
    marginLeft: 35,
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
