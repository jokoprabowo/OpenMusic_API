import { playHistoryModel } from '../../models';

class PlayHistoryService {
  constructor(private readonly _model: typeof playHistoryModel){}

  async create(userId: string, songId: string): Promise<void> {
    const data = new this._model();
    data.userId = userId;
    data.songId = songId;
    data.playedAt = new Date().toISOString();
    data.save();
  }

  async findAllByUserId(userId: string): Promise<{userId: string, songId: string}[]> {
    const data = await this._model.find({ userId });
    return data;
  }
}

export default PlayHistoryService;