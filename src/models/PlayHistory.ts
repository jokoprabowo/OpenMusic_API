import mongoose from 'mongoose';

const playHistorySchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
  },
  songId: {
    type: String,
    required: true,
  },
  playedAt: {
    type: Date,
    default: Date.now,
  },
});

playHistorySchema.index({ userId: 1, playedAt: -1 });

export const playHistoryModel = mongoose.model('PlayHistory', playHistorySchema);
