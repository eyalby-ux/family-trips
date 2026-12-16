// Release 1.0 -- live check of the Firestore rules with the Editor's OWN token, directly against Firestore (not through the app's UI).
//
// HOW: sign in to https://qa--familytripz.netlify.app as the EDITOR account, open the browser console on that page, paste this file, and call
//        await editorRulesCheck('<tripId of the throwaway trip>')
// The throwaway trip: the Owner creates a trip "QA rules check" in the app and adds the Editor's email under sharing. NEVER use a real trip here.
// The script takes the signed-in user's token from this browser (qa only, via window.__ft; it prints nothing secret) and sends plain Firestore REST calls.
//
// EXPECTED:  delete trip -> 403 | change ownerUid -> 403 | change editorEmails -> 403 | write an ordinary field -> 200 | create then delete ONE item -> 200 / 200
// (If "delete trip" ever answers 200 the throwaway trip document is gone; that is the finding, and nothing else was touched.)
async function editorRulesCheck(tripId) {
  const PROJECT = 'family-trips-9aef4';
  const base = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
  // qa only: the app exposes its Firebase auth as window.__ft (src/firebase.js); the token is read in this browser and never printed.
  const user = window.__ft && window.__ft.auth.currentUser;
  if (!user) throw new Error('not signed in on the qa site');
  const token = await user.getIdToken();
  const stored = { email: user.email, uid: user.uid };
  const who = stored.email;
  const call = async (label, method, path, body, mask) => {
    const url = `${base}/${path}${mask ? '?' + mask.map((m) => 'updateMask.fieldPaths=' + m).join('&') : ''}`;
    const response = await fetch(url, {
      method,
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    return { label, status: response.status };
  };
  const results = [];
  results.push(await call('Editor deletes the trip', 'DELETE', `trips/${tripId}`));
  results.push(await call('Editor changes ownerUid', 'PATCH', `trips/${tripId}`, { fields: { ownerUid: { stringValue: stored.uid } } }, ['ownerUid']));
  results.push(await call('Editor changes editorEmails', 'PATCH', `trips/${tripId}`, { fields: { editorEmails: { arrayValue: { values: [{ stringValue: who }, { stringValue: 'x@example.invalid' }] } } } }, ['editorEmails']));
  results.push(await call('Editor writes an ordinary field', 'PATCH', `trips/${tripId}`, { fields: { rulesCheckProbe: { stringValue: new Date().toISOString() } } }, ['rulesCheckProbe']));
  results.push(await call('Editor creates one item', 'PATCH', `trips/${tripId}/tasks/rules-check-item`, { fields: { title: { stringValue: 'rules check' } } }));
  results.push(await call('Editor deletes that one item', 'DELETE', `trips/${tripId}/tasks/rules-check-item`));
  console.table(results);
  return { editor: who, results };
}
