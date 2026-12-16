// Sitewide shell. Every page shares one: the System A shell, mountShell() in /qx-a/shell.mjs. Converted pages
// (body[data-a-shell]) mount it themselves; on every other page /qx-a/bridge.mjs mounts it over the old chrome
// (wallet button, theme, every section link, search, footer). Also loads Copy address and the account menu for the
// connected wallet (Edit profile, My QHooks, Portfolio, balances), the RepoProof entry points and the Get the app
// links. All of this also runs on converted pages that keep this module; only the old header chrome is gone.
import "/qx-wallet-copy.safe9-57ffad3a53.session-28eb07054b78.walletpoll-CCB6C096.walletloop-fd0b44fe053e.ink-7af516aa-02041c46d397.mjs";
import "/qx-repoproof-entrypoints.safe9-1e8cbfb93c.session-39165eed025e.walletpoll-1BF2AE45.walletloop-d4ebe7111eb5.ink-7af516aa-82e4e144eccc.mjs";
import '/qx-getapp.mjs';
import "/qx-a/bridge.safe9-d922f1cd9e.safe9r2-677a4a23ac.session-752390e868f6.walletpoll-FAF99A10.walletloop-c7d5efb99501.ink-7af516aa-b434a3baae9c.mjs";
