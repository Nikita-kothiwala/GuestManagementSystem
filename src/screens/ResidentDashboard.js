
import React, {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StatusBar,
  ActivityIndicator,
  Alert,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { useFocusEffect } from '@react-navigation/native';
import { signOut } from 'firebase/auth';

import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';

import { auth, db } from '../firebase/config';

import {
  registerForPushNotifications,
} from '../utils/notifications';

// Get local date key: YYYY-MM-DD
const getDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

// Convert Firestore timestamp into JavaScript Date
const getVisitorDate = (visitor) => {
  if (!visitor.createdAt) return null;

  if (typeof visitor.createdAt.toDate === 'function') {
    return visitor.createdAt.toDate();
  }

  if (visitor.createdAt instanceof Date) {
    return visitor.createdAt;
  }

  return null;
};

// Format date for display
const formatDate = (date) => {
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

// Create date from YYYY-MM-DD
const dateFromKey = (dateKey) => {
  const [year, month, day] = dateKey.split('-').map(Number);

  return new Date(year, month - 1, day);
};

const ResidentDashboard = ({ navigation, route }) => {
  const [visitors, setVisitors] = useState([]);

  const [activeTab, setActiveTab] = useState('Requests');
  const [loading, setLoading] = useState(true);

  const [historyStartDate, setHistoryStartDate] = useState(null);
  const [selectedDateKey, setSelectedDateKey] = useState(null);

  const [todayKey, setTodayKey] = useState(getDateKey(new Date()));

  // Logged-in resident details
  const residentFlat = route?.params?.flatNumber
    ? route.params.flatNumber.trim().toUpperCase()
    : '';

  const residentName = route?.params?.residentName || 'Resident';

  // Initialize history date separately for each resident
  useEffect(() => {
    let isActive = true;

    const initializeHistory = async () => {
      try {
        const user = auth.currentUser;

        if (!user) {
          console.log('Resident account not found');
          return;
        }

        const storageKey = `residentHistoryStartDate_${user.uid}`;

        let savedDate = await AsyncStorage.getItem(storageKey);

        if (!savedDate) {
          savedDate = getDateKey(new Date());

          await AsyncStorage.setItem(storageKey, savedDate);
        }

        if (isActive) {
          setHistoryStartDate(savedDate);
        }
      } catch (error) {
        console.log('Resident history initialization error:', error);

        if (isActive) {
          setHistoryStartDate(getDateKey(new Date()));
        }
      }
    };

    initializeHistory();

    return () => {
      isActive = false;
    };
  }, []);

  // Register resident device for push notifications
  useEffect(() => {
    const registerDevice = async () => {
      try {
        const user = auth.currentUser;

        if (!user) {
          console.log('Resident not logged in');
          return;
        }

        const pushToken = await registerForPushNotifications();

        if (pushToken) {
          await updateDoc(doc(db, 'residents', user.uid), {
            expoPushToken: pushToken,
            pushTokenUpdatedAt: serverTimestamp(),
          });

          console.log('Push token saved in Firebase successfully!');
        }
      } catch (error) {
        console.log('Error registering push token:', error);
      }
    };

    registerDevice();
  }, []);

  // Convert Base64 photo into image URI
  const getPhotoUri = (photo) => {
    if (!photo || typeof photo !== 'string') {
      return null;
    }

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

  // Listen for real-time visitor updates from Firebase
  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      setTodayKey(getDateKey(new Date()));

      const unsubscribe = onSnapshot(
        collection(db, 'visitors'),

        (querySnapshot) => {
          const visitorData = querySnapshot.docs.map((document) => ({
            ...document.data(),
            id: document.id,
          }));

          setVisitors(visitorData);
          setLoading(false);
        },

        (error) => {
          console.log('Error listening to visitors:', error);
          setLoading(false);
        }
      );

      return () => unsubscribe();
    }, [])
  );

  // Filter visitors according to resident flat
  const flatVisitors = visitors.filter(
    (visitor) =>
      visitor.flat?.trim().toUpperCase() === residentFlat
  );

  // Today's visitors
  const todayVisitors = flatVisitors.filter((visitor) => {
    const visitorDate = getVisitorDate(visitor);

    return (
      visitorDate &&
      getDateKey(visitorDate) === todayKey
    );
  });

  // Today's pending requests only
  const pendingVisitors = todayVisitors.filter(
    (visitor) => visitor.status === 'Pending'
  );

  // Today's completed visitors
  const completedVisitors = todayVisitors.filter(
    (visitor) =>
      visitor.status === 'Approved' ||
      visitor.status === 'Rejected' ||
      visitor.status === 'Checked In' ||
      visitor.status === 'Checked Out'
  );

  // Sort visitors newest first
  const sortVisitors = (list) => {
    return [...list].sort((a, b) => {
      const dateA = getVisitorDate(a)?.getTime() || 0;
      const dateB = getVisitorDate(b)?.getTime() || 0;

      return dateB - dateA;
    });
  };

  const sortedTodayVisitors = sortVisitors(todayVisitors);

  // Calculate available history days from first login
  const getAvailableHistoryDays = () => {
    if (!historyStartDate) return 0;

    const startDate = dateFromKey(historyStartDate);
    const currentDate = dateFromKey(todayKey);

    const elapsedDays = Math.floor(
      (currentDate.getTime() - startDate.getTime()) /
      (1000 * 60 * 60 * 24)
    );

    return Math.min(11, Math.max(1, elapsedDays + 1));
  };

  const availableHistoryDays = getAvailableHistoryDays();

  // Generate available history dates
  const historyDates = Array.from(
    { length: availableHistoryDays },
    (_, index) => {
      const date = dateFromKey(todayKey);

      date.setDate(date.getDate() - index);

      const dateKey = getDateKey(date);

      const dayVisitors = flatVisitors.filter((visitor) => {
        const visitorDate = getVisitorDate(visitor);

        return (
          visitorDate &&
          getDateKey(visitorDate) === dateKey
        );
      });

      return {
        date,
        dateKey,
        visitors: sortVisitors(dayVisitors),
      };
    }
  );

  // Selected date history
  const selectedHistory = historyDates.find(
    (item) => item.dateKey === selectedDateKey
  );

  // Visitors shown in History date details
  const historyDateVisitors = selectedHistory?.visitors || [];

  // Logout
  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigation.replace('Login');
    } catch (error) {
      console.log('Logout error:', error);
      Alert.alert('Error', 'Unable to logout. Please try again.');
    }
  };

  // Open visitor details
  const openVisitorDetails = (visitor) => {
    navigation.navigate('VisitorDetails', {
      visitor: visitor,
      userRole: 'resident',
    });
  };

  // Status styling
  const getStatusStyle = (status) => {
    if (status === 'Approved') {
      return {
        backgroundColor: '#DCFCE7',
        color: '#15803D',
      };
    }

    if (status === 'Rejected') {
      return {
        backgroundColor: '#FEE2E2',
        color: '#DC2626',
      };
    }

    if (status === 'Checked In') {
      return {
        backgroundColor: '#DBEAFE',
        color: '#1D4ED8',
      };
    }

    if (status === 'Checked Out') {
      return {
        backgroundColor: '#F3E8FF',
        color: '#7E22CE',
      };
    }

    return {
      backgroundColor: '#FEF3C7',
      color: '#B45309',
    };
  };

  // Render visitor card
  const renderVisitor = (visitor) => {
    const statusStyle = getStatusStyle(visitor.status);
    const photoUri = getPhotoUri(visitor.photo);

    return (
      <TouchableOpacity
        key={visitor.id}
        activeOpacity={0.8}
        onPress={() => openVisitorDetails(visitor)}
        className="bg-white rounded-2xl p-4 mb-4"
      >
        <View className="flex-row items-center">

          {/* VISITOR PHOTO */}
          {photoUri ? (
            <Image
              source={{ uri: photoUri }}
              className="w-14 h-14 rounded-full bg-slate-200"
              resizeMode="cover"
            />
          ) : (
            <View className="w-14 h-14 rounded-full bg-slate-200 items-center justify-center">
              <Text className="text-2xl">
                👤
              </Text>
            </View>
          )}

          {/* VISITOR INFORMATION */}
          <View className="flex-1 ml-3">

            <Text className="text-slate-800 font-bold text-base">
              {visitor.name}
            </Text>

            <Text className="text-slate-500 text-sm mt-1">
              {visitor.purpose}
            </Text>

            <Text className="text-slate-400 text-xs mt-1">
              {visitor.time}
            </Text>

          </View>

          {/* STATUS */}
          <View
            style={{
              backgroundColor: statusStyle.backgroundColor,
            }}
            className="px-3 py-1 rounded-full"
          >
            <Text
              style={{ color: statusStyle.color }}
              className="text-xs font-bold"
            >
              {visitor.status}
            </Text>
          </View>

        </View>

        <View className="flex-row justify-end mt-3">
          <Text className="text-blue-600 text-xs font-semibold">
            View Details →
          </Text>
        </View>

      </TouchableOpacity>
    );
  };

  if (loading || !historyStartDate) {
    return (
      <View className="flex-1 items-center justify-center bg-slate-50">
        <ActivityIndicator size="large" color="#2563EB" />

        <Text className="mt-3 text-slate-500">
          Loading visitors...
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-slate-50">

      <StatusBar
        backgroundColor="#102A56"
        barStyle="light-content"
      />

      {/* HEADER */}
      <View className="bg-[#102A56] px-5 pt-16 pb-7 rounded-b-3xl">

        <View className="flex-row items-center justify-between">

          <View>
            <Text className="text-blue-200 text-sm">
              Welcome back,
            </Text>

            <Text className="text-white text-2xl font-bold mt-1">
              {residentName}
            </Text>

            <Text className="text-blue-200 text-sm mt-1">
              Resident Dashboard
            </Text>

            <Text className="text-blue-200 text-sm mt-1">
              Flat {residentFlat || 'Not assigned'}
            </Text>
          </View>

          <TouchableOpacity
            onPress={handleLogout}
            className="bg-white/20 px-4 py-2 rounded-xl"
          >
            <Text className="text-white font-semibold">
              Logout
            </Text>
          </TouchableOpacity>

        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        className="flex-1 px-5"
      >

        {/* STATISTICS */}
        <View className="flex-row mt-6">

          <View className="flex-1 bg-white p-4 rounded-2xl mr-2">
            <Text className="text-slate-500 text-xs">
              Pending Today
            </Text>

            <Text className="text-2xl font-bold text-orange-500 mt-2">
              {pendingVisitors.length}
            </Text>
          </View>

          <View className="flex-1 bg-white p-4 rounded-2xl ml-2">
            <Text className="text-slate-500 text-xs">
              Completed Today
            </Text>

            <Text className="text-2xl font-bold text-green-600 mt-2">
              {completedVisitors.length}
            </Text>
          </View>

        </View>

        {/* SECTION TITLE */}
        <Text className="text-xl font-bold text-slate-800 mt-7 mb-4">
          Visitor Management
        </Text>

        {/* TABS */}
        <View className="flex-row bg-slate-200 p-1 rounded-xl mb-5">

          <TouchableOpacity
            onPress={() => {
              setActiveTab('Requests');
              setSelectedDateKey(null);
            }}
            className={`flex-1 py-3 rounded-lg ${
              activeTab === 'Requests' ? 'bg-white' : ''
            }`}
          >
            <Text
              className={`text-center font-semibold ${
                activeTab === 'Requests'
                  ? 'text-blue-700'
                  : 'text-slate-500'
              }`}
            >
              Requests ({pendingVisitors.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              setActiveTab('History');
              setSelectedDateKey(null);
            }}
            className={`flex-1 py-3 rounded-lg ${
              activeTab === 'History' ? 'bg-white' : ''
            }`}
          >
            <Text
              className={`text-center font-semibold ${
                activeTab === 'History'
                  ? 'text-blue-700'
                  : 'text-slate-500'
              }`}
            >
              History
            </Text>
          </TouchableOpacity>

        </View>

        {/* REQUESTS TAB */}
        {activeTab === 'Requests' && (

          <View>

            {pendingVisitors.length === 0 ? (

              <View className="bg-white rounded-2xl p-8 items-center mb-6">

                <Text className="text-4xl mb-3">
                  📭
                </Text>

                <Text className="text-slate-700 font-bold text-lg">
                  No requests found
                </Text>

                <Text className="text-slate-400 text-sm mt-2 text-center">
                  Today's pending visitor requests will appear here.
                </Text>

              </View>

            ) : (

              sortVisitors(pendingVisitors).map(renderVisitor)

            )}

          </View>

        )}

        {/* HISTORY TAB */}
        {activeTab === 'History' && (

          <View>

            {selectedDateKey ? (

              /* SELECTED DATE DETAILS */
              <View>

                <TouchableOpacity
                  onPress={() => setSelectedDateKey(null)}
                  className="mb-5 flex-row items-center"
                >
                  <Text className="mr-2 text-lg font-bold text-blue-600">
                    ←
                  </Text>

                  <Text className="font-semibold text-blue-600">
                    Back to History
                  </Text>
                </TouchableOpacity>

                <Text className="text-xl font-bold text-slate-900">
                  {selectedHistory
                    ? formatDate(selectedHistory.date)
                    : 'Visitor Details'}
                </Text>

                <Text className="mb-5 mt-1 text-sm text-slate-500">
                  {historyDateVisitors.length} visitors
                </Text>

                {historyDateVisitors.length === 0 ? (

                  <View className="rounded-2xl bg-white p-6">
                    <Text className="text-center text-slate-500">
                      No visitors found for this date.
                    </Text>
                  </View>

                ) : (

                  historyDateVisitors.map(renderVisitor)

                )}

              </View>

            ) : (

              /* HISTORY DATE LIST */
              <View>

                <Text className="text-xl font-bold text-slate-900">
                  Visitor History
                </Text>

                <Text className="mb-5 mt-1 text-sm text-slate-500">
                  Showing {availableHistoryDays} of 11 days
                </Text>

                {historyDates.map((item, index) => (

                  <TouchableOpacity
                    key={item.dateKey}
                    onPress={() => setSelectedDateKey(item.dateKey)}
                    className="mb-3 flex-row items-center justify-between rounded-2xl bg-white p-4 shadow-sm"
                  >

                    <View className="flex-1">
                      <Text className="font-bold text-slate-900">
                        {index === 0
                          ? 'Today'
                          : index === 1
                          ? 'Yesterday'
                          : formatDate(item.date)}
                      </Text>

                      <Text className="mt-1 text-xs text-slate-500">
                        {formatDate(item.date)}
                      </Text>
                    </View>

                    <View className="mr-3 rounded-xl bg-blue-50 px-3 py-2">
                      <Text className="font-bold text-blue-700">
                        {item.visitors.length} visitors
                      </Text>
                    </View>

                    <Text className="text-xl text-slate-400">
                      ›
                    </Text>

                  </TouchableOpacity>

                ))}

              </View>

            )}

          </View>

        )}

        <View className="h-8" />

      </ScrollView>

    </View>
  );
};

export default ResidentDashboard;
