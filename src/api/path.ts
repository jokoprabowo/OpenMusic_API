import Joi from 'joi';

export function pathResponse(desc: string, status: string, exampleMsg: string, data?: object) {
  const properties: Record<string, object> = {
    status: Joi.string().example(status),
    message: Joi.string().example(exampleMsg),
  };

  if (data) {
    properties.data = Joi.object(data);
  }
  
  return {
    description: desc,
    schema: Joi.object({
      properties,
    }),
  };
};