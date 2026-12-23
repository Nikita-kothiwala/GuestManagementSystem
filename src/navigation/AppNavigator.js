
import React, { useEffect, useState } from 'react';

import {
  NavigationContainer,
} from '@react-navigation/native';

import {
  createNativeStackNavigator,
} from '@react-navigation/native-stack';

import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  View,
  ActivityIndicator,
} from 'react-native';

import {
  onAuthStateChanged,
  signOut,
} from 'firebase/auth';

import {
  doc,
  getDoc,
} from 'firebase/firestore';

import { auth, db } from '../firebase/config';

import LoginScreen from '../screens/LoginScreen';
import GuardDashboard from '../screens/GuardDashboard';
import ResidentDashboard from '../screens/ResidentDashboard';
import OnBoardingScreen from '../screens/OnBoardingScreen';
import VisitorRegistrationScreen from '../screens/VisitorRegistrationScreen';
import VisitorDetailsScreen from '../screens/VisitorDetailsScreen';
import ResidentSignupScreen from '../screens/ResidentSignupScreen';
import GuardSignupScreen from '../screens/GuardSignupScreen';

const Stack = createNativeStackNavigator();

const linking = {
  prefixes: [
    'http://localhost:8081',
    'http://192.168.1.24:8081',
    'https://guestmanagement.example.com',
  ],
  config: {
    screens: {
      Onboarding: '',
      Login: 'login',
      GuardDashboard: 'guard',
      ResidentDashboard: 'resident',
      VisitorRegistration: 'visitor-registration',
    },
  },
};

export default function AppNavigator() {
  const [initialRoute, setInitialRoute] = useState(null);
  const [initialParams, setInitialParams] = useState({});

  useEffect(() => {
    let unsubscribe;

    const initializeAppNavigation = async () => {
      try {
        const onboardingValue = await AsyncStorage.getItem(
          'hasSeenOnboarding'
        );

        unsubscribe = onAuthStateChanged(auth, async (user) => {
          // No logged-in user
          if (!user) {
            setInitialRoute(
              onboardingValue === 'true' ? 'Login' : 'Onboarding'
            );
            return;
          }

          try {
            // Check Guard account
            const guardDoc = await getDoc(
              doc(db, 'guards', user.uid)
            );

            if (guardDoc.exists()) {
              const guardData = guardDoc.data();

              setInitialParams({
                guardId: guardData.guardId,
                guardName: guardData.name,
              });

              setInitialRoute('GuardDashboard');
              return;
            }

            // Check Resident account
            const residentDoc = await getDoc(
              doc(db, 'residents', user.uid)
            );

            if (residentDoc.exists()) {
              const residentData = residentDoc.data();

              setInitialParams({
                flatNumber: residentData.flatNumber,
                residentName: residentData.name,
              });

              setInitialRoute('ResidentDashboard');
              return;
            }

            // Account exists but profile not found
            await signOut(auth);
            setInitialRoute('Login');

          } catch (error) {
            console.log('User profile fetch error:', error);
            setInitialRoute('Login');
          }
        });

      } catch (error) {
        console.log('App initialization error:', error);
        setInitialRoute('Login');
      }
    };

    initializeAppNavigation();

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  if (!initialRoute) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <NavigationContainer linking={linking}>
      <Stack.Navigator
        initialRouteName={initialRoute}
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen
          name="Onboarding"
          component={OnBoardingScreen}
        />

        <Stack.Screen
          name="Login"
          component={LoginScreen}
        />

        <Stack.Screen
          name="GuardDashboard"
          component={GuardDashboard}
          initialParams={
            initialRoute === 'GuardDashboard' ? initialParams : {}
          }
        />

        <Stack.Screen
          name="ResidentDashboard"
          component={ResidentDashboard}
          initialParams={
            initialRoute === 'ResidentDashboard' ? initialParams : {}
          }
        />

        <Stack.Screen
          name="VisitorRegistration"
          component={VisitorRegistrationScreen}
        />

        <Stack.Screen
          name="VisitorDetails"
          component={VisitorDetailsScreen}
        />

        <Stack.Screen
          name="ResidentSignup"
          component={ResidentSignupScreen}
        />

        <Stack.Screen
          name="GuardSignup"
          component={GuardSignupScreen}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
