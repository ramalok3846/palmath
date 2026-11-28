// PaLMath × PAL 통합 로그인(Firebase Auth)
// PAL 홈페이지(js/firebase-init.js)와 같은 Firebase 프로젝트·같은 방식의 window.palAuth 를 노출해서
// js/pal-sso.js(통합 로그인 도우미)가 그대로 동작하도록 한 축소판이에요.
// 프로젝트 설정값(apiKey 등)은 공개되어도 되는 클라이언트 구성이고, 접근 제어는 Realtime Database 보안 규칙이 맡아요.
// 추가로 window.palDb 에 이 서비스가 쓰는 Realtime Database 헬퍼(get/set/push)를 노출해요.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth, onAuthStateChanged, signOut, signInWithCustomToken, signInWithEmailAndPassword,
  setPersistence, browserLocalPersistence,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getDatabase, ref, get, set, update, push, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyCEmf0KIiaF11nmS2CfBNA5yxZA9nrtmUU",
  authDomain: "pal-inte-db.firebaseapp.com",
  databaseURL: "https://pal-inte-db-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "pal-inte-db",
  storageBucket: "pal-inte-db.firebasestorage.app",
  messagingSenderId: "411569829650",
  appId: "1:411569829650:web:b4d05e68c2fd1c4dd0e5cb",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
setPersistence(auth, browserLocalPersistence).catch(() => {});
const db = getDatabase(app);

window.palAuth = {
  auth,
  currentUser: () => auth.currentUser,
  onAuthStateChanged: (cb) => onAuthStateChanged(auth, cb),
  getIdToken: (force) => (auth.currentUser ? auth.currentUser.getIdToken(!!force) : Promise.resolve(null)),
  signOut: () => signOut(auth),
  signInWithCustomToken: (t) => signInWithCustomToken(auth, t),
  signIn: (email, pw) => signInWithEmailAndPassword(auth, email, pw),
};

window.palDb = {
  get: async (path) => { const s = await get(ref(db, path)); return s.exists() ? s.val() : null; },
  set: (path, v) => set(ref(db, path), v),
  update: (path, v) => update(ref(db, path), v),
  push: (path, v) => push(ref(db, path), v),
  now: () => Date.now(),
};

window.dispatchEvent(new Event("pal-firebase-ready"));
export { app };
