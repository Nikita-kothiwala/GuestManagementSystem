
import React, { useState, useRef } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';

import { auth, db } from '../firebase/config';

const GuardSignupScreen = ({ navigation }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [guardId, setGuardId] = useState('');
  const [mobile, setMobile] = useState('');

  const nameInput = useRef(null);
  const emailInput = useRef(null);
  const passwordInput = useRef(null);
  const guardIdInput = useRef(null);
  const mobileInput = useRef(null);

  const handleSignup = async () => {
    if (
      !name.trim() ||
      !email.trim() ||
      !password ||
      !guardId.trim() ||
      !mobile.trim()
    ) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    if (mobile.length !== 10) {
      Alert.alert('Error', 'Enter a valid 10-digit mobile number');
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      const user = userCredential.user;

      await setDoc(doc(db, 'guards', user.uid), {
        name: name.trim(),
        email: email.trim(),
        guardId: guardId.trim().toUpperCase(),
        mobile: mobile,
        uid: user.uid,
        role: 'guard',
        createdAt: new Date(),
      });

      Alert.alert('Success', 'Guard registered successfully!');

      navigation.replace('GuardDashboard', {
        guardName: name.trim(),
        guardId: guardId.trim().toUpperCase(),
      });

    } catch (error) {
      console.log('Guard Signup Error:', error);
      Alert.alert('Signup Failed', error.message);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-slate-50"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar backgroundColor="#102A56" barStyle="light-content" />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          flexGrow: 1,
          paddingBottom: 50,
        }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >

        {/* Header */}
        <View className="bg-[#102A56] px-6 pt-16 pb-12">
          <View className="mb-5 h-16 w-16 items-center justify-center rounded-2xl bg-white">
            <Text className="text-4xl">🛡️</Text>
          </View>

          <Text className="text-3xl font-bold text-white">
            Create Account
          </Text>

          <Text className="mt-2 text-base text-blue-200">
            Register as a Security Guard
          </Text>
        </View>

        {/* Signup Form */}
        <View className="-mt-5 flex-1 rounded-t-3xl bg-slate-50 px-6 pt-8">

          <Text className="mb-5 text-xl font-bold text-slate-900">
            Guard Registration
          </Text>

          {/* Full Name */}
          <Text className="mb-2 font-semibold text-slate-700">
            Full Name
          </Text>

          <TextInput
            ref={nameInput}
            placeholder="Enter full name"
            value={name}
            onChangeText={setName}
            returnKeyType="next"
            onSubmitEditing={() => emailInput.current?.focus()}
            className="mb-5 rounded-xl border border-slate-200 bg-white px-4 py-4 text-slate-900"
          />

          {/* Email */}
          <Text className="mb-2 font-semibold text-slate-700">
            Email Address
          </Text>

          <TextInput
            ref={emailInput}
            placeholder="Enter email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="next"
            blurOnSubmit={false}
            onSubmitEditing={() => passwordInput.current?.focus()}
            className="mb-5 rounded-xl border border-slate-200 bg-white px-4 py-4 text-slate-900"
          />

          {/* Password */}
          <Text className="mb-2 font-semibold text-slate-700">
            Password
          </Text>

          <TextInput
            ref={passwordInput}
            placeholder="Create password (minimum 6 characters)"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            returnKeyType="next"
            blurOnSubmit={false}
            onSubmitEditing={() => guardIdInput.current?.focus()}
            className="mb-5 rounded-xl border border-slate-200 bg-white px-4 py-4 text-slate-900"
          />

          {/* Guard ID */}
          <Text className="mb-2 font-semibold text-slate-700">
            Security Guard ID
          </Text>

          <TextInput
            ref={guardIdInput}
            placeholder="Example: SG-101"
            value={guardId}
            onChangeText={setGuardId}
            autoCapitalize="characters"
            returnKeyType="next"
            blurOnSubmit={false}
            onSubmitEditing={() => mobileInput.current?.focus()}
            className="mb-5 rounded-xl border border-slate-200 bg-white px-4 py-4 text-slate-900"
          />

          {/* Mobile */}
          <Text className="mb-2 font-semibold text-slate-700">
            Mobile Number
          </Text>

          <TextInput
            ref={mobileInput}
            placeholder="Enter 10-digit mobile number"
            value={mobile}
            onChangeText={setMobile}
            keyboardType="number-pad"
            maxLength={10}
            className="mb-7 rounded-xl border border-slate-200 bg-white px-4 py-4 text-slate-900"
          />

          {/* Signup Button */}
          <TouchableOpacity
            onPress={handleSignup}
            className="items-center rounded-xl bg-blue-600 py-4"
          >
            <Text className="text-lg font-bold text-white">
              Create Guard Account
            </Text>
          </TouchableOpacity>

          {/* Login */}
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="mt-5 mb-10 items-center"
          >
            <Text className="font-semibold text-blue-600">
              Already have an account? Login
            </Text>
          </TouchableOpacity>

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default GuardSignupScreen;
