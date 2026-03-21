import Hapi, { Request, ResponseToolkit } from '@hapi/hapi';
import Inert from '@hapi/inert';
import Jwt from '@hapi/jwt';
import dotenv from 'dotenv';
import { redisClient } from './config/database';
import { config } from './config';
import {
  albumsPlugin,
  authenticationsPlugin,
  collaborationsPlugin,
  exportsPlugin,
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

const init = async () => {
  await redisClient.connect();
  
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
      plugin: songsPlugin,
    },
    {
      plugin: usersPlugin,
    },
    {
      plugin: authenticationsPlugin,
    },
    {
      plugin: playlistsPlugin,
    },
    {
      plugin: collaborationsPlugin,
    },
    {
      plugin: exportsPlugin,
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
