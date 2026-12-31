const GAME_URL = (typeof window !== 'undefined' ? window.location.origin + window.location.pathname : '');

export async function shareScore(score, snacks) {
  const text = `I scored ${score} points collecting ${snacks} POIPOI snacks! Play here:`;
  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share({ title: 'POIPOI Cereal Bar Adventure', text, url: GAME_URL });
      return { shared: true };
    } catch (e) {
      if (e.name === 'AbortError') return { shared: false, reason: 'cancelled' };
    }
  }
  return copyToClipboard(`${text} ${GAME_URL}`);
}

export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return { shared: false, copied: true };
  } catch (e) {
    return { shared: false, copied: false, error: e.message };
  }
}

export function getGameUrl() {
  return GAME_URL;
}
