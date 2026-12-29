const { readJsonFile, writeJsonFile } = require('../services/jsonStorage');

const ROUTES_FILE = 'routes.json';

// it is used to generate a unique route ID like ROUTE001, ROUTE002, etc.
function generateRouteId(routes) {
  let nextNumber = routes.length + 1;
  let newId = 'ROUTE' + String(nextNumber).padStart(3, '0');

  while (routes.find(function (r) { return r.id === newId; })) {
    nextNumber = nextNumber + 1;
    newId = 'ROUTE' + String(nextNumber).padStart(3, '0');
  }

  return newId;
}

// GET /api/routes (supports optional ?source=...&destination=... filters)
function getAllRoutes(req, res) {
  try {
    let routes = readJsonFile(ROUTES_FILE);

    if (req.query.source) {
      const sourceQuery = String(req.query.source).trim().toLowerCase();
      routes = routes.filter(function (route) {
        return route.source.toLowerCase().includes(sourceQuery);
      });
    }

    if (req.query.destination) {
      const destinationQuery = String(req.query.destination).trim().toLowerCase();
      routes = routes.filter(function (route) {
        return route.destination.toLowerCase().includes(destinationQuery);
      });
    }

    return res.status(200).json({
      success: true,
      count: routes.length,
      routes: routes,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve routes.',
    });
  }
}

// GET /api/routes/:id
function getRouteById(req, res) {
  try {
    const routes = readJsonFile(ROUTES_FILE);
    const route = routes.find(function (item) {
      return item.id === req.params.id;
    });

    if (!route) {
      return res.status(404).json({
        success: false,
        message: 'Route not found.',
      });
    }

    return res.status(200).json({
      success: true,
      route: route,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve route.',
    });
  }
}

// POST /api/routes (Admin only)
function createRoute(req, res) {
  try {
    const source = req.body.source ? String(req.body.source).trim() : '';
    const destination = req.body.destination ? String(req.body.destination).trim() : '';
    const distance = req.body.distance ? String(req.body.distance).trim() : '';
    const estimatedDuration = req.body.estimatedDuration
      ? String(req.body.estimatedDuration).trim()
      : '';

    if (!source || !destination || !distance || !estimatedDuration) {
      return res.status(400).json({
        success: false,
        message: 'source, destination, distance, and estimatedDuration are required.',
      });
    }

    if (source.toLowerCase() === destination.toLowerCase()) {
      return res.status(400).json({
        success: false,
        message: 'Source and destination cannot be the same.',
      });
    }

    const routes = readJsonFile(ROUTES_FILE);

    const newRoute = {
      id: generateRouteId(routes),
      source: source,
      destination: destination,
      distance: distance,
      estimatedDuration: estimatedDuration,
      duration: estimatedDuration,
      boardingPoints: Array.isArray(req.body.boardingPoints) ? req.body.boardingPoints : [],
      droppingPoints: Array.isArray(req.body.droppingPoints) ? req.body.droppingPoints : [],
      intermediateStops: Array.isArray(req.body.intermediateStops) ? req.body.intermediateStops : [],
      status: req.body.status ? String(req.body.status).trim() : 'active',
    };

    routes.push(newRoute);

    const saved = writeJsonFile(ROUTES_FILE, routes);
    if (!saved) {
      return res.status(500).json({
        success: false,
        message: 'Failed to save route.',
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Route created successfully',
      route: newRoute,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while creating route.',
    });
  }
}

// PUT /api/routes/:id (Admin only)
function updateRoute(req, res) {
  try {
    const routes = readJsonFile(ROUTES_FILE);
    const routeIndex = routes.findIndex(function (item) {
      return item.id === req.params.id;
    });

    if (routeIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Route not found.',
      });
    }

    const existingRoute = routes[routeIndex];
    const updatedSource =
      req.body.source !== undefined ? String(req.body.source).trim() : existingRoute.source;
    const updatedDestination =
      req.body.destination !== undefined
        ? String(req.body.destination).trim()
        : existingRoute.destination;

    if (!updatedSource || !updatedDestination) {
      return res.status(400).json({
        success: false,
        message: 'Source and destination cannot be empty.',
      });
    }

    if (updatedSource.toLowerCase() === updatedDestination.toLowerCase()) {
      return res.status(400).json({
        success: false,
        message: 'Source and destination cannot be the same.',
      });
    }

    routes[routeIndex] = {
      id: existingRoute.id,
      source: updatedSource,
      destination: updatedDestination,
      distance:
        req.body.distance !== undefined ? String(req.body.distance).trim() : existingRoute.distance,
      estimatedDuration:
        req.body.estimatedDuration !== undefined
          ? String(req.body.estimatedDuration).trim()
          : existingRoute.estimatedDuration,
      boardingPoints: Array.isArray(req.body.boardingPoints)
        ? req.body.boardingPoints
        : existingRoute.boardingPoints,
      droppingPoints: Array.isArray(req.body.droppingPoints)
        ? req.body.droppingPoints
        : existingRoute.droppingPoints,
      status:
        req.body.status !== undefined ? String(req.body.status).trim() : existingRoute.status,
    };

    const saved = writeJsonFile(ROUTES_FILE, routes);
    if (!saved) {
      return res.status(500).json({
        success: false,
        message: 'Failed to update route.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Route updated successfully',
      route: routes[routeIndex],
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while updating route.',
    });
  }
}

// DELETE /api/routes/:id (Admin only)
function deleteRoute(req, res) {
  try {
    const routes = readJsonFile(ROUTES_FILE);
    const routeIndex = routes.findIndex(function (item) {
      return item.id === req.params.id;
    });

    if (routeIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Route not found.',
      });
    }

    const deletedRoute = routes.splice(routeIndex, 1)[0];

    const saved = writeJsonFile(ROUTES_FILE, routes);
    if (!saved) {
      return res.status(500).json({
        success: false,
        message: 'Failed to delete route.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Route deleted successfully',
      route: deletedRoute,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while deleting route.',
    });
  }
}

// GET /api/stops - Return all boarding/dropping stops grouped in frontend-friendly format
function getAllStops(req, res) {
  try {
    const routes = readJsonFile(ROUTES_FILE);
    const stopLabels = [];
    const citiesMap = {};

    routes.forEach(function (route) {
      if ((route.status || 'active').toLowerCase() !== 'active') return;

      const boarding = Array.isArray(route.boardingPoints) ? route.boardingPoints : [];
      const dropping = Array.isArray(route.droppingPoints) ? route.droppingPoints : [];

      if (!citiesMap[route.source]) {
        citiesMap[route.source] = [];
      }
      if (!citiesMap[route.destination]) {
        citiesMap[route.destination] = [];
      }

      boarding.forEach(function (point) {
        const label = route.source + ' — ' + point;
        if (!stopLabels.includes(label)) stopLabels.push(label);
        if (!citiesMap[route.source].includes(point)) citiesMap[route.source].push(point);
      });

      dropping.forEach(function (point) {
        const label = route.destination + ' — ' + point;
        if (!stopLabels.includes(label)) stopLabels.push(label);
        if (!citiesMap[route.destination].includes(point)) citiesMap[route.destination].push(point);
      });
    });

    return res.status(200).json({
      success: true,
      count: stopLabels.length,
      stops: stopLabels,
      cities: citiesMap,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve stops.',
    });
  }
}

module.exports = {
  getAllRoutes,
  getRouteById,
  createRoute,
  updateRoute,
  deleteRoute,
  getAllStops,
};
