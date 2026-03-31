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
    type: String,
    required: true,
  },
});

export const playHistoryModel = mongoose.model('PlayHistory', playHistorySchema);
