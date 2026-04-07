import { playHistoryModel } from '../../models';

class PlayHistoryService {
  constructor(private readonly _model: typeof playHistoryModel){}

  async create(userId: string, songId: string): Promise<void> {
    await this._model.create({
      userId,
      songId,
    });
  }

  async findAllByUserId(userId: string): Promise<{userId: string, songId: string, playedAt: Date}[]> {
    return await this._model.find({ userId }).sort({ playedAt: -1 }).lean();
  }
}

export default PlayHistoryService;