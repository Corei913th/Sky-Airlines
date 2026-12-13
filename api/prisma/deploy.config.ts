import { defineConfig } from 'prisma/config';

// For the Docker `migrate` service: it only needs the database, not the API's whole environment.
export default defineConfig({
  schema: 'schema.prisma',
  migrations: { path: 'migrations' },
  datasource: { url: process.env.DATABASE_URL },
});
