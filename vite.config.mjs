import { defineConfig, transformWithEsbuild } from 'vite';

export default defineConfig({
    server: {
        proxy: {
            '/api': 'http://127.0.0.1:3001',
        },
    },
    preview: {
        proxy: {
            '/api': 'http://127.0.0.1:3001',
        },
    },
    optimizeDeps: { esbuildOptions: { loader: { '.js': 'jsx' } } },
    plugins: [{
        name: 'react-jsx-in-js',
        enforce: 'pre',
        async transform(source, filename) {
            if (!filename.replace(/\\/g, '/').includes('/src/') || !filename.endsWith('.js')) {
                return null;
            }

            return transformWithEsbuild(source, filename, { loader: 'jsx', jsx: 'automatic' });
        },
    }],
});
