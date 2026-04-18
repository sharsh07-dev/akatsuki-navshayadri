// Firebase configuration for AdaptEd v2
// Firebase is mocked using Zustand Persist to avoid 400 errors during local development
export const auth = { currentUser: null, onAuthStateChanged: () => () => { } }
export const db = {}
export const analytics = null
export default { auth, db }

