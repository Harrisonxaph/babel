import { MAX_DOCUMENTS, type WorkspaceDocument } from "./workspaceImport";

const STORE = "documents";

function openDatabase() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("babel-workspace-v1", 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore(STORE, { keyPath: "id" });
    request.onerror = () => reject(request.error);
    request.onblocked = () =>
      reject(
        new Error(
          "The document workspace is open in another tab during an upgrade.",
        ),
      );
    request.onsuccess = () => {
      const database = request.result;
      database.onversionchange = () => database.close();
      resolve(database);
    };
  });
}

export async function loadDocuments(): Promise<WorkspaceDocument[]> {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE, "readonly");
    const request = transaction.objectStore(STORE).getAll();
    transaction.oncomplete = () => {
      database.close();
      resolve(request.result);
    };
    transaction.onabort = () => {
      database.close();
      reject(transaction.error);
    };
  });
}

export async function writeDocuments(
  documents: WorkspaceDocument[],
  operation: "add" | "update" | "remove",
) {
  const database = await openDatabase();
  return new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE, "readwrite");
    const store = transaction.objectStore(STORE);
    let limitHit = false;
    transaction.oncomplete = () => {
      database.close();
      resolve();
    };
    transaction.onabort = () => {
      database.close();
      reject(
        limitHit
          ? new Error("The library is full. Keep up to 12 documents.")
          : transaction.error,
      );
    };
    if (operation === "add") {
      const count = store.count();
      count.onsuccess = () => {
        if (count.result + documents.length > MAX_DOCUMENTS) {
          limitHit = true;
          transaction.abort();
        } else for (const document of documents) store.add(document);
      };
    } else {
      const document = documents[0];
      if (operation === "remove") store.delete(document.id);
      else {
        const existing = store.getKey(document.id);
        existing.onsuccess = () => {
          if (existing.result === undefined) transaction.abort();
          else store.put(document);
        };
      }
    }
  });
}
