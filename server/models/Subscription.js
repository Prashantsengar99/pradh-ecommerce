const mongoose = require('mongoose');

const SubscriptionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false,
    index: true,
  },
  endpoint: {
    type: String,
    required: true,
    unique: true,
  },
  keys: {
    p256dh: { type: String, required: true },
    auth: { type: String, required: true },
  },
  deviceInfo: { type: String, default: 'unknown' },
  createdAt: { type: Date, default: Date.now },
});

SubscriptionSchema.index({ userId: 1, endpoint: 1 });

module.exports = mongoose.model('Subscription', SubscriptionSchema);
