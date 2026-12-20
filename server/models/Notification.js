const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  title: { type: String, required: true },
  body: { type: String, required: true },
  url: { type: String, default: '/' },
  type: {
    type: String,
    enum: ['order', 'wishlist', 'promo', 'system', 'info'],
    default: 'info',
  },
  tag: { type: String, default: null },
  read: { type: Boolean, default: false, index: true },
  createdAt: { type: Date, default: Date.now, index: true },
});

NotificationSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', NotificationSchema);
