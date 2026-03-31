import { ServerRoute } from '@hapi/hapi';
import { playHistoryModel, searchHistoryModel } from '../../models';
import { PlayHistoryService, SearchHistoryService } from '../../services';
import HistoryHandler from './handler';

const playHistoryService = new PlayHistoryService(playHistoryModel);
const searchHistoryService = new SearchHistoryService(searchHistoryModel);
const handler = new HistoryHandler(playHistoryService, searchHistoryService);

export const routes: ServerRoute[] = [
  {
    method: 'POST',
    path: '/histories/play',
    handler: handler.postPlayHistoryHandler,
    options: {
      auth: 'openmusic_jwt',
    },
  },
  {
    method: 'POST',
    path: '/histories/search',
    handler: handler.postSearchHistoryHandler,
    options: {
      auth: 'openmusic_jwt',
    },
  },
  {
    method: 'GET',
    path: '/histories/play',
    handler: handler.getPlayHistoriesHandler,
    options: {
      auth: 'openmusic_jwt',
    },
  },
  {
    method: 'GET',
    path: '/histories/search',
    handler: handler.getSearchHistoriesHandler,
    options: {
      auth: 'openmusic_jwt',
    },
  },
];