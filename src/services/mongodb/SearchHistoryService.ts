import { searchHistoryModel } from '../../models';

class SearchHistoryService {
  constructor(private readonly _model: typeof searchHistoryModel){}

  async create(userId: string, query: string): Promise<void> {
    await this._model.create({
      userId,
      query,
    });
  }

  async findAllByUserId(userId: string): Promise<{userId: string, query: string}[]> {
    return await this._model.find({ userId }).limit(10).lean();
  }
}

export default SearchHistoryService;
