import { useContext, useEffect, useState } from 'react';
import { DataContext } from './contextInstances';
import { INITIAL_BOOKINGS } from '../data/bookingsData';
import { INITIAL_NOTIFICATIONS, INITIAL_REFUNDS } from '../data/notificationsData';
import { INITIAL_SCHEDULES } from '../data/schedulesData';
import { INITIAL_STOPS } from '../data/stopsData';
import { INITIAL_USERS } from '../data/usersData';
import { apiDelete, apiGet, apiPost, apiPut } from '../services/api';
import {
  STORAGE_KEYS,
  loadFromStorage,
  saveToStorage,
} from '../services/storageService';

// Convert backend route record into the shape used by the frontend UI
function mapBackendRoute(route) {
  const distanceNumber = parseInt(String(route.distance || '0'), 10) || 0;
  const isActive = (route.status || 'active').toLowerCase() === 'active';

  return {
    id: route.id,
    source: route.source,
    destination: route.destination,
    from: route.source,
    to: route.destination,
    distance: route.distance || `${distanceNumber} km`,
    distanceKm: distanceNumber,
    estimatedDuration: route.estimatedDuration || '6h 00m',
    duration: route.estimatedDuration || '6h 00m',
    boardingPoints: Array.isArray(route.boardingPoints) ? route.boardingPoints : [],
    droppingPoints: Array.isArray(route.droppingPoints) ? route.droppingPoints : [],
    status: isActive ? 'Active' : 'Inactive',
  };
}

// Convert backend bus record (joined with its route) into the shape used by the frontend UI
function mapBackendBus(bus, routesList) {
  const matchedRoute = (routesList || []).find(function (r) {
    return r.id === bus.routeId;
  });

  const fromCity = matchedRoute ? matchedRoute.source : bus.from || '';
  const toCity = matchedRoute ? matchedRoute.destination : bus.to || '';
  const typeLower = (bus.busType || '').toLowerCase();
  const isActive = (bus.status || 'active').toLowerCase() === 'active';

  const rawBoarding = matchedRoute && Array.isArray(matchedRoute.boardingPoints)
    ? matchedRoute.boardingPoints
    : [fromCity ? `${fromCity} Central` : 'Main Terminal'];

  const rawDropping = matchedRoute && Array.isArray(matchedRoute.droppingPoints)
    ? matchedRoute.droppingPoints
    : [toCity ? `${toCity} Central` : 'Main Terminal'];

  return {
    id: bus.id,
    routeId: bus.routeId,
    busName: bus.busName || bus.operator || '',
    operatorName: bus.operator || bus.busName || '',
    busNumber: bus.busNumber || '',
    busType: bus.busType || 'AC Sleeper',
    isAC: !typeLower.includes('non-ac'),
    seatCategory:
      typeLower.includes('seater') || typeLower.includes('semi')
        ? 'Seater'
        : 'Sleeper',
    from: fromCity,
    to: toCity,
    departureTime: bus.departureTime || '21:00',
    arrivalTime: bus.arrivalTime || '05:00',
    duration: bus.duration || '8h 00m',
    price: Number(bus.price) || 0,
    totalSeats: Number(bus.totalSeats) || 30,
    availableSeats:
      bus.availableSeats !== undefined
        ? Number(bus.availableSeats)
        : Number(bus.totalSeats) || 30,
    rating: bus.rating || 4.6,
    reviewCount: bus.reviewCount || 120,
    bookedSeats: Array.isArray(bus.bookedSeats) ? bus.bookedSeats : [],
    ladiesSeats: Array.isArray(bus.ladiesSeats) ? bus.ladiesSeats : ['L4', 'U4'],
    amenities: Array.isArray(bus.amenities) ? bus.amenities : [],
    boardingPoints: rawBoarding.map(function (pointName) {
      return typeof pointName === 'string'
        ? { name: pointName, time: bus.departureTime || '21:00', landmark: `${pointName} Boarding Point` }
        : pointName;
    }),
    droppingPoints: rawDropping.map(function (pointName) {
      return typeof pointName === 'string'
        ? { name: pointName, time: bus.arrivalTime || '05:00', landmark: `${pointName} Dropping Point` }
        : pointName;
    }),
    status: isActive ? 'Active' : 'Inactive',
  };
}

/**
 * DataProvider connected to Express backend for Buses & Routes (/api/buses, /api/routes),
 * while keeping features without backend APIs (stops, schedules, bookings, notifications, refunds)
 * in localStorage temporarily.
 */
export function DataProvider({ children }) {
  const [rawRoutes, setRawRoutes] = useState([]);
  const [rawBuses, setRawBuses] = useState([]);
  const [isDataLoading, setIsDataLoading] = useState(true);
  const [dataError, setDataError] = useState('');

  const [stops, setStops] = useState(function () {
    return loadFromStorage(STORAGE_KEYS.STOPS, INITIAL_STOPS);
  });

  const [schedules, setSchedules] = useState(function () {
    return loadFromStorage(STORAGE_KEYS.SCHEDULES, INITIAL_SCHEDULES);
  });

  const [bookings, setBookings] = useState(function () {
    return loadFromStorage(STORAGE_KEYS.BOOKINGS, INITIAL_BOOKINGS);
  });

  const [users, setUsers] = useState(function () {
    return loadFromStorage(STORAGE_KEYS.USERS, INITIAL_USERS);
  });

  const [notifications, setNotifications] = useState(function () {
    return loadFromStorage(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
  });

  const [refunds, setRefunds] = useState(INITIAL_REFUNDS);

  // Fetch routes and buses from the backend API
  async function refreshBusesAndRoutes() {
    setIsDataLoading(true);
    setDataError('');
    try {
      const [routesRes, busesRes] = await Promise.all([
        apiGet('/routes'),
        apiGet('/buses'),
      ]);
      setRawRoutes(Array.isArray(routesRes.routes) ? routesRes.routes : []);
      setRawBuses(Array.isArray(busesRes.buses) ? busesRes.buses : []);
    } catch (error) {
      setDataError(error.message || 'Failed to load buses and routes from server.');
    } finally {
      setIsDataLoading(false);
    }
  }

  useEffect(function () {
    refreshBusesAndRoutes();
  }, []);

  const routes = rawRoutes.map(mapBackendRoute);
  const buses = rawBuses.map(function (bus) {
    return mapBackendBus(bus, rawRoutes);
  });

  useEffect(
    function () {
      saveToStorage(STORAGE_KEYS.STOPS, stops);
    },
    [stops]
  );

  useEffect(
    function () {
      saveToStorage(STORAGE_KEYS.SCHEDULES, schedules);
    },
    [schedules]
  );

  useEffect(
    function () {
      saveToStorage(STORAGE_KEYS.BOOKINGS, bookings);
    },
    [bookings]
  );

  useEffect(
    function () {
      saveToStorage(STORAGE_KEYS.NOTIFICATIONS, notifications);
    },
    [notifications]
  );

  // Bus CRUD (Connected to /api/buses)
  async function addBus(busInput) {
    try {
      const matchedRoute = rawRoutes.find(function (r) {
        return (
          r.source.toLowerCase() === (busInput.from || '').trim().toLowerCase() &&
          r.destination.toLowerCase() === (busInput.to || '').trim().toLowerCase()
        );
      });

      const targetRouteId = busInput.routeId || (matchedRoute && matchedRoute.id);
      if (!targetRouteId) {
        return {
          success: false,
          error: `No route found for ${busInput.from} → ${busInput.to}. Please create the route first in Manage Routes.`,
        };
      }

      const data = await apiPost('/buses', {
        busNumber: busInput.busNumber,
        busName: busInput.busName || `${busInput.operatorName} Coach`,
        busType: busInput.busType,
        operator: busInput.operatorName,
        routeId: targetRouteId,
        departureTime: busInput.departureTime,
        arrivalTime: busInput.arrivalTime,
        duration: busInput.duration || '7h 30m',
        price: Number(busInput.price),
        totalSeats: Number(busInput.totalSeats),
        availableSeats:
          busInput.availableSeats !== undefined
            ? Number(busInput.availableSeats)
            : Number(busInput.totalSeats),
        amenities: busInput.amenities || [],
        status: (busInput.status || 'Active').toLowerCase(),
      });

      setRawBuses(function (prev) {
        return [data.bus, ...prev];
      });
      return { success: true, bus: mapBackendBus(data.bus, rawRoutes) };
    } catch (error) {
      return { success: false, error: error.message || 'Failed to add bus.' };
    }
  }

  async function updateBus(busId, updatedFields) {
    try {
      const existing = rawBuses.find(function (b) {
        return b.id === busId;
      });
      let targetRouteId = updatedFields.routeId || (existing && existing.routeId);

      if (updatedFields.from && updatedFields.to) {
        const matchedRoute = rawRoutes.find(function (r) {
          return (
            r.source.toLowerCase() === updatedFields.from.trim().toLowerCase() &&
            r.destination.toLowerCase() === updatedFields.to.trim().toLowerCase()
          );
        });
        if (!matchedRoute) {
          return {
            success: false,
            error: `No route found for ${updatedFields.from} → ${updatedFields.to}. Please create the route first.`,
          };
        }
        targetRouteId = matchedRoute.id;
      }

      const payload = {};
      if (updatedFields.busNumber !== undefined) payload.busNumber = updatedFields.busNumber;
      if (updatedFields.busName !== undefined) payload.busName = updatedFields.busName;
      if (updatedFields.operatorName !== undefined) payload.operator = updatedFields.operatorName;
      if (updatedFields.busType !== undefined) payload.busType = updatedFields.busType;
      if (targetRouteId) payload.routeId = targetRouteId;
      if (updatedFields.departureTime !== undefined) payload.departureTime = updatedFields.departureTime;
      if (updatedFields.arrivalTime !== undefined) payload.arrivalTime = updatedFields.arrivalTime;
      if (updatedFields.duration !== undefined) payload.duration = updatedFields.duration;
      if (updatedFields.price !== undefined) payload.price = Number(updatedFields.price);
      if (updatedFields.totalSeats !== undefined) payload.totalSeats = Number(updatedFields.totalSeats);
      if (updatedFields.availableSeats !== undefined) payload.availableSeats = Number(updatedFields.availableSeats);
      if (updatedFields.amenities !== undefined) payload.amenities = updatedFields.amenities;
      if (updatedFields.status !== undefined) payload.status = String(updatedFields.status).toLowerCase();

      const data = await apiPut(`/buses/${busId}`, payload);
      setRawBuses(function (prev) {
        return prev.map(function (b) {
          return b.id === busId ? data.bus : b;
        });
      });
      return { success: true, bus: mapBackendBus(data.bus, rawRoutes) };
    } catch (error) {
      return { success: false, error: error.message || 'Failed to update bus.' };
    }
  }

  async function deleteBus(busId) {
    try {
      await apiDelete(`/buses/${busId}`);
      setRawBuses(function (prev) {
        return prev.filter(function (b) {
          return b.id !== busId;
        });
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message || 'Failed to delete bus.' };
    }
  }

  // Stop CRUD (Frontend-only)
  function addStop(stopInput) {
    const newStop = {
      ...stopInput,
      id: `STP-${String(stops.length + 1).padStart(2, '0')}`,
      status: stopInput.status || 'Active',
    };
    setStops(function (prev) {
      return [newStop, ...prev];
    });
    return newStop;
  }

  function updateStop(stopId, updatedFields) {
    setStops(function (prev) {
      return prev.map(function (stop) {
        return stop.id === stopId ? { ...stop, ...updatedFields } : stop;
      });
    });
  }

  function deleteStop(stopId) {
    setStops(function (prev) {
      return prev.filter(function (stop) {
        return stop.id !== stopId;
      });
    });
  }

  // Route CRUD (Connected to /api/routes)
  async function addRoute(routeInput) {
    try {
      const data = await apiPost('/routes', {
        source: routeInput.from,
        destination: routeInput.to,
        distance: `${routeInput.distanceKm || 350} km`,
        estimatedDuration: routeInput.duration || '6h 30m',
        boardingPoints: routeInput.boardingPoints || [],
        droppingPoints: routeInput.droppingPoints || [],
        status: (routeInput.status || 'Active').toLowerCase(),
      });
      setRawRoutes(function (prev) {
        return [data.route, ...prev];
      });
      return { success: true, route: mapBackendRoute(data.route) };
    } catch (error) {
      return { success: false, error: error.message || 'Failed to add route.' };
    }
  }

  async function updateRoute(routeId, updatedFields) {
    try {
      const payload = {};
      if (updatedFields.from !== undefined) payload.source = updatedFields.from;
      if (updatedFields.to !== undefined) payload.destination = updatedFields.to;
      if (updatedFields.distanceKm !== undefined) payload.distance = `${updatedFields.distanceKm} km`;
      if (updatedFields.duration !== undefined) payload.estimatedDuration = updatedFields.duration;
      if (updatedFields.boardingPoints !== undefined) payload.boardingPoints = updatedFields.boardingPoints;
      if (updatedFields.droppingPoints !== undefined) payload.droppingPoints = updatedFields.droppingPoints;
      if (updatedFields.status !== undefined) payload.status = String(updatedFields.status).toLowerCase();

      const data = await apiPut(`/routes/${routeId}`, payload);
      setRawRoutes(function (prev) {
        return prev.map(function (r) {
          return r.id === routeId ? data.route : r;
        });
      });
      return { success: true, route: mapBackendRoute(data.route) };
    } catch (error) {
      return { success: false, error: error.message || 'Failed to update route.' };
    }
  }

  async function deleteRoute(routeId) {
    try {
      await apiDelete(`/routes/${routeId}`);
      setRawRoutes(function (prev) {
        return prev.filter(function (r) {
          return r.id !== routeId;
        });
      });
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message || 'Failed to delete route.' };
    }
  }

  // Schedule CRUD (Frontend-only)
  function addSchedule(scheduleInput) {
    const newSchedule = {
      ...scheduleInput,
      id: `SCH-${Math.floor(100 + Math.random() * 900)}`,
      status: scheduleInput.status || 'Active',
    };
    setSchedules(function (prev) {
      return [newSchedule, ...prev];
    });
    return newSchedule;
  }

  function updateSchedule(scheduleId, updatedFields) {
    setSchedules(function (prev) {
      return prev.map(function (item) {
        return item.id === scheduleId ? { ...item, ...updatedFields } : item;
      });
    });
  }

  function deleteSchedule(scheduleId) {
    setSchedules(function (prev) {
      return prev.filter(function (item) {
        return item.id !== scheduleId;
      });
    });
  }

  // Booking & Seat helpers (Frontend-only until booking APIs exist)
  function releaseSeatsForBooking(booking) {
    if (!booking || !booking.busId || !booking.seats) {
      return;
    }

    setRawBuses(function (prev) {
      return prev.map(function (bus) {
        if (bus.id !== booking.busId) return bus;
        const remaining = (bus.bookedSeats || []).filter(function (seatNum) {
          return !booking.seats.includes(seatNum);
        });
        return { ...bus, bookedSeats: remaining };
      });
    });
  }

  function addBooking(bookingData) {
    setBookings(function (prev) {
      return [bookingData, ...prev];
    });

    if (bookingData.busId && bookingData.seats) {
      setRawBuses(function (prev) {
        return prev.map(function (bus) {
          if (bus.id !== bookingData.busId) return bus;
          const nextSeats = [...(bus.bookedSeats || [])];
          bookingData.seats.forEach(function (seatNum) {
            if (!nextSeats.includes(seatNum)) {
              nextSeats.push(seatNum);
            }
          });
          return { ...bus, bookedSeats: nextSeats };
        });
      });
    }

    setNotifications(function (prev) {
      return [
        {
          id: `notif-${Date.now()}`,
          title: `Booking Confirmed — ${bookingData.id}`,
          message: `Your ${bookingData.from} → ${bookingData.to} trip on ${bookingData.journeyDate} is confirmed.`,
          category: 'Booking',
          timeAgo: 'Just now',
          isRead: false,
          relatedBookingId: bookingData.id,
        },
        ...prev,
      ];
    });
  }

  function cancelBooking(bookingId, reason = 'Cancelled by passenger') {
    const targetBooking = bookings.find(function (b) {
      return b.id === bookingId;
    });

    setBookings(function (prev) {
      return prev.map(function (booking) {
        if (booking.id === bookingId) {
          return { ...booking, status: 'Cancelled', cancellationReason: reason };
        }
        return booking;
      });
    });

    releaseSeatsForBooking(targetBooking);

    if (targetBooking) {
      const refundFee = Math.round((targetBooking.totalFare || 0) * 0.1);
      const refundAmount = Math.max(0, (targetBooking.totalFare || 0) - refundFee);
      setRefunds(function (prev) {
        return [
          {
            id: `RF-2026-${Math.floor(1000 + Math.random() * 9000)}`,
            bookingId: targetBooking.id,
            route: `${targetBooking.from} → ${targetBooking.to}`,
            travelDate: targetBooking.journeyDate,
            paidAmount: targetBooking.totalFare,
            cancellationFee: refundFee,
            refundAmount,
            paymentMethod: targetBooking.paymentMethod || 'Original Payment Method',
            status: 'Initiated',
            currentStep: 2,
            initiatedDate: new Date().toISOString().slice(0, 10),
            expectedDate: 'Within 3–5 business days',
          },
          ...prev,
        ];
      });
    }
  }

  function updateBookingStatus(bookingId, newStatus) {
    const targetBooking = bookings.find(function (b) {
      return b.id === bookingId;
    });

    setBookings(function (prev) {
      return prev.map(function (booking) {
        return booking.id === bookingId ? { ...booking, status: newStatus } : booking;
      });
    });

    if (newStatus === 'Cancelled') {
      releaseSeatsForBooking(targetBooking);
    }
  }

  function toggleUserStatus(userId) {
    setUsers(function (prev) {
      return prev.map(function (user) {
        if (user.id !== userId) return user;
        const nextStatus = user.status === 'Active' ? 'Inactive' : 'Active';
        return { ...user, status: nextStatus };
      });
    });
  }

  function markNotificationRead(notifId) {
    setNotifications(function (prev) {
      return prev.map(function (item) {
        return item.id === notifId ? { ...item, isRead: true } : item;
      });
    });
  }

  function markAllNotificationsRead() {
    setNotifications(function (prev) {
      return prev.map(function (item) {
        return { ...item, isRead: true };
      });
    });
  }

  const contextValue = {
    buses,
    stops,
    routes,
    schedules,
    bookings,
    users,
    notifications,
    refunds,
    isDataLoading,
    dataError,
    refreshBusesAndRoutes,
    addBus,
    updateBus,
    deleteBus,
    addStop,
    updateStop,
    deleteStop,
    addRoute,
    updateRoute,
    deleteRoute,
    addSchedule,
    updateSchedule,
    deleteSchedule,
    addBooking,
    cancelBooking,
    updateBookingStatus,
    toggleUserStatus,
    markNotificationRead,
    markAllNotificationsRead,
  };

  return (
    <DataContext.Provider value={contextValue}>{children}</DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used inside a DataProvider');
  }
  return context;
}
