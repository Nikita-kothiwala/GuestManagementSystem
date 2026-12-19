
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StatusBar,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';

const LoginScreen = ({ navigation }) => {
  const [role, setRole] = useState('guard');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing Details', 'Please enter email and password.');
      return;
    }

    if (role === 'guard') {
      navigation.replace('GuardDashboard');
    } else {
      navigation.replace('ResidentDashboard');
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar backgroundColor="#102A56" barStyle="light-content" />

      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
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
              onPress={() => setRole('guard')}
              className={`flex-1 items-center rounded-2xl border-2 p-4 ${role === 'guard'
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
              onPress={() => setRole('resident')}
              className={`flex-1 items-center rounded-2xl border-2 p-4 ${role === 'resident'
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
            onChangeText={setEmail}
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
            className="mb-5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-900"
          />

          {/* Password */}
          <Text className="mb-2 text-sm font-semibold text-slate-700">
            Password
          </Text>

          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            secureTextEntry
            className="mb-7 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-900"
          />

          {/* Login Button */}
          <TouchableOpacity
            onPress={handleLogin}
            className="items-center rounded-xl bg-blue-600 py-4"
          >
            <Text className="text-base font-bold text-white">
              Login as {role === 'guard' ? 'Guard' : 'Resident'}
            </Text>
          </TouchableOpacity>

          <View className="mt-5 flex-row justify-center">
            <Text className="text-sm text-slate-500">
              Don't have an account?{' '}
            </Text>

            <Text className="text-sm font-bold text-blue-600">
              Sign Up
            </Text>
          </View>

          <Text className="mt-6 text-center text-xs text-slate-400">
            Secure Visitor Management System
          </Text>

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export default LoginScreen;