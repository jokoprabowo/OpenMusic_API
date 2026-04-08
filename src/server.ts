import Hapi, { Request, ResponseToolkit } from '@hapi/hapi';
import Inert from '@hapi/inert';
import vision from '@hapi/vision';
import HapiSwagger from 'hapi-swagger';
import Jwt from '@hapi/jwt';
import dotenv from 'dotenv';
import {  mongoDb, redisClient } from './config/database';
import { config } from './config';
import {
  albumsPlugin,
  authenticationsPlugin,
  collaborationsPlugin,
  exportsPlugin,
  historiesPlugin,
  playlistsPlugin,
  songsPlugin,
  usersPlugin,
} from './api';
import { AppError } from './exceptions';

dotenv.config();

type JwtPayload = {
  id: string;
};

type JwtArtifacts = {
  decoded: {
    payload: JwtPayload;
  };
};

const swaggerOptions: HapiSwagger.RegisterOptions = {
  info: {
    title: 'Open Music API Documentation',
    version: '1.0.0',
    contact: {
      name: 'Joko Prabowo',
      email: 'jokoprabowo4550@gmail.com',
      url: 'https://github.com/jokoprabowo',
    }
  },
  tags: [
    {
      name: 'albums',
      description: 'Endpoints related to albums',
    },
    {
      name: 'authentications',
      description: 'Endpoints related to authentications',
    },
    {
      name: 'collaborations',
      description: 'Endpoints related to collaborations',
    },
    {
      name: 'exports',
      description: 'Endpoints related to exports',
    },
    {
      name: 'histories',
      description: 'Endpoints related to histories',
    },
    {
      name: 'playlists',
      description: 'Endpoints related to playlists',
    },
    {
      name: 'songs',
      description: 'Endpoints related to songs',
    },
    {
      name: 'users',
      description: 'Endpoints related to users',
    },
  ]
};

const init = async () => {
  await redisClient.connect().catch((error) => {
    console.error('An error occurred', error);
    process.exit(1);
  });

  mongoDb();
  
  const server = Hapi.server({
    port: config.PORT,
    host: config.HOST,
    routes: {
      cors: {
        origin: ['*'],
      },
    },
  });

  await server.register([
    {
      plugin: Jwt,
    },
    {
      plugin: Inert,
    },
    {
      plugin: vision,
    },
    {
      plugin: HapiSwagger,
      options: swaggerOptions,
    }
  ]);

  server.auth.strategy('openmusic_jwt', 'jwt', {
    keys: config.ACCESS_TOKEN_KEY,
    verify: {
      aud: false,
      iss: false,
      sub: false,
      maxAgeSec: Number(config.ACCESS_TOKEN_AGE),
    },
    validate: async (artifacts: JwtArtifacts) => {
      const payload = artifacts.decoded.payload;

      return {
        isValid: true,
        credentials: {
          id: payload.id,
        },
      };
    },
  });

  await server.register([
    {
      plugin: albumsPlugin,
    },
    {
      plugin: authenticationsPlugin,
    },
    {
      plugin: collaborationsPlugin,
    },
    {
      plugin: exportsPlugin,
    },
    {
      plugin: historiesPlugin,
    },
    {
      plugin: playlistsPlugin,
    },
    {
      plugin: songsPlugin,
    },
    {
      plugin: usersPlugin,
    },
  ]);

  server.ext('onPreResponse', (request: Request, h: ResponseToolkit) => {
    const { response } = request;

    if (response instanceof AppError) {
      return h
        .response({
          status: response.status,
          message: response.message,
        })
        .code(response.statusCode);
    }

    return h.continue;
  });

  await server.start();
  console.log(`Server running on ${server.info.uri}`);
};

init();
