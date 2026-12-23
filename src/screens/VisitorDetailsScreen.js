
import React, { useState } from 'react';

import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Image,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/config';

const VisitorDetailsScreen = ({ route, navigation }) => {
  const [visitor, setVisitor] = useState(route.params.visitor);
  const [updating, setUpdating] = useState(false);

  // User role
  const isResident = route.params?.userRole === 'resident';

  // Convert Base64 or existing image URL into image URI
  const getPhotoUri = (photo) => {
    if (!photo || typeof photo !== 'string') return null;

    if (
      photo.startsWith('data:') ||
      photo.startsWith('http') ||
      photo.startsWith('file:') ||
      photo.startsWith('content:')
    ) {
      return photo;
    }

    return `data:image/jpeg;base64,${photo}`;
  };

  const photoUri = getPhotoUri(visitor.photo);

  // Status styling
  const getStatusStyle = () => {
    if (visitor.status === 'Approved') {
      return {
        container: 'bg-green-100',
        text: 'text-green-700',
      };
    }

    if (visitor.status === 'Rejected') {
      return {
        container: 'bg-red-100',
        text: 'text-red-700',
      };
    }

    if (visitor.status === 'Checked In') {
      return {
        container: 'bg-blue-100',
        text: 'text-blue-700',
      };
    }

    if (visitor.status === 'Checked Out') {
      return {
        container: 'bg-slate-200',
        text: 'text-slate-700',
      };
    }

    return {
      container: 'bg-orange-100',
      text: 'text-orange-700',
    };
  };

  const statusStyle = getStatusStyle();

  // Update visitor status in Firebase
  const updateVisitorStatus = async (newStatus) => {
    if (!visitor.id) {
      Alert.alert('Error', 'Visitor ID not found.');
      return;
    }

    try {
      setUpdating(true);

      const updateData = {
        status: newStatus,
      };

      // Save entry time
      if (newStatus === 'Checked In') {
        updateData.checkInTime = new Date().toISOString();
      }

      // Save exit time
      if (newStatus === 'Checked Out') {
        updateData.checkOutTime = new Date().toISOString();
      }

      await updateDoc(
        doc(db, 'visitors', visitor.id),
        updateData
      );

      setVisitor((previousVisitor) => ({
        ...previousVisitor,
        ...updateData,
      }));

      Alert.alert(
        'Success',
        newStatus === 'Approved'
          ? 'Visitor approved successfully.'
          : newStatus === 'Rejected'
          ? 'Visitor rejected successfully.'
          : newStatus === 'Checked In'
          ? 'Visitor checked in successfully.'
          : 'Visitor checked out successfully.'
      );

    } catch (error) {
      console.log('Visitor status update error:', error);

      Alert.alert(
        'Error',
        'Unable to update visitor status. Please try again.'
      );
    } finally {
      setUpdating(false);
    }
  };

  // Confirm guard action
 const confirmGuardAction = (newStatus) => {
  console.log('Guard action triggered:', newStatus);

  const message =
    newStatus === 'Checked In'
      ? 'Confirm that this visitor has entered the building?'
      : 'Confirm that this visitor has left the building?';

  Alert.alert(
    'Confirm Action',
    message,
    [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Confirm',
        onPress: () => {
          console.log('Confirm pressed:', newStatus);
          updateVisitorStatus(newStatus);
        },
      },
    ]
  );
};

  return (
    <View className="flex-1 bg-slate-50">

      <StatusBar
        backgroundColor="#102A56"
        barStyle="light-content"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      >

        {/* HEADER */}
        <View className="bg-[#102A56] px-6 pb-8 pt-14">

          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text className="text-sm font-semibold text-blue-200">
              ← Back
            </Text>
          </TouchableOpacity>

          <Text className="mt-5 text-2xl font-bold text-white">
            Visitor Details
          </Text>

          <Text className="mt-1 text-sm text-blue-200">
            View visitor information and approval status.
          </Text>

        </View>

        {/* VISITOR PROFILE */}
        <View className="mx-5 -mt-5 items-center rounded-2xl bg-white p-5 shadow-sm">

          {photoUri ? (
            <Image
              source={{ uri: photoUri }}
              className="h-28 w-28 rounded-full bg-slate-200"
              resizeMode="cover"
            />
          ) : (
            <View className="h-28 w-28 items-center justify-center rounded-full bg-blue-100">
              <Text className="text-4xl">👤</Text>
            </View>
          )}

          <Text className="mt-4 text-xl font-bold text-slate-900">
            {visitor.name}
          </Text>

          <Text className="mt-1 text-sm text-slate-500">
            Visitor
          </Text>

          <View className={`mt-4 rounded-lg px-4 py-2 ${statusStyle.container}`}>
            <Text className={`text-sm font-bold ${statusStyle.text}`}>
              {visitor.status}
            </Text>
          </View>

        </View>

        {/* PERSONAL INFORMATION */}
        <View className="mx-5 mt-5 rounded-2xl bg-white p-5 shadow-sm">

          <Text className="mb-5 text-lg font-bold text-slate-900">
            Personal Information
          </Text>

          <View className="mb-4">
            <Text className="text-xs text-slate-400">
              Mobile Number
            </Text>

            <Text className="mt-1 font-semibold text-slate-800">
              {visitor.phone}
            </Text>
          </View>

          <View className="mb-4">
            <Text className="text-xs text-slate-400">
              Flat Number
            </Text>

            <Text className="mt-1 font-semibold text-slate-800">
              {visitor.flat}
            </Text>
          </View>

          <View className="mb-4">
            <Text className="text-xs text-slate-400">
              Resident Name
            </Text>

            <Text className="mt-1 font-semibold text-slate-800">
              {visitor.residentName || 'Not provided'}
            </Text>
          </View>

          <View className="mb-4">
            <Text className="text-xs text-slate-400">
              Purpose of Visit
            </Text>

            <Text className="mt-1 font-semibold text-slate-800">
              {visitor.purpose}
            </Text>
          </View>

          <View>
            <Text className="text-xs text-slate-400">
              Request Time
            </Text>

            <Text className="mt-1 font-semibold text-slate-800">
              {visitor.time}
            </Text>
          </View>

        </View>

        {/* RESIDENT APPROVAL BUTTONS */}
        {isResident && visitor.status === 'Pending' && (

          <View className="mx-5 mt-5 rounded-2xl bg-white p-5 shadow-sm">

            <Text className="text-lg font-bold text-slate-900">
              Visitor Approval
            </Text>

            <Text className="mt-2 text-sm text-slate-500">
              Do you want to allow this visitor to enter your flat?
            </Text>

            <View className="mt-5 flex-row">

              <TouchableOpacity
                disabled={updating}
                onPress={() => updateVisitorStatus('Rejected')}
                className="flex-1 rounded-xl border border-red-200 bg-red-50 py-4 mr-2 items-center"
              >
                <Text className="font-bold text-red-600">
                  Reject
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                disabled={updating}
                onPress={() => updateVisitorStatus('Approved')}
                className="flex-1 rounded-xl bg-green-600 py-4 ml-2 items-center"
              >
                <Text className="font-bold text-white">
                  Approve
                </Text>
              </TouchableOpacity>

            </View>

          </View>

        )}

        {/* GUARD CHECK-IN / CHECK-OUT */}
        {!isResident && (

          <View className="mx-5 mt-5 rounded-2xl bg-white p-5 shadow-sm">

            <Text className="text-lg font-bold text-slate-900">
              Visitor Entry Management
            </Text>

            <Text className="mt-2 text-sm text-slate-500">
              Manage the visitor's building entry and exit.
            </Text>

            {visitor.status === 'Approved' && (

              <TouchableOpacity
                disabled={updating}
                onPress={() => confirmGuardAction('Checked In')}
                className="mt-5 items-center rounded-xl bg-blue-600 py-4"
              >
                <Text className="font-bold text-white">
                  Check In Visitor
                </Text>
              </TouchableOpacity>

            )}

            {visitor.status === 'Checked In' && (

              <TouchableOpacity
                disabled={updating}
                onPress={() => confirmGuardAction('Checked Out')}
                className="mt-5 items-center rounded-xl bg-slate-800 py-4"
              >
                <Text className="font-bold text-white">
                  Check Out Visitor
                </Text>
              </TouchableOpacity>

            )}

            {visitor.status === 'Pending' && (
              <Text className="mt-4 text-sm font-semibold text-orange-600">
                Waiting for resident approval. Entry is not allowed yet.
              </Text>
            )}

            {visitor.status === 'Rejected' && (
              <Text className="mt-4 text-sm font-semibold text-red-600">
                Resident rejected this request. Entry is not allowed.
              </Text>
            )}

            {visitor.status === 'Checked Out' && (
              <Text className="mt-4 text-sm font-semibold text-green-700">
                Visitor has completed the visit and checked out.
              </Text>
            )}

            {updating && (
              <ActivityIndicator
                size="small"
                color="#2563EB"
                className="mt-4"
              />
            )}

          </View>

        )}

        {/* ENTRY / EXIT TIME */}
        {(visitor.checkInTime || visitor.checkOutTime) && (

          <View className="mx-5 mt-5 rounded-2xl bg-white p-5 shadow-sm">

            <Text className="mb-4 text-lg font-bold text-slate-900">
              Visit Timeline
            </Text>

            {visitor.checkInTime && (
              <View className="mb-3">
                <Text className="text-xs text-slate-400">
                  Check-in Time
                </Text>

                <Text className="mt-1 font-semibold text-slate-800">
                  {new Date(visitor.checkInTime).toLocaleString()}
                </Text>
              </View>
            )}

            {visitor.checkOutTime && (
              <View>
                <Text className="text-xs text-slate-400">
                  Check-out Time
                </Text>

                <Text className="mt-1 font-semibold text-slate-800">
                  {new Date(visitor.checkOutTime).toLocaleString()}
                </Text>
              </View>
            )}

          </View>

        )}

        {/* INFORMATION */}
        <View className="mx-5 mt-5 rounded-2xl border border-blue-100 bg-blue-50 p-4">

          <Text className="font-bold text-blue-900">
            Security Information
          </Text>

          <Text className="mt-2 text-sm leading-5 text-blue-700">
            Only approved visitors can enter the building.
            The security guard is responsible for recording
            visitor entry and exit.
          </Text>

        </View>

      </ScrollView>

    </View>
  );
};

export default VisitorDetailsScreen;
