import Joi from 'joi';

export function pathResponse(desc: string, status: string, exampleMsg: string, data?: object | null, schemaName: string = 'ResponseSchema') {
  let properties = Joi.object({
    status: Joi.string().example(status),
    message: Joi.string().example(exampleMsg),
  }).label(schemaName);

  if (data !== undefined && data !== null) {
    properties = properties.append({
      data: Joi.object(data)
    });
  }
  
  return {
    description: desc,
    schema: properties,
  };
};