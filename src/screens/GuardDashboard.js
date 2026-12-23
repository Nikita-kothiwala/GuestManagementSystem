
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
  StatusBar,
  ActivityIndicator,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { useFocusEffect } from '@react-navigation/native';

import QRCode from 'react-native-qrcode-svg';

import { collection, onSnapshot } from 'firebase/firestore';
import { signOut } from 'firebase/auth';

import { db, auth } from '../firebase/config';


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

// Format date as YYYY-MM-DD using local timezone
const getDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

// Format date for display
const formatDate = (date) => {
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

// Get status badge colors
const getStatusStyle = (status) => {
  switch (status) {
    case 'Approved':
      return {
        background: 'bg-green-100',
        text: 'text-green-700',
      };

    case 'Rejected':
      return {
        background: 'bg-red-100',
        text: 'text-red-700',
      };

    case 'Checked In':
      return {
        background: 'bg-blue-100',
        text: 'text-blue-700',
      };

    case 'Checked Out':
      return {
        background: 'bg-purple-100',
        text: 'text-purple-700',
      };

    default:
      return {
        background: 'bg-orange-100',
        text: 'text-orange-700',
      };
  }
};

const GuardDashboard = ({ navigation, route }) => {
  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedDateKey, setSelectedDateKey] = useState(null);

 
  const [historyStartDate, setHistoryStartDate] = useState(null);

  
  const [todayKey, setTodayKey] = useState(getDateKey(new Date()));

 
  useEffect(() => {
    let isActive = true;

    const initializeHistory = async () => {
      try {
        let savedDate = await AsyncStorage.getItem(
          'guardHistoryStartDate'
        );

        if (!savedDate) {
          savedDate = getDateKey(new Date());

          await AsyncStorage.setItem(
            'guardHistoryStartDate',
            savedDate
          );
        }

        if (isActive) {
          setHistoryStartDate(savedDate);
        }
      } catch (error) {
        console.log('History initialization error:', error);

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

  // Today's date
  const today = new Date();

  // Today's visitors only
  const todayVisitors = visitors.filter((visitor) => {
    const visitorDate = getVisitorDate(visitor);

    return (
      visitorDate &&
      getDateKey(visitorDate) === todayKey
    );
  });

  // Today's statistics
  const approvedCount = todayVisitors.filter(
    (visitor) => visitor.status === 'Approved'
  ).length;

  const pendingCount = todayVisitors.filter(
    (visitor) => visitor.status === 'Pending'
  ).length;

  const rejectedCount = todayVisitors.filter(
    (visitor) => visitor.status === 'Rejected'
  ).length;

  // Sort visitors newest first
  const sortVisitors = (list) => {
    return [...list].sort((a, b) => {
      const dateA = getVisitorDate(a)?.getTime() || 0;
      const dateB = getVisitorDate(b)?.getTime() || 0;

      return dateB - dateA;
    });
  };

  const sortedTodayVisitors = sortVisitors(todayVisitors);

  // Calculate available history days
  const getAvailableHistoryDays = () => {
    if (!historyStartDate) return 0;

    const [startYear, startMonth, startDay] =
      historyStartDate.split('-').map(Number);

    const [todayYear, todayMonth, todayDay] =
      todayKey.split('-').map(Number);

    const startUTC = Date.UTC(
      startYear,
      startMonth - 1,
      startDay
    );

    const todayUTC = Date.UTC(
      todayYear,
      todayMonth - 1,
      todayDay
    );

    const elapsedDays = Math.floor(
      (todayUTC - startUTC) / (1000 * 60 * 60 * 24)
    );

    return Math.min(11, Math.max(1, elapsedDays + 1));
  };

  const availableHistoryDays = getAvailableHistoryDays();


  const historyDates = Array.from(
    { length: availableHistoryDays },
    (_, index) => {
      const date = new Date();

      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - index);

      const dateKey = getDateKey(date);

      const dayVisitors = visitors.filter((visitor) => {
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


  const selectedHistory = historyDates.find(
    (item) => item.dateKey === selectedDateKey
  );


  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigation.replace('Login');
    } catch (error) {
      console.log('Logout error:', error);
    }
  };

  // Open visitor details
  const handleVisitorPress = (visitor) => {
    navigation.navigate('VisitorDetails', {
      visitor: visitor,
    });
  };

  // Visitor card
  const renderVisitor = (visitor) => {
    const statusStyle = getStatusStyle(visitor.status);

    return (
      <TouchableOpacity
        key={visitor.id}
        onPress={() => handleVisitorPress(visitor)}
        className="mb-3 flex-row items-center justify-between rounded-2xl bg-white p-4 shadow-sm"
      >
        <View className="flex-1 pr-3">
          <Text className="font-bold text-slate-900">
            {visitor.name}
          </Text>

          <Text className="mt-1 text-xs text-slate-500">
            Flat {visitor.flat} · {visitor.purpose}
          </Text>

          <Text className="mt-1 text-xs text-slate-400">
            {visitor.phone}
          </Text>
        </View>

        <View
          className={`rounded-lg px-3 py-2 ${statusStyle.background}`}
        >
          <Text
            className={`text-xs font-bold ${statusStyle.text}`}
          >
            {visitor.status}
          </Text>
        </View>
      </TouchableOpacity>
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
        <View className="bg-[#102A56] px-6 pb-10 pt-16 rounded-b-3xl">
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-sm text-blue-200">
                Welcome back,
              </Text>

              <Text className="mt-1 text-2xl font-bold text-white">
                {route?.params?.guardName || 'Security Guard'}
              </Text>

              <Text className="mt-1 text-xs text-blue-200">
                Manage your visitor entries
              </Text>
            </View>

            <TouchableOpacity
              onPress={handleLogout}
              className="rounded-xl bg-white/15 p-3"
            >
              <Text className="text-sm font-semibold text-white">
                Logout
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* TABS */}
        <View className="-mt-5 mx-5 flex-row rounded-2xl bg-white p-1.5 shadow-sm">

          <TouchableOpacity
            onPress={() => {
              setActiveTab('dashboard');
              setSelectedDateKey(null);
            }}
            className={`flex-1 items-center rounded-xl py-3 ${
              activeTab === 'dashboard'
                ? 'bg-blue-600'
                : 'bg-white'
            }`}
          >
            <Text
              className={`font-bold ${
                activeTab === 'dashboard'
                  ? 'text-white'
                  : 'text-slate-600'
              }`}
            >
              Dashboard
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              setActiveTab('history');
              setSelectedDateKey(null);
            }}
            className={`flex-1 items-center rounded-xl py-3 ${
              activeTab === 'history'
                ? 'bg-blue-600'
                : 'bg-white'
            }`}
          >
            <Text
              className={`font-bold ${
                activeTab === 'history'
                  ? 'text-white'
                  : 'text-slate-600'
              }`}
            >
              History
            </Text>
          </TouchableOpacity>

        </View>

        {loading ? (
          <View className="mt-10">
            <ActivityIndicator size="large" color="#2563EB" />
          </View>
        ) : (

          <>
            {/* DASHBOARD TAB */}
            {activeTab === 'dashboard' && (
              <View>

                {/* STATISTICS */}
                <View className="mt-6 px-5">
                  <Text className="mb-3 text-lg font-bold text-slate-900">
                    Today's Overview
                  </Text>

                  <View className="flex-row gap-3">
                    <View className="flex-1 rounded-2xl bg-white p-4 shadow-sm">
                      <Text className="text-xs text-slate-500">
                        Total Visitors
                      </Text>

                      <Text className="mt-2 text-3xl font-bold text-blue-600">
                        {todayVisitors.length}
                      </Text>
                    </View>

                    <View className="flex-1 rounded-2xl bg-white p-4 shadow-sm">
                      <Text className="text-xs text-slate-500">
                        Approved
                      </Text>

                      <Text className="mt-2 text-3xl font-bold text-green-600">
                        {approvedCount}
                      </Text>
                    </View>
                  </View>

                  <View className="mt-3 flex-row gap-3">
                    <View className="flex-1 rounded-2xl bg-white p-4 shadow-sm">
                      <Text className="text-xs text-slate-500">
                        Pending
                      </Text>

                      <Text className="mt-2 text-3xl font-bold text-orange-500">
                        {pendingCount}
                      </Text>
                    </View>

                    <View className="flex-1 rounded-2xl bg-white p-4 shadow-sm">
                      <Text className="text-xs text-slate-500">
                        Rejected
                      </Text>

                      <Text className="mt-2 text-3xl font-bold text-red-600">
                        {rejectedCount}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* QR CODE */}
                <View className="mx-5 mt-6 rounded-2xl bg-white p-5 shadow-sm">
                  <Text className="text-xl font-bold text-slate-900">
                    Visitor Registration
                  </Text>

                  <Text className="mt-1 text-sm text-slate-500">
                    Ask visitors to scan this QR code.
                  </Text>

                  <View className="my-5 items-center">
                    <View className="rounded-2xl border border-slate-100 bg-white p-4">
                      <QRCode
                        value="https://guest-management-system-phi.vercel.app/visitor-registration"
                        size={180}
                        color="#102A56"
                        backgroundColor="#FFFFFF"
                      />
                    </View>

                    <Text className="mt-3 text-xs text-slate-400">
                      Scan to register as a visitor
                    </Text>
                  </View>

                  <View className="rounded-xl bg-blue-50 p-3">
                    <Text className="text-center text-xs leading-5 text-blue-700">
                      Visitors can scan the QR code and submit
                      their details for resident approval.
                    </Text>
                  </View>
                </View>

                {/* TODAY'S VISITORS */}
                <View className="mx-5 mt-6">
                  <Text className="mb-4 text-xl font-bold text-slate-900">
                    Today's Visitors
                  </Text>

                  {sortedTodayVisitors.length === 0 ? (
                    <View className="rounded-2xl bg-white p-6">
                      <Text className="text-center text-slate-500">
                        No visitors registered today.
                      </Text>
                    </View>
                  ) : (
                    sortedTodayVisitors.map(renderVisitor)
                  )}
                </View>

              </View>
            )}

            {/* HISTORY TAB */}
            {activeTab === 'history' && (
              <View className="mx-5 mt-6">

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
                      {selectedHistory?.visitors.length || 0} visitors
                    </Text>

                    {!selectedHistory ||
                    selectedHistory.visitors.length === 0 ? (
                      <View className="rounded-2xl bg-white p-6">
                        <Text className="text-center text-slate-500">
                          No visitors found for this date.
                        </Text>
                      </View>
                    ) : (
                      selectedHistory.visitors.map(renderVisitor)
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

          </>
        )}

      </ScrollView>
    </View>
  );
};

export default GuardDashboard;
