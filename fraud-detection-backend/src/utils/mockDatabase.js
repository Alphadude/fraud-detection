const logger = require('./logger');

class MockModel {
    constructor(data) {
        Object.assign(this, data);
    }

    async save() {
        const collection = MockModel.collections[this.constructor.modelName];
        const newDoc = { ...this, _id: Math.random().toString(36).substr(2, 9) };
        if (!newDoc.createdAt) newDoc.createdAt = new Date();
        if (!newDoc.updatedAt) newDoc.updatedAt = new Date();
        collection.data.push(newDoc);
        return newDoc;
    }

    static createChain(data) {
        const chain = {
            data: [...data],
            sort: (s) => {
                const sortField = Object.keys(s)[0];
                const order = s[sortField];
                chain.data.sort((a, b) => {
                    const valA = a[sortField];
                    const valB = b[sortField];
                    if (valA < valB) return order === -1 ? 1 : -1;
                    if (valA > valB) return order === -1 ? -1 : 1;
                    return 0;
                });
                return chain;
            },
            skip: (n) => {
                chain.data = chain.data.slice(n);
                return chain;
            },
            limit: (n) => {
                chain.data = chain.data.slice(0, n);
                return chain;
            },
            then: (resolve) => resolve(chain.data),
            catch: (reject) => {}
        };
        // For findOne().sort()
        chain.findOne = () => {
            const originalThen = chain.then;
            chain.then = (resolve) => {
                originalThen((data) => resolve(data[0] || null));
            };
            return chain;
        };
        return chain;
    }

    static find(query = {}) {
        const collection = MockModel.collections[this.modelName];
        let data = collection.data.filter(item => {
            for (let key in query) {
                const queryVal = query[key];
                const itemVal = key.split('.').reduce((obj, k) => obj && obj[k], item);

                if (typeof queryVal === 'object' && queryVal !== null) {
                    if (queryVal.$exists !== undefined) {
                        if (queryVal.$exists && itemVal === undefined) return false;
                        if (!queryVal.$exists && itemVal !== undefined) return false;
                        continue;
                    }
                    if (queryVal.$lt !== undefined) {
                        if (!(new Date(itemVal) < new Date(queryVal.$lt))) return false;
                        continue;
                    }
                }
                if (JSON.stringify(itemVal) !== JSON.stringify(queryVal)) {
                    if (itemVal != queryVal) return false;
                }
            }
            return true;
        });

        return this.createChain(data);
    }

    static findOne(query = {}) {
        const chain = this.find(query);
        const originalThen = chain.then;
        chain.then = (resolve) => {
            originalThen((data) => resolve(data[0] || null));
        };
        return chain;
    }

    static async create(doc) {
        const instance = new this(doc);
        return instance.save();
    }

    static async countDocuments(query = {}) {
        const chain = this.find(query);
        let result;
        await chain.then(data => { result = data.length; });
        return result;
    }

    static async findOneAndUpdate(query, update) {
        const doc = await this.findOne(query);
        if (doc) {
            Object.assign(doc, update);
            return doc;
        }
        return null;
    }

    static async aggregate(pipeline) {
        const collection = MockModel.collections[this.modelName];
        let data = [...collection.data];

        for (const stage of pipeline) {
            if (stage.$match) {
                data = data.filter(item => {
                    for (let key in stage.$match) {
                        const val = key.split('.').reduce((obj, k) => obj && obj[k], item);
                        if (val !== stage.$match[key]) return false;
                    }
                    return true;
                });
            } else if (stage.$unwind) {
                const field = stage.$unwind.replace('$', '');
                const unwound = [];
                data.forEach(item => {
                    const arr = item[field];
                    if (Array.isArray(arr)) {
                        arr.forEach(val => {
                            unwound.push({ ...item, [field]: val });
                        });
                    }
                });
                data = unwound;
            } else if (stage.$group) {
                const groupPath = stage.$group._id === null ? null : stage.$group._id.replace('$', '');
                const results = {};
                
                data.forEach(item => {
                    let key = 'total';
                    if (groupPath) {
                        key = groupPath.split('.').reduce((obj, k) => obj && obj[k], item) || 'other';
                    }
                    if (!results[key]) results[key] = { _id: key };
                    
                    for (let field in stage.$group) {
                        if (field === '_id') continue;
                        const op = stage.$group[field];
                        if (op.$sum) {
                            const val = typeof op.$sum === 'number' ? op.$sum : (op.$sum.replace('$', '').split('.').reduce((obj, k) => obj && obj[k], item) || 0);
                            results[key][field] = (results[key][field] || 0) + val;
                        }
                    }
                });
                data = Object.values(results);
            } else if (stage.$sort) {
                const sortField = Object.keys(stage.$sort)[0];
                const order = stage.$sort[sortField];
                data.sort((a, b) => {
                    if (a[sortField] < b[sortField]) return order === -1 ? 1 : -1;
                    if (a[sortField] > b[sortField]) return order === -1 ? -1 : 1;
                    return 0;
                });
            } else if (stage.$limit) {
                data = data.slice(0, stage.$limit);
            }
        }
        return data;
    }
}

MockModel.collections = {};

const mockMongoose = {
    model: (name) => {
        if (!MockModel.collections[name]) {
            MockModel.collections[name] = { data: [] };
        }
        const ModelClass = class extends MockModel {};
        ModelClass.modelName = name;
        ModelClass.collection = {
            createIndex: async () => {
                logger.debug(`Mock index created for ${name}`);
                return true;
            }
        };
        return ModelClass;
    },
    connect: async () => {
        logger.info('Connected to Mock Database (In-Memory)');
        return { connection: { host: 'mock-host' } };
    },
    Schema: class {
        constructor() {}
        index() {}
    }
};

module.exports = mockMongoose;
