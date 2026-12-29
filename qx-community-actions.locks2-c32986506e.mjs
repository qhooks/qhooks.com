import {normalizeCommunityText} from './qx-community-text.locks2-24699e6ccc.mjs';
import {
  createCommunityDrafts,
  communityTarget,
  publishCommunityCall,
  recoverCommunityCall,
} from './qx-community-intent.locks2-68332f4f82.mjs';

// Same publication endpoints as the classic board; one confirmed result, no navigation handoff.
export function createCommunityActions({
  session,
  capture,
  owner,
  fetcher = (...args) => fetch(...args),
  storage = () => localStorage,
  now = Date.now,
} = {}) {
  const drafts = createCommunityDrafts({ storage, now });
  const pathFor = (board) => {
    const target = communityTarget(board);
    return (
      '/' +
      (target.kind === 'launch' ? 'board' : 'token') +
      '/' +
      target.chainId +
      '/' +
      (target.controller || target.address)
    );
  };
  const draft = (board) => drafts.read(board, owner());
  async function authorized(work, boardWrite = false) {
    if (boardWrite && owner() && !/^0x[0-9a-f]{40}$/i.test(owner()))
      throw Error('Boards need an Ethereum-type wallet. Connect one to continue.');
    const connection = capture();
    await connection.check();
    if (!session.boardSession()) await session.signIn(connection);
    await connection.check();
    const request = async (path, { method = 'GET', body } = {}, base = '/api/community') => {
      await connection.check();
      const response = await fetcher(base + path, {
        method,
        cache: 'no-store',
        credentials: 'same-origin',
        headers: { ...session.authHeaders(), ...(body ? { 'content-type': 'application/json' } : {}) },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      const result = await response.json();
      await connection.check();
      if (!response.ok)
        throw Error(result.message || result.error || 'The change could not be confirmed. Try again.');
      return result;
    };
    return work(connection, request);
  }
  async function publish(board, note, call = false, status = () => {}) {
    const mode = call ? 'call' : 'post',
      text = normalizeCommunityText(note || ''),
      who = owner();
    if (!text) throw Error('Write your note first.');
    const saved = draft(board);
    drafts.save(board, who, { ...saved, [mode]: text, callMode: call });
    if (!drafts.persistent()) throw Error('Could not save your draft. Copy it before continuing.');
    return authorized(async (connection, api) => {
      const active = () => owner() === who;
      let post;
      if (saved.attemptAt && normalizeCommunityText(saved[mode]) === text) {
        status('Checking whether your earlier submission was published…');
        if (call)
          post = await recoverCommunityCall({
            board,
            wallet: who,
            thesis: text,
            attemptAt: saved.attemptAt,
            api,
          });
        if (!post) {
          const body = await api(pathFor(board));
          post = [...(body.posts || []), ...(body.pinned || [])].find(
            (p) =>
              p.author === who &&
              p.text === text &&
              p.kind === mode &&
              p.createdAt >= saved.attemptAt - 60000,
          );
        }
      }
      const beforePublish = () =>
        drafts.save(board, who, { ...draft(board), [mode]: text, attemptAt: now() });
      if (!post && call) {
        post = await publishCommunityCall({
          board,
          thesis: text,
          wallet: who,
          api,
          signMessage: (message) => connection.sign(message),
          current: active,
          status,
          fetcher,
          beforePublish,
        });
      } else if (!post) {
        status('Publishing your post…');
        beforePublish();
        const result = await api(pathFor(board) + '/posts', { method: 'POST', body: { kind: 'post', text } });
        post = result.post;
      }
      if (
        !post?.id ||
        post.author?.toLowerCase() !== who.toLowerCase() ||
        post.kind !== mode ||
        post.text !== text
      ) {
        throw Error('Publication could not be confirmed. Your draft is saved; retry to check the board.');
      }
      drafts.save(board, who, { ...draft(board), [mode]: '', attemptAt: null });
      return post;
    }, true);
  }
  async function entry(enter) {
    return authorized(async (connection, request) => {
      const result = await request('/entry', { method: 'POST', body: { enter } }, '/api/compete');
      if (
        result.wallet !== connection.owner ||
        typeof result.entered !== 'boolean' ||
        (enter && !result.entered) ||
        (!enter && result.entered && !Number.isFinite(result.leaveAt))
      )
        throw Error('Competition entry could not be confirmed.');
      return result;
    });
  }
  return { draft, publish, entry };
}
