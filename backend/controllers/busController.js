const { readJsonFile, writeJsonFile } = require('../services/jsonStorage');

const BUSES_FILE = 'buses.json';
const ROUTES_FILE = 'routes.json';

function generateBusId(buses) {
  let nextNumber = buses.length + 1;
  let newId = 'BUS' + String(nextNumber).padStart(3, '0');

  while (buses.find(function (b) { return b.id === newId; })) {
    nextNumber = nextNumber + 1;
    newId = 'BUS' + String(nextNumber).padStart(3, '0');
  }

  return newId;
}

// GET /api/buses
function getAllBuses(req, res) {
  try {
    let buses = readJsonFile(BUSES_FILE);

    if (req.query.busType) {
      const busTypeQuery = String(req.query.busType).trim().toLowerCase();
      buses = buses.filter(function (bus) {
        return bus.busType.toLowerCase().includes(busTypeQuery);
      });
    }

    return res.status(200).json({
      success: true,
      count: buses.length,
      buses: buses,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve buses.',
    });
  }
}

// GET /api/buses/:id
function getBusById(req, res) {
  try {
    const buses = readJsonFile(BUSES_FILE);
    const bus = buses.find(function (item) {
      return item.id === req.params.id;
    });

    if (!bus) {
      return res.status(404).json({
        success: false,
        message: 'Bus not found.',
      });
    }

    return res.status(200).json({
      success: true,
      bus: bus,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve bus.',
    });
  }
}

// POST /api/buses
function createBus(req, res) {
  try {
    const busNumber = req.body.busNumber ? String(req.body.busNumber).trim() : '';
    const busName = req.body.busName ? String(req.body.busName).trim() : '';
    const busType = req.body.busType ? String(req.body.busType).trim() : '';
    const operator = req.body.operator ? String(req.body.operator).trim() : '';
    const routeId = req.body.routeId ? String(req.body.routeId).trim() : '';
    const departureTime = req.body.departureTime ? String(req.body.departureTime).trim() : '';
    const arrivalTime = req.body.arrivalTime ? String(req.body.arrivalTime).trim() : '';
    const duration = req.body.duration ? String(req.body.duration).trim() : '';
    const price = Number(req.body.price);
    const totalSeats = Number(req.body.totalSeats);
    const availableSeats =
      req.body.availableSeats !== undefined ? Number(req.body.availableSeats) : totalSeats;

    if (
      !busNumber ||
      !busName ||
      !busType ||
      !operator ||
      !routeId ||
      !departureTime ||
      !arrivalTime ||
      !duration ||
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isFinite(totalSeats) ||
      totalSeats <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'All required bus fields must be provided with valid price and seat count.',
      });
    }

    const routes = readJsonFile(ROUTES_FILE);
    const matchingRoute = routes.find(function (r) {
      return r.id === routeId;
    });

    if (!matchingRoute) {
      return res.status(400).json({
        success: false,
        message: 'Invalid routeId. Route does not exist.',
      });
    }

    const buses = readJsonFile(BUSES_FILE);
    const typeLower = busType.toLowerCase();

    const newBus = {
      id: generateBusId(buses),
      busNumber: busNumber,
      busName: busName,
      busType: busType,
      seatCategory:
        typeLower.includes('seater') || typeLower.includes('semi') ? 'Seater' : 'Sleeper',
      operator: operator,
      routeId: routeId,
      source: matchingRoute.source,
      destination: matchingRoute.destination,
      departureTime: departureTime,
      arrivalTime: arrivalTime,
      duration: duration,
      journeyDate: req.body.journeyDate ? String(req.body.journeyDate).trim() : '',
      price: price,
      totalSeats: totalSeats,
      availableSeats: Number.isFinite(availableSeats) ? availableSeats : totalSeats,
      bookedSeats: Array.isArray(req.body.bookedSeats) ? req.body.bookedSeats : [],
      ladiesSeats: Array.isArray(req.body.ladiesSeats) ? req.body.ladiesSeats : ['L4', 'U4'],
      amenities: Array.isArray(req.body.amenities) ? req.body.amenities : [],
      status: req.body.status ? String(req.body.status).trim() : 'active',
    };

    buses.push(newBus);
    writeJsonFile(BUSES_FILE, buses);

    return res.status(201).json({
      success: true,
      message: 'Bus added successfully',
      bus: newBus,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while adding bus.',
    });
  }
}

// PUT /api/buses/:id
function updateBus(req, res) {
  try {
    const buses = readJsonFile(BUSES_FILE);
    const busIndex = buses.findIndex(function (item) {
      return item.id === req.params.id;
    });

    if (busIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Bus not found.',
      });
    }

    const existingBus = buses[busIndex];
    buses[busIndex] = {
      ...existingBus,
      ...req.body,
      id: existingBus.id,
    };

    writeJsonFile(BUSES_FILE, buses);

    return res.status(200).json({
      success: true,
      message: 'Bus updated successfully',
      bus: buses[busIndex],
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while updating bus.',
    });
  }
}

// DELETE /api/buses/:id
function deleteBus(req, res) {
  try {
    const buses = readJsonFile(BUSES_FILE);
    const busIndex = buses.findIndex(function (item) {
      return item.id === req.params.id;
    });

    if (busIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Bus not found.',
      });
    }

    const deletedBus = buses.splice(busIndex, 1)[0];
    writeJsonFile(BUSES_FILE, buses);

    return res.status(200).json({
      success: true,
      message: 'Bus deleted successfully',
      bus: deletedBus,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while deleting bus.',
    });
  }
}

module.exports = {
  getAllBuses,
  getBusById,
  createBus,
  updateBus,
  deleteBus,
};
