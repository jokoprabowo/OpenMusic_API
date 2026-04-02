import Joi from 'joi';

export function pathResponse(desc: string, status: string, exampleMsg: string, data?: object | null, schemaName: string = 'ResponseSchema') {
  const properties = Joi.object({
    status: Joi.string().example(status),
    message: Joi.string().example(exampleMsg),
  }).label(schemaName);

  if (data) {
    properties.append({
      data
    });
  }
  
  return {
    description: desc,
    schema: properties,
  };
};