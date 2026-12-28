const { readJsonFile, writeJsonFile } = require('../services/jsonStorage');

const OFFERS_FILE = 'offers.json';

function generateOfferId(offers) {
  let nextNumber = offers.length + 1;
  let newId = 'OFFER' + String(nextNumber).padStart(3, '0');

  while (offers.find(function (o) { return o.id === newId; })) {
    nextNumber = nextNumber + 1;
    newId = 'OFFER' + String(nextNumber).padStart(3, '0');
  }

  return newId;
}

// Reusable coupon validation helper (also used by bookingController)
function evaluateCoupon(code, amount) {
  const cleanCode = String(code || '').trim().toUpperCase();
  const bookingAmount = Number(amount);

  if (!cleanCode) {
    return { valid: false, message: 'Coupon code is required.' };
  }

  if (!Number.isFinite(bookingAmount) || bookingAmount <= 0) {
    return { valid: false, message: 'Valid booking amount is required.' };
  }

  const offers = readJsonFile(OFFERS_FILE);
  const offer = offers.find(function (item) {
    return String(item.code || '').toUpperCase() === cleanCode;
  });

  if (!offer) {
    return { valid: false, message: 'Invalid coupon code.' };
  }

  if ((offer.status || 'active').toLowerCase() !== 'active') {
    return { valid: false, message: 'This coupon is currently inactive.' };
  }

  if (offer.expiryDate) {
    const todayStr = new Date().toISOString().slice(0, 10);
    if (todayStr > offer.expiryDate) {
      return { valid: false, message: 'This coupon has expired.' };
    }
  }

  const minAmount = Number(offer.minBookingAmount || 0);
  if (bookingAmount < minAmount) {
    return {
      valid: false,
      message: 'Minimum booking amount of ₹' + minAmount + ' is required for this coupon.',
    };
  }

  let discountAmount = 0;
  if (offer.discountType === 'percentage' || offer.discountType === 'percent') {
    discountAmount = Math.round((bookingAmount * Number(offer.discountValue || 0)) / 100);
    if (offer.maxDiscount && discountAmount > Number(offer.maxDiscount)) {
      discountAmount = Number(offer.maxDiscount);
    }
  } else {
    discountAmount = Number(offer.discountValue || 0);
  }

  if (discountAmount > bookingAmount) {
    discountAmount = bookingAmount;
  }

  return {
    valid: true,
    discountAmount: discountAmount,
    finalAmount: Math.max(0, bookingAmount - discountAmount),
    offer: offer,
  };
}

// GET /api/offers
function getAllOffers(req, res) {
  try {
    const offers = readJsonFile(OFFERS_FILE);
    return res.status(200).json({
      success: true,
      count: offers.length,
      offers: offers,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve offers.',
    });
  }
}

// POST /api/offers (Admin only)
function createOffer(req, res) {
  try {
    const code = req.body.code ? String(req.body.code).trim().toUpperCase() : '';
    const title = req.body.title ? String(req.body.title).trim() : '';
    const discountType = req.body.discountType ? String(req.body.discountType).trim().toLowerCase() : '';
    const discountValue = Number(req.body.discountValue);
    const minBookingAmount =
      req.body.minBookingAmount !== undefined ? Number(req.body.minBookingAmount) : 0;
    const maxDiscount =
      req.body.maxDiscount !== undefined ? Number(req.body.maxDiscount) : discountValue;
    const expiryDate = req.body.expiryDate ? String(req.body.expiryDate).trim() : '';

    if (
      !code ||
      !discountType ||
      !['percentage', 'fixed'].includes(discountType) ||
      !Number.isFinite(discountValue) ||
      discountValue <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Valid code, discountType (percentage/fixed), and discountValue are required.',
      });
    }

    const offers = readJsonFile(OFFERS_FILE);
    const duplicate = offers.find(function (o) {
      return String(o.code || '').toUpperCase() === code;
    });

    if (duplicate) {
      return res.status(409).json({
        success: false,
        message: 'An offer with this coupon code already exists.',
      });
    }

    const newOffer = {
      id: generateOfferId(offers),
      title: title || code + ' Offer',
      code: code,
      discountType: discountType,
      discountValue: discountValue,
      minBookingAmount: Number.isFinite(minBookingAmount) ? minBookingAmount : 0,
      maxDiscount: Number.isFinite(maxDiscount) ? maxDiscount : discountValue,
      description: req.body.description ? String(req.body.description).trim() : '',
      expiryDate: expiryDate,
      status: req.body.status ? String(req.body.status).trim().toLowerCase() : 'active',
    };

    offers.push(newOffer);
    writeJsonFile(OFFERS_FILE, offers);

    return res.status(201).json({
      success: true,
      message: 'Offer created successfully',
      offer: newOffer,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while creating offer.',
    });
  }
}

// PUT /api/offers/:id (Admin only)
function updateOffer(req, res) {
  try {
    const offers = readJsonFile(OFFERS_FILE);
    const index = offers.findIndex(function (item) {
      return item.id === req.params.id;
    });

    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: 'Offer not found.',
      });
    }

    const existing = offers[index];
    offers[index] = {
      ...existing,
      title: req.body.title !== undefined ? String(req.body.title).trim() : existing.title,
      code: req.body.code !== undefined ? String(req.body.code).trim().toUpperCase() : existing.code,
      discountType:
        req.body.discountType !== undefined
          ? String(req.body.discountType).trim().toLowerCase()
          : existing.discountType,
      discountValue:
        req.body.discountValue !== undefined
          ? Number(req.body.discountValue)
          : existing.discountValue,
      minBookingAmount:
        req.body.minBookingAmount !== undefined
          ? Number(req.body.minBookingAmount)
          : existing.minBookingAmount,
      maxDiscount:
        req.body.maxDiscount !== undefined
          ? Number(req.body.maxDiscount)
          : existing.maxDiscount,
      description:
        req.body.description !== undefined
          ? String(req.body.description).trim()
          : existing.description,
      expiryDate:
        req.body.expiryDate !== undefined
          ? String(req.body.expiryDate).trim()
          : existing.expiryDate,
      status:
        req.body.status !== undefined
          ? String(req.body.status).trim().toLowerCase()
          : existing.status,
    };

    writeJsonFile(OFFERS_FILE, offers);

    return res.status(200).json({
      success: true,
      message: 'Offer updated successfully',
      offer: offers[index],
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while updating offer.',
    });
  }
}

// DELETE /api/offers/:id (Admin only)
function deleteOffer(req, res) {
  try {
    const offers = readJsonFile(OFFERS_FILE);
    const index = offers.findIndex(function (item) {
      return item.id === req.params.id;
    });

    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: 'Offer not found.',
      });
    }

    const deletedOffer = offers.splice(index, 1)[0];
    writeJsonFile(OFFERS_FILE, offers);

    return res.status(200).json({
      success: true,
      message: 'Offer deleted successfully',
      offer: deletedOffer,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while deleting offer.',
    });
  }
}

// POST /api/offers/validate
function validateOffer(req, res) {
  try {
    const result = evaluateCoupon(req.body.code, req.body.amount);

    if (!result.valid) {
      return res.status(400).json({
        success: false,
        valid: false,
        message: result.message,
      });
    }

    return res.status(200).json({
      success: true,
      valid: true,
      message: 'Coupon applied successfully',
      discountAmount: result.discountAmount,
      finalAmount: result.finalAmount,
      offer: result.offer,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while validating coupon.',
    });
  }
}

module.exports = {
  getAllOffers,
  createOffer,
  updateOffer,
  deleteOffer,
  validateOffer,
  evaluateCoupon,
};
