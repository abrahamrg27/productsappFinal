import 'dotenv/config';
import joi from 'joi';

interface EnvVars {
  NATS_SERVERS: string[];
  RESEND_API_KEY: string;
  MAIL_FROM: string;
}

const envsSchema = joi
  .object({
    NATS_SERVERS: joi.array().items(joi.string()).required(),
    RESEND_API_KEY: joi.string().required(),
    MAIL_FROM: joi.string().default('Tours SMA <onboarding@resend.dev>'),
  })
  .unknown(true);

const { error, value } = envsSchema.validate({
  ...process.env,
  NATS_SERVERS: process.env.NATS_SERVERS?.split(','),
});

if (error) {
  throw new Error(`Config validation error: ${error.message}`);
}

const envVars: EnvVars = value;

export const envs = {
  NATS_SERVERS: envVars.NATS_SERVERS,
  RESEND_API_KEY: envVars.RESEND_API_KEY,
  MAIL_FROM: envVars.MAIL_FROM,
};