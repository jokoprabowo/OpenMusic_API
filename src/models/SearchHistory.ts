import mongoose from 'mongoose';

const searchHistorySchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
  },
  query: {
    type: String,
    required: true,
  },
});

export const searchHistoryModel = mongoose.model('SearchHistory', searchHistorySchema);
