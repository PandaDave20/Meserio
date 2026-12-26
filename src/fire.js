import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, connectAuthEmulator, initializeAuth, indexedDBLocalPersistence, inMemoryPersistence } from 'firebase/auth';
import { initializeFirestore, connectFirestoreEmulator, collection, query, where, orderBy, onSnapshot, doc, setDoc, getDoc, deleteDoc, serverTimestamp, Bytes, Timestamp } from 'firebase/firestore';
let made;
export async function start(c) {
  if (!made) { const app = initializeApp(c), a = initializeAuth(app, { persistence: [indexedDBLocalPersistence, inMemoryPersistence] }), db = initializeFirestore(app, {}); if (c.emu) { connectAuthEmulator(a, 'http://127.0.0.1:9099', { disableWarnings: true }); connectFirestoreEmulator(db, '127.0.0.1', 8080) } made = { a, db } }
  await made.a.authStateReady(); if (!made.a.currentUser) await signInAnonymously(made.a); return made.db;
}
export function listen(db, sid, from, cb, err) {
  let q = Promise.resolve();
  return onSnapshot(query(collection(db, 'spaces', sid, 'docs'), where('u', '>', Timestamp.fromMillis(from)), orderBy('u')), { includeMetadataChanges: true }, s => {
    const docs = s.docChanges().filter(c => c.type !== 'removed' && !c.doc.metadata.hasPendingWrites).map(c => ({ id: c.doc.id, c: c.doc.data().c.toUint8Array(), u: c.doc.data().u?.toMillis() })), live = !s.metadata.fromCache;
    if (docs.length || live) q = q.then(() => cb(docs, live)).catch(console.error) }, err);
}
export const write = (db, sid, id, u8) => setDoc(doc(db, 'spaces', sid, 'docs', id), { c: Bytes.fromUint8Array(u8), u: serverTimestamp() });
export const remove = (db, sid, id) => deleteDoc(doc(db, 'spaces', sid, 'docs', id));
export const writeFile = (db, sid, id, u8) => setDoc(doc(db, 'spaces', sid, 'files', id), { c: Bytes.fromUint8Array(u8), u: serverTimestamp() });
export const readFile = async (db, sid, id) => { const s = await getDoc(doc(db, 'spaces', sid, 'files', id)); return s.exists() ? s.data().c.toUint8Array() : null };
export const removeFile = (db, sid, id) => deleteDoc(doc(db, 'spaces', sid, 'files', id));
