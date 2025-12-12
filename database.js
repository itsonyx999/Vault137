// database.js - IndexedDB setup and helper functions for Vault.137 CODEX

const DB_NAME = 'Vault137CodexDB';
const DB_VERSION = 1; // Increment this version if schema changes are made
let db;

/**
 * Opens and initializes the IndexedDB database.
 * @returns {Promise<IDBDatabase>} A promise that resolves with the database instance.
 */
function openDB() {
    return new Promise((resolve, reject) => {
        if (db) {
            resolve(db);
            return;
        }

        console.log(`Opening database ${DB_NAME} version ${DB_VERSION}`);
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = (event) => {
            console.error('Database error:', event.target.error);
            reject('Database error: ' + event.target.error);
        };

        request.onsuccess = (event) => {
            db = event.target.result;
            console.log('Database opened successfully.');
            resolve(db);
        };

        request.onupgradeneeded = (event) => {
            db = event.target.result;
            console.log('Database upgrade needed or initial setup.');

            // Categories Store: Top-level organizational units
            if (!db.objectStoreNames.contains('categories')) {
                const categoriesStore = db.createObjectStore('categories', { keyPath: 'id', autoIncrement: true });
                categoriesStore.createIndex('name', 'name', { unique: true });
                categoriesStore.createIndex('order', 'order', { unique: false });
                console.log('Created/updated categories object store.');
            }

            // Subsections Store: Hierarchical organization within categories
            if (!db.objectStoreNames.contains('subsections')) {
                const subsectionsStore = db.createObjectStore('subsections', { keyPath: 'id', autoIncrement: true });
                subsectionsStore.createIndex('categoryId', 'categoryId', { unique: false });
                subsectionsStore.createIndex('name_categoryId', ['name', 'categoryId'], { unique: true });
                subsectionsStore.createIndex('order', 'order', { unique: false });
                console.log('Created/updated subsections object store.');
            }

            // Entries Store: Individual lore content
            if (!db.objectStoreNames.contains('entries')) {
                const entriesStore = db.createObjectStore('entries', { keyPath: 'id', autoIncrement: true });
                entriesStore.createIndex('categoryId', 'categoryId', { unique: false });
                entriesStore.createIndex('subsectionId', 'subsectionId', { unique: false }); // Can be null
                entriesStore.createIndex('title', 'title', { unique: false });
                entriesStore.createIndex('tags', 'tags', { multiEntry: true });
                entriesStore.createIndex('createdAt', 'createdAt', { unique: false });
                entriesStore.createIndex('updatedAt', 'updatedAt', { unique: false });
                entriesStore.createIndex('neoDate', 'neoDate', { unique: false });
                entriesStore.createIndex('entryType', 'entryType', { unique: false });
                entriesStore.createIndex('category_title', ['categoryId', 'title'], { unique: false });
                console.log('Created/updated entries object store.');
            }

            // Tags Metadata Store: For managing unique tags globally
            if (!db.objectStoreNames.contains('tags_meta')) {
                const tagsMetaStore = db.createObjectStore('tags_meta', { keyPath: 'name' });
                // 'name' is the tag itself, 'usageCount' can be a property of the object stored.
                console.log('Created/updated tags_meta object store.');
            }
            
            // Settings Store: For application and user preferences
            if (!db.objectStoreNames.contains('settings')) {
                const settingsStore = db.createObjectStore('settings', { keyPath: 'key' });
                console.log('Created/updated settings object store.');
            }

            // Media Files Store: For storing Blobs (images, audio, video)
            if (!db.objectStoreNames.contains('media_files')) {
                const mediaStore = db.createObjectStore('media_files', { keyPath: 'id' }); // id will be generated (e.g., UUID or content hash)
                mediaStore.createIndex('name', 'name', { unique: false });
                mediaStore.createIndex('type', 'type', { unique: false });
                console.log('Created/updated media_files object store.');
            }
        };
    });
}

// --- Generic CRUD Helper Functions ---

/**
 * Adds an item to the specified object store.
 * @param {string} storeName The name of the object store.
 * @param {object} item The item to add.
 * @returns {Promise<IDBValidKey>} A promise that resolves with the key of the added item.
 */
function addItem(storeName, item) {
    return openDB().then(currentDb => {
        return new Promise((resolve, reject) => {
            const transaction = currentDb.transaction(storeName, 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.add(item);
            request.onsuccess = () => resolve(request.result);
            request.onerror = (event) => {
                console.error(`Error adding item to ${storeName}:`, event.target.error);
                reject(event.target.error);
            };
        });
    });
}

/**
 * Retrieves an item from the specified object store by its key.
 * @param {string} storeName The name of the object store.
 * @param {IDBValidKey} key The key of the item to retrieve.
 * @returns {Promise<object>} A promise that resolves with the retrieved item, or undefined if not found.
 */
function getItem(storeName, key) {
    return openDB().then(currentDb => {
        return new Promise((resolve, reject) => {
            const transaction = currentDb.transaction(storeName, 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.get(key);
            request.onsuccess = () => resolve(request.result);
            request.onerror = (event) => {
                console.error(`Error getting item from ${storeName}:`, event.target.error);
                reject(event.target.error);
            };
        });
    });
}

/**
 * Retrieves all items from the specified object store.
 * @param {string} storeName The name of the object store.
 * @returns {Promise<Array<object>>} A promise that resolves with an array of all items.
 */
function getAllItems(storeName) {
    return openDB().then(currentDb => {
        return new Promise((resolve, reject) => {
            const transaction = currentDb.transaction(storeName, 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result);
            request.onerror = (event) => {
                console.error(`Error getting all items from ${storeName}:`, event.target.error);
                reject(event.target.error);
            };
        });
    });
}

/**
 * Retrieves all items from an index in the specified object store.
 * @param {string} storeName The name of the object store.
 * @param {string} indexName The name of the index.
 * @param {IDBValidKey | IDBKeyRange} [query] Optional query for the index.
 * @returns {Promise<Array<object>>} A promise that resolves with an array of matching items.
 */
function getAllItemsByIndex(storeName, indexName, query) {
    return openDB().then(currentDb => {
        return new Promise((resolve, reject) => {
            const transaction = currentDb.transaction(storeName, 'readonly');
            const store = transaction.objectStore(storeName);
            const index = store.index(indexName);
            const request = index.getAll(query);
            request.onsuccess = () => resolve(request.result);
            request.onerror = (event) => {
                console.error(`Error getting items by index ${indexName} from ${storeName}:`, event.target.error);
                reject(event.target.error);
            };
        });
    });
}

/**
 * Updates an existing item or adds it if it doesn't exist in the specified object store.
 * @param {string} storeName The name of the object store.
 * @param {object} item The item to update or add.
 * @returns {Promise<IDBValidKey>} A promise that resolves with the key of the updated/added item.
 */
function updateItem(storeName, item) {
    return openDB().then(currentDb => {
        return new Promise((resolve, reject) => {
            const transaction = currentDb.transaction(storeName, 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.put(item);
            request.onsuccess = () => resolve(request.result);
            request.onerror = (event) => {
                console.error(`Error updating item in ${storeName}:`, event.target.error);
                reject(event.target.error);
            };
        });
    });
}

/**
 * Deletes an item from the specified object store by its key.
 * @param {string} storeName The name of the object store.
 * @param {IDBValidKey} key The key of the item to delete.
 * @returns {Promise<void>} A promise that resolves when the item is deleted.
 */
function deleteItem(storeName, key) {
    return openDB().then(currentDb => {
        return new Promise((resolve, reject) => {
            const transaction = currentDb.transaction(storeName, 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.delete(key);
            request.onsuccess = () => resolve();
            request.onerror = (event) => {
                console.error(`Error deleting item from ${storeName}:`, event.target.error);
                reject(event.target.error);
            };
        });
    });
}

// --- Media File Specific Helpers ---

/**
 * Generates a UUID.
 * @returns {string} A new UUID.
 */
function generateUUID() {
    return ([1e7]+-1e3+-4e3+-8e3+-1e11).replace(/[018]/g, c =>
        (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16)
    );
}

/**
 * Stores a media file (Blob/File) in the 'media_files' store.
 * @param {File | Blob} fileObject The file or blob to store.
 * @param {string} [customId] Optional custom ID. If not provided, a UUID will be generated.
 * @returns {Promise<string>} A promise that resolves with the ID of the stored media file.
 */
async function storeMediaFile(fileObject, customId) {
    const id = customId || generateUUID();
    const mediaEntry = {
        id: id,
        name: fileObject.name || `media_${id}`,
        type: fileObject.type,
        blob: fileObject, // Storing the actual Blob/File object
        storedAt: Date.now()
    };
    await addItem('media_files', mediaEntry);
    return id;
}

/**
 * Retrieves a media file (as Blob) from the 'media_files' store.
 * @param {string} mediaId The ID of the media file.
 * @returns {Promise<Blob | null>} A promise that resolves with the Blob, or null if not found.
 */
async function getMediaFile(mediaId) {
    const mediaEntry = await getItem('media_files', mediaId);
    return mediaEntry ? mediaEntry.blob : null;
}

/**
 * Deletes a media file from the 'media_files' store.
 * @param {string} mediaId The ID of the media file to delete.
 * @returns {Promise<void>}
 */
async function deleteMediaFile(mediaId) {
    return deleteItem('media_files', mediaId);
}


// Expose DB utility functions globally or via an application namespace
// For example:
// window.loreAppDB = {
// openDB,
// addItem,
// getItem,
// getAllItems,
// getAllItemsByIndex,
// updateItem,
// deleteItem,
// storeMediaFile,
// getMediaFile,
// deleteMediaFile,
// generateUUID
// };

// Attempt to open the database when the script loads to ensure it's ready.
openDB().then(() => {
    console.log('Database connection established and ready.');
}).catch(error => {
    console.error('Failed to establish database connection on load:', error);
});


