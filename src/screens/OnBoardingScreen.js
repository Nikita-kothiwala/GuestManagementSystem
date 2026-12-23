
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const OnBoardingScreen = ({ navigation }) => {
  const [currentScreen, setCurrentScreen] = useState(0);

  useEffect(() => {
    if (currentScreen !== 0) return;

    const timer = setTimeout(() => {
      setCurrentScreen(1);
    }, 3500);

    return () => clearTimeout(timer);
  }, [currentScreen]);

  const handleNext = async () => {
    if (currentScreen === 1) {
      setCurrentScreen(2);
    } else if (currentScreen === 2) {
      await AsyncStorage.setItem('hasSeenOnboarding', 'true');
      navigation.replace('Login');
    }
  };

  const handlePrevious = () => {
    setCurrentScreen(1);
  };

  return (
    <View className="flex-1 bg-white">
      <StatusBar
        backgroundColor="#102A56"
        barStyle="light-content"
      />

      {/* SCREEN 1 */}
      {currentScreen === 0 && (
        <View className="flex-1 items-center justify-center bg-[#102A56] px-6">

          <View className="mb-6 h-28 w-28 items-center justify-center rounded-3xl bg-white">
            <Text className="text-6xl">🏢</Text>
          </View>

          <Text className="text-center text-3xl font-bold tracking-wide text-white">
            GUEST MANAGEMENT
          </Text>

          <Text className="mt-3 text-base text-blue-100">
            Smart Visitor. Secure Community.
          </Text>

          <View className="absolute bottom-16">
            <Text className="text-xs tracking-widest text-blue-200">
              SECURE • SIMPLE • SMART
            </Text>
          </View>

        </View>
      )}

      {/* SCREEN 2: GUARD */}
      {currentScreen === 1 && (
        <View className="flex-1 items-center justify-between px-6 pt-12 pb-20">

          <View className="mt-10 items-center">
            <View className="mb-8 h-40 w-40 items-center justify-center rounded-full bg-blue-100">
              <Text className="text-7xl">🛡️</Text>
            </View>

            <Text className="text-center text-3xl font-bold text-slate-900">
              Security Guard
            </Text>

            <Text className="mt-4 text-center text-base leading-7 text-slate-500">
              Manage visitor entry easily and securely.
              Generate QR codes for visitors, track their
              requests and verify resident approval before
              allowing entry.
            </Text>
          </View>

          <View className="w-full items-center">
            <View className="mb-6 flex-row gap-2">
              <View className="h-2 w-8 rounded-full bg-blue-600" />
              <View className="h-2 w-2 rounded-full bg-slate-300" />
            </View>

            <TouchableOpacity
              onPress={handleNext}
              className="h-14 w-14 items-center justify-center rounded-full bg-blue-600"
            >
              <Text className="text-3xl font-bold text-white">→</Text>
            </TouchableOpacity>
          </View>

        </View>
      )}

      {/* SCREEN 3: RESIDENT */}
      {currentScreen === 2 && (
        <View className="flex-1 items-center justify-between px-6 pt-12 pb-20">

          <View className="mt-10 items-center">
            <View className="mb-8 h-40 w-40 items-center justify-center rounded-full bg-green-100">
              <Text className="text-7xl">🏠</Text>
            </View>

            <Text className="text-center text-3xl font-bold text-slate-900">
              For Residents
            </Text>

            <Text className="mt-4 text-center text-base leading-7 text-slate-500">
              Stay informed about every visitor.
              Receive notifications, view visitor details
              and photographs, and approve or reject
              visitor requests directly from your app.
            </Text>
          </View>

          <View className="w-full">
            <View className="mb-6 flex-row justify-center gap-2">
              <View className="h-2 w-2 rounded-full bg-slate-300" />
              <View className="h-2 w-8 rounded-full bg-blue-600" />
            </View>

            <View className="flex-row items-center justify-between">

              <TouchableOpacity
                onPress={handlePrevious}
                className="rounded-xl border border-slate-300 px-5 py-4"
              >
                <Text className="font-semibold text-slate-700">
                  ← Previous
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleNext}
                className="rounded-xl bg-blue-600 px-7 py-4"
              >
                <Text className="font-bold text-white">
                  Next →
                </Text>
              </TouchableOpacity>

            </View>
          </View>

        </View>
      )}
    </View>
  );
};

export default OnBoardingScreen;
