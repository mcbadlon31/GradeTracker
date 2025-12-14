/**
 * Cloud Adapter Interface
 * Any cloud service (Supabase, Firebase, etc.) must implement these methods.
 */
export class CloudAdapter {
    constructor(config) {
        this.config = config;
    }

    async connect() {
        throw new Error('Method connect() must be implemented');
    }

    async disconnect() {
        throw new Error('Method disconnect() must be implemented');
    }

    /**
     * @param {Object} data - The full state object to push
     */
    async pushData(data) {
        throw new Error('Method pushData(data) must be implemented');
    }

    /**
     * @returns {Object} - The full state object pulled from cloud
     */
    async pullData() {
        throw new Error('Method pullData() must be implemented');
    }
}
