declare module 'prisma/config' {
    export function defineConfig<T>(cfg: T): T;
    export default defineConfig;
}
