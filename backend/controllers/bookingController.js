const { readJsonFile, writeJsonFile } = require('../services/jsonStorage');

const BOOKINGS_FILE = 'bookings.json';
const BUSES_FILE = 'buses.json';
const ROUTES_FILE = 'routes.json';

function generateBookingId(bookings) {
  let nextNumber = bookings.length + 1;
  let newId = 'BK' + String(nextNumber).padStart(3, '0');

  while (bookings.find(function (b) { return b.id === newId; })) {
    nextNumber = nextNumber + 1;
    newId = 'BK' + String(nextNumber).padStart(3, '0');
  }

  return newId;
}

// POST /api/bookings (Authenticated users only)
function createBooking(req, res) {
  try {
    const busId = req.body.busId ? String(req.body.busId).trim() : '';
    const journeyDate = req.body.journeyDate ? String(req.body.journeyDate).trim() : '';
    const selectedSeats = Array.isArray(req.body.selectedSeats) ? req.body.selectedSeats : [];
    const passengers = Array.isArray(req.body.passengers) ? req.body.passengers : [];
    const boardingPoint = req.body.boardingPoint || null;
    const droppingPoint = req.body.droppingPoint || null;
    const couponCode = req.body.couponCode ? String(req.body.couponCode).trim() : '';

    if (
      !busId ||
      !journeyDate ||
      selectedSeats.length === 0 ||
      passengers.length === 0 ||
      !boardingPoint ||
      !droppingPoint
    ) {
      return res.status(400).json({
        success: false,
        message:
          'busId, journeyDate, selectedSeats, passengers, boardingPoint, and droppingPoint are required.',
      });
    }

    if (selectedSeats.length > 6) {
      return res.status(400).json({
        success: false,
        message: 'You can book a maximum of 6 seats per booking.',
      });
    }

    // Check for duplicate seat codes in the same request
    const uniqueSeats = [];
    for (let i = 0; i < selectedSeats.length; i++) {
      const code = String(selectedSeats[i]).trim();
      if (!code || uniqueSeats.includes(code)) {
        return res.status(400).json({
          success: false,
          message: 'Selected seats must be valid and unique.',
        });
      }
      uniqueSeats.push(code);
    }

    if (passengers.length !== uniqueSeats.length) {
      return res.status(400).json({
        success: false,
        message: 'Number of passengers must match the number of selected seats.',
      });
    }

    // Validate each passenger entry
    for (let i = 0; i < passengers.length; i++) {
      const p = passengers[i];
      if (!p || !p.name || !String(p.name).trim() || !p.age || Number(p.age) <= 0 || !p.gender) {
        return res.status(400).json({
          success: false,
          message: 'Each passenger must have a valid name, age (> 0), and gender.',
        });
      }
    }

    const buses = readJsonFile(BUSES_FILE);
    const busIndex = buses.findIndex(function (b) {
      return b.id === busId;
    });

    if (busIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Selected bus not found.',
      });
    }

    const bus = buses[busIndex];

    // Check if any requested seat is already occupied on the bus or in confirmed bookings
    const existingBooked = Array.isArray(bus.bookedSeats) ? bus.bookedSeats : [];
    const bookings = readJsonFile(BOOKINGS_FILE);

    const occupiedOnDate = [];
    bookings.forEach(function (bk) {
      if (bk.busId === busId && bk.journeyDate === journeyDate && bk.status === 'Confirmed') {
        (bk.selectedSeats || []).forEach(function (seatCode) {
          occupiedOnDate.push(seatCode);
        });
      }
    });

    const conflictingSeats = uniqueSeats.filter(function (seatCode) {
      return existingBooked.includes(seatCode) || occupiedOnDate.includes(seatCode);
    });

    if (conflictingSeats.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Seats already booked: ' + conflictingSeats.join(', '),
      });
    }

    if (Number(bus.availableSeats) < uniqueSeats.length) {
      return res.status(409).json({
        success: false,
        message: 'Not enough available seats on this bus.',
      });
    }

    // Verify ticket price on the backend
    const ticketPrice = Number(bus.price);
    const baseAmount = ticketPrice * uniqueSeats.length;
    let couponDiscount = 0;

    if (couponCode) {
      const offers = readJsonFile('offers.json');
      const offer = offers.find(function (item) {
        return String(item.code || '').toUpperCase() === couponCode.toUpperCase();
      });
      if (!offer || (offer.status || 'active').toLowerCase() !== 'active') {
        return res.status(400).json({
          success: false,
          message: 'Invalid or inactive coupon code.',
        });
      }
      if (baseAmount < Number(offer.minBookingAmount || 0)) {
        return res.status(400).json({
          success: false,
          message: 'Minimum booking amount not met for this coupon.',
        });
      }
      if (offer.discountType === 'percentage' || offer.discountType === 'percent') {
        couponDiscount = Math.round((baseAmount * Number(offer.discountValue || 0)) / 100);
        if (offer.maxDiscount && couponDiscount > Number(offer.maxDiscount)) {
          couponDiscount = Number(offer.maxDiscount);
        }
      } else {
        couponDiscount = Number(offer.discountValue || 0);
      }
      if (couponDiscount > baseAmount) {
        couponDiscount = baseAmount;
      }
    }

    const totalAmount = Math.max(0, baseAmount - couponDiscount);

    const routes = readJsonFile(ROUTES_FILE);
    const matchedRoute = routes.find(function (r) {
      return r.id === bus.routeId;
    });

    const newBooking = {
      id: generateBookingId(bookings),
      userId: req.user.id,
      busId: bus.id,
      routeDetails: {
        routeId: bus.routeId,
        source: matchedRoute ? matchedRoute.source : bus.source || '',
        destination: matchedRoute ? matchedRoute.destination : bus.destination || '',
        operator: bus.operator || bus.busName,
        busName: bus.busName,
        busNumber: bus.busNumber,
        busType: bus.busType,
        departureTime: bus.departureTime,
        arrivalTime: bus.arrivalTime,
        duration: bus.duration,
      },
      journeyDate: journeyDate,
      selectedSeats: uniqueSeats,
      passengers: passengers,
      boardingPoint: boardingPoint,
      droppingPoint: droppingPoint,
      ticketPrice: ticketPrice,
      couponCode: couponCode ? couponCode.toUpperCase() : '',
      couponDiscount: couponDiscount,
      totalAmount: totalAmount,
      status: 'Confirmed',
      bookingDate: new Date().toISOString().slice(0, 10),
    };

    // Update bus bookedSeats and availableSeats
    const updatedBookedSeats = existingBooked.concat(uniqueSeats);
    buses[busIndex].bookedSeats = updatedBookedSeats;
    buses[busIndex].availableSeats = Math.max(
      0,
      Number(bus.availableSeats) - uniqueSeats.length
    );

    bookings.push(newBooking);

    writeJsonFile(BUSES_FILE, buses);
    writeJsonFile(BOOKINGS_FILE, bookings);

    return res.status(201).json({
      success: true,
      message: 'Booking confirmed successfully',
      booking: newBooking,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while creating booking.',
    });
  }
}

// GET /api/bookings (Logged-in user's bookings)
function getMyBookings(req, res) {
  try {
    const bookings = readJsonFile(BOOKINGS_FILE);
    const userBookings = bookings.filter(function (booking) {
      return booking.userId === req.user.id;
    });

    return res.status(200).json({
      success: true,
      count: userBookings.length,
      bookings: userBookings,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve bookings.',
    });
  }
}







// GET /api/bookings/:id (Owner only)
function getBookingById(req, res) {
  try {
    const bookings = readJsonFile(BOOKINGS_FILE);
    const booking = bookings.find(function (b) {
      return b.id === req.params.id;
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      });
    }

    if (booking.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own bookings.',
      });
    }

    return res.status(200).json({
      success: true,
      booking: booking,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve booking details.',
    });
  }
}

// PUT /api/bookings/:id/cancel (Owner only)
function cancelBooking(req, res) {
  try {
    const bookings = readJsonFile(BOOKINGS_FILE);
    const bookingIndex = bookings.findIndex(function (b) {
      return b.id === req.params.id;
    });

    if (bookingIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found.',
      });
    }

    const booking = bookings[bookingIndex];

    if (booking.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only cancel your own bookings.',
      });
    }

    if (booking.status === 'Cancelled') {
      return res.status(400).json({
        success: false,
        message: 'This booking is already cancelled.',
      });
    }

    bookings[bookingIndex].status = 'Cancelled';
    bookings[bookingIndex].cancelledDate = new Date().toISOString().slice(0, 10);

    // Release cancelled seats back to the bus
    const buses = readJsonFile(BUSES_FILE);
    const busIndex = buses.findIndex(function (b) {
      return b.id === booking.busId;
    });

    if (busIndex !== -1) {
      const seatsToRelease = booking.selectedSeats || [];
      const remainingBooked = (buses[busIndex].bookedSeats || []).filter(function (seatCode) {
        return !seatsToRelease.includes(seatCode);
      });
      buses[busIndex].bookedSeats = remainingBooked;
      buses[busIndex].availableSeats = Math.min(
        Number(buses[busIndex].totalSeats),
        Number(buses[busIndex].availableSeats) + seatsToRelease.length
      );
      writeJsonFile(BUSES_FILE, buses);
    }

    writeJsonFile(BOOKINGS_FILE, bookings);

    return res.status(200).json({
      success: true,
      message: 'Booking cancelled and seats released successfully',
      booking: bookings[bookingIndex],
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while cancelling booking.',
    });
  }
}

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
};
