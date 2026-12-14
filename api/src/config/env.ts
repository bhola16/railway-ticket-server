import "dotenv/config";

const getEnvValue = (key: string): string => {
  const value = process.env[key];

  if (!value) {
    throw new Error(`Missing environment variable: ${key}`);
  }

  return value;
};

export const getGeminiKey = () => ({
  gemini_api_key: getEnvValue("GEMINI_API_KEY"),
  gemini_model: getEnvValue("GEMINI_AI_MODEL"),
});

export const env = {
  mongo_user: process.env.API_PUBLIC_URL,
};
