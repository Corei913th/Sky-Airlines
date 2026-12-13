import axios from "axios";


const _env = import.meta.env as unknown as Record<string, unknown>;
const apiKey = String(_env.VITE_NINJAS_API_KEY ?? _env.REACT_APP_NINJAS_API_KEY ?? "");

const ninjasApiClient = axios.create({
  baseURL: 'https://api.api-ninjas.com/v1/',
  headers: {
    'X-Api-Key': apiKey,
  },
});

export { ninjasApiClient };