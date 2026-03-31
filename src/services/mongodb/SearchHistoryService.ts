import { searchHistoryModel } from '../../models';

class SearchHistoryService {
  constructor(private readonly _model: typeof searchHistoryModel){}

  async create(userId: string, query: string): Promise<void> {
    const data = new this._model();
    data.userId = userId;
    data.query = query;
    data.save();
  }

  async findAllByUserId(userId: string): Promise<{userId: string, query: string}[]> {
    const data = await this._model.find({ userId }).limit(5);
    return data;
  }
}

export default SearchHistoryService;
