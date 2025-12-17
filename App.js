import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Platform,
  Alert,
} from "react-native";
import Ionicons from '@expo/vector-icons/Ionicons';
import LottieView from "lottie-react-native";
import { intervalToDuration, format } from "date-fns";
import * as Linking from "expo-linking";
import { SafeAreaView, SafeAreaProvider } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFonts } from "expo-font";

// --- PRO IMPORTS ---
import ConfettiCannon from 'react-native-confetti-cannon';
import * as Haptics from 'expo-haptics';

// Ensure this path matches your project
import { MascotPair } from "./components/MascotPair";

// --- CONFIGURATION ---
const XMAS_DATE = new Date("2025-12-25T00:00:00");
const DATA_URL = "https://gist.githubusercontent.com/tabathamor/ea12be76b00931bd3c76b8a27c805ed0/raw/3caa5bdf0e4a135d8f56b36b7685b3d0753177b1/gistfile1.txt";
const PARTNER_PHONE = "56957173226";

// STORAGE KEYS (Changed to v2 to reset your testing memory!)
const HISTORY_KEY = "redeemed_history_v2";
const CELEBRATED_KEY = "celebrated_unlock_v2";

export default function App() {
  const confettiRef = useRef(null);

  const [fontsLoaded] = useFonts({
    FredokaCondensedBold: require("./assets/fonts/Fredoka_Condensed-Bold.ttf"),
    Inter: require("./assets/fonts/Inter_28pt-Medium.ttf"),
    InterBold: require("./assets/fonts/Inter_28pt-ExtraBold.ttf"),
  });

  const [isUnlocked, setIsUnlocked] = useState(false);
  const [timeLeft, setTimeLeft] = useState("");
  const [loading, setLoading] = useState(true);
  const [coupons, setCoupons] = useState([]);
  const [redeemedHistory, setRedeemedHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('wallet');

  useEffect(() => {
    // 1. Initial Check (Runs when app opens)
    const checkUnlockStatus = async () => {
      const now = new Date();
      if (now >= XMAS_DATE) {
        setIsUnlocked(true);

        // Check if we already partied
        const hasCelebrated = await AsyncStorage.getItem(CELEBRATED_KEY);

        if (!hasCelebrated) {
          // WAIT 1 SECOND for layout to load, then FIRE!
          setTimeout(() => {
            triggerCelebration();
          }, 1000);
        }
      }
    };

    checkUnlockStatus();

    // 2. Timer Loop (Runs every second)
    const timer = setInterval(async () => {
      const now = new Date();
      if (now >= XMAS_DATE) {
        setIsUnlocked(true);
        clearInterval(timer);

        // Double check specifically for the "Moment" it happens
        const hasCelebrated = await AsyncStorage.getItem(CELEBRATED_KEY);
        if (!hasCelebrated) {
          triggerCelebration();
        }
      } else {
        const duration = intervalToDuration({ start: now, end: XMAS_DATE });
        setTimeLeft(
          `${duration.days || 0}d ${duration.hours || 0}h ${duration.minutes || 0}m ${duration.seconds || 0}s`
        );
      }
    }, 1000);

    const loadData = async () => {
      try {
        const response = await fetch(DATA_URL);
        const allCoupons = await response.json();

        const historyJson = await AsyncStorage.getItem(HISTORY_KEY);
        const history = historyJson ? JSON.parse(historyJson) : [];
        setRedeemedHistory(history);

        const historyIds = history.map(h => h.id);
        const availableCoupons = allCoupons.filter(c => !historyIds.includes(c.id));

        setCoupons(availableCoupons);
      } catch (error) {
        console.error("Error loading data:", error);
        setCoupons([{ id: "999", title: "Error loading", desc: "Check internet", icon: "alert-circle" }]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
    return () => clearInterval(timer);
  }, []);

  // --- HELPER TO FIRE CONFETTI ---
  const triggerCelebration = async () => {
    // 1. Fire Confetti
    if (confettiRef.current) confettiRef.current.start();

    // 2. Vibrate
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    // 3. Save that we did it
    await AsyncStorage.setItem(CELEBRATED_KEY, "true");
  };

  // --- INTERACTION LOGIC ---
  const confirmRedeem = (item) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    if (Platform.OS === 'web') {
      if (window.confirm(`Are you sure you want to use the "${item.title}" coupon?`)) {
        processRedeem(item);
      }
    } else {
      Alert.alert(
        "Redeem Coupon? ❤️",
        "Are you sure you want to use this now?",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Yes, Use it!", onPress: () => processRedeem(item) }
        ]
      );
    }
  };

  const processRedeem = async (coupon) => {
    if (confettiRef.current) confettiRef.current.start();
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const message = `Hey! I am redeeming the *${coupon.title}* coupon! 🎄❤️`;
    const url = `whatsapp://send?text=${encodeURIComponent(message)}&phone=${PARTNER_PHONE}`;

    setTimeout(() => {
      Linking.openURL(url).catch((err) => console.error("Couldn't load page", err));
    }, 500);

    const historyItem = { ...coupon, redeemedDate: new Date().toISOString() };

    setCoupons((prev) => prev.filter((item) => item.id !== coupon.id));
    setRedeemedHistory((prev) => [historyItem, ...prev]);

    try {
      const newHistory = [historyItem, ...redeemedHistory];
      await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
    } catch (e) {
      console.error("Failed to save redemption", e);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return format(new Date(dateString), 'MMM dd, yyyy');
  };

  const getMascotVariant = (index) => {
    if (!isUnlocked) return "hugging";
    return "sending";
  };

  if (!fontsLoaded) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#0062ad" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <View style={styles.container}>

        {/* --- MASCOTS (Background) --- */}
        <View style={styles.backgroundContainer} pointerEvents="none">
          {Array.from({ length: 1 }).map((_, i) => (
            <MascotPair
              key={i}
              variant={getMascotVariant(i)}
              size={200}
            />
          ))}
        </View>

        <SafeAreaView style={styles.content}>
          {loading ? (
            <ActivityIndicator size="large" color="#C50908" />
          ) : !isUnlocked ? (
            <View style={styles.centerContent}>
              <Text style={styles.title}>
                Gift Locked <Ionicons name="lock-closed-outline" size={28} color="#C50908" />
              </Text>
              <View style={styles.lottieContainer}>
                <LottieView
                  autoPlay
                  loop
                  style={{ width: 300, height: 300 }}
                  source={require("./assets/santa.json")}
                />
              </View>
              <Text style={styles.timer}>{timeLeft}</Text>
              <Text style={styles.subtitle}>Until Christmas Morning...</Text>
            </View>
          ) : (
            <>
              {/* HIDDEN TEST TRIGGER: Tap "Merry Christmas" to force confetti */}
              <TouchableOpacity onPress={() => triggerCelebration()} activeOpacity={0.9}>
                <Text style={styles.header}>Merry Christmas! 🎄</Text>
              </TouchableOpacity>

              <View style={styles.tabContainer}>
                <TouchableOpacity
                  style={[styles.tab, activeTab === 'wallet' && styles.activeTab]}
                  onPress={() => setActiveTab('wallet')}
                >
                  <Text style={[styles.tabText, activeTab === 'wallet' && styles.activeTabText]}>My Wallet</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.tab, activeTab === 'history' && styles.activeTab]}
                  onPress={() => setActiveTab('history')}
                >
                  <Text style={[styles.tabText, activeTab === 'history' && styles.activeTabText]}>History</Text>
                </TouchableOpacity>
              </View>

              {activeTab === 'wallet' && (
                <FlatList
                  data={coupons}
                  keyExtractor={(item) => item.id.toString()}
                  ListEmptyComponent={
                    <View style={styles.centerContent}>
                      <Text style={styles.subtitle}>All coupons used! ❤️</Text>
                    </View>
                  }
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={styles.card}
                      onPress={() => confirmRedeem(item)}
                      activeOpacity={0.7}
                    >
                      {/* Icon Container */}
                      <View style={styles.iconContainer}>
                        <Ionicons name={item.icon || "gift"} size={24} color="#0062ad" />
                      </View>

                      {/* Text Info */}
                      <View style={styles.textContainer}>
                        <Text style={styles.cardTitle}>{item.title}</Text>
                        <Text style={styles.cardDesc}>{item.desc}</Text>
                        <View style={styles.pillContainer}>
                          <Ionicons name="gift-outline" size={10} color="#0062ad" style={{ marginRight: 4 }} />
                          <Text style={styles.pillText}>{item.occasion || "Special Gift"}</Text>
                        </View>
                      </View>

                      {/* Action Button */}
                      <View style={styles.actionButton}>
                        <Text style={styles.actionText}>USE</Text>
                      </View>

                    </TouchableOpacity>
                  )}
                />
              )}

              {activeTab === 'history' && (
                <FlatList
                  data={redeemedHistory}
                  keyExtractor={(item) => item.id.toString()}
                  ListEmptyComponent={
                    <View style={styles.centerContent}>
                      <Text style={styles.subtitle}>No used coupons yet.</Text>
                    </View>
                  }
                  renderItem={({ item }) => (
                    <View style={[styles.card, styles.historyCard]}>
                      <View style={[styles.iconContainer, { backgroundColor: '#f0f0f0' }]}>
                        <Ionicons name={item.icon || "gift"} size={24} color="#0062ad" style={{ opacity: 0.5 }} />
                      </View>
                      <View style={styles.textContainer}>
                        <Text style={styles.historyBadge}>Used: {formatDate(item.redeemedDate)}</Text>
                        <Text style={[styles.cardTitle, { color: '#888' }]}>{item.title}</Text>
                      </View>
                      <Ionicons name="checkmark-circle" size={24} color="#0062ad" style={{ opacity: 0.5 }} />
                    </View>
                  )}
                />
              )}
            </>
          )}
        </SafeAreaView>

        {/* --- CONFETTI LAYER --- */}
        <ConfettiCannon
          count={200}
          origin={{ x: -10, y: 0 }}
          autoStart={false}
          ref={confettiRef}
          fadeOut={true}
        />

      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    maxWidth: '100%',
    overflow: 'hidden',
    backgroundColor: "#1A1AA7",
  },

  backgroundContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: -1,
    opacity: 0.6,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  content: { flex: 1, padding: 15 },
  centerContent: { flex: 1, justifyContent: "center", alignItems: "center" },
  lottieContainer: { alignItems: "center", marginVertical: 20 },

  title: {
    fontFamily: "FredokaCondensedBold",
    fontSize: 32,
    color: "#F7F3E6",
    textAlign: "center",
    letterSpacing: 1.5,
  },
  timer: {
    fontFamily: "Inter",
    fontSize: 28,
    fontWeight: "700",
    color: "#F7F3E6",
    textAlign: "center",
    marginTop: 15,
    ...Platform.select({
      ios: { textShadowColor: "rgba(132, 21, 21, 0.3)", textShadowRadius: 10, textShadowOffset: { width: 0, height: 2 } },
      android: { textShadowColor: "rgba(0,0,0,0.3)", textShadowRadius: 10, textShadowOffset: { width: 0, height: 2 } },
      web: { textShadow: "0px 2px 10px rgba(0,0,0,0.3)" },
    }),
  },
  subtitle: {
    fontFamily: "Inter",
    fontSize: 14,
    color: "#0062ad",
    textAlign: "center",
    marginTop: 8,
    opacity: 0.8,
  },
  header: {
    fontFamily: "FredokaCondensedBold",
    fontSize: 28,
    color: "#F7F3E6",
    marginBottom: 15,
    textAlign: "center",
    marginTop: 10,
  },

  actionButton: {
    backgroundColor: '#0861d7ff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 0,
    borderColor: 'rgba(0, 98, 173, 0.2)',
  },
  actionText: {
    fontFamily: "Inter",
    fontSize: 10,
    color: '#ffffffff',
    letterSpacing: 1,
  },

  // --- TABS ---
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.5)',
    borderRadius: 12,
    padding: 4,
    marginBottom: 15,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 10,
  },
  activeTab: {
    backgroundColor: '#fff',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    fontFamily: "Inter",
    fontSize: 13,
    color: "#0062ad",
    opacity: 0.6,
  },
  activeTabText: {
    opacity: 1,
    fontWeight: "700",
  },

  // --- PREMIUM CARD STYLES ---
  card: {
    width: '100%',
    flexDirection: "row",
    backgroundColor: "#F7F3E6",
    padding: 16,
    borderRadius: 20,
    marginBottom: 12,
    alignItems: "center",
    ...Platform.select({
      ios: { shadowColor: "#0062ad", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12 },
      android: { elevation: 4 },
      web: { boxShadow: "0px 8px 20px rgba(0, 98, 173, 0.1)" },
    }),
  },
  historyCard: {
    backgroundColor: "rgba(255,255,255,0.7)",
  },

  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#f0f8ff",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },

  textContainer: { flex: 1, flexShrink: 1 },

  cardTitle: {
    fontFamily: "InterBold",
    fontSize: 17,
    fontWeight: "700",
    color: "#28211C",
    marginBottom: 4
  },
  cardDesc: {
    fontFamily: "Inter",
    fontSize: 13,
    color: "#28211C",
    lineHeight: 18,
    marginBottom: 8
  },

  pillContainer: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    backgroundColor: '#e6f2ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignItems: 'center',
  },
  pillText: {
    fontSize: 10,
    color: '#0062ad',
    fontWeight: '700',
    textTransform: 'uppercase',
  },

  historyBadge: { fontFamily: "Inter", fontSize: 11, color: "#666", marginBottom: 2, fontWeight: "700" },
});