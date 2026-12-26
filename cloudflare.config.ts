import { bindings, defineConfig, defineContainer, exports, triggers } from 'cf/config';

// Reuse the existing application attached to PlazeroContainer.
const bot = defineContainer({
    name: 'plazero-bot-production-5x53qi3vgf5azj37',
    image: { dockerfile: './Dockerfile' },
    instanceType: 'basic',
    maxInstances: 1,
});

export default defineConfig({
    containers: [bot],
    worker: {
        name: 'plazero',
        compatibilityDate: '2026-10-01',
        entrypoint: 'cloudflare/worker.ts',
        observability: {
            logs: {
                enabled: true,
                headSamplingRate: 1,
                invocationLogs: true,
                persist: true,
            },
            traces: {
                enabled: false,
                headSamplingRate: 1,
                persist: true,
            },
        },
        triggers: [
            triggers.scheduled({
                schedule: '* * * * *',
            }),
        ],
        env: {
            DISCORD_BOT_TOKEN: bindings.secret(),
            CLIENT_ID: bindings.secret(),
            GUILD_ID: bindings.secret(),
            // The production bot uses the direct Postgres connection.
            DATABASE_URL_UNPOOLED: bindings.secret(),
            PLAZERO_CONTAINER: bindings.durableObject({
                worker: 'plazero',
                exportName: 'PlazeroContainer',
            }),
        },
        exports: {
            PlazeroContainer: exports.durableObject({
                storage: 'sqlite',
                container: bot,
            }),
        },
    },
});
