
import React, { useState } from 'react';

import { View,Text,TextInput,TouchableOpacity,StatusBar,KeyboardAvoidingView,Platform,ScrollView,
  ActivityIndicator} from 'react-native';

import {
  signInWithEmailAndPassword, signOut,
} from 'firebase/auth';

import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';

const LoginScreen = ({ navigation }) => {
  const [role, setRole] = useState('guard');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
let passwordInput = null;
  const handleLogin = async () => {
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }

    try {
      setLoading(true);

      const userCredential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      const user = userCredential.user;

      const collectionName =
        role === 'guard' ? 'guards' : 'residents';

      const userDoc = await getDoc(
        doc(db, collectionName, user.uid)
      );

      if (!userDoc.exists()) {
        await signOut(auth);

        setError(
          `This account is not registered as a ${role}.`
        );

        return;
      }

      const userData = userDoc.data();

      if (role === 'guard') {
        navigation.replace('GuardDashboard', {
          guardId: userData.guardId,
          guardName: userData.name,
        });
      } else {
        navigation.replace('ResidentDashboard', {
          flatNumber: userData.flatNumber,
          residentName: userData.name,
        });
      }

    } catch (error) {
      console.log('Login Error:', error.code, error.message);

      if (
        error.code === 'auth/invalid-credential' ||
        error.code === 'auth/wrong-password' ||
        error.code === 'auth/user-not-found'
      ) {
        setError('Invalid email or password. Please try again.');
      } else if (error.code === 'auth/invalid-email') {
        setError('Please enter a valid email address.');
      } else if (error.code === 'auth/too-many-requests') {
        setError('Too many attempts. Please try again later.');
      } else {
        setError('Login failed. Please check your details and try again.');
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
  className="flex-1 bg-white"
  behavior={Platform.OS === 'ios' ? 'padding' : undefined}
>
      <StatusBar backgroundColor="#102A56" barStyle="light-content" />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View className="bg-[#102A56] px-6 pb-12 pt-16">
          <View className="mb-5 h-16 w-16 items-center justify-center rounded-2xl bg-white">
            <Text className="text-4xl">🏢</Text>
          </View>

          <Text className="text-3xl font-bold text-white">
            Welcome Back!
          </Text>

          <Text className="mt-2 text-base text-blue-200">
            Login to manage your community visitors.
          </Text>
        </View>

        {/* Login Form */}
        <View className="-mt-5 flex-1 rounded-t-3xl bg-white px-6 pt-8">

          <Text className="mb-5 text-xl font-bold text-slate-900">
            Login to your account
          </Text>

          {/* Role Selection */}
          <Text className="mb-3 text-sm font-semibold text-slate-700">
            Select your role
          </Text>

          <View className="mb-7 flex-row gap-3">

            <TouchableOpacity
              onPress={() => {
                setRole('guard');
                setError('');
              }}
              className={`flex-1 items-center rounded-2xl border-2 p-4 ${
                role === 'guard'
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <Text className="mb-2 text-3xl">🛡️</Text>
              <Text className="font-bold text-slate-800">
                Security Guard
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setRole('resident');
                setError('');
              }}
              className={`flex-1 items-center rounded-2xl border-2 p-4 ${
                role === 'resident'
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <Text className="mb-2 text-3xl">🏠</Text>
              <Text className="font-bold text-slate-800">
                Resident
              </Text>
            </TouchableOpacity>

          </View>

          {/* Email */}
          <Text className="mb-2 text-sm font-semibold text-slate-700">
            Email Address
          </Text>

          <TextInput
            value={email}
            onChangeText={(value) => {
              setEmail(value);
              setError('');
            }}
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="off"
            textContentType="none"
            importantForAutofill="no"
            returnKeyType="next"
            blurOnSubmit={false}
            onSubmitEditing={() => passwordInput?.focus()}
            className={`mb-5 rounded-xl border ${
              error ? 'border-red-400' : 'border-slate-200'
            } bg-slate-50 px-4 py-4 text-slate-900`}
          />

          {/* Password */}
          <Text className="mb-2 text-sm font-semibold text-slate-700">
            Password
          </Text>

          <TextInput
            ref={(ref) => {
              passwordInput = ref;
            }}
            value={password}
            onChangeText={(value) => {
              setPassword(value);
              setError('');
            }}
            placeholder="Enter your password"
            secureTextEntry
            autoCapitalize="none"
            autoComplete="off"
            textContentType="none"
            importantForAutofill="no"
            returnKeyType="done"
            onSubmitEditing={handleLogin}
            className={`mb-7 rounded-xl border ${
              error ? 'border-red-400' : 'border-slate-200'
            } bg-slate-50 px-4 py-4 text-slate-900`}
          />

          {/* Login Button */}
          <TouchableOpacity
            onPress={handleLogin}
            disabled={loading}
            className="items-center rounded-xl bg-blue-600 py-4"
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text className="text-base font-bold text-white">
                Login as {role === 'guard' ? 'Guard' : 'Resident'}
              </Text>
            )}
          </TouchableOpacity>

          {/* Inline Error Message */}
          {error ? (
            <View className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3">
              <Text className="text-center text-sm font-medium text-red-600">
                ⚠️ {error}
              </Text>
            </View>
          ) : null}

          {/* Signup */}
          <TouchableOpacity
            onPress={() => {
              setError('');

              if (role === 'guard') {
                navigation.navigate('GuardSignup');
              } else {
                navigation.navigate('ResidentSignup');
              }
            }}
            className="mt-5 items-center"
          >
            <Text className="font-semibold text-blue-600">
              Don't have an account? Sign Up
            </Text>
          </TouchableOpacity>

          <Text className="mt-6 text-center text-xs text-slate-400">
            Secure Visitor Management System
          </Text>

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default LoginScreen;
