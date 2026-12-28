const { readJsonFile, writeJsonFile } = require('../services/jsonStorage');

const REVIEWS_FILE = 'reviews.json';
const USERS_FILE = 'users.json';

function generateReviewId(reviews) {
  let nextNumber = reviews.length + 1;
  let newId = 'REV' + String(nextNumber).padStart(3, '0');

  while (reviews.find(function (r) { return r.id === newId; })) {
    nextNumber = nextNumber + 1;
    newId = 'REV' + String(nextNumber).padStart(3, '0');
  }

  return newId;
}

// GET /api/reviews
function getAllReviews(req, res) {
  try {
    let reviews = readJsonFile(REVIEWS_FILE);

    if (req.query.busId) {
      reviews = reviews.filter(function (r) {
        return r.busId === req.query.busId;
      });
    }

    return res.status(200).json({
      success: true,
      count: reviews.length,
      reviews: reviews,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve reviews.',
    });
  }
}

// POST /api/reviews (Authenticated users)
function createReview(req, res) {
  try {
    const rating = Number(req.body.rating);
    const comment = req.body.comment ? String(req.body.comment).trim() : '';
    const busId = req.body.busId ? String(req.body.busId).trim() : '';

    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be a number between 1 and 5.',
      });
    }

    if (!comment) {
      return res.status(400).json({
        success: false,
        message: 'Review comment is required.',
      });
    }

    const users = readJsonFile(USERS_FILE);
    const currentUser = users.find(function (u) {
      return u.id === req.user.id;
    });

    const reviews = readJsonFile(REVIEWS_FILE);

    const newReview = {
      id: generateReviewId(reviews),
      userId: req.user.id,
      userName: currentUser ? currentUser.name : req.user.email,
      busId: busId,
      rating: rating,
      comment: comment,
      date: new Date().toISOString().slice(0, 10),
    };

    reviews.push(newReview);
    writeJsonFile(REVIEWS_FILE, reviews);

    return res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      review: newReview,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while submitting review.',
    });
  }
}

// PUT /api/reviews/:id (Owner or Admin)
function updateReview(req, res) {
  try {
    const reviews = readJsonFile(REVIEWS_FILE);
    const index = reviews.findIndex(function (r) {
      return r.id === req.params.id;
    });

    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: 'Review not found.',
      });
    }

    if (reviews[index].userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only edit your own reviews.',
      });
    }

    if (req.body.rating !== undefined) {
      const rating = Number(req.body.rating);
      if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
        return res.status(400).json({
          success: false,
          message: 'Rating must be between 1 and 5.',
        });
      }
      reviews[index].rating = rating;
    }

    if (req.body.comment !== undefined) {
      const comment = String(req.body.comment).trim();
      if (!comment) {
        return res.status(400).json({
          success: false,
          message: 'Comment cannot be empty.',
        });
      }
      reviews[index].comment = comment;
    }

    writeJsonFile(REVIEWS_FILE, reviews);

    return res.status(200).json({
      success: true,
      message: 'Review updated successfully',
      review: reviews[index],
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while updating review.',
    });
  }
}

// DELETE /api/reviews/:id (Owner or Admin)
function deleteReview(req, res) {
  try {
    const reviews = readJsonFile(REVIEWS_FILE);
    const index = reviews.findIndex(function (r) {
      return r.id === req.params.id;
    });

    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: 'Review not found.',
      });
    }

    if (reviews[index].userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only delete your own reviews.',
      });
    }

    const deletedReview = reviews.splice(index, 1)[0];
    writeJsonFile(REVIEWS_FILE, reviews);

    return res.status(200).json({
      success: true,
      message: 'Review deleted successfully',
      review: deletedReview,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while deleting review.',
    });
  }
}

module.exports = {
  getAllReviews,
  createReview,
  updateReview,
  deleteReview,
};
