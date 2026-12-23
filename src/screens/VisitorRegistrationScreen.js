
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  StatusBar,
} from 'react-native';

import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

import {
  collection,
  getDocs,
  query,
  where,
} from 'firebase/firestore';

import { db } from '../firebase/config';
import { addVisitor } from '../utils/visitorStorage';

// Google Apps Script Web App URL
const NOTIFICATION_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbzotnwFeTMQcJeXMDQqRWR5NeXheYIAJKS1RJNBmeCFAS19SbEPn0v82XfXOje9SkZ4/exec';

// Find resident and send push notification through Apps Script
const sendResidentNotification = async (visitor) => {
  try {
    const normalizedFlat = visitor.flat.trim().toUpperCase();

    const residentQuery = query(
      collection(db, 'residents'),
      where('flatNumber', '==', normalizedFlat)
    );

    const residentSnapshot = await getDocs(residentQuery);

    const tokens = residentSnapshot.docs
      .map((document) => document.data().expoPushToken)
      .filter(
        (token) =>
          typeof token === 'string' && token.length > 0
      );

    if (tokens.length === 0) {
      console.log('No resident push token found for:', normalizedFlat);
      return false;
    }

    // Send notification request separately for each resident token
    for (const token of tokens) {
      await fetch(NOTIFICATION_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'text/plain',
        },
        body: JSON.stringify({
          token: token,
        }),
      });
    }

    console.log('Notification request submitted to Apps Script');

    return true;

  } catch (error) {
    console.log('Resident notification error:', error);
    return false;
  }
};

const VisitorRegistrationScreen = ({ navigation }) => {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [flatNumber, setFlatNumber] = useState('');
  const [residentName, setResidentName] = useState('');
  const [purpose, setPurpose] = useState('');
  const [photo, setPhoto] = useState(null);

  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Select photo from gallery
  const handleChoosePhoto = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        setMessage('Gallery permission is required.');
        setMessageType('error');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled) {
        setPhoto(result.assets[0].uri);
        setMessage('');
      }
    } catch (error) {
      setMessage('Unable to open gallery. Please try again.');
      setMessageType('error');
    }
  };

  // Capture photo using camera
  const handleTakePhoto = async () => {
    try {
      const permission =
        await ImagePicker.requestCameraPermissionsAsync();

      if (!permission.granted) {
        setMessage('Camera permission is required.');
        setMessageType('error');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled) {
        setPhoto(result.assets[0].uri);
        setMessage('');
      }
    } catch (error) {
      setMessage('Unable to open camera. Please try gallery instead.');
      setMessageType('error');
    }
  };

  // Submit visitor details
  const handleSubmit = async () => {
    if (submitting) return;

    if (
      !name.trim() ||
      !mobile.trim() ||
      !flatNumber.trim() ||
      !residentName.trim() ||
      !purpose.trim()
    ) {
      setMessage('Please fill in all the required fields.');
      setMessageType('error');
      return;
    }

    if (!/^[0-9]{10}$/.test(mobile)) {
      setMessage('Please enter a valid 10-digit mobile number.');
      setMessageType('error');
      return;
    }

    if (!photo) {
      setMessage('Please capture or upload your photograph.');
      setMessageType('error');
      return;
    }

    setSubmitting(true);
    setMessage('');

    try {
      // Compress photo and convert it to Base64
      const compressedImage = await ImageManipulator.manipulateAsync(
        photo,
        [{ resize: { width: 300 } }],
        {
          compress: 0.25,
          format: ImageManipulator.SaveFormat.JPEG,
          base64: true,
        }
      );

      const photoBase64 = compressedImage.base64;

      if (!photoBase64) {
        throw new Error('Photo conversion failed.');
      }

      const newVisitor = {
        id: Date.now().toString(),
        name: name.trim(),
        phone: mobile,
        flat: flatNumber.trim().toUpperCase(),
        residentName: residentName.trim(),
        purpose: purpose.trim(),
        status: 'Pending',
        time: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
        photo: photoBase64,
      };

      // First save visitor in Firestore
      const saved = await addVisitor(newVisitor);

      if (saved) {
        // Then send notification through Apps Script
        const notificationSent =
          await sendResidentNotification(newVisitor);

        setMessage(
          notificationSent
            ? 'Registration successful! Your request is saved and the notification request has been submitted.'
            : 'Registration successful! Your request is saved, but resident notification could not be submitted.'
        );

        setMessageType('success');

        setName('');
        setMobile('');
        setFlatNumber('');
        setResidentName('');
        setPurpose('');
        setPhoto(null);

      } else {
        setMessage('Unable to save registration. Please try again.');
        setMessageType('error');
      }

    } catch (error) {
      console.log('Visitor submission error:', error);
      setMessage('Something went wrong. Please try again.');
      setMessageType('error');

    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View className="flex-1 bg-slate-50">
      <StatusBar
        backgroundColor="#102A56"
        barStyle="light-content"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 35 }}
      >
        {/* HEADER */}
        <View className="bg-[#102A56] px-6 pb-8 pt-12">
          <Text className="text-2xl font-bold text-white">
            Visitor Registration
          </Text>

          <Text className="mt-2 text-sm text-blue-200">
            Please provide your details for visitor entry.
          </Text>
        </View>

        {/* FORM */}
        <View className="mx-5 mt-5 rounded-2xl bg-white p-5">
          <Text className="mb-5 text-lg font-bold text-slate-900">
            Personal Information
          </Text>

          {/* FULL NAME */}
          <Text className="mb-2 text-sm font-semibold text-slate-700">
            Full Name *
          </Text>

          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Enter your full name"
            className="mb-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4"
          />

          {/* MOBILE */}
          <Text className="mb-2 text-sm font-semibold text-slate-700">
            Mobile Number *
          </Text>

          <TextInput
            value={mobile}
            onChangeText={(value) =>
              setMobile(value.replace(/[^0-9]/g, '').slice(0, 10))
            }
            placeholder="Enter 10-digit mobile number"
            keyboardType="phone-pad"
            maxLength={10}
            className="mb-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4"
          />

          {/* FLAT NUMBER */}
          <Text className="mb-2 text-sm font-semibold text-slate-700">
            Flat Number *
          </Text>

          <TextInput
            value={flatNumber}
            onChangeText={setFlatNumber}
            placeholder="Example: A-204"
            autoCapitalize="characters"
            className="mb-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4"
          />

          {/* RESIDENT NAME */}
          <Text className="mb-2 text-sm font-semibold text-slate-700">
            Resident Name *
          </Text>

          <TextInput
            value={residentName}
            onChangeText={setResidentName}
            placeholder="Enter resident's name"
            className="mb-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4"
          />

          {/* PURPOSE */}
          <Text className="mb-2 text-sm font-semibold text-slate-700">
            Purpose of Visit *
          </Text>

          <TextInput
            value={purpose}
            onChangeText={setPurpose}
            placeholder="Example: Personal visit, Delivery"
            className="mb-5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4"
          />

          {/* PHOTO */}
          <Text className="mb-3 text-sm font-semibold text-slate-700">
            Visitor Photograph *
          </Text>

          {photo && (
            <View className="mb-4 items-center">
              <Image
                source={{ uri: photo }}
                className="h-32 w-32 rounded-2xl"
              />

              <Text className="mt-2 text-xs text-green-600">
                Photo selected successfully
              </Text>
            </View>
          )}

          <View className="flex-row gap-3">
            <TouchableOpacity
              onPress={handleTakePhoto}
              className="flex-1 items-center rounded-xl border border-blue-200 bg-blue-50 py-4"
            >
              <Text className="text-2xl">📷</Text>
              <Text className="mt-2 text-sm font-semibold text-blue-700">
                Take Photo
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleChoosePhoto}
              className="flex-1 items-center rounded-xl border border-blue-200 bg-blue-50 py-4"
            >
              <Text className="text-2xl">🖼️</Text>
              <Text className="mt-2 text-sm font-semibold text-blue-700">
                Gallery
              </Text>
            </TouchableOpacity>
          </View>

          {/* MESSAGE */}
          {message !== '' && (
            <View
              className={`mt-4 rounded-xl p-3 ${
                messageType === 'success'
                  ? 'bg-green-50'
                  : 'bg-red-50'
              }`}
            >
              <Text
                className={`text-sm ${
                  messageType === 'success'
                    ? 'text-green-700'
                    : 'text-red-700'
                }`}
              >
                {message}
              </Text>
            </View>
          )}

          {/* SUBMIT */}
          <TouchableOpacity
            onPress={handleSubmit}
            disabled={submitting}
            className={`mt-5 items-center rounded-xl py-4 ${
              submitting ? 'bg-blue-300' : 'bg-blue-600'
            }`}
          >
            <Text className="font-bold text-white">
              {submitting ? 'Submitting...' : 'Submit Registration'}
            </Text>
          </TouchableOpacity>

          <Text className="mt-4 text-center text-xs text-slate-400">
            Your details will be shared with the concerned resident
            for visitor approval.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default VisitorRegistrationScreen;
