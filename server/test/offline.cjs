// Preloaded by the API and smoke tests: no request leaves this machine, so a
// GitHub outage or rate limit cannot turn the build red.
const real = globalThis.fetch;
globalThis.fetch = (input, init) => {
    const url = String(input);
    if (/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(url)) return real(input, init);
    // The graph view asks GitHub for each repo's languages on every load.
    if (/^https:\/\/api\.github\.com\/repos\/[^/]+\/[^/]+\/languages$/.test(url)) {
        return Promise.resolve(Response.json({ TypeScript: 1 }));
    }
    return Promise.reject(new Error('network disabled in tests'));
};
